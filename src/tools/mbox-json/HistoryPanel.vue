<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="history-panel" :class="{ 'open': isOpen }">
    <div class="panel-header">
      <div class="panel-title">
        <h3>📚 历史记录</h3>
        <Tooltip
          content="自动保存格式化的 JSON 数据、收藏常用的 JSON 数据，方便快速恢复之前处理的内容；都有去重功能，同时提供使用次数记录；收藏重命名会同步到历史记录"
          :content-style="{ whiteSpace: 'normal', maxWidth: '280px' }"
        />
      </div>
      <button class="close-btn" @click="$emit('close')">
        ✕
      </button>
    </div>

    <div class="tab-bar">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'history' }"
        @click="activeTab = 'history'"
      >
        历史记录 ({{ historyRecords.length }})
        <Tooltip
          content="最多保留 30 条记录，超出时自动删除最旧的记录；单条数据超过 512KB 不会保存"
          :content-style="{ whiteSpace: 'normal', maxWidth: '280px' }"
        />
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'favorite' }"
        @click="activeTab = 'favorite'"
      >
        我的收藏 ({{ favoriteRecords.length }})
        <Tooltip content="最多收藏 50 条记录，满额后需删除旧记录才能继续添加" />
      </button>
    </div>

    <div class="panel-content">
      <!-- 历史记录列表 -->
      <div v-if="activeTab === 'history'" class="record-list">
        <div v-if="historyRecords.length === 0" class="empty-state">
          <p>暂无历史记录</p>
          <p class="hint">
            格式化的 JSON 数据会自动保存在这里
          </p>
        </div>
        <div
          v-for="record in historyRecords"
          :key="record.id"
          v-memo="[record.name, record.preview, record.createdAt, record.lastUsedAt, record.useCount, record.dataSize]"
          class="record-item"
        >
          <div class="record-header">
            <span v-if="record.name" class="record-name">{{ record.name }}</span>
            <span v-else class="record-name unnamed">未命名记录</span>
            <Tooltip :content="`创建于：${formatFullTime(record.createdAt)}`">
              <span class="record-created-time">
                {{ formatCreatedTime(record.createdAt) }}
              </span>
            </Tooltip>
          </div>
          <div class="record-preview">
            {{ record.preview }}
          </div>
          <div class="record-meta">
            <Tooltip :content="`最后一次使用：${formatFullTime(record.lastUsedAt)}`">
              <span class="record-time">
                {{ formatTime(record.lastUsedAt) }}
              </span>
            </Tooltip>
            <div class="record-meta-right">
              <Tooltip :content="`累计使用 ${record.useCount} 次`">
                <span class="record-count">
                  {{ record.useCount }} 次
                </span>
              </Tooltip>
              <Tooltip :content="`数据大小：${record.dataSize} 字节`">
                <span class="record-size">
                  {{ formatSize(record.dataSize) }}
                </span>
              </Tooltip>
            </div>
          </div>
          <div class="record-actions">
            <button class="btn" @click.stop="handleRestoreHistory(record)">
              恢复
            </button>
            <button class="btn" @click.stop="handleDeleteHistory(record.id)">
              删除
            </button>
          </div>
        </div>
      </div>

      <!-- 收藏列表 -->
      <div v-if="activeTab === 'favorite'" class="record-list">
        <div v-if="favoriteRecords.length === 0" class="empty-state">
          <p>暂无收藏记录</p>
          <p class="hint">
            点击 ⭐ 按钮收藏重要的 JSON 数据
          </p>
        </div>
        <div
          v-for="record in favoriteRecords"
          :key="record.id"
          v-memo="[record.name, record.preview, record.createdAt, record.lastUsedAt, record.useCount, record.dataSize]"
          class="record-item favorite-item"
        >
          <div class="record-header">
            <div class="record-name-wrapper">
              <span class="status-icon">🏷️</span>
              <EditableLabel
                :model-value="record.name"
                :min-width="60"
                :max-width="180"
                @update:model-value="handleRenameFavorite(record, $event)"
              />
            </div>
            <Tooltip :content="`收藏于：${formatFullTime(record.createdAt)}`">
              <span class="record-created-time">
                {{ formatCreatedTime(record.createdAt) }}
              </span>
            </Tooltip>
          </div>
          <div class="record-preview">
            {{ record.preview }}
          </div>
          <div class="record-meta">
            <Tooltip :content="`最后一次使用：${formatFullTime(record.lastUsedAt)}`">
              <span class="record-time">
                {{ formatTime(record.lastUsedAt) }}
              </span>
            </Tooltip>
            <div class="record-meta-right">
              <Tooltip :content="`累计使用 ${record.useCount} 次`">
                <span class="record-count">
                  {{ record.useCount }} 次
                </span>
              </Tooltip>
              <Tooltip :content="`数据大小：${record.dataSize} 字节`">
                <span class="record-size">
                  {{ formatSize(record.dataSize) }}
                </span>
              </Tooltip>
            </div>
          </div>
          <div class="record-actions">
            <button class="btn" @click.stop="handleRestoreFavorite(record)">
              恢复
            </button>
            <button class="btn" @click.stop="handleDeleteFavorite(record.id)">
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useJsonStore } from '../../stores/jsonStore';
import Tooltip from '../../components/Tooltip/index.vue';
import EditableLabel from '../../components/EditableLabel/index.vue';
import type { HistoryRecord, FavoriteRecord } from './types';

defineOptions({
  name: 'HistoryPanel'
});

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
  restore: [data: string, contentHash: string, name: string];
}>();

const jsonStore = useJsonStore();
const activeTab = ref<'history' | 'favorite'>('history');

const historyRecords = computed(() => jsonStore.historyRecords);
const favoriteRecords = computed(() => jsonStore.favoriteRecords);

const handleRestoreHistory = (record: HistoryRecord): void => {
  emit('restore', record.data, record.contentHash, record.name || '未命名记录');
  emit('close');
};

const handleRestoreFavorite = (record: FavoriteRecord): void => {
  emit('restore', record.data, record.contentHash, record.name);
  emit('close');
};

const handleRenameFavorite = (record: FavoriteRecord, newName: string): void => {
  if (newName && newName.trim() && newName.trim() !== record.name) {
    jsonStore.renameFavorite(record.id, newName.trim());
  }
};

const handleDeleteHistory = (id: string): void => {
  if (confirm('确定要删除这条历史记录吗？')) {
    jsonStore.removeHistoryRecord(id);
  }
};

const handleDeleteFavorite = (id: string): void => {
  if (confirm('确定要删除这条收藏记录吗？')) {
    jsonStore.removeFavorite(id);
  }
};

const formatFullTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

const formatCreatedTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();

  const getYMD = (d: Date) => ({
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate()
  });

  const recordYMD = getYMD(date);
  const todayYMD = getYMD(now);

  const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

  if (recordYMD.year === todayYMD.year && 
      recordYMD.month === todayYMD.month && 
      recordYMD.day === todayYMD.day) {
    return timeStr;
  } else if (recordYMD.year === todayYMD.year) {
    return `${recordYMD.month}-${String(recordYMD.day).padStart(2, '0')} ${timeStr}`;
  } else {
    return `${recordYMD.year}-${String(recordYMD.month).padStart(2, '0')}-${String(recordYMD.day).padStart(2, '0')}`;
  }
};

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();

  const getYMD = (d: Date) => ({
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate()
  });

  const recordYMD = getYMD(date);
  const todayYMD = getYMD(now);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayYMD = getYMD(yesterday);

  const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;

  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekDay = weekDays[date.getDay()];

  if (recordYMD.year === todayYMD.year && 
      recordYMD.month === todayYMD.month && 
      recordYMD.day === todayYMD.day) {
    return timeStr;
  } else if (recordYMD.year === yesterdayYMD.year && 
             recordYMD.month === yesterdayYMD.month && 
             recordYMD.day === yesterdayYMD.day) {
    return `昨天 ${timeStr}`;
  } else {
    const dateStr = `${recordYMD.year}-${String(recordYMD.month).padStart(2, '0')}-${String(recordYMD.day).padStart(2, '0')}`;
    return `${weekDay} ${dateStr} ${timeStr}`;
  }
};

const formatSize = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  } else if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  } else {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
};
</script>

<style lang="scss">
@use './HistoryPanel' as *;
</style>
