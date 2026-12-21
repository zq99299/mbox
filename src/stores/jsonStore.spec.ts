// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * jsonStore 单元测试
 * 覆盖：同数据保存节流、跨页同步原地更新
 *
 * @module stores/jsonStore.spec
 */
import { describe, expect, it, vi } from 'vitest';

type Listener = (changes: Record<string, { newValue?: unknown; oldValue?: unknown }>, area: string) => void;

// 假 chrome 必须在动态 import jsonStore 之前装好：适配器在模块加载时就取 chrome.storage
const localStore = new Map<string, unknown>();
const listeners: Listener[] = [];
let localSetCalls = 0;

const fakeLocal = {
  get: async (keys: unknown) => {
    if (keys === null) {
      const out: Record<string, unknown> = {};
      localStore.forEach((v, k) => { out[k] = structuredClone(v); });
      return out;
    }
    const key = typeof keys === 'string' ? keys : (keys as string[])[0];
    return { [key]: structuredClone(localStore.get(key)) };
  },
  set: (obj: Record<string, unknown>, cb?: () => void) => {
    Object.entries(obj).forEach(([k, v]) => {
      const old = localStore.get(k);
      localStore.set(k, structuredClone(v));
      const changes = { [k]: { newValue: structuredClone(v), oldValue: old } };
      queueMicrotask(() => listeners.forEach(l => l(changes, 'local')));
    });
    localSetCalls++;
    cb?.();
  },
  remove: (key: string, cb?: () => void) => { localStore.delete(key); cb?.(); },
};

(globalThis as Record<string, unknown>).chrome = {
  runtime: { lastError: null, getManifest: () => ({ version: 'test' }) },
  storage: {
    local: fakeLocal,
    sync: { get: async () => ({}), set: (o: unknown, cb?: () => void) => cb?.(), remove: (k: unknown, cb?: () => void) => cb?.() },
    session: { get: async () => ({}), set: (o: unknown, cb?: () => void) => cb?.(), remove: (k: unknown, cb?: () => void) => cb?.() },
    onChanged: {
      addListener: (l: Listener) => listeners.push(l),
      removeListener: (l: Listener) => { const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); },
    },
  },
};

const settle = async (rounds = 6): Promise<void> => {
  for (let i = 0; i < rounds; i++) await new Promise(r => setTimeout(r, 0));
};

/**
 * 独立模块图 + 挂到 app 上激活 persistedstate 插件（pinia.use 在 app.use 前只是暂存）
 * @returns 初始化完成的 json store 实例
 */
const createStore = async () => {
  vi.resetModules();
  const { createApp } = await import('vue');
  const stores = await import('./index');
  const adapter = await import('./adapters/chromeStorageAdapter');
  await adapter.initStorageCache('local');
  const app = createApp({ render: () => null });
  app.use(stores.pinia);
  const { setActivePinia } = await import('pinia');
  setActivePinia(stores.pinia);
  const { useJsonStore } = await import('./jsonStore');
  return useJsonStore();
};

describe('jsonStore', () => {
  it('同一数据在节流窗口内重复保存不触发变更，窗口后正常更新', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: 1000 });
    const store = await createStore();

    const first = store.addHistoryRecord('{"a":1}');
    expect(first).not.toBeNull();
    expect(store.historyRecords).toHaveLength(1);
    expect(store.historyRecords[0].useCount).toBe(1);

    // 窗口内（<2s）重复保存：跳过更新，但仍返回记录供调用方使用
    vi.setSystemTime(1500);
    const throttled = store.addHistoryRecord('{"a":1}');
    expect(throttled?.id).toBe(first?.id);
    expect(store.historyRecords[0].useCount).toBe(1);
    expect(store.historyRecords[0].lastUsedAt).toBe(1000);

    // 窗口外（>2s）：正常累计
    vi.setSystemTime(3500);
    store.addHistoryRecord('{"a":1}');
    expect(store.historyRecords[0].useCount).toBe(2);
    expect(store.historyRecords[0].lastUsedAt).toBe(3500);

    vi.useRealTimers();
  });

  it('跨页同步走原地更新：内容更新、数组引用不变、本页不回写', async () => {
    const store = await createStore();
    store.addHistoryRecord('{"a":1}');
    await settle();

    const arrayBefore = store.historyRecords;
    const setCallsBefore = localSetCalls;

    // 模拟另一页面写入：多一条记录
    const incoming = JSON.parse(JSON.stringify(localStore.get('json')));
    incoming.historyRecords.unshift({
      id: 'ext-1', name: '外部记录', data: '{"b":2}', preview: '{"b":2}',
      contentHash: 'ext-hash', createdAt: 2, lastUsedAt: 2, useCount: 1, dataSize: 7,
    });
    fakeLocal.set({ json: incoming });
    const setCallsAfterExternal = localSetCalls;
    await settle();

    expect(store.historyRecords).toHaveLength(2);
    expect(store.historyRecords[0].id).toBe('ext-1');
    // 原地替换：数组引用保持不变
    expect(store.historyRecords).toBe(arrayBefore);
    // 同步接收方不产生回声写入（缓存预更新 + 写入去重生效）
    // 外部那次 set 计 1 次；settle 后不再有回声写入
    expect(setCallsAfterExternal).toBe(setCallsBefore + 1);
    expect(localSetCalls).toBe(setCallsAfterExternal);
  });
});
