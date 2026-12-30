import React, { lazy, Suspense } from 'react';
import type { LiveDemoKind, SjTemplate } from '../data/sjGalleryData';

const Cad3dViewerStage = lazy(() => import('./Cad3dViewerStage').then((m) => ({ default: m.Cad3dViewerStage })));
const Showcase3dFashion = lazy(() => import('./liveTemplateStage/Showcase3dFashion').then((m) => ({ default: m.Showcase3dFashion })));
const Showcase3dCar = lazy(() => import('./liveTemplateStage/Showcase3dCar').then((m) => ({ default: m.Showcase3dCar })));
const Showcase3dHouse = lazy(() => import('./liveTemplateStage/Showcase3dHouse').then((m) => ({ default: m.Showcase3dHouse })));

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
import { GraduateResumeRunnerDemo } from './liveTemplateStage/GraduateResumeRunnerDemo';
import { InternResumeDemo } from './liveTemplateStage/InternResumeDemo';
import { SafetyInspectionDemo } from './liveTemplateStage/SafetyInspectionDemo';
import { DynamicMediaStage } from './DynamicMediaStage';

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
    return <DynamicMediaStage template={template} deviceMode={deviceMode} accent={accent} />;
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
      return <SafetyInspectionDemo deviceMode={deviceMode} accent={accent} />;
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
    case 'graduate-resume-runner':
      return <GraduateResumeRunnerDemo deviceMode={deviceMode} />;
    case 'intern-resume-site':
      return <InternResumeDemo deviceMode={deviceMode} />;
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
    default:
      return null;
  }
}
