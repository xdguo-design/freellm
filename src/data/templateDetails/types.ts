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

export interface SjTemplateDesignDetail {
  title: string;
  why: string;
}

export interface SjTemplateDesignDna {
  paletteInspiration: string;
  typographyRhythm: string;
  mobileFriendliness: string;
}

export interface SjBeyondPaperRow {
  dimension: string;
  paper: string;
  web: string;
}

export interface SjShareKit {
  hook: string;
  xiaohongshu: string;
  moments: string;
  videoScript: Array<{ time: string; beat: string; line: string }>;
  hashtags: string[];
}

export interface HighlightMinerWidgetConfig {
  kind: 'highlight-miner';
  title: string;
  subtitle: string;
  traits: Array<{ id: string; label: string; sentence: string }>;
  checklist: string[];
}

export interface AvailabilityBadgeWidgetConfig {
  kind: 'availability-badge';
  title: string;
  subtitle: string;
  comparePairs: Array<{ label: string; bland: string; vivid: string }>;
}

export interface SpeechTimerWidgetConfig {
  kind: 'speech-timer';
  title: string;
  subtitle: string;
  segments: Array<{ label: string; seconds: number }>;
  checklist: string[];
}

export interface ComboCalculatorWidgetConfig {
  kind: 'combo-calculator';
  title: string;
  subtitle: string;
  popcornOptions: Array<{ id: string; label: string; price: number }>;
  drinkOptions: Array<{ id: string; label: string; price: number }>;
  snackPrice: number;
  comboDiscount: number;
}

export interface ReadinessQuizWidgetConfig {
  kind: 'readiness-quiz';
  title: string;
  subtitle: string;
  items: string[];
  highNote: string;
  midNote: string;
  lowNote: string;
}

export interface NoticeCheckerWidgetConfig {
  kind: 'notice-checker';
  title: string;
  subtitle: string;
  items: string[];
  rawSample: string;
  structuredSample: string;
}

export interface ElderFontPreviewWidgetConfig {
  kind: 'elder-font-preview';
  title: string;
  subtitle: string;
  sampleText: string;
  sampleMeta: string;
  checklist: string[];
}

export interface RiceCalculatorWidgetConfig {
  kind: 'rice-calculator';
  title: string;
  subtitle: string;
  defaultUnitPricePerKg: number;
}

export interface SoakConverterWidgetConfig {
  kind: 'soak-converter';
  title: string;
  subtitle: string;
  items: Array<{
    id: string;
    label: string;
    ratio: number;
    waterTip: string;
    dishTip: string;
  }>;
}

export interface SampleChecklistWidgetConfig {
  kind: 'sample-checklist';
  title: string;
  subtitle: string;
  grains: Array<{ id: string; label: string; ratioHint: string }>;
}

export interface WebStoryBuilderWidgetConfig {
  kind: 'web-story-builder';
  title: string;
  subtitle: string;
  angles: Array<{ id: string; label: string; lead: string }>;
  comparePair: { label: string; paper: string; web: string };
  checklist: string[];
}

export type SjTemplateInteractiveWidget =
  | HighlightMinerWidgetConfig
  | AvailabilityBadgeWidgetConfig
  | SpeechTimerWidgetConfig
  | ComboCalculatorWidgetConfig
  | ReadinessQuizWidgetConfig
  | NoticeCheckerWidgetConfig
  | ElderFontPreviewWidgetConfig
  | RiceCalculatorWidgetConfig
  | SoakConverterWidgetConfig
  | SampleChecklistWidgetConfig
  | WebStoryBuilderWidgetConfig;

export interface SjTemplateDetail {
  curator: string;
  curatorInitial: string;
  curatorColor: string;
  categoryLabel: string;
  headline: string;
  tagline: string;
  issueNo?: string;
  readTime?: string;
  pullQuote?: string;
  creatorNotes: string[];
  highlights: SjTemplateHighlight[];
  designDetails?: SjTemplateDesignDetail[];
  beyondPaper?: SjBeyondPaperRow[];
  shareKit?: SjShareKit;
  interactiveWidget?: SjTemplateInteractiveWidget;
  pitfalls?: string[];
  designDna?: SjTemplateDesignDna;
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
