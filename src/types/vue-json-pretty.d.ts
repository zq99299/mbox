import { DefineComponent, VNodeProps, AllowedComponentProps, ComponentCustomProps } from 'vue';

declare module '@zhuqiang/vue-json-pretty' {
  export interface JsonNode {
    path: string;
    key?: string;
    content: unknown;
    type?: string;
  }

  export interface TreeExposeMethods {
    expandAll: (path?: string, depth?: number) => void;
    collapseAll: (path?: string, depth?: number) => void;
    getChildrenPaths: (path: string, depth?: number) => string[];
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
    editableTrigger?: 'click' | 'dblclick';
    selectedValue?: string;
    selectableType?: 'single' | 'multiple';
    showSelectController?: boolean;
  }

  export interface JsonPrettySlots {
    renderNodeValue?: (props: { node: JsonNode; defaultValue: string }) => any;
    renderNodeActions?: (props: { node: JsonNode }) => any;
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
