import { DefineComponent } from 'vue';

declare module 'vue-json-pretty' {
  export interface JsonNode {
    path: string;
    key?: string;
    content: unknown;
    type?: string;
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

  export const VueJsonPretty: DefineComponent<JsonPrettyProps, {}, {}, {}, {}, {
    renderNodeValue?: (props: { node: JsonNode; defaultValue: string }) => any;
    renderNodeActions?: (props: { node: JsonNode }) => any;
  }>;

  export default VueJsonPretty;
}
