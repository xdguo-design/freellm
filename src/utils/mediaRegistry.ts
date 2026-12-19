export const BESPOKE_IMAGES = {
  geminiSeries: '/src/assets/images/home_gemini_shield_1797573637874.jpg',
  modelBench: '/src/assets/images/home_model_benchmark_1797573637058.jpg',
  skillRipple: '/src/assets/images/home_skill_motion_1797573636285.jpg',
  ontologyBridge: '/src/assets/images/home_ontology_bridge_1797573635001.jpg',
  ragHybrid: '/src/assets/images/home_hybrid_rag_1797573634519.jpg',
  vpsGateway: '/src/assets/images/home_vps_gateway_1797573634820.jpg',
  med01StaticRdf: '/src/assets/images/med_01_static_rdf_1797558329154.jpg',
  med02SynonymDisambig: '/src/assets/images/med_02_synonym_disambiguation_1797558328367.jpg',
  med03RuntimeOntology: '/src/assets/images/med_03_runtime_ontology_1797558327869.jpg',
  med04AgentSafety: '/src/assets/images/med_04_agent_safety_loop_1797558333050.jpg',
} as const;

export const SKILL_SHOWCASE_IMAGES = {
  crystalRefraction: '/src/assets/images/skill_crystal_refraction_1797580475065.jpg',
  cyberStage: '/src/assets/images/skill_cyber_keynote_stage_1797580474194.jpg',
  wireframeBefore: '/src/assets/images/skill_wireframe_before_1797580475211.jpg',
  luminousAfter: '/src/assets/images/skill_luminous_after_1797580476047.jpg',
  obsidianTitanium: '/src/assets/images/skill_obsidian_titanium_1797580546563.jpg',
  biolumLiquid: '/src/assets/images/skill_bioluminescent_liquid_1797580546035.jpg',
  editorialSealDesk: '/src/assets/images/skill_editorial_seal_desk_1797580546325.jpg',
  neonRackMatrix: '/src/assets/images/skill_neon_rack_matrix_1797580547303.jpg',
  winterIceFrost: '/src/assets/images/skill_winter_ice_frost_1797580582273.jpg',
  alpineTwilightDock: '/src/assets/images/skill_alpine_twilight_dock_1797580584361.jpg',
} as const;

export const COVER_LEGACY_IMAGES = {
  geminiPrism: '/src/assets/images/cover_gemini_series_1797399016932.jpg',
  modelMicrometer: '/src/assets/images/cover_model_bench_1797399017215.jpg',
  ontologyStudio: '/src/assets/images/cover_ontology_bridge_1797399018106.jpg',
  ragStudio: '/src/assets/images/cover_rag_hybrid_1797399022912.jpg',
  skillRippleDesk: '/src/assets/images/cover_skill_ripple_1797399020754.jpg',
  vpsArm64: '/src/assets/images/cover_vps_gateway_1797399023237.jpg',
} as const;

export type EditorialMotif =
  | 'prism'
  | 'ripple'
  | 'graph'
  | 'lattice'
  | 'waveform'
  | 'terminal'
  | 'strata'
  | 'compass'
  | 'matrix'
  | 'orbit'
  | 'circuit'
  | 'arch';

export interface EditorialArtSpec {
  kind: 'editorial-art';
  motif: EditorialMotif;
  paletteIndex: number;
  seed: number;
  accentLabel: string;
  codeMark: string;
}

export interface PhotoCoverSpec {
  kind: 'photo';
  src: string;
  fallbackArt: EditorialArtSpec;
}

export type AssignedCover = PhotoCoverSpec | EditorialArtSpec;

const ALL_MOTIFS: EditorialMotif[] = [
  'prism',
  'ripple',
  'graph',
  'lattice',
  'waveform',
  'terminal',
  'strata',
  'compass',
  'matrix',
  'orbit',
  'circuit',
  'arch',
];

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function inferPreferredMotif(text: string): EditorialMotif | null {
  const lower = text.toLowerCase();
  if (/波纹|ripple|动效|shader|视觉|美化|aurora|极光|流光|beam|spotlight|玻璃|glass|dock|解码|scramble/.test(lower)) return 'ripple';
  if (/本体|ontology|owl|rdf|映射|桥接|图谱|三元组|同义词|消歧|护胃|罗氏芬|skos/.test(lower)) return 'graph';
  if (/rag|检索|向量|记忆|memory|知识|运行态/.test(lower)) return 'strata';
  if (/shacl|医疗|医嘱|处方|闭环|双签|guardrail/.test(lower)) return 'compass';
  if (/编排|dag|orca|dify|workflow|多代理|swarm|蜂群|粒子|constellation/.test(lower)) return 'lattice';
  if (/gemini\s*4|hydrogen|carbon|neon|思考预算|多模态|对比|横评|风控|短信/.test(lower)) return 'prism';
  if (/cli|终端|codex|claude|command|bash|gemini|api\s*key/.test(lower)) return 'terminal';
  if (/模型|评测|benchmark|token|api|延迟|ttft|deepseek|qwen|glm|llama|intern/.test(lower)) return 'waveform';
  if (/vps|路由|网络|cn2|as9929|网关|rk3588|硬件/.test(lower)) return 'circuit';
  if (/prompt|写作|文档|docx|pdf|context-mode|压缩/.test(lower)) return 'arch';
  return null;
}

export function buildEditorialArt(
  id: string,
  title: string,
  accentLabel: string,
  usedSignatures: Set<string>
): EditorialArtSpec {
  const seed = stableHash(`${id}::${title}`);
  const preferred = inferPreferredMotif(`${title} ${accentLabel}`);
  const startIdx = preferred ? ALL_MOTIFS.indexOf(preferred) : seed % ALL_MOTIFS.length;

  let chosenMotif: EditorialMotif = ALL_MOTIFS[startIdx];
  let chosenPalette = seed % 8;

  // Guarantee zero identical (motif, paletteIndex) pair on the same screen
  for (let attempt = 0; attempt < ALL_MOTIFS.length * 8; attempt++) {
    const m = ALL_MOTIFS[(startIdx + attempt) % ALL_MOTIFS.length];
    const p = (seed + attempt) % 8;
    const sig = `${m}:${p}`;
    if (!usedSignatures.has(sig)) {
      chosenMotif = m;
      chosenPalette = p;
      usedSignatures.add(sig);
      break;
    }
  }

  const codeMark = `FIG.${String((seed % 89) + 10)}`;

  return {
    kind: 'editorial-art',
    motif: chosenMotif,
    paletteIndex: chosenPalette,
    seed,
    accentLabel: accentLabel.slice(0, 22),
    codeMark,
  };
}

export interface CoverAssignableItem {
  id: string;
  title: string;
  coverImage?: string;
  sourceAccount?: string;
  categoryLabel?: string;
}

/**
 * Guarantees every item in a list receives a visually unique cover:
 * 1. Real content cover images (e.g. user's mmbiz.qpic.cn) are prioritized first (deduplicated).
 * 2. Optional preferred bespoke photos are used at most ONCE per list.
 * 3. Remaining items receive mathematically unique, topic-matched EditorialArtSpec visuals.
 */
export function assignUniqueCovers<T extends CoverAssignableItem>(
  items: T[],
  preferredPhotos: Record<string, string> = {}
): Map<string, AssignedCover> {
  const result = new Map<string, AssignedCover>();
  const usedPhotoUrls = new Set<string>();
  const usedArtSignatures = new Set<string>();

  for (const item of items) {
    const label = item.categoryLabel || item.sourceAccount || 'FreeLLM 原创';
    const fallbackArt = buildEditorialArt(item.id, item.title, label, usedArtSignatures);

    const directImg = (item.coverImage || '').trim();
    if (directImg && !usedPhotoUrls.has(directImg)) {
      usedPhotoUrls.add(directImg);
      result.set(item.id, {
        kind: 'photo',
        src: directImg,
        fallbackArt,
      });
      continue;
    }

    const preferredImg = preferredPhotos[item.id];
    if (preferredImg && !usedPhotoUrls.has(preferredImg)) {
      usedPhotoUrls.add(preferredImg);
      result.set(item.id, {
        kind: 'photo',
        src: preferredImg,
        fallbackArt,
      });
      continue;
    }

    result.set(item.id, fallbackArt);
  }

  return result;
}
