<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="sp-monitor">
    <div class="sp-monitor-bar">
      <button
        class="btn btn-sm"
        :class="{ 'is-on': running }"
        :disabled="!available || tabId === null"
        @click="toggle"
      >
        {{ running ? '■ 停止监测' : '▶ 开始监测' }}
      </button>
      <button class="btn btn-sm" :disabled="entries.length === 0" @click="$emit('clear')">
        清空
      </button>
    </div>

    <div class="sp-monitor-stat">
      <template v-if="!available">
        监测不可用（请重新加载扩展）
      </template>
      <template v-else-if="running">
        <span class="sp-monitor-target" :title="targetLabel">统计目标：{{ targetLabel }}</span>
        <span>
          命中 <b>{{ summary.hits }}</b> 次 · {{ summary.requestCount }} 个请求 · {{ summary.groupCount }} 条规则
        </span>
      </template>
      <template v-else>
        未开启监测
      </template>
    </div>

    <div class="sp-monitor-list">
      <div
        v-for="row in displayRows"
        :key="row.id"
        class="sp-monitor-item"
        :title="row.url"
      >
        <div class="sp-monitor-line">
          <span class="t">{{ formatTime(row.ts) }}</span>
          <span class="m">{{ row.method }}</span>
          <span class="u">{{ pathOf(row.url) }}</span>
        </div>
        <div class="sp-monitor-group">
          <span
            v-for="name in row.groupNames"
            :key="name"
            class="sp-monitor-tag"
            :title="name"
          >
            {{ name }}
          </span>
        </div>
      </div>
      <div v-if="running && entries.length === 0" class="sp-empty">
        {{ paused ? '编辑页不统计，切回业务页面继续记录' : '等待命中…（本页还没有请求命中规则）' }}
      </div>
      <div v-if="!running && available" class="sp-empty">
        点「开始监测」统计本页命中的请求
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 请求头工具 · 监测面板（纯展示）
 *
 * 数据来自 service worker 的 onRuleMatchedDebug 回执（真实命中，非复算）。
 * 会话状态由 SidepanelApp 持有（状态卡也要用），这里只负责渲染与事件上抛。
 *
 * @module tools/mbox-header/MonitorPanel
 */
import { computed } from 'vue';
import { aggregateMonitorEntries, formatTime, pathOf, summarize } from './core/monitor';
import type { AggregatedMonitorRow } from './core/monitor';
import type { MonitorEntry } from './types';

defineOptions({ name: 'MonitorPanel' });

const props = defineProps<{
  /** 当前窗口激活标签页 ID，null = 取不到（按钮禁用） */
  tabId: number | null;
  /** 监测会话是否进行中 */
  running: boolean;
  /** onRuleMatchedDebug 是否可用 */
  available: boolean;
  /** 当前 tab 的命中记录（时间正序） */
  entries: MonitorEntry[];
  /** 数据来源标签页 host，仅用于展示 */
  targetHost: string;
  /** 是否因切到规则编辑页而暂停记录 */
  paused: boolean;
  /** 数据来源标签页是否已关闭 */
  targetClosed: boolean;
  /** 是否按请求聚合展示（同一请求命中多个规则组合并为一行） */
  aggregate: boolean;
}>();

const emit = defineEmits<{ start: []; stop: []; clear: [] }>();

/** 开始 / 停止监测（事件上抛，会话由 SidepanelApp 持有） */
const toggle = (): void => {
  if (props.running) {
    emit('stop');
  } else {
    emit('start');
  }
};

/** 统计：命中次数 / 请求数 / 规则组数 */
const summary = computed(() => summarize(props.entries));

/** 统计目标展示名：host + 状态后缀（暂停 / 来源已关闭） */
const targetLabel = computed(() => {
  const host = props.targetHost || '当前标签页';
  if (props.targetClosed) {
    return `${host}（已关闭）`;
  }
  return props.paused ? `${host}（已暂停）` : host;
});

/**
 * 展示行：聚合 = 一个请求一行（组名并列）；未聚合 = 一条命中一行（现行为）
 * 新的在前，方便盯实时流量
 */
const displayRows = computed<AggregatedMonitorRow[]>(() => {
  const rows: AggregatedMonitorRow[] = props.aggregate
    ? aggregateMonitorEntries(props.entries)
    : props.entries.map((entry) => ({
        id: entry.id,
        requestId: entry.requestId,
        ts: entry.ts,
        method: entry.method,
        url: entry.url,
        type: entry.type,
        groupNames: [entry.groupName]
      }));
  return rows.reverse();
});
</script>

