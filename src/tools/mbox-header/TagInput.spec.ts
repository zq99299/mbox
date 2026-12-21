// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * TagInput 组件单元测试
 *
 * 建立组件测试范式：@vue/test-utils 挂载 + emitted 断言
 *
 * @module tools/mbox-header/TagInput.spec
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import TagInput from './TagInput.vue';

describe('TagInput', () => {
  it('回车提交输入值并清空草稿', async () => {
    const wrapper = mount(TagInput, { props: { values: ['a.com'] } });
    const input = wrapper.find('input');
    await input.setValue('b.com');
    await input.trigger('keydown.enter');
    expect(wrapper.emitted('add')).toEqual([['b.com']]);
    expect((input.element as HTMLInputElement).value).toBe('');
  });

  it('空输入不触发 add 事件', async () => {
    const wrapper = mount(TagInput, { props: { values: [] } });
    const input = wrapper.find('input');
    await input.setValue('   ');
    await input.trigger('keydown.enter');
    expect(wrapper.emitted('add')).toBeUndefined();
  });

  it('点击 × 移除对应标签', async () => {
    const wrapper = mount(TagInput, { props: { values: ['a.com', 'b.com'] } });
    await wrapper.findAll('.tag-input-remove')[0].trigger('click');
    expect(wrapper.emitted('remove')).toEqual([['a.com']]);
  });

  it('渲染已有标签', () => {
    const wrapper = mount(TagInput, { props: { values: ['a.com', 'b.com'] } });
    expect(wrapper.findAll('.tag-input-tag')).toHaveLength(2);
  });
});
