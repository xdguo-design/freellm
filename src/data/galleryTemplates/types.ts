export type SjAisleKey =
  | 'featured'
  | 'life-personal'
  | 'student-career'
  | 'family-k9'
  | 'business'
  | 'ecommerce'
  | 'medical'
  | 'dashboard'
  | 'industrial'
  | 'northeast-agri'
  | 'local-livelihood'
  | '3d-event';

export type LiveDemoKind =
  | 'wedding-invite'
  | 'restaurant-order'
  | 'event-invite'
  | 'personal-reading'
  | 'personal-homepage'
  | 'personal-resume'
  | 'kids-desktop'
  | 'english-reader'
  | 'error-notebook'
  | 'kids-quiz'
  | 'study-planner'
  | 'science-lab'
  | 'drink-menu'
  | 'qr-tree'
  | 'clothing-rack'
  | 'advent-calendar'
  | 'quote-calc'
  | 'smart-dashboard'
  | 'ontology-monitor'
  | 'device-inspect'
  | 'pediatric-clinic'
  | 'internet-hospital'
  | 'corvid-camera'
  | 'standup-comedian'
  | 'terminal-resume'
  | 'editorial-bio'
  | 'podcast-talkshow'
  | 'zine-cv'
  | 'creator-presskit'
  | 'bento-product-hall'
  | 'cad-3d-viewer'
  | '3d-fashion'
  | '3d-car'
  | '3d-house'
  | 'creator-comic-studio'
  | 'creator-ai-music-lab';

export interface SjTemplate {
  id: string;
  recipeThemeId: string;
  shortTitle: string;
  title: string;
  cat: string;
  aisle: Exclude<SjAisleKey, 'featured'>;
  /** 次级专区：同一模板同时出现在另一个分类（如大学生求职专区复用已有简历模板） */
  extraAisles?: Array<Exclude<SjAisleKey, 'featured'>>;
  /** Curated 12 templates shown on the default homepage view */
  featured?: boolean;
  style: string;
  img: string;
  secondaryImgs: string[];
  tags: string[];
  featuredBadge?: '编辑精选' | '新';
  /** ISO launch date (YYYY-MM-DD). Templates launched within 7 days automatically show NEW. */
  publishedAt?: string;
  gradeStage?: string;
  liveDemoKind?: LiveDemoKind;
  /** 站长自研产品：动态封面 + 专属图标 + 详情页产品说明（不挂外链） */
  ownProductIcon?: 'ai-assistant' | 'ehr' | 'appointment' | 'internet-hospital';
  privacy: string;
  deploy: string;
  effectsCount: number;
  sceneLabel: string;
  featureLabel: string;
  prompt: string;
  recommendedSkills: string[];
  defaultColors: {
    bg: string;
    surface: string;
    accent: string;
    label: string;
  };
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/** Returns true strictly when a template's publishedAt date is within the past 7 days. */
export function isTemplateNew(tpl: Pick<SjTemplate, 'publishedAt'>, nowMs = Date.now()): boolean {
  if (!tpl.publishedAt) return false;
  const ts = Date.parse(tpl.publishedAt);
  if (Number.isNaN(ts)) return false;
  const age = nowMs - ts;
  return age >= -24 * 60 * 60 * 1000 && age <= SEVEN_DAYS_MS;
}
