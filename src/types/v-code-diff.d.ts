import { DefineComponent } from 'vue';

declare module 'v-code-diff' {
  export interface StatSlotProps {
    stat: {
      additionsNum: number;
      deletionsNum: number;
    };
  }

  export interface CodeDiffProps {
    oldString?: string;
    newString?: string;
    language?: string;
    outputFormat?: 'side-by-side' | 'line-by-line';
    theme?: 'light' | 'dark';
    context?: number;
    diffStyle?: 'word' | 'char';
    maxHeight?: string;
  }

  export const CodeDiff: DefineComponent<CodeDiffProps, {}, {}, {}, {}, {
    stat?: (props: StatSlotProps) => any;
  }>;

  export default CodeDiff;
}
