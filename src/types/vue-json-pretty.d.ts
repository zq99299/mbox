// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

import { DefineComponent, VNodeProps, AllowedComponentProps, ComponentCustomProps, VNode } from 'vue';

declare module '@zhuqiang/vue-json-pretty' {
  export interface JsonNode {
    path: string;
    key?: string;
    content: unknown;
    type?: string;
  }

  export interface TreeExposeMethods {
    expandAll: (path?: string, depth?: number, cascade?: boolean) => void;
    collapseAll: (path?: string, depth?: number, cascade?: boolean) => void;
    getChildrenPaths: (path: string, depth?: number, cascade?: boolean) => string[];
    search: (options: SearchOptions) => SearchResult[];
    clearSearch: () => void;
    scrollToResult: (result: SearchResult) => void;
    scrollToNextResult: () => SearchResult | null;
    scrollToPrevResult: () => SearchResult | null;
    startEdit: (path: string) => void;
    stopEdit: () => void;
    updateValue: (path: string, value: unknown) => void;
    readonly currentResultIndex: number;
    readonly searchResults: SearchResult[];
  }

  export interface SearchResult {
    path: string;
    nodeIndex: number;
    matchType: 'key' | 'value' | 'path';
    content: string;
    level: number;
  }

  export interface SearchOptions {
    keyword: string;
    caseSensitive?: boolean;
    regex?: boolean;
    searchIn?: ('key' | 'value' | 'path')[];
  }

  export interface JsonPrettyProps {
    data: unknown;
    indent?: number;
    showLine?: boolean;
    showLineNumber?: boolean;
    showIcon?: boolean;
    showDoubleQuotes?: boolean;
    showLength?: boolean;
    deep?: number;
    collapsedNodeLength?: number;
    collapsedOnClickBrackets?: boolean;
    virtual?: boolean;
    height?: number;
    itemHeight?: number;
    dynamicHeight?: boolean;
    theme?: 'light' | 'dark';
    editable?: boolean;
    editableTrigger?: 'click' | 'dblclick' | 'custom';
    editableInput?: boolean;
    selectedValue?: string;
    selectableType?: 'single' | 'multiple';
    showSelectController?: boolean;
    searchKeyword?: string;
    searchCaseSensitive?: boolean;
    searchRegex?: boolean;
    highlightSearchResult?: boolean;
  }

  export interface JsonPrettySlots {
    renderNodeKey?: (props: { node: JsonNode; defaultKey: string; highlightText: (text: string) => (string | VNode)[] }) => any;
    renderNodeValue?: (props: { node: JsonNode; defaultValue: string; highlightText: (text: string) => (string | VNode)[] }) => any;
    renderNodeActions?: (props: {
      node: JsonNode;
      defaultActions: { copy: () => void };
      expandAll: (depth?: number, cascade?: boolean) => void;
      collapseAll: (depth?: number, cascade?: boolean) => void;
      expandFirstLevel: (cascade?: boolean) => void;
      collapseFirstLevel: (cascade?: boolean) => void;
      expandToLevel: (depth: number) => void;
      collapseToLevel: (depth: number) => void;
    }) => any;
  }

  export const VueJsonPretty: DefineComponent<
    JsonPrettyProps,
    {},
    {},
    {},
    {},
    JsonPrettySlots
  > & {
    new (): {
      $props: VNodeProps & AllowedComponentProps & ComponentCustomProps & JsonPrettyProps;
    } & TreeExposeMethods;
  };

  export default VueJsonPretty;
}

declare module 'vue-json-pretty' {
  export * from '@zhuqiang/vue-json-pretty';
  export { default } from '@zhuqiang/vue-json-pretty';
}
