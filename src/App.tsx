import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { BRIEFS, type BriefItem, type PageId } from './data/portalData';
import { getNavConfig } from './data/navConfig';
import {
  auth,
  fetchAllLinksForAdmin,
  fetchPublishedLinks,
  fetchStaticWeChatLinks,
  isUserAdmin,
  type WeChatLinkEntry,
} from './lib/firebase';
import { BriefDrawer, PortalShell, SubscribeModal } from './components/PortalUI';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SecurityAlertBanner } from './components/SecurityAlertBanner';
import { I18nProvider, useI18n } from './contexts/I18nContext';
import { HomeView } from './views/HomeView';

const ModelsView = lazy(() => import('./views/ModelsView').then((m) => ({ default: m.ModelsView })));
const AgentsView = lazy(() => import('./views/AgentsView').then((m) => ({ default: m.AgentsView })));
const VpsView = lazy(() => import('./views/VpsView').then((m) => ({ default: m.VpsView })));
const SkillsView = lazy(() => import('./views/SkillsView').then((m) => ({ default: m.SkillsView })));
const OntologyView = lazy(() => import('./views/OntologyView').then((m) => ({ default: m.OntologyView })));

const TakeoffPackDrawer = lazy(() => import('./components/TakeoffPackDrawer').then((m) => ({ default: m.TakeoffPackDrawer })));
const CommunityInviteModal = lazy(() => import('./components/CommunityInviteModal').then((m) => ({ default: m.CommunityInviteModal })));
const WeChatPoolModal = lazy(() => import('./components/WeChatPoolModal').then((m) => ({ default: m.WeChatPoolModal })));
const WeChatStudioModal = lazy(() => import('./components/WeChatStudioModal').then((m) => ({ default: m.WeChatStudioModal })));
import { applyRouteSeoGeo } from './utils/seoGeo';
import {
  loadSavedRecipe,
  saveRecipeToStorage,
  type SiteRecipeState,
} from './utils/siteRecipe';

const VALID_PAGES: PageId[] = ['home', 'models', 'agents', 'vps', 'skills', 'ontology'];

function parseHashRoute(): { page: PageId; subMenu: string } {
  if (typeof window === 'undefined') {
    return { page: 'home', subMenu: getNavConfig('home').subMenus[0]?.id || '' };
  }
  const parts = window.location.hash.replace(/^#/, '').split('/').filter(Boolean);
  const rawPage = parts[0];
  const page: PageId = VALID_PAGES.includes(rawPage as PageId) ? (rawPage as PageId) : 'home';
  const cfg = getNavConfig(page);
  const rawSub = parts[1];
  const validSub = cfg.subMenus.some((s) => s.id === rawSub)
    ? rawSub
    : cfg.subMenus[0]?.id || '';
  return { page, subMenu: validSub };
}

function isAdminRouteTrigger(): boolean {
  if (typeof window === 'undefined') return false;
  const hashClean = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hashClean === 'admin' || hashClean.startsWith('admin/')) return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('admin') === '1';
}

function FreeLLMApp() {
  const { t } = useI18n();
  const initial = parseHashRoute();
  const [activePage, setActivePage] = useState<PageId>(initial.page);
  const [activeSubMenu, setActiveSubMenu] = useState<string>(initial.subMenu);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activeBriefId, setActiveBriefId] = useState<string | null>(null);
  const [customBrief, setCustomBrief] = useState<BriefItem | null>(null);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [poolOpen, setPoolOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState<boolean>(() => isAdminRouteTrigger());
  const [studioSeedBrief, setStudioSeedBrief] = useState<BriefItem | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [wechatLinks, setWechatLinks] = useState<WeChatLinkEntry[]>([]);
  const [recipe, setRecipe] = useState<SiteRecipeState>(() => loadSavedRecipe());
  const [recipeDrawerOpen, setRecipeDrawerOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [expandBuilderSignal, setExpandBuilderSignal] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    const hash = window.location.hash.toLowerCase();
    const hasRecipe = new URLSearchParams(window.location.search).has('recipe');
    return hash.includes('home/site-builder') || hasRecipe ? 1 : 0;
  });
  const [recipeRestoredNotice, setRecipeRestoredNotice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('recipe');
  });

  useEffect(() => {
    saveRecipeToStorage(recipe);
  }, [recipe]);

  useEffect(() => {
    if (!recipeRestoredNotice) return;
    const t = window.setTimeout(() => setRecipeRestoredNotice(false), 3800);
    return () => window.clearTimeout(t);
  }, [recipeRestoredNotice]);

  const toggleRecipeSkill = useCallback((slug: string) => {
    setRecipe((prev) => {
      const exists = prev.skillSlugs.includes(slug);
      const nextSlugs = exists
        ? prev.skillSlugs.filter((s) => s !== slug)
        : [...prev.skillSlugs, slug].slice(0, 8);
      return { ...prev, skillSlugs: nextSlugs };
    });
  }, []);

  const isAdmin = isUserAdmin(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    applyRouteSeoGeo(activePage);
  }, [activePage]);

  const refreshLinks = useCallback(async () => {
    const staticLinks = await fetchStaticWeChatLinks();
    try {
      const cloudLinks = isAdmin
        ? await fetchAllLinksForAdmin()
        : await fetchPublishedLinks();
      const seen = new Set(cloudLinks.map((c) => c.url));
      const merged = [...cloudLinks, ...staticLinks.filter((s) => !seen.has(s.url))];
      setWechatLinks(merged);
    } catch (err) {
      // Static fallback ensures pure static hosting always works
      console.warn('Using static wechat-links.json fallback:', err);
      setWechatLinks(staticLinks);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    refreshLinks();
  }, [authReady, refreshLinks]);

  useEffect(() => {
    const onHashChange = () => {
      if (isAdminRouteTrigger()) {
        setStudioSeedBrief(null);
        setPoolOpen(false);
        setStudioOpen(true);
        return;
      }
      const next = parseHashRoute();
      setActivePage((prev) => {
        if (prev !== next.page) {
          setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return next.page;
      });
      setActiveSubMenu(next.subMenu);
      if (window.location.hash.toLowerCase().includes('home/site-builder')) {
        setExpandBuilderSignal((n) => n + 1);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setStudioSeedBrief(null);
        setPoolOpen(false);
        setStudioOpen((prev) => !prev);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNavigate = (page: PageId, subMenu?: string, anchor?: string) => {
    const cfg = getNavConfig(page);
    const resolvedSub = subMenu || cfg.subMenus[0]?.id || '';
    const subItem = cfg.subMenus.find((s) => s.id === resolvedSub);
    const resolvedAnchor = anchor || (subMenu ? subItem?.anchor : undefined);

    setActivePage(page);
    setActiveSubMenu(resolvedSub);
    setSearchQuery('');
    if (page === 'home' && subMenu === 'site-builder') {
      setExpandBuilderSignal((n) => n + 1);
    }

    if (typeof window !== 'undefined') {
      const targetHash = subMenu ? `#${page}/${resolvedSub}` : `#${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      if (resolvedAnchor) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            const el = document.getElementById(resolvedAnchor);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              return;
            }
            window.scrollTo({ top: 0, behavior: 'auto' });
          }, 40);
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  };

  const openCustomBrief = (brief: BriefItem) => {
    setActiveBriefId(null);
    setCustomBrief(brief);
  };

  const openStaticBrief = (id: string) => {
    setCustomBrief(null);
    setActiveBriefId(id);
  };

  const openWeChatStudio = (brief: BriefItem | null = null) => {
    setActiveBriefId(null);
    setCustomBrief(null);
    setPoolOpen(false);
    setStudioSeedBrief(brief);
    setStudioOpen(true);
  };

  const closeAdminModals = () => {
    setStudioOpen(false);
    setPoolOpen(false);
    if (typeof window !== 'undefined' && isAdminRouteTrigger()) {
      window.history.replaceState(null, '', `#${activePage}`);
    }
  };

  const publishedLinks = wechatLinks.filter((l) => l.status === 'published');
  const activeBrief = customBrief || (activeBriefId ? BRIEFS[activeBriefId] ?? null : null);
  const adminPoolHandler = isAdmin ? () => setPoolOpen(true) : undefined;

  return (
    <PortalShell
      activePage={activePage}
      activeSubMenu={activeSubMenu}
      onNavigate={handleNavigate}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenSubscribe={() => setSubscribeOpen(true)}
      onOpenWeChatPool={adminPoolHandler}
      poolCount={publishedLinks.length}
      recipeCount={recipe.skillSlugs.length}
      onOpenRecipeDrawer={() => setRecipeDrawerOpen(true)}
      onOpenCommunity={() => setCommunityOpen(true)}
    >
      {recipeRestoredNotice && (
        <div
          role="status"
          className="motion-toast-in px-4 py-2.5 rounded-md bg-light-primary/10 border border-light-primary/35 text-light-primary font-label text-label-md flex items-center justify-between gap-2"
        >
          <span>
            {t(
              '已为你加载好友分享的 7 步建站方案，可直接修改或一键复制起飞包。',
              'Loaded a shared 7-step site recipe. Customize it freely or copy the starter pack.'
            )}
          </span>
          <button
            type="button"
            onClick={() => setRecipeRestoredNotice(false)}
            className="font-mono text-[11px] hover:underline whitespace-nowrap"
          >
            {t('知道了', 'Got it')}
          </button>
        </div>
      )}
      {(activePage === 'models' || activePage === 'agents') && (
        <SecurityAlertBanner page={activePage} />
      )}
      {activePage === 'home' && (
        <HomeView
          searchQuery={deferredSearchQuery}
          onClearSearch={() => setSearchQuery('')}
          activeSubMenu={activeSubMenu}
          onNavigate={handleNavigate}
          onOpenBrief={openStaticBrief}
          onOpenCustomBrief={openCustomBrief}
          wechatLinks={publishedLinks}
          onOpenPoolManager={adminPoolHandler}
          recipe={recipe}
          onRecipeChange={setRecipe}
          onToggleRecipeSkill={toggleRecipeSkill}
          onOpenRecipeDrawer={() => setRecipeDrawerOpen(true)}
          onOpenCommunity={() => setCommunityOpen(true)}
          expandBuilderSignal={expandBuilderSignal}
        />
      )}
      <Suspense
        fallback={
          <div
            role="status"
            className="py-16 text-center text-sm text-light-on-surface-variant font-label"
          >
            {t('正在加载模块…', 'Loading section…')}
          </div>
        }
      >
        {activePage === 'models' && (
          <ModelsView
            searchQuery={deferredSearchQuery}
            activeSubMenu={activeSubMenu}
            onOpenCustomBrief={openCustomBrief}
            wechatLinks={publishedLinks}
            onOpenPoolManager={adminPoolHandler}
          />
        )}
        {activePage === 'agents' && (
          <AgentsView
            searchQuery={deferredSearchQuery}
            activeSubMenu={activeSubMenu}
            onOpenBrief={openStaticBrief}
            onOpenCustomBrief={openCustomBrief}
            onNavigate={handleNavigate}
            wechatLinks={publishedLinks}
            onOpenPoolManager={adminPoolHandler}
          />
        )}
        {activePage === 'vps' && (
          <VpsView
            searchQuery={deferredSearchQuery}
            activeSubMenu={activeSubMenu}
            onOpenBrief={openStaticBrief}
            onOpenCustomBrief={openCustomBrief}
            wechatLinks={publishedLinks}
            onOpenPoolManager={adminPoolHandler}
          />
        )}
        {activePage === 'skills' && (
          <SkillsView
            searchQuery={deferredSearchQuery}
            activeSubMenu={activeSubMenu}
            onOpenBrief={openStaticBrief}
            onOpenCustomBrief={openCustomBrief}
            wechatLinks={publishedLinks}
            onOpenPoolManager={adminPoolHandler}
            selectedSkillSlugs={recipe.skillSlugs}
            onToggleRecipeSkill={toggleRecipeSkill}
            onOpenRecipeDrawer={() => setRecipeDrawerOpen(true)}
          />
        )}
        {activePage === 'ontology' && (
          <OntologyView
            searchQuery={deferredSearchQuery}
            activeSubMenu={activeSubMenu}
            onOpenBrief={openStaticBrief}
            onOpenCustomBrief={openCustomBrief}
            wechatLinks={publishedLinks}
            onOpenPoolManager={adminPoolHandler}
          />
        )}
      </Suspense>

      <BriefDrawer
        brief={activeBrief}
        onClose={() => {
          setActiveBriefId(null);
          setCustomBrief(null);
        }}
        onGenerateWeChat={isAdmin ? (b) => openWeChatStudio(b) : undefined}
      />
      <Suspense fallback={null}>
        {recipeDrawerOpen && (
          <TakeoffPackDrawer
            open={recipeDrawerOpen}
            recipe={recipe}
            onChangeRecipe={setRecipe}
            onClose={() => setRecipeDrawerOpen(false)}
            onNavigate={handleNavigate}
            onRemoveSkill={toggleRecipeSkill}
            onOpenCommunity={() => {
              setRecipeDrawerOpen(false);
              setCommunityOpen(true);
            }}
          />
        )}
        {communityOpen && (
          <CommunityInviteModal
            open={communityOpen}
            recipe={recipe}
            onClose={() => setCommunityOpen(false)}
          />
        )}
      </Suspense>
      <SubscribeModal open={subscribeOpen} onClose={() => setSubscribeOpen(false)} />
      <Suspense fallback={null}>
        {poolOpen && (
          <WeChatPoolModal
            open={poolOpen}
            onClose={closeAdminModals}
            user={user}
            links={wechatLinks}
            onRefreshLinks={refreshLinks}
            onOpenStudio={() => openWeChatStudio(null)}
          />
        )}
        {studioOpen && (
          <WeChatStudioModal
            open={studioOpen}
            onClose={closeAdminModals}
            user={user}
            seedBrief={studioSeedBrief}
            defaultChannel={activePage}
            existingLinks={wechatLinks}
            onRefreshLinks={refreshLinks}
            onNavigate={handleNavigate}
            onOpenPoolManager={() => {
              setStudioOpen(false);
              setPoolOpen(true);
            }}
          />
        )}
      </Suspense>
    </PortalShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <FreeLLMApp />
      </I18nProvider>
    </ErrorBoundary>
  );
}
