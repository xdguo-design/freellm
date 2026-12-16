import { useCallback, useEffect, useState } from 'react';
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
import { WeChatPoolModal } from './components/WeChatPoolModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './views/HomeView';
import { ModelsView } from './views/ModelsView';
import { AgentsView } from './views/AgentsView';
import { VpsView } from './views/VpsView';
import { SkillsView } from './views/SkillsView';
import { OntologyView } from './views/OntologyView';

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

function FreeLLMApp() {
  const initial = parseHashRoute();
  const [activePage, setActivePage] = useState<PageId>(initial.page);
  const [activeSubMenu, setActiveSubMenu] = useState<string>(initial.subMenu);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBriefId, setActiveBriefId] = useState<string | null>(null);
  const [customBrief, setCustomBrief] = useState<BriefItem | null>(null);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [poolOpen, setPoolOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [wechatLinks, setWechatLinks] = useState<WeChatLinkEntry[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const refreshLinks = useCallback(async () => {
    const staticLinks = await fetchStaticWeChatLinks();
    try {
      const cloudLinks = isUserAdmin(user)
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
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    refreshLinks();
  }, [authReady, refreshLinks]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setActivePage(next.page);
      setActiveSubMenu(next.subMenu);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (page: PageId, subMenu?: string, anchor?: string) => {
    const cfg = getNavConfig(page);
    const resolvedSub = subMenu || cfg.subMenus[0]?.id || '';
    const subItem = cfg.subMenus.find((s) => s.id === resolvedSub);
    const resolvedAnchor = anchor || (subMenu ? subItem?.anchor : undefined);

    setActivePage(page);
    setActiveSubMenu(resolvedSub);
    setSearchQuery('');

    if (typeof window !== 'undefined') {
      const targetHash = subMenu ? `#${page}/${resolvedSub}` : `#${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (resolvedAnchor) {
            const el = document.getElementById(resolvedAnchor);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              return;
            }
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 40);
      });
    }
  };

  const publishedLinks = wechatLinks.filter((l) => l.status === 'published');
  const activeBrief = customBrief || (activeBriefId ? BRIEFS[activeBriefId] ?? null : null);

  return (
    <PortalShell
      activePage={activePage}
      activeSubMenu={activeSubMenu}
      onNavigate={handleNavigate}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenSubscribe={() => setSubscribeOpen(true)}
      onOpenWeChatPool={() => setPoolOpen(true)}
      poolCount={publishedLinks.length}
    >
      {activePage === 'home' && (
        <HomeView
          searchQuery={searchQuery}
          activeSubMenu={activeSubMenu}
          onNavigate={handleNavigate}
          onOpenBrief={(id) => {
            setCustomBrief(null);
            setActiveBriefId(id);
          }}
          onOpenCustomBrief={(brief) => {
            setActiveBriefId(null);
            setCustomBrief(brief);
          }}
          wechatLinks={publishedLinks}
          onOpenPoolManager={() => setPoolOpen(true)}
        />
      )}
      {activePage === 'models' && (
        <ModelsView
          searchQuery={searchQuery}
          activeSubMenu={activeSubMenu}
          wechatLinks={publishedLinks}
          onOpenPoolManager={() => setPoolOpen(true)}
        />
      )}
      {activePage === 'agents' && (
        <AgentsView
          searchQuery={searchQuery}
          activeSubMenu={activeSubMenu}
          onOpenBrief={(id) => {
            setCustomBrief(null);
            setActiveBriefId(id);
          }}
          onNavigate={handleNavigate}
          wechatLinks={publishedLinks}
          onOpenPoolManager={() => setPoolOpen(true)}
        />
      )}
      {activePage === 'vps' && (
        <VpsView
          searchQuery={searchQuery}
          activeSubMenu={activeSubMenu}
          onOpenBrief={(id) => {
            setCustomBrief(null);
            setActiveBriefId(id);
          }}
          wechatLinks={publishedLinks}
          onOpenPoolManager={() => setPoolOpen(true)}
        />
      )}
      {activePage === 'skills' && (
        <SkillsView
          searchQuery={searchQuery}
          activeSubMenu={activeSubMenu}
          onOpenBrief={(id) => {
            setCustomBrief(null);
            setActiveBriefId(id);
          }}
          wechatLinks={publishedLinks}
          onOpenPoolManager={() => setPoolOpen(true)}
        />
      )}
      {activePage === 'ontology' && (
        <OntologyView
          searchQuery={searchQuery}
          activeSubMenu={activeSubMenu}
          onOpenBrief={(id) => {
            setCustomBrief(null);
            setActiveBriefId(id);
          }}
          wechatLinks={publishedLinks}
          onOpenPoolManager={() => setPoolOpen(true)}
        />
      )}

      <BriefDrawer
        brief={activeBrief}
        onClose={() => {
          setActiveBriefId(null);
          setCustomBrief(null);
        }}
      />
      <SubscribeModal open={subscribeOpen} onClose={() => setSubscribeOpen(false)} />
      <WeChatPoolModal
        open={poolOpen}
        onClose={() => setPoolOpen(false)}
        user={user}
        links={wechatLinks}
        onRefreshLinks={refreshLinks}
      />
    </PortalShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FreeLLMApp />
    </ErrorBoundary>
  );
}
