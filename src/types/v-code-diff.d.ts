import { DefineComponent } from 'vue';

declare module 'v-code-diff' {
  export interface StatSlotProps {
    stat: {
      additionsNum: number;
      deletionsNum: number;
    };
  }

  export const CodeDiff: DefineComponent<{
    oldString?: string;
    newString?: string;
    language?: string;
    outputFormat?: 'side-by-side' | 'line-by-line';
    theme?: 'light' | 'dark';
    context?: number;
    diffStyle?: 'word' | 'char';
    maxHeight?: string;
  }, {}, {}, {}, {}, {
    stat?: (props: StatSlotProps) => any;
  }>;
}
