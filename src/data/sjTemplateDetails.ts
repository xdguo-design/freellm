import type { SjTemplate } from './sjGalleryData';
import { getThemeById } from './themeUniverse';
import {
  DEFAULT_EXTRA_PALETTES,
  type SjTemplateDetail,
  type SjTemplateHighlight,
  type SjTemplatePalette,
} from './templateDetails/types';
import { DETAILS_OWN_AND_MEDICAL } from './templateDetails/ownAndMedical';
import { DETAILS_CREATIVE_AND_EVENTS } from './templateDetails/creativeAndEvents';
import { DETAILS_FOOD_AND_DINING } from './templateDetails/foodAndDining';
import { DETAILS_PERSONAL_RESUMES } from './templateDetails/personalResumes';
import { DETAILS_FAMILY_AND_EDU } from './templateDetails/familyAndEdu';
import { DETAILS_ECOMMERCE_AND_LAUNCH } from './templateDetails/ecommerceAndLaunch';
import { DETAILS_INDUSTRIAL_AND_IOT } from './templateDetails/industrialAndIot';
import { DETAILS_LOCAL_AND_SMB } from './templateDetails/localAndSmb';
import { DETAILS_MAKER_WORKSHOPS } from './templateDetails/makerWorkshops';
import { DETAILS_NORTHEAST_AGRI } from './templateDetails/northeastAgri';
import { DETAILS_NORTHEAST_AGRI_EXTRA } from './templateDetails/northeastAgriExtra';
import { DETAILS_LOCAL_LIVELIHOOD } from './templateDetails/localLivelihood';
import { DETAILS_LOCAL_LIVELIHOOD_EXTRA } from './templateDetails/localLivelihoodExtra';
import { DETAILS_PREMIUM_LIFE } from './templateDetails/premiumLife';
import { DETAILS_STUDENT_CAREER } from './templateDetails/studentCareer';
import { enrichTemplateDetail } from './templateDetails/webNativeEnricher';

export type { SjTemplateDetail, SjTemplateHighlight, SjTemplatePalette };

export const CURATED_DETAILS: Record<string, Partial<SjTemplateDetail>> = {
  ...DETAILS_OWN_AND_MEDICAL,
  ...DETAILS_CREATIVE_AND_EVENTS,
  ...DETAILS_FOOD_AND_DINING,
  ...DETAILS_PERSONAL_RESUMES,
  ...DETAILS_FAMILY_AND_EDU,
  ...DETAILS_ECOMMERCE_AND_LAUNCH,
  ...DETAILS_INDUSTRIAL_AND_IOT,
  ...DETAILS_LOCAL_AND_SMB,
  ...DETAILS_MAKER_WORKSHOPS,
  ...DETAILS_NORTHEAST_AGRI,
  ...DETAILS_NORTHEAST_AGRI_EXTRA,
  ...DETAILS_LOCAL_LIVELIHOOD,
  ...DETAILS_LOCAL_LIVELIHOOD_EXTRA,
  ...DETAILS_PREMIUM_LIFE,
  ...DETAILS_STUDENT_CAREER,
};

export function getTemplateDetail(tpl: SjTemplate): SjTemplateDetail {
  const custom = CURATED_DETAILS[tpl.id];
  // Align modal palettes 1:1 with the template's recipeThemeId palettes so paletteIdx never drifts when entering the Takeoff Pack
  const themePalettes = getThemeById(tpl.recipeThemeId).palettes;
  const paletteList: SjTemplatePalette[] =
    themePalettes.length > 0
      ? themePalettes.map((p) => ({ label: p.label, bg: p.bg, accent: p.accent }))
      : [
          {
            label: tpl.defaultColors.label,
            bg: tpl.defaultColors.bg,
            accent: tpl.defaultColors.accent,
          },
          ...DEFAULT_EXTRA_PALETTES.slice(0, 2),
        ];

  const sanitizeHighlights = (items: SjTemplateHighlight[]): SjTemplateHighlight[] =>
    items.map((hl) => {
      if (hl.previewIndex !== undefined && !tpl.secondaryImgs[hl.previewIndex]) {
        const { previewIndex: _dropIdx, caption: _dropCaption, ...rest } = hl;
        return rest;
      }
      return hl;
    });

  if (custom) {
    return enrichTemplateDetail(tpl, {
      curator: custom.curator || 'FreeLLM 编辑部',
      curatorInitial: custom.curatorInitial || 'F',
      curatorColor: custom.curatorColor || tpl.defaultColors.accent,
      categoryLabel: custom.categoryLabel || tpl.style,
      headline: custom.headline || tpl.title,
      tagline: custom.tagline || tpl.featureLabel,
      issueNo: custom.issueNo,
      readTime: custom.readTime,
      pullQuote: custom.pullQuote,
      creatorNotes: custom.creatorNotes || [],
      highlights: sanitizeHighlights(custom.highlights || []),
      designDetails: custom.designDetails,
      beyondPaper: custom.beyondPaper,
      shareKit: custom.shareKit,
      interactiveWidget: custom.interactiveWidget,
      pitfalls: custom.pitfalls,
      designDna: custom.designDna,
      pageModules: custom.pageModules || ['首屏视觉区', '核心内容卡片', '交互筛选', '底部联系'],
      audience: custom.audience || tpl.sceneLabel,
      estimatedTime: custom.estimatedTime || '按实际资料与模块数而定',
      palettes: paletteList,
    });
  }

  return enrichTemplateDetail(tpl, {
    curator: 'FreeLLM 精选',
    curatorInitial: 'F',
    curatorColor: tpl.defaultColors.accent,
    categoryLabel: tpl.sceneLabel,
    headline: tpl.title,
    tagline: `${tpl.featureLabel}，零门槛套用并可自由换色微调。`,
    creatorNotes: [
      `这套「${tpl.title}」围绕 ${tpl.sceneLabel} 设计，采用 ${tpl.style} 视觉气质，控制信息密度并放大核心图文比例，打开页面就能立刻看懂主题。`,
      `结构上已经提前预留移动端适配与留白呼吸感，无论发给客户、分享给家人还是自己长期维护，都不需要额外折腾复杂前端框架。`,
    ],
    highlights: sanitizeHighlights([
      {
        heading: '一眼看懂的结构与核心交互',
        body: `围绕「${tpl.featureLabel}」安排首屏重点与交互入口，访客在手机或电脑上都可以顺畅完成主要浏览与操作。`,
        caption: '图：配套版式细节与信息层级参考',
        previewIndex: 0,
      },
      {
        heading: `推荐搭配 ${tpl.deploy} 安心上线`,
        body: `当前预设隐私策略为「${tpl.privacy}」。导出 5 件套起飞包后，交给 Trae、Cursor 或 DeepSeek 即可一键生成完整可运行的网页。`,
        caption: '图：视觉氛围与延展模块参考',
        previewIndex: 1,
      },
    ]),
    pageModules: ['主题首屏视觉', tpl.featureLabel.split('+')[0]?.trim() || '核心内容展厅', tpl.featureLabel.split('+')[1]?.trim() || '互动筛选栏', '隐私与部署指引', '移动端自适应布局'],
    audience: tpl.sceneLabel,
    estimatedTime: '按实际资料与模块数而定',
    palettes: paletteList,
  });
}
