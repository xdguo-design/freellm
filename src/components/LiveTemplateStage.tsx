import React, { lazy, Suspense } from 'react';
import type { LiveDemoKind, SjTemplate } from '../data/sjGalleryData';

const Cad3dViewerStage = lazy(() => import('./Cad3dViewerStage').then((m) => ({ default: m.Cad3dViewerStage })));
const Showcase3dFashion = lazy(() => import('./liveTemplateStage/Showcase3dFashion').then((m) => ({ default: m.Showcase3dFashion })));
const Showcase3dCar = lazy(() => import('./liveTemplateStage/Showcase3dCar').then((m) => ({ default: m.Showcase3dCar })));
const Showcase3dHouse = lazy(() => import('./liveTemplateStage/Showcase3dHouse').then((m) => ({ default: m.Showcase3dHouse })));
const CraftPotteryWheelDemo = lazy(() => import('./liveTemplateStage/HandcraftShopDemos').then((m) => ({ default: m.CraftPotteryWheelDemo })));
const CraftSugarPaintingDemo = lazy(() => import('./liveTemplateStage/HandcraftShopDemos').then((m) => ({ default: m.CraftSugarPaintingDemo })));

const STAGE_3D_FALLBACK = (
  <div className="w-full h-full flex items-center justify-center rounded-xl bg-slate-900/10 text-xs text-slate-500">
    正在加载 3D 展示台…
  </div>
);
import {
  WeddingInviteDemo,
  RestaurantOrderDemo,
  EventInviteDemo,
  PersonalReadingDemo,
  PersonalHomepageDemo,
  PersonalResumeDemo,
} from './liveTemplateStage/LifeEventDemos';
import {
  KidsDesktopDemo,
  EnglishReaderDemo,
  ErrorNotebookDemo,
  KidsQuizDemo,
  StudyPlannerDemo,
  ScienceLabDemo,
} from './liveTemplateStage/EducationDemos';
import {
  DrinkMenuDemo,
  QrTreeDemo,
  ClothingRackDemo,
  AdventCalendarDemo,
  QuoteCalcDemo,
} from './liveTemplateStage/BusinessAnd3dDemos';
import {
  SmartDashboardDemo,
  OntologyMonitorDemo,
  DeviceInspectDemo,
  PediatricClinicDemo,
  InternetHospitalDemo,
  CorvidCameraDemo,
} from './liveTemplateStage/IoTAndMedicalDemos';
import {
  StandupComedianDemo,
  PodcastTalkshowDemo,
  TerminalResumeDemo,
  EditorialBioDemo,
  ZineCvDemo,
  CreatorPresskitDemo,
  BentoProductHallDemo,
} from './liveTemplateStage/CreatorAndPortfolioDemos';

/**
 * Interactive mini-app preview rendered inside the left stage of TemplateDetailModal
 * so visitors can genuinely click, slide, toggle, and explore dynamic templates.
 */
export function LiveTemplateStage({
  template,
  deviceMode,
  accent,
}: {
  template: SjTemplate;
  deviceMode: 'desktop' | 'mobile';
  accent: string;
}) {
  const kind: LiveDemoKind | undefined = template.liveDemoKind;
  if (!kind) {
    // Graceful dynamic showcase shell for visual-only templates
    return (
      <div className="relative w-full h-full overflow-hidden rounded-xl bg-slate-900/5 group">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-[4500ms] ease-out group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent flex items-center justify-between gap-2 text-white">
          <span className="text-[11px] font-medium opacity-90 truncate">{template.featureLabel}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm whitespace-nowrap">
            {deviceMode === 'mobile' ? '手机视口' : '桌面视口'}
          </span>
        </div>
      </div>
    );
  }

  switch (kind) {
    case 'wedding-invite':
      return <WeddingInviteDemo deviceMode={deviceMode} />;
    case 'restaurant-order':
      return <RestaurantOrderDemo deviceMode={deviceMode} />;
    case 'event-invite':
      return <EventInviteDemo deviceMode={deviceMode} />;
    case 'personal-reading':
      return <PersonalReadingDemo deviceMode={deviceMode} />;
    case 'personal-homepage':
      return <PersonalHomepageDemo deviceMode={deviceMode} />;
    case 'personal-resume':
      return <PersonalResumeDemo deviceMode={deviceMode} />;
    case 'kids-desktop':
      return <KidsDesktopDemo deviceMode={deviceMode} />;
    case 'english-reader':
      return <EnglishReaderDemo deviceMode={deviceMode} />;
    case 'error-notebook':
      return <ErrorNotebookDemo deviceMode={deviceMode} accent={accent} />;
    case 'kids-quiz':
      return <KidsQuizDemo deviceMode={deviceMode} />;
    case 'study-planner':
      return <StudyPlannerDemo deviceMode={deviceMode} />;
    case 'science-lab':
      return <ScienceLabDemo deviceMode={deviceMode} />;
    case 'drink-menu':
      return <DrinkMenuDemo deviceMode={deviceMode} />;
    case 'qr-tree':
      return <QrTreeDemo />;
    case 'clothing-rack':
      return <ClothingRackDemo deviceMode={deviceMode} />;
    case 'advent-calendar':
      return <AdventCalendarDemo deviceMode={deviceMode} />;
    case 'quote-calc':
      return <QuoteCalcDemo deviceMode={deviceMode} accent={accent} />;
    case 'smart-dashboard':
      return <SmartDashboardDemo deviceMode={deviceMode} />;
    case 'ontology-monitor':
      return <OntologyMonitorDemo deviceMode={deviceMode} />;
    case 'device-inspect':
      return <DeviceInspectDemo deviceMode={deviceMode} accent={accent} />;
    case 'pediatric-clinic':
      return <PediatricClinicDemo deviceMode={deviceMode} />;
    case 'internet-hospital':
      return <InternetHospitalDemo deviceMode={deviceMode} />;
    case 'corvid-camera':
      return <CorvidCameraDemo deviceMode={deviceMode} />;
    case 'standup-comedian':
      return <StandupComedianDemo deviceMode={deviceMode} />;
    case 'podcast-talkshow':
      return <PodcastTalkshowDemo deviceMode={deviceMode} />;
    case 'terminal-resume':
      return <TerminalResumeDemo deviceMode={deviceMode} />;
    case 'editorial-bio':
      return <EditorialBioDemo deviceMode={deviceMode} />;
    case 'zine-cv':
      return <ZineCvDemo deviceMode={deviceMode} />;
    case 'creator-presskit':
      return <CreatorPresskitDemo deviceMode={deviceMode} />;
    case 'bento-product-hall':
      return <BentoProductHallDemo deviceMode={deviceMode} />;
    case 'cad-3d-viewer':
      return (
        <Suspense fallback={STAGE_3D_FALLBACK}>
          <Cad3dViewerStage deviceMode={deviceMode} accent={accent} />
        </Suspense>
      );
    case '3d-fashion':
      return (
        <Suspense fallback={STAGE_3D_FALLBACK}>
          <Showcase3dFashion />
        </Suspense>
      );
    case '3d-car':
      return (
        <Suspense fallback={STAGE_3D_FALLBACK}>
          <Showcase3dCar />
        </Suspense>
      );
    case '3d-house':
      return (
        <Suspense fallback={STAGE_3D_FALLBACK}>
          <Showcase3dHouse />
        </Suspense>
      );
    case 'craft-pottery-kiln':
      return (
        <Suspense fallback={STAGE_3D_FALLBACK}>
          <CraftPotteryWheelDemo deviceMode={deviceMode} />
        </Suspense>
      );
    case 'craft-sugar-painting':
      return (
        <Suspense fallback={STAGE_3D_FALLBACK}>
          <CraftSugarPaintingDemo deviceMode={deviceMode} />
        </Suspense>
      );
    default:
      return null;
  }
}
