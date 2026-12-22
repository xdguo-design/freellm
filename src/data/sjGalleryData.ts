import { OWN_PRODUCT_TEMPLATES } from './ownProducts';
import type { SjTemplate } from './galleryTemplates/types';
import { TPL_PERSONAL_AND_CREATIVE } from './galleryTemplates/personalAndCreative';
import { TPL_FOOD_AND_DINING } from './galleryTemplates/foodAndDining';
import { TPL_LOCAL_AND_SMB } from './galleryTemplates/localAndSmb';
import { TPL_ECOMMERCE_AND_LAUNCH } from './galleryTemplates/ecommerceAndLaunch';
import { TPL_INDUSTRIAL_AND_MAKER } from './galleryTemplates/industrialAndMaker';
import { TPL_FAMILY_EDU_MEDICAL } from './galleryTemplates/familyEduMedical';
import { TPL_NORTHEAST_AGRI } from './galleryTemplates/northeastAgri';
import { TPL_NORTHEAST_AGRI_EXTRA } from './galleryTemplates/northeastAgriExtra';
import { TPL_LOCAL_LIVELIHOOD } from './galleryTemplates/localLivelihood';
import { TPL_LOCAL_LIVELIHOOD_EXTRA } from './galleryTemplates/localLivelihoodExtra';
import { TPL_ICE_SNOW } from './galleryTemplates/iceSnow';

export {
  isTemplateNew,
  type LiveDemoKind,
  type SjAisleKey,
  type SjTemplate,
} from './galleryTemplates/types';
export { SJ_HERO_IMAGES } from './galleryTemplates/heroImages';
export {
  SJ_EFFECTS,
  SJ_EFFECT_SLOTS,
  SJ_STYLE_OPTIONS,
  type SjEffectItem,
} from './galleryTemplates/stylesAndEffects';
export {
  SJ_MODEL_VOICES,
  SJ_RADAR_MODELS,
  SJ_RELAY_PROMPT,
  SJ_TUTORIAL_ARTICLES,
  SJ_TUTORIAL_TOOLS,
  type SjModelVoice,
  type SjRadarModel,
  type SjTutorialTool,
} from './galleryTemplates/radarAndTutorials';
export {
  SJ_DEPLOY_ARTICLES,
  SJ_DEPLOY_HOSTS,
  SJ_KB_ARTICLES,
  SJ_KB_TERMS,
  type SjDeployArticle,
  type SjDeployHost,
  type SjKbTerm,
} from './galleryTemplates/deployAndKb';

const SJ_TEMPLATES_ORDER = [
  'ice-harbin-palace',
  'ice-xuexiang-homestay',
  'agri-northeast-rice',
  'agri-changbai-specialty',
  'agri-grain-coop',
  'agri-winter-harvest',
  'agri-chagan-fish',
  'agri-yanbian-pickle',
  'agri-berry-honey',
  'agri-rural-homestay',
  'live-repair-craft',
  'live-home-repair',
  'live-banquet-booking',
  'live-afterschool-care',
  'live-village-bus-parcel',
  'live-market-stall',
  'live-community-canteen',
  'live-car-wash',
  'live-snack-cart',
  'live-fried-rice',
  'ws-business-ai-desk',
  'ws-office-daily-hub',
  'ws-teacher-ai-bench',
  'ws-dev-cyber-cockpit',
  'ws-creator-brutalist-os',
  'hp-graffiti-resume',
  'wedding-invite',
  'restaurant-order',
  'food-breakfast-shop',
  'food-flower-boutique',
  'food-bakery-cake',
  'food-western-bistro',
  'food-hotpot-night',
  'food-bbq-skewers',
  'food-wonton-noodle',
  'food-shaomai-steamer',
  'creator-link-bio',
  'indie-seo-blog',
  'local-booking-hub',
  'smb-standard-corp',
  'dtc-drone-store',
  'dtc-gaming-gear',
  'dtc-fashion-studio',
  'dtc-pet-supplies',
  'dtc-stationery-shop',
  'resource-nav-dir',
  'cnc-machine-tool',
  'laser-cutting-quote',
  'aerospace-satellite',
  'mining-dispatch',
  'maritime-ais-tracker',
  'smb-lead-landing',
  'property-service-hub',
  'property-campus-guide',
  'local-h5-campaign',
  'smb-content-seo',
  'smb-hiring-board',
  'edu-skill-tree-grid',
  'maker-3d-printer',
  'maker-desktop-cnc',
  'maker-laser-engraver',
  'maker-robot-arm',
  'maker-garage-lab',
  'event-invite',
  'personal-reading',
  'personal-homepage',
  'personal-resume',
  'standup-comedian',
  'podcast-talkshow',
  'terminal-resume',
  'editorial-bio',
  'zine-cv',
  'creator-presskit',
  'song-dynasty-garden',
  'polaroid-baby',
  'kids-game-desktop',
  'english-graded-reader',
  'smart-error-notebook',
  'kids-learning-quiz',
  'k9-study-planner',
  'junior-science-lab',
  'kids-picture-book',
  'hobby-english-club',
  'pediatric-clinic',
  'internet-hospital',
  'pet-hospital',
  'smart-city-dashboard',
  'ontology-device-monitor',
  'logistics-cold-chain',
  'smart-farm-iot',
  'smart-factory-iot',
  '3d-drink-menu',
  'pour-over-cafe',
  'home-renovation',
  'alpine-camp-booking',
  'nori-shopify',
  '3d-loose-thread',
  'b2b-quote-deal',
  'device-inspection',
  'cad-3d-viewer',
  'christmas-qr-tree',
  'advent-calendar',
  'corvid-m1',
  'keynote-event-page',
  '3d-modern-house',
  'pc-tower-launch',
  'dark-ai-saas',
  'retro-pixel-arcade',
  'swiss-arch-portfolio',
  'bento-product-hall',
  'arch-construction-corp',
  'pixel-pomodoro-island',
  'polaroid-travel-map',
  'bento-digital-store',
];

const SJ_TEMPLATES_UNORDERED: SjTemplate[] = [
  ...TPL_PERSONAL_AND_CREATIVE,
  ...TPL_FOOD_AND_DINING,
  ...TPL_LOCAL_AND_SMB,
  ...TPL_ECOMMERCE_AND_LAUNCH,
  ...TPL_INDUSTRIAL_AND_MAKER,
  ...TPL_FAMILY_EDU_MEDICAL,
  ...TPL_NORTHEAST_AGRI,
  ...TPL_NORTHEAST_AGRI_EXTRA,
  ...TPL_LOCAL_LIVELIHOOD,
  ...TPL_LOCAL_LIVELIHOOD_EXTRA,
  ...TPL_ICE_SNOW,
];

const SJ_TEMPLATES_BY_ID = new Map(SJ_TEMPLATES_UNORDERED.map((t) => [t.id, t]));
const SJ_TEMPLATES_BASE: SjTemplate[] = SJ_TEMPLATES_ORDER
  .map((id) => SJ_TEMPLATES_BY_ID.get(id))
  .filter((t): t is SjTemplate => Boolean(t));

export const SJ_TEMPLATES: SjTemplate[] = [...OWN_PRODUCT_TEMPLATES, ...SJ_TEMPLATES_BASE];
