export interface SjTemplatePalette {
  label: string;
  bg: string;
  accent: string;
}

export interface SjTemplateHighlight {
  heading: string;
  body: string;
  caption?: string;
  /** Uses secondaryImgs[previewIndex] from the parent template */
  previewIndex?: number;
}

export interface SjTemplateDetail {
  curator: string;
  curatorInitial: string;
  curatorColor: string;
  categoryLabel: string;
  headline: string;
  tagline: string;
  creatorNotes: string[];
  highlights: SjTemplateHighlight[];
  pageModules: string[];
  audience: string;
  estimatedTime: string;
  palettes: SjTemplatePalette[];
}

export const DEFAULT_EXTRA_PALETTES: SjTemplatePalette[] = [
  { label: '晨雾钴蓝', bg: '#EDF3FC', accent: '#0037B0' },
  { label: '青瓷留白', bg: '#ECF5F3', accent: '#006A63' },
  { label: '暖纸陶棕', bg: '#F8F1E7', accent: '#9B5A3C' },
];
