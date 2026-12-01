"""End-to-end checks: HTML/data contract, daily workflow, and page behavior.

The Playwright tests run against a local browser when available and skip
cleanly otherwise (CI uses the zero-install stdlib policy).
"""

import base64
import json
import re
import threading
import tempfile
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
HTML_PATH = ROOT / "design" / "free-china-ai-index.html"
HOMEPAGE_CSS_PATH = ROOT / "css" / "homepage.css"
HOMEPAGE_EDITORIAL_CSS_PATH = ROOT / "css" / "homepage-editorial.css"
HOMEPAGE_JS_PATH = ROOT / "js" / "homepage.js"
HOMEPAGE_I18N_JS_PATH = ROOT / "js" / "homepage-i18n.js"
OFFERS_PATH = ROOT / "data" / "offers.json"
OFFERS_RANKED_PATH = ROOT / "data" / "offers-ranked.json"
OFFERS_BUNDLE_PATH = ROOT / "data" / "offers.js"
SIGNALS_PATH = ROOT / "data" / "community-signals.json"
ROBOTS_PATH = ROOT / "robots.txt"
SITEMAP_PATH = ROOT / "sitemap.xml"
ADS_PATH = ROOT / "ads.txt"
GUIDE_PATH = ROOT / "guides" / "free-llm" / "index.html"
LOG_PATH = ROOT / "logs" / "index.html"
SUBMIT_PATH = ROOT / "submit" / "index.html"


def read_offers() -> list:
    return json.loads(OFFERS_PATH.read_text(encoding="utf-8"))


def read_ranked_offers() -> list:
    return json.loads(OFFERS_RANKED_PATH.read_text(encoding="utf-8"))


def read_signals() -> list:
    return json.loads(SIGNALS_PATH.read_text(encoding="utf-8"))


def bundled_offer_data() -> list:
    source = OFFERS_BUNDLE_PATH.read_text(encoding="utf-8").strip()
    prefix = "window.FREELLM_OFFERS = "
    if not source.startswith(prefix) or not source.endswith(";"):
        raise AssertionError("data/offers.js has an unexpected wrapper")
    return json.loads(source[len(prefix):-1])


def active_offers():
    """Offers the catalog shows before the viewer asks for held or ended rows.

    Homepage and /about/ count a resource as active only when it is verified and
    not past its end date (see scripts/site_counts.py). Review-held entries stay
    browsable behind their own tab, so they are not part of the default count.
    """
    from datetime import datetime, timezone, timedelta
    today = datetime.now(timezone(timedelta(hours=8))).date().isoformat()
    return [item for item in read_offers()
            if item.get("status") not in ("expired", "needs_review")
            and not (item.get("expires_at") and item["expires_at"] < today)]


class StaticContractTests(unittest.TestCase):
    def setUp(self):
        self.document_html = HTML_PATH.read_text(encoding="utf-8")
        self.homepage_css = HOMEPAGE_CSS_PATH.read_text(encoding="utf-8")
        self.homepage_editorial_css = HOMEPAGE_EDITORIAL_CSS_PATH.read_text(encoding="utf-8")
        self.homepage_js = HOMEPAGE_JS_PATH.read_text(encoding="utf-8")
        self.homepage_i18n_js = HOMEPAGE_I18N_JS_PATH.read_text(encoding="utf-8")
        self.offer_bundle = OFFERS_BUNDLE_PATH.read_text(encoding="utf-8")
        self.html = "\n".join((
            self.document_html,
            self.homepage_css,
            self.homepage_editorial_css,
            self.homepage_js,
            self.homepage_i18n_js,
            self.offer_bundle,
        ))
        self.runtime_source = self.html

    def test_external_offer_bundle_matches_ranked_runtime_json(self):
        self.assertEqual(bundled_offer_data(), read_ranked_offers())
        self.assertEqual(
            {item["id"] for item in read_ranked_offers()},
            {item["id"] for item in read_offers()},
        )

    def test_page_has_required_data_hooks(self):
        for needle in (
            'id="catalog-offer-rows"', 'id="catalog-search"',
            'id="catalog-sort"', 'id="catalog-result-count"', 'id="ld-dynamic"',
            "renderOffers", "loadOffers", "showDataError",
            'id="studentList"', 'id="catalog-download-list"', 'id="catalog-last-checked"',
            "offerCategories", "timeWindow",
        ):
            self.assertIn(needle, self.runtime_source)
        for pattern in (
            r'\.\./css/homepage\.[0-9a-f]{10}\.css',
            r'\.\./css/homepage-editorial\.[0-9a-f]{10}\.css',
            r'\.\./js/homepage\.[0-9a-f]{10}\.js',
            r'\.\./js/homepage-i18n\.[0-9a-f]{10}\.js',
        ):
            self.assertRegex(self.document_html, pattern)
        offer_ids = {item["id"] for item in bundled_offer_data()}
        self.assertTrue({"doubao", "aliyun-qwen-free-quota", "agnes-ai-free", "stepfun-limited-time-free", "longcat-2-0"} <= offer_ids)
        self.assertNotIn("longcat-api", offer_ids)
        self.assertNotIn("longcat-download", offer_ids)

    def test_third_party_network_scripts_keep_required_loading_policy(self):
        # Analytics is performance-sensitive and remains deferred until idle/user intent.
        self.assertNotIn(
            '<script async src="https://www.googletagmanager.com/gtag/js',
            self.document_html,
        )
        self.assertIn("requestIdleCallback", self.document_html)
        self.assertIn(
            "https://www.googletagmanager.com/gtag/js?id=G-JMK4R9519M",
            self.document_html,
        )

        # AdSense site review / Auto Ads uses Google's standard async loader in <head>.
        head = self.document_html.split("</head>", 1)[0]
        self.assertIn(
            '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2461062743308239" crossorigin="anonymous"></script>',
            head,
        )
        self.assertNotIn("window.FREELLM_ADSENSE_SLOT", self.document_html)
        self.assertNotIn("if (!slot) return;", self.document_html)

    def test_homepage_exposes_real_action_and_filter_hooks(self):
        for needle in (
            'href="/submit/"',
            "window.addEventListener('DOMContentLoaded'",
            "sync.src = '/js/freellm-sync.js?v=20261012-daily-discovery'",
            "sync.async = true",
            'id="catalog-method-filter"',
            'id="catalog-capability-filter"',
            'id="catalog-freshness-filter"',
            'data-region-chip="china"',
            'data-region-chip="global"',
            'window.FreeLLM?.Sync?.bind(container)',
        ):
            self.assertIn(needle, self.runtime_source)
        self.assertNotIn("document.write(", self.runtime_source)
        self.assertNotIn('<div class="app legacy-app">', self.html)

    def test_seo_guides_are_linked_from_the_homepage(self):
        for href in (
            '/guides/free-openai-api-alternatives/',
            '/guides/claude-code-free-alternatives/',
        ):
            self.assertIn(f'href="{href}"', self.html)

    def test_high_value_seo_pages_explain_decision_context(self):
        category_api = (ROOT / "category" / "api" / "index.html").read_text(encoding="utf-8")
        providers = (ROOT / "providers" / "index.html").read_text(encoding="utf-8")
        openai_guide = (ROOT / "guides" / "free-openai-api-alternatives" / "index.html").read_text(encoding="utf-8")

        for needle in ("先判断它是否真的适合你的使用方式", "FreeLLM 核验方法", "免费机制", "生产风险"):
            self.assertIn(needle, category_api)
        for needle in ("Provider、模型和免费入口是三件不同的事", "先看最近同步", "最后找免费入口"):
            self.assertIn(needle, providers)
        for needle in ("decision checklist", "Quota semantics", "Data handling", "FreeLLM rule"):
            self.assertIn(needle, openai_guide)

    def test_indexable_legal_pages_have_crawler_and_share_metadata(self):
        for relative in ("about/index.html", "terms/index.html", "privacy/index.html"):
            page = (ROOT / relative).read_text(encoding="utf-8")
            self.assertIn('<meta name="robots" content="index,follow,max-image-preview:large"', page)
            canonical = re.search(r'<link rel="canonical" href="([^"]+)"', page)
            self.assertIsNotNone(canonical)
            self.assertIn(f'<meta name="twitter:url" content="{canonical.group(1)}"', page)

    def test_submit_page_explains_evidence_requirements(self):
        page = SUBMIT_PATH.read_text(encoding="utf-8")
        for needle in ("官方链接", "免费方式", "地区限制", "官方价格页", "xdguo0527@gmail.com"):
            self.assertIn(needle, page)

    def test_mobile_navigation_keeps_core_directory_entries_visible(self):
        """The static first paint exposes exactly one nine-item global rail."""
        rail = re.search(r'<nav class="fl-site-nav">(.*?)</nav>', self.html, re.S)
        self.assertIsNotNone(rail)
        self.assertEqual(rail.group(1).count("<a "), 9)
        for key, href in (
            ("home", "/"),
            ("models", "/models/"),
            ("skills", "/skills/"),
            ("prompts", "/prompts/"),
            ("public-api", "/public-api/"),
            ("tools", "/tools/"),
            ("workflow", "/workflow/"),
            ("logs", "/logs/"),
            ("about", "/about/"),
        ):
            self.assertIn(f'data-site-nav="{key}"', rail.group(1))
            self.assertIn(f'href="{href}"', rail.group(1))
        self.assertNotIn('class="top-nav"', self.html)

    def test_file_preview_navigation_maps_site_routes_to_local_pages(self):
        """The file:// preview must resolve root navigation to workspace index pages."""
        self.assertIn("window.location.protocol !== 'file:'", self.html)
        self.assertIn("document.body.classList.contains('model-center-page') ? '../../' : '../'", self.html)
        self.assertIn("${siteRoot}${path.slice(1)}index.html${query}", self.html)

    def test_daily_log_dashboard_exposes_baseline_snapshot(self):
        log = LOG_PATH.read_text(encoding="utf-8")
        for needle in (
            'class="daily-log-dashboard"',
            'class="log-hero"',
            'class="ref-update-metrics"',
            'class="ref-update-layout"',
            'class="ref-update-history"',
            'class="log-snapshot-card"',
            'class="ref-update-change-stream"',
            'class="ref-update-calendar-grid"',
            'data-static-locale="true"',
        ):
            self.assertIn(needle, log)
        # Snapshot counters must track the live data, not a frozen literal: the
        # page renders today's directory totals and every historical day uses the
        # totals captured in that day's log JSON.
        models = json.loads((ROOT / "data" / "scan-summary.json").read_text(encoding="utf-8"))["scannedModels"]
        latest_log_path = sorted((ROOT / "data" / "daily-log").glob("*.json"))[-1]
        self.assertIn(f'<strong>{models}</strong><small><span lang="zh-CN">当次自动扫描覆盖，不是目录总数</span>', log)
        self.assertIn(latest_log_path.stem, log)
        self.assertIn('<span lang="zh-CN">扫描观测提供商</span>', log)
        self.assertIn('<span lang="zh-CN">扫描观测资源</span>', log)
        self.assertNotIn("首次建立基线", log)
        self.assertIn('class="ref-update-change-stream"', log)
        self.assertIn('class="ref-update-history-table"', log)

    def test_daily_updates_story_is_visible_in_homepage_and_log(self):
        log = LOG_PATH.read_text(encoding="utf-8")
        for needle in (
            'data-site-nav="logs"',
            '今天的 AI 资源有什么变化？',
            '我们每天检查官方来源，记录新增、恢复、下线和异常。',
            '查看今日变化',
            'id="daily-log-badge"',
        ):
            self.assertIn(needle, self.html)
        self.assertIn('每日更新', self.html)
        self.assertIn('每日发现，', log)
        self.assertIn('近 7 天发现', log)
        self.assertIn('查看今日变化', self.html)

    def test_homepage_links_to_theme_guides(self):
        for slug in (
            "free-openai-compatible-apis",
            "free-ai-coding-tools",
            "free-ai-search-apis",
            "open-weight-models",
            "model-context-windows",
            "china-free-ai-api",
        ):
            self.assertIn(f'href="/guides/{slug}/"', self.html)

        self.assertIn("免费 LLM API / OpenAI 兼容", self.html)
        llm_api_guide = (ROOT / "guides" / "free-openai-compatible-apis" / "index.html").read_text(encoding="utf-8")
        self.assertIn("免费 LLM API 与 OpenAI 兼容接口", llm_api_guide)
        self.assertIn("Compare free or trial LLM APIs", llm_api_guide)

    def test_external_signals_are_available_for_current_offer_set(self):
        offer_ids = {offer["id"] for offer in read_offers()}
        signals = read_signals()
        self.assertGreater(len(signals), 0)
        self.assertTrue({signal["offerId"] for signal in signals} <= offer_ids)
        for needle in ("renderSignalSummary", "offer-card-signal", "signalIndex[item.id]"):
            self.assertIn(needle, self.html)

    def test_catalog_cards_override_legacy_table_grid(self):
        self.assertIn(
            '.offer-grid .offer { grid-template-columns: minmax(0, 1fr);',
            self.html,
        )
        self.assertIn('.offer-card-metric p > small { display: block;', self.html)

    def test_catalog_cards_make_official_sources_clickable(self):
        for needle in (
            'renderOfferSource',
            'offerLinks',
            'renderOfferAccessPaths',
            'drawerAccessPathsBlock',
            'class="offer-source-link"',
            'target="_blank" rel="noreferrer noopener"',
            'renderOfferModels',
            'class="offer-model-row"',
        ):
            self.assertIn(needle, self.html)

    def test_catalog_search_indexes_nested_models_and_cards_have_stable_height(self):
        for needle in (
            "const modelSearchText = (item.freeModels || []).flatMap",
            ".offer-grid .offer-card-body.is-clamped { max-height: 236px;",
            ".offer-grid .offer.model-expanded .offer-card-body.is-clamped { max-height: none;",
            "const OFFER_BODY_CLAMP = 236;",
            "applyOfferBodyClamps",
            'class="offer-models-toggle offer-body-toggle" hidden',
            "placeholder=\"搜索模型、平台或功能，例如 DeepSeek、Qwen3\"",
            "searchPlaceholder: '搜索模型、平台或功能，例如 DeepSeek、Qwen3'",
            "searchPlaceholder: 'Search models, platforms or capabilities, e.g. DeepSeek, Qwen3'",
        ):
            self.assertIn(needle, self.html)

    def test_official_source_links_navigate_in_current_tab(self):
        self.assertNotIn(
            'class="offer-source-link" href="${escapeHtml(href)}" target="_blank"',
            self.html,
        )

    def test_featured_resource_links_are_wired_to_catalog_filters(self):
        # The retired featured-resource cards were replaced by actionable
        # category buttons and an expiration-aware main offer strip.
        self.assertIn('class="category-grid"', self.document_html)
        self.assertIn('class="category-card"', self.document_html)
        self.assertIn('data-filter="free_quota"', self.document_html)
        self.assertIn("document.querySelectorAll('.catalog-app [data-filter]')", self.homepage_js)
        self.assertIn("const clearCatalogSearch = () =>", self.homepage_js)
        self.assertIn("document.getElementById('catalog-search').value = ''", self.homepage_js)

    def test_offer_cards_load_company_icons_with_initial_fallback(self):
        for needle in (
            'provider-icon-img',
            'iconHostFromUrl',
            'PROVIDER_ICON_HOSTS',
            "'qwen-download': 'www.aliyun.com'",
            "'glm-download': 'bigmodel.cn'",
            'PROVIDER_ICON_ASSETS',
            "'qwen-download': 'https://github.com/QwenLM.png?size=128'",
            "'glm-download': 'https://github.com/zai-org.png?size=128'",
            'providerIconHost',
            'hydrateProviderIcons',
            'data-icon-host',
            'www.google.com/s2/favicons',
            'provider-mark-fallback',
            'resource-logo img',
        ):
            self.assertIn(needle, self.html)
        self.assertNotIn('editor-pick', self.html)

    def test_offer_card_header_and_detail_buttons_share_one_layout(self):
        self.assertIn('.offer-card-top { display: flex;', self.html)
        self.assertIn('.row-arrow { width: 38px; height: 38px;', self.html)
        self.assertIn('border-radius: 50%;', self.html)
        self.assertIn('type="button" class="row-arrow"', self.html)

    def test_page_has_locale_routing_hooks(self):
        # '?lang=' is deliberately absent: locale switching is localStorage-only
        # since the locale-query purge (search-console regression test forbids it).
        for needle in (
            'SUPPORTED_LOCALES',
            'resolveLocale',
            'applyLocale',
            'data-i18n',
            'data-locale-toggle',
            'free-ai-index-locale',
            'URLSearchParams',
        ):
            self.assertIn(needle, self.html)

    def test_homepage_exposes_chinese_static_seo_metadata(self):
        self.assertRegex(self.document_html, r'<html[^>]*lang="zh-CN"')
        self.assertIn('<meta name="description" content="FreeLLM 每日核验免费 AI 模型', self.document_html)
        self.assertIn('<link rel="canonical" href="https://freellm.top/" />', self.document_html)
        self.assertIn('<meta property="og:image" content="https://freellm.top/freellm-06-faq.png" />', self.document_html)
        self.assertIn('<meta name="twitter:image" content="https://freellm.top/freellm-06-faq.png" />', self.document_html)
        self.assertEqual(len(re.findall(r'<h1(?:\s|>)', self.document_html)), 1)
        self.assertIn('<h1>今天发现，<br>更好的 <em>AI 资源</em></h1>', self.document_html)

    def test_homepage_uses_independent_language_alternates(self):
        self.assertIn('hreflang="zh-CN" href="https://freellm.top/"', self.html)
        self.assertIn('hreflang="en" href="https://freellm.top/en/"', self.html)
        self.assertIn('hreflang="x-default" href="https://freellm.top/"', self.html)
        self.assertNotIn('hreflang="en" href="https://freellm.top/?lang=en', self.html)

    def test_homepage_makes_freellm_brand_explicit_in_search_and_first_view(self):
        self.assertIn('<title>免费 AI 模型与 LLM API 大全（每日核验）｜FreeLLM</title>', self.document_html)
        self.assertIn('<div class="brand-name">FreeLLM</div>', self.document_html)
        self.assertIn('<h1>今天发现，<br>更好的 <em>AI 资源</em></h1>', self.document_html)
        self.assertIn('官方来源 · 条件透明', self.document_html)
        self.assertIn('id="catalog-search"', self.document_html)
        self.assertIn('href="/models/"', self.document_html)
        self.assertIn('href="/skills/"', self.document_html)

    def test_homepage_includes_vercel_web_analytics(self):
        self.assertIn('window.va = window.va || function ()', self.html)
        self.assertIn('window.vaq = window.vaq || []', self.html)
        self.assertIn("if (window.location.protocol === 'https:')", self.html)
        self.assertIn("vercelInsights.src = '/_vercel/insights/script.js'", self.html)

    def test_page_exposes_crawlable_internal_seo_links(self):
        self.assertIn("const offerHref = `/offers/${encodeURIComponent(item.id)}/`;", self.html)
        self.assertIn('class="offer-detail-link"', self.html)

        # Only indexable category landing pages should receive crawl-priority
        # homepage links. Thin categories remain available through the catalog
        # filters, but their noindex URLs must not be promoted as SEO links.
        for slug in ("free-quota", "free-ide", "api", "promo", "web"):
            self.assertIn(f'href="/category/{slug}/"', self.html)
        student_page = (ROOT / "category" / "student" / "index.html").read_text(encoding="utf-8")
        self.assertIn('<meta name="robots" content="noindex,follow"', student_page)
        self.assertNotIn('href="/category/open-weights/"', self.html)

        self.assertIn('data-filter="student"', self.html)
        self.assertIn('data-filter="download_lowcost"', self.html)

    def test_free_llm_guide_page_remains_available(self):
        self.assertTrue(GUIDE_PATH.is_file())
        guide = GUIDE_PATH.read_text(encoding="utf-8")
        self.assertIn("Free-LLM — 免费 AI 与 LLM API 开放目录", guide)
        self.assertIn("MIT License", guide)

    def test_page_exposes_public_contact_email(self):
        self.assertIn('href="mailto:xdguo0527@gmail.com"', self.html)
        self.assertIn('data-footer-contact-label', self.html)
        self.assertIn("contactLabel: 'Contact'", self.html)
        self.assertIn("contactLabel: '联系我'", self.html)

    def test_model_context_window_is_structured_and_rendered(self):
        offers = read_offers()
        model_offers = [offer for offer in offers if offer.get("contextWindow")]
        self.assertGreaterEqual(len(model_offers), 3)
        self.assertTrue(any(offer["id"] == "qwen-download" for offer in model_offers))
        self.assertTrue(all(offer["productType"] in {"api", "open_weights", "coding_plan"} for offer in model_offers))
        for needle in ("contextWindow", "renderModelContext", "drawerContextWindow", "contextWindowLabel"):
            self.assertIn(needle, self.html)

    def test_english_locale_covers_catalog_static_and_offer_copy(self):
        for needle in (
            "guideNav",
            "doubaoSearch",
            "localizedOfferText",
            "hasChineseText",
            "englishSafeText",
            "localeValue(path.label",
            "localeValue(entry.quota",
            "localeValue(label, 'Official link')",
            "allModels",
            "registerLabelEn",
            "category-seo-links a:nth-child(7)",
        ):
            self.assertIn(needle, self.html)

    def test_locale_switch_updates_url_and_document_language(self):
        for needle in (
            'document.documentElement.lang',
            'history.replaceState',
            'localStorage.setItem',
            'navigator.languages',
            'zh-CN',
            'data-i18n-placeholder',
        ):
            self.assertIn(needle, self.html)

    def test_catalog_compare_surfaces_cheapest_routes(self):
        for needle in (
            'id="catalog-compare"',
            '最便宜的入口先看',
            '北京区 · 新用户',
            '¥0<small>免费额度</small>',
            '有效期 90 天',
            '¥9.9<small>首月 / 月</small>',
            '后续续费 ¥40 / 月',
            '权重免费',
        ):
            self.assertIn(needle, self.html)

    def test_page_uses_free_method_categories(self):
        for name in ("free_quota", "model", "credits", "ide", "promo", "student", "web", "download_lowcost"):
            self.assertIn(f'data-filter="{name}"', self.html)
        catalog_html = self.document_html
        self.assertIn('data-filter="expired"', catalog_html)
        for name in ("search", "fetch", "extract", "crawl", "map", "browser"):
            self.assertNotIn(f'data-filter="{name}"', catalog_html)

    def test_page_has_adsense_site_verification_script(self):
        head = self.html.split("</head>", 1)[0]
        self.assertIn(
            '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2461062743308239" crossorigin="anonymous"></script>',
            head,
        )
        self.assertNotIn("window.FREELLM_ADSENSE_SLOT", self.html)
        self.assertNotIn("if (!slot) return;", self.html)

    def test_seo_files_point_search_engines_to_canonical_site(self):
        robots = ROBOTS_PATH.read_text(encoding="utf-8")
        sitemap = SITEMAP_PATH.read_text(encoding="utf-8")
        self.assertIn("User-agent: *", robots)
        self.assertIn("Allow: /", robots)
        self.assertIn("Sitemap: https://freellm.top/sitemap.xml", robots)
        # sitemap.xml is a sitemap index; page URLs live in the section sitemaps.
        self.assertIn("<sitemapindex", sitemap)
        self.assertIn("<loc>https://freellm.top/sitemap-pages.xml</loc>", sitemap)
        pages_sitemap = SITEMAP_PATH.with_name("sitemap-pages.xml").read_text(encoding="utf-8")
        self.assertIn("<loc>https://freellm.top/</loc>", pages_sitemap)
        self.assertIn("<loc>https://freellm.top/submit/</loc>", pages_sitemap)

    def test_ads_txt_declares_current_adsense_publisher(self):
        self.assertTrue(ADS_PATH.is_file())
        self.assertIn(
            "google.com, pub-2461062743308239, DIRECT, f08c47fec0942fa0",
            ADS_PATH.read_text(encoding="utf-8"),
        )

    def test_web_usage_guide_hooks_exist(self):
        for hook in ("drawerUsageGuide", "drawerPrerequisites", "drawerSteps", "drawerEndpoint", "drawerExample", "drawerQuotaGuard", "drawerCommonIssues"):
            self.assertIn(f'id="{hook}"', self.html)
        self.assertIn('"id":"tinyfish-search-fetch-free"', self.html)

    def test_page_has_external_signal_hooks_without_local_scoring(self):
        for needle in (
            "community-signals.json",
            'id="drawerSignals"',
            "External platform signals",
            "No public rating found",
            "sourcePlatform",
            "sourceType",
        ):
            self.assertIn(needle, self.html)
        self.assertNotIn("composite score", self.html.lower())
        self.assertNotIn("本站评分", self.html)

    def test_hardcoded_offers_are_gone(self):
        self.assertNotIn("const offers = {", self.html)
        self.assertNotIn("slice(0, 4)", self.html)
        static_articles = re.findall(r'<article class="offer" data-type="(?!")', self.html)
        self.assertEqual(static_articles, [])

    def test_dynamic_plain_text_has_safe_dom_boundaries_and_date_fallback(self):
        for needle in ("const renderClock", "clock.replaceChildren()", "checkedDateLabel", "dateUnknown", "error.textContent"):
            self.assertIn(needle, self.html)
        for forbidden in (
            "if (clock) clock.innerHTML",
            "hero-intel-head > span').innerHTML",
            "container.innerHTML = '<div class=\"offer-error\"",
        ):
            self.assertNotIn(forbidden, self.html)

    def test_static_itemlist_fallback_lists_every_offer_title(self):
        block = re.search(r'<script type="application/ld\+json" id="ld-dynamic">(.*?)</script>', self.html, re.S)
        self.assertIsNotNone(block, "ld-dynamic JSON-LD block missing")
        names = [item["name"] for item in json.loads(block.group(1))["@graph"][0]["itemListElement"]]
        self.assertEqual(names, [offer["title"] for offer in read_offers()])


class DailyWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.text = (ROOT / ".github" / "workflows" / "daily-check.yml").read_text(encoding="utf-8")

    def test_workflow_runs_daily_with_explicit_test_dependencies(self):
        self.assertIn("cron:", self.text)
        self.assertIn("python-version", self.text)
        self.assertIn("python -m pip install --disable-pip-version-check pytest", self.text)

    def test_workflow_validates_scans_diffs_and_uploads(self):
        for needle in ("crawler.cli validate", "crawler.cli scan", "crawler.cli discover", "crawler.cli coverage", "scripts/site_health.py", "site-health-report.json", "upload-artifact", "if: always()"):
            self.assertIn(needle, self.text)

    def test_workflow_ingests_external_signals_without_publishing_them_as_offers(self):
        self.assertIn("crawler.cli signals", self.text)
        self.assertIn("data/community-signals.json", self.text)
        self.assertIn("community-signals", self.text)
        self.assertNotIn("综合推荐分", self.text)

    def test_workflow_never_pushes_public_data(self):
        self.assertNotIn("git push", self.text)
        self.assertNotIn("git commit", self.text)

    def test_browser_smoke_workflow_installs_chromium_separately(self):
        workflow = (ROOT / ".github" / "workflows" / "browser-smoke.yml").read_text(encoding="utf-8")
        self.assertIn("playwright install --with-deps chromium", workflow)
        self.assertIn("tests.test_e2e_static", workflow)


class _LocalSite:
    """Serve a directory over HTTP on an ephemeral localhost port."""

    def __init__(self, directory: Path):
        handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    @property
    def url(self) -> str:
        return f"http://127.0.0.1:{self.server.server_port}"

    def stop(self):
        self.server.shutdown()
        self.server.server_close()


def start_playwright():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return None
    try:
        manager = sync_playwright().start()
    except Exception:
        return None
    try:
        browser = manager.chromium.launch()
    except Exception:
        manager.stop()
        return None
    return manager, browser


class BrowserPageTests(unittest.TestCase):
    PAGE_URL_PATH = "design/free-china-ai-index.html"

    @classmethod
    def setUpClass(cls):
        cls._started = start_playwright()
        if cls._started is None:
            raise unittest.SkipTest("playwright chromium not available")
        cls._manager, cls._browser = cls._started

    @classmethod
    def tearDownClass(cls):
        cls._browser.close()
        cls._manager.stop()

    def setUp(self):
        self.site = _LocalSite(ROOT)
        self.addCleanup(self.site.stop)

    def new_page(self):
        # 固定中文 locale：页面的默认语言跟随 navigator.languages，
        # 不固定的话中英文断言会随运行环境的浏览器语言漂移。
        context = self._browser.new_context(locale="zh-CN")
        self.addCleanup(context.close)
        page = context.new_page()
        problems = []

        def record_console_problem(message):
            if message.type != "error":
                return
            text = message.text
            if "Framing 'https://www.google.com/'" in text and "report-only Content Security Policy directive" in text:
                return
            problems.append(text)

        page.on("console", record_console_problem)
        page.on("pageerror", lambda error: problems.append(str(error)))
        page.problems = problems
        bad_responses = []
        page.on("response", lambda response: bad_responses.append((response.status, response.url)) if response.status >= 400 else None)
        page.bad_responses = bad_responses
        # 图标服务对个别域名会间歇性 404，落到本地 1x1 PNG，让控制台断言不受外部抖动影响。
        favicon_png = base64.b64decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
        )
        for pattern in ("**/faviconV2*", "**/s2/favicons*"):
            page.route(pattern, lambda route: route.fulfill(status=200, content_type="image/png", body=favicon_png))
        self.addCleanup(page.close)
        return page

    def visible_offers(self, page):
        page.wait_for_selector(".offer", state="attached")
        page.wait_for_function("document.body.dataset.dataSource !== undefined")
        return page.locator(".offer:not(.hidden)").count()

    def load_all_offers(self, page):
        load_more = page.locator(".catalog-load-more")
        while load_more.count() and load_more.is_visible():
            load_more.click()

    def test_global_search_hero_and_three_common_queries(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/search/?q=Qwen")
        page.wait_for_function(
            "() => document.querySelector('#search-status')?.textContent.includes('找到')"
        )
        self.assertGreater(page.locator("#search-results .search-result").count(), 0)

        for keyword in ("免费 API", "豆包"):
            page.locator("#site-search-input").fill(keyword)
            page.wait_for_function(
                """() => document.querySelector('#search-status')?.textContent.includes('找到')
                && document.querySelector('#search-results .search-result')"""
            )
            self.assertGreater(page.locator("#search-results .search-result").count(), 0)
            from urllib.parse import parse_qs, urlparse
            self.assertEqual(parse_qs(urlparse(page.url).query).get('q'), [keyword])


    def test_file_protocol_renders_embedded_data(self):
        page = self.new_page()
        page.goto(HTML_PATH.as_uri())
        page.wait_for_function("document.body.dataset.dataSource === 'embedded'")
        self.assertTrue(page.locator(".prototype-home").is_visible())
        self.assertEqual(page.locator(".prototype-hot-card").count(), 4)
        self.assertEqual(
            page.locator(".prototype-hot-card > a").evaluate_all("els => els.map(el => el.href)"),
            [
                "https://mp.weixin.qq.com/s/O8U-o7VMSCOmlWWzCd_8VA",
                "https://mp.weixin.qq.com/s/0wpj7RwonsMLfYKYcogVLA",
                "https://mp.weixin.qq.com/s/ulrLlqKxFyw6sXyAodUo7g",
                "https://mp.weixin.qq.com/s/N5xBX4TgvzlzBrkNTA7kRw",
            ],
        )
        self.assertEqual(
            [problem for problem in page.problems if not problem.startswith("Failed to load resource")],
            [],
            page.problems,
        )

    def test_mobile_navigation_exposes_core_directory_entries(self):
        page = self.new_page()
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(HTML_PATH.as_uri())
        page.wait_for_function("document.body.dataset.dataSource === 'embedded'")
        self.assertTrue(page.locator('.fl-site-rail').is_visible())
        self.assertEqual(page.locator('.fl-site-nav > a').count(), 9)
        for key in ("home", "models", "skills", "tools", "workflow", "logs", "about"):
            link = page.locator(f'.fl-site-nav a[data-site-nav="{key}"]')
            self.assertEqual(link.count(), 1)
            self.assertTrue(link.is_visible(), f"mobile nav item {key} must be visible without opening another menu")

    def test_primary_pages_use_aurora_and_mobile_without_page_overflow(self):
        routes = (
            ("design/free-china-ai-index.html", ".catalog-app"),
            ("models/", 'body[data-fl-section="models"]'),
            ("skills/", ".skills-page"),
            ("tools/", ".tools-page"),
            ("skills/lab/", ".skill-lab-page"),
            ("logs/", ".daily-log-dashboard"),
            ("about/", 'body[data-fl-section="about"]'),
        )
        for width, height in ((1280, 900), (390, 844)):
            for route, selector in routes:
                with self.subTest(route=route, width=width):
                    page = self.new_page()
                    page.set_viewport_size({"width": width, "height": height})
                    page.goto(f"{self.site.url}/{route}")
                    page.wait_for_selector(selector)
                    self.assertEqual(page.locator("body").get_attribute("data-visual-style"), "aurora")
                    self.assertTrue(page.locator(".fl-site-rail").is_visible(), route)
                    self.assertEqual(page.locator(".fl-site-nav > a").count(), 9, route)
                    for toggle in page.locator(".fl-site-theme-toggle").all():
                        self.assertEqual(toggle.evaluate("el => getComputedStyle(el).display"), "none")
                    scroll_width = page.evaluate("document.documentElement.scrollWidth")
                    overflowers = page.evaluate("""() => Array.from(document.querySelectorAll('body *'))
                        .map(el => { const r=el.getBoundingClientRect(); return {tag:el.tagName,id:el.id,left:r.left,right:r.right,width:r.width}; })
                        .filter(x=>x.width>1&&(x.right>innerWidth+4||x.left<-4)).slice(0,6)""")
                    self.assertLessEqual(scroll_width, width+4, f"{route} at {width}px: {overflowers}")
                    page.close()

    def test_all_sitemap_pages_fit_mobile_and_desktop_viewports(self):
        namespace = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
        page_paths = set()
        for filename in (
            "sitemap-english.xml",
            "sitemap-models.xml",
            "sitemap-offers.xml",
            "sitemap-pages.xml",
            "sitemap-providers.xml",
        ):
            root = ET.parse(ROOT / filename).getroot()
            for node in root.findall(f"{namespace}url/{namespace}loc"):
                page_paths.add(urlsplit(node.text or "/").path or "/")

        page = self.new_page()
        origin = self.site.url
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
        for width in (390, 1280):
            page.set_viewport_size({"width": width, "height": 900})
            for path in sorted(page_paths):
                with self.subTest(path=path, width=width):
                    response = page.goto(f"{origin}{path}", wait_until="domcontentloaded")
                    self.assertIsNotNone(response, path)
                    self.assertLess(response.status, 400, path)
                    page.wait_for_timeout(20)
                    dimensions = page.evaluate(
                        """() => ({document: document.documentElement.scrollWidth, body: document.body.scrollWidth})"""
                    )
                    if dimensions["document"] > width + 1 or dimensions["body"] > width + 1:
                        offenders = page.evaluate("""() => [...document.querySelectorAll('*')]
                            .map(el => ({tag: el.tagName.toLowerCase(),
                                className: typeof el.className === 'string' ? el.className.slice(0, 100) : '',
                                rect: el.getBoundingClientRect()}))
                            .filter(item => item.rect.right > innerWidth + 1)
                            .slice(0, 12)
                            .map(item => ({tag: item.tag, cls: item.className, right: Math.round(item.rect.right)}))
                        """)
                        self.fail(f"{path} at {width}px: {dimensions}; overflowing elements: {offenders}")


    def test_model_directory_scenario_filters_intersect_clear_and_show_empty_state(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/models/all/")
        page.wait_for_selector("#model-catalog .catalog-row")
        rows = page.locator("#model-catalog .catalog-row")
        total = rows.count()
        context_chip = page.locator('.mdir-chip[data-chip-context-min="128000"]')
        image_chip = page.locator('.mdir-chip[data-chip-modality="image"]')
        visible_rows = page.locator("#model-catalog .catalog-row:not([hidden])")

        context_count = rows.evaluate_all(
            "els => els.filter(row => Number.parseInt(row.dataset.context || '', 10) >= 128000).length"
        )
        context_chip.click()
        self.assertEqual(visible_rows.count(), context_count)
        self.assertEqual(context_chip.get_attribute("aria-pressed"), "true")
        self.assertEqual(image_chip.get_attribute("aria-pressed"), "false")

        intersection_count = rows.evaluate_all(
            "els => els.filter(row => Number.parseInt(row.dataset.context || '', 10) >= 128000 && row.dataset.modality.split(',').includes('image')).length"
        )
        image_chip.click()
        self.assertEqual(visible_rows.count(), intersection_count)
        self.assertLess(intersection_count, context_count)
        self.assertEqual(context_chip.get_attribute("aria-pressed"), "true")
        self.assertEqual(image_chip.get_attribute("aria-pressed"), "true")
        self.assertTrue(
            visible_rows.evaluate_all(
                "els => els.every(row => Number.parseInt(row.dataset.context || '', 10) >= 128000 && row.dataset.modality.split(',').includes('image'))"
            )
        )

        page.locator("#model-catalog-clear").click()
        self.assertEqual(visible_rows.count(), total)
        self.assertEqual(context_chip.get_attribute("aria-pressed"), "false")
        self.assertEqual(image_chip.get_attribute("aria-pressed"), "false")
        self.assertFalse(page.locator("#model-catalog-empty").is_visible())

        context_chip.click()
        page.locator("#model-catalog-search").fill("__no_catalog_match__")
        self.assertEqual(visible_rows.count(), 0)
        self.assertTrue(page.locator("#model-catalog-empty").is_visible())
        self.assertEqual(context_chip.get_attribute("aria-pressed"), "true")
        self.assertEqual(image_chip.get_attribute("aria-pressed"), "false")
        page.locator("#model-catalog-clear").click()
        self.assertEqual(visible_rows.count(), total)
        self.assertFalse(page.locator("#model-catalog-empty").is_visible())
        self.assertEqual(context_chip.get_attribute("aria-pressed"), "false")
        self.assertEqual(image_chip.get_attribute("aria-pressed"), "false")

    def test_visual_regression_equal_height_cards_and_home_hierarchy(self):
        page = self.new_page()
        page.set_viewport_size({"width": 1440, "height": 1000})
        page.goto(f"{self.site.url}/design/free-china-ai-index.html")
        page.wait_for_selector(".prototype-hot-card")
        cards = page.locator(".prototype-hot-card").evaluate_all(
            "els => els.map(el => { const r = el.getBoundingClientRect(); return {top:r.top,height:r.height}; })"
        )
        self.assertEqual(len(cards), 4)
        self.assertEqual(len({round(card["top"]) for card in cards}), 1)
        self.assertLessEqual(max(card["height"] for card in cards) - min(card["height"] for card in cards), 2)
        page.close()

        checks = (
            ("design/free-china-ai-index.html", ".prototype-hot-card"),
            ("models/", ".featured-model-grid .featured-model-card:not([hidden])"),
            ("skills/", "#skill-grid .skill-card:not([hidden])"),
            ("tools/", "#tool-grid .tool-card:not([hidden])"),
            ("skills/lab/", ".workflow-grid .workflow-card"),
            ("logs/", ".ref-update-metrics article"),
            ("about/", ".about-stat-grid .about-stat-card"),
        )
        for route, selector in checks:
            with self.subTest(route=route):
                page = self.new_page()
                page.set_viewport_size({"width": 1440, "height": 1000})
                page.goto(f"{self.site.url}/{route}")
                # A truthful zero-pick state is valid until actual reproducible
                # inference runs exist. Do not manufacture "tested" cards.
                if route == "models/" and page.locator(selector).count() == 0:
                    self.assertEqual(page.locator("#featured-model-grid .models-empty-state").count(), 1)
                    page.close()
                    continue
                page.wait_for_selector(selector)
                heights = page.eval_on_selector_all(
                    selector,
                    """els => {
                        const visible = els
                          .filter(el => {
                            const s = getComputedStyle(el);
                            const r = el.getBoundingClientRect();
                            return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 10 && r.height > 10;
                          })
                          .map(el => {
                            const r = el.getBoundingClientRect();
                            return { top: r.top, height: r.height };
                          });
                        if (!visible.length) return [];
                        const firstTop = Math.min(...visible.map(item => item.top));
                        return visible.filter(item => Math.abs(item.top - firstTop) <= 3).map(item => item.height);
                    }""",
                )
                self.assertGreaterEqual(len(heights), 2, f"{route}: expected at least two cards in first desktop row")
                self.assertLessEqual(
                    max(heights) - min(heights),
                    2.0,
                    f"{route}: first-row card heights drifted: {heights}",
                )
                page.close()

    def test_visual_regression_mobile_chrome_has_no_duplicate_headers_or_overlap(self):
        routes = (
            ("skills/", ".skills-page", ".skills-header"),
            ("tools/", ".tools-page", ".tools-header"),
        )
        for route, root_selector, legacy_header in routes:
            with self.subTest(route=route):
                page = self.new_page()
                page.set_viewport_size({"width": 390, "height": 844})
                page.goto(f"{self.site.url}/{route}")
                page.wait_for_selector(root_selector)
                self.assertEqual(page.locator(legacy_header).evaluate("el => getComputedStyle(el).display"), "none")
                rail = page.locator(".fl-site-rail").bounding_box()
                hero = page.locator(".skills-hero, .tools-hero").first.bounding_box()
                self.assertIsNotNone(rail)
                self.assertIsNotNone(hero)
                self.assertGreaterEqual(hero["y"], rail["y"] + rail["height"] + 6)
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 394)
                page.close()

    def test_visual_regression_aurora_tokens_on_primary_pages(self):
        routes = (
            ("design/free-china-ai-index.html", ".prototype-hero"),
            ("models/", ".models-featured-hero"),
            ("skills/", ".skills-hero"),
            ("tools/", ".tools-hero"),
            ("skills/lab/", ".lab-hero"),
            ("logs/", ".log-hero"),
            ("about/", 'body[data-fl-section="about"] > header'),
        )
        for route, surface in routes:
            with self.subTest(route=route):
                page = self.new_page()
                page.set_viewport_size({"width": 1280, "height": 900})
                page.goto(f"{self.site.url}/{route}")
                page.wait_for_selector(surface)
                tokens = page.evaluate("""() => {
                    const s = getComputedStyle(document.body);
                    return {
                      page: s.getPropertyValue('--aurora-page').trim(),
                      ink: s.getPropertyValue('--aurora-ink').trim(),
                      blue: s.getPropertyValue('--aurora-blue').trim()
                    };
                }""")
                self.assertEqual(tokens["page"].lower(), "#f5f9ff")
                self.assertEqual(tokens["ink"].lower(), "#102745")
                self.assertEqual(tokens["blue"].lower(), "#2f7de1")
                page.close()
    def test_reference_pages_hide_unfinished_theme_controls(self):
        # P1-5: dark mode is disabled until all screens are legible with dark tokens.
        for route in ("skills/", "tools/", "about/", "models/all/"):
            with self.subTest(route=route):
                page = self.new_page()
                page.goto(f"{self.site.url}/{route}")
                page.wait_for_selector("body.fl-ui-v2")
                for selector in (".fl-site-theme-toggle", ".theme-toggle", ".prototype-theme-toggle"):
                    for toggle in page.locator(selector).all():
                        self.assertEqual(
                            toggle.evaluate("el => getComputedStyle(el).display"),
                            "none",
                            f"{route}: {selector}"
                        )
                self.assertFalse(page.locator("html").get_attribute("data-theme") == "dark")
                page.close()

    def test_skills_curated_topics_and_icon_diversity(self):
        """Each category has at most eight visible cards, top three with evidence-backed detail."""
        page = self.new_page()
        page.set_viewport_size({"width": 1366, "height": 900})
        page.goto(f"{self.site.url}/skills/?category=development")
        page.wait_for_selector('.skills-topic-nav [data-skill-topic="development"]')
        page.wait_for_selector('#skill-grid .skill-card')
        self.assertEqual(page.locator('.skills-topic-nav a[data-skill-topic]').count(), 13)
        self.assertEqual(page.locator('#skill-grid .skill-card').count(), 8)
        self.assertEqual(page.locator('#skill-grid .skill-featured').count(), 3)
        self.assertEqual(page.locator('#skill-grid .skill-compact').count(), 5)
        self.assertEqual(page.locator('#skill-grid .skill-editorial').count(), 3)
        self.assertEqual(page.locator('#skill-grid .skill-editorial-details > div').count(), 9)
        self.assertTrue(page.locator('.fl-growth-kit').is_hidden())
        icons = page.locator('#skill-grid .skill-card-icon').evaluate_all(
            'items => items.map(item => item.dataset.icon)'
        )
        self.assertGreater(len(set(icons)), 1)
        self.assertNotIn('default', icons)
        page.click('.skills-topic-nav [data-skill-topic="documents"]')
        self.assertEqual(page.locator('#skill-grid .skill-card').count(), 7)
        self.assertEqual(page.locator('#skill-grid .skill-featured').count(), 3)
        self.assertEqual(page.locator('#skill-grid .skill-editorial-details > div').count(), 9)
        self.assertEqual(page.locator('.skills-topic-nav [aria-current="page"]').count(), 1)
        self.assertIn('category=documents', page.url)
        page.click('.skills-topic-nav [data-skill-topic="seo-content"]')
        self.assertEqual(page.locator('#skill-grid .skill-card').count(), 8)
        self.assertEqual(page.locator('#skill-grid .skill-featured').count(), 3)
        self.assertTrue(page.locator('.fl-growth-kit').is_hidden())
        # Search and alternative sort modes must never reveal a ninth category card.
        page.fill('#skill-search', 'seo')
        self.assertLessEqual(page.locator('#skill-grid .skill-card').count(), 8)
        page.fill('#skill-search', '')
        page.select_option('#skill-sort', 'popular')
        self.assertEqual(page.locator('#skill-grid .skill-card').count(), 8)
        page.click('.skills-topic-nav [data-skill-topic="email-office"]')
        self.assertEqual(page.locator('#skill-grid .skill-card').count(), 1)
        self.assertEqual(page.locator('#skill-grid .skill-featured').count(), 1)
        page.click('.skills-topic-nav [data-skill-topic="all"]')
        self.assertEqual(page.locator('#skill-grid .skill-featured').count(), 0)
        self.assertEqual(page.locator('#skill-grid .skill-card').count(), 8)
        self.assertTrue(page.locator('.fl-growth-kit').is_visible())
        page.close()

    def test_skills_editorial_blocks_use_card_width_in_both_views(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/skills/?category=development")
        page.wait_for_selector('#skill-grid .skill-editorial')
        for width in (1366, 889, 390):
            page.set_viewport_size({"width": width, "height": 900})
            for view, button in (("grid", "网格视图"), ("list", "列表视图")):
                with self.subTest(width=width, view=view):
                    page.get_by_role("button", name=button, exact=True).click()
                    for card in page.locator('#skill-grid .skill-featured').all():
                        card_box = card.bounding_box()
                        editorial = card.locator('.skill-editorial').bounding_box()
                        description = card.locator(':scope > p').bounding_box()
                        self.assertGreater(editorial["width"], card_box["width"] * .75)
                        self.assertGreater(description["width"], card_box["width"] * .5)
                        self.assertLessEqual(editorial["x"] + editorial["width"],
                                             card_box["x"] + card_box["width"])
                        self.assertLess(card.locator('.skill-pick-label').bounding_box()["height"], 40)
                        self.assertLess(card_box["height"], 900)
                    if view == "list":
                        grid = page.locator('#skill-grid').bounding_box()
                        card = page.locator('#skill-grid .skill-card').first.bounding_box()
                        self.assertAlmostEqual(card["width"], grid["width"], delta=2)
                    self.assertTrue(page.evaluate(
                        'document.documentElement.scrollWidth <= window.innerWidth + 1'
                    ))
        page.close()

    def test_prompt_library_search_category_and_variable_preview(self):
        """New indexed /prompts/ page must be interactive, not a blank sitemap target."""
        page = self.new_page()
        page.goto(f"{self.site.url}/prompts/", wait_until="domcontentloaded")
        cards = page.locator('#prompt-grid [data-prompt-card]')
        self.assertEqual(cards.count(), 24)
        visible = page.locator('#prompt-grid [data-prompt-card]:not([hidden])')
        self.assertEqual(visible.count(), 24)

        search = page.locator('#prompt-search')
        search.fill('this-template-never-exists-20261017')
        self.assertEqual(visible.count(), 0)
        self.assertTrue(page.locator('#prompt-empty').is_visible())
        page.locator('#prompt-search-clear').click()
        self.assertEqual(visible.count(), 24)

        category = page.locator('button[data-prompt-category]:not([data-prompt-category="all"])').first
        category.click()
        self.assertEqual(visible.count(), 6)
        self.assertEqual(category.get_attribute('aria-pressed'), 'true')
        page.locator('button[data-prompt-category="all"]').click()
        self.assertEqual(visible.count(), 24)

        example = page.locator('#prompt-grid [data-prompt-card]:has(textarea[data-prompt-variable])').first
        self.assertEqual(example.count(), 1)
        example.locator('summary').click()
        field = example.locator('textarea[data-prompt-variable]').first
        field.fill('FreeLLM-20261017-预览测试')
        preview = example.locator('[data-prompt-preview]').inner_text()
        self.assertIn('FreeLLM-20261017-预览测试', preview)
        self.assertFalse(example.locator('.prompt-preview-panel').is_hidden())
        page.close()

    def test_skills_have_distinct_local_icons_and_matching_detail_icon(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/skills/?category=development")
        page.wait_for_selector('#skill-grid .skill-card')
        icons = page.locator('#skill-grid .skill-card-icon')
        self.assertEqual(icons.count(), 8)
        shapes = icons.locator('svg').evaluate_all('items => items.map(item => item.innerHTML)')
        self.assertGreaterEqual(len(set(shapes)), 6)
        first_id = page.locator('#skill-grid .skill-card').first.get_attribute('data-skill-id')
        page.locator(f'[data-select-skill="{first_id}"]').click()
        detail = page.locator('#detail-icon')
        self.assertEqual(detail.locator('svg').inner_html(), shapes[0])
        self.assertEqual(detail.evaluate('el => getComputedStyle(el).color'),
                         icons.first.evaluate('el => getComputedStyle(el).color'))

        page.goto(f"{self.site.url}/skills/?category=all")
        total = len(json.loads((ROOT / 'data/skills.json').read_text(encoding='utf-8')))
        # The complete directory now renders lightweight text-first cards,
        # while the eight curated showcase cards keep distinct SVG icons.
        # Test the new all-catalog contract instead of requiring deleted icons.
        page.wait_for_function(
            'total => document.querySelectorAll("#skill-grid .skill-card").length === total',
            arg=total,
        )
        ids = page.locator('#skill-grid [data-skill-id]').evaluate_all(
            'items => items.map(item => item.dataset.skillId)'
        )
        self.assertEqual(len(set(ids)), total)
        page.reload()
        page.wait_for_function(
            'total => document.querySelectorAll("#skill-grid .skill-card").length === total',
            arg=total,
        )
        reloaded_ids = page.locator('#skill-grid [data-skill-id]').evaluate_all(
            'items => items.map(item => item.dataset.skillId)'
        )
        self.assertEqual(reloaded_ids, ids)
        page.close()

    def test_skill_detail_dialog_stays_inside_narrow_viewports(self):
        page = self.new_page()
        page.set_viewport_size({"width": 720, "height": 700})
        page.goto(f"{self.site.url}/skills/?category=documents")
        page.click('.skill-details[data-skill-id="anthropics-docx"]')
        page.wait_for_selector("#skill-dialog[open]")
        self.assertTrue(page.locator("#dialog-skill-test").is_visible())
        self.assertIn("BLOCKED", page.locator("#dialog-skill-test").inner_text())
        self.assertTrue(page.locator("#dialog-skill-preview").is_hidden())
        self.assertTrue(page.locator("#dialog-style-section").is_hidden())

        for width, height in ((720, 700), (390, 844)):
            page.set_viewport_size({"width": width, "height": height})
            page.wait_for_timeout(50)
            dialog_box = page.locator("#skill-dialog").bounding_box()
            heading_box = page.locator("#dialog-skill-name").bounding_box()
            self.assertIsNotNone(dialog_box)
            self.assertIsNotNone(heading_box)
            self.assertGreaterEqual(dialog_box["x"], -0.5)
            self.assertGreaterEqual(dialog_box["y"], -0.5)
            self.assertLessEqual(dialog_box["x"] + dialog_box["width"], width + 0.5)
            self.assertLessEqual(dialog_box["y"] + dialog_box["height"], height + 0.5)
            self.assertGreaterEqual(heading_box["x"], dialog_box["x"] + 8)

        page.click(".skill-dialog-close")
        page.set_viewport_size({"width": 720, "height": 700})
        page.click('.skill-details[data-skill-id="anthropics-pdf"]')
        page.wait_for_selector("#skill-dialog[open]")
        self.assertIn("8.7/10", page.locator("#dialog-skill-test").inner_text())
        self.assertIn("端到端通过", page.locator("#dialog-skill-test").inner_text())
        self.assertIn("真实生成 2 页退款 PDF", page.locator("#dialog-skill-test").inner_text())
        self.assertTrue(page.locator("#dialog-skill-preview").is_hidden())

        self.assertEqual(
            [problem for problem in page.problems if not problem.startswith("Failed to load resource")],
            [],
            page.problems,
        )

    def test_file_protocol_search_filter_and_drawer(self):
        page = self.new_page()
        page.goto(HTML_PATH.as_uri())
        page.wait_for_function("document.body.dataset.dataSource === 'embedded'")
        page.click(".prototype-tabs button[data-filter='all']")
        page.click(".category-card[data-filter='ide']")
        ide_count = sum(1 for offer in active_offers() if offer.get("productType") == "free_ide")
        self.assertEqual(self.visible_offers(page), ide_count)

        page.locator("#catalog-search").evaluate(
            "(el) => { el.value = 'Qwen3'; el.dispatchEvent(new Event('input', { bubbles: true })); }"
        )
        self.assertGreater(self.visible_offers(page), 0)

        page.locator("#catalog-search").evaluate(
            "(el) => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); }"
        )
        self.assertEqual(self.visible_offers(page), ide_count)
        page.click(".offer[data-detail='comate'] .row-arrow")
        page.wait_for_selector("#drawer.open")
        self.assertEqual(page.locator("#drawerRegister").get_attribute("href"), "https://comate.baidu.com/zh")
        self.assertIn("Auto-Free", page.locator("#drawerTitle").inner_text())
        page.keyboard.press("Escape")
        self.assertNotIn("open", page.locator("#drawer").get_attribute("class"))


    def test_homepage_aurora_phase_one_visual_contracts(self):
        page = self.new_page()
        page.set_viewport_size({"width": 1440, "height": 1000})
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}")
        page.wait_for_function("document.body.dataset.dataSource !== undefined")
        self.assertEqual(page.locator("body").get_attribute("data-visual-style"), "aurora")
        for toggle in page.locator(".fl-site-theme-toggle").all():
            self.assertEqual(toggle.evaluate("el => getComputedStyle(el).display"), "none")
        hero = page.locator(".prototype-hero").bounding_box()
        hot = page.locator(".prototype-hot").bounding_box()
        offers = page.locator(".prototype-fresh").bounding_box()
        self.assertIsNotNone(hero)
        self.assertIsNotNone(hot)
        self.assertIsNotNone(offers)
        self.assertLess(hero["y"], hot["y"])
        self.assertLess(hot["y"], offers["y"])
        self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 1444)
        page.close()

    def test_homepage_390px_drawer_and_responsive_search(self):
        page = self.new_page()
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}")
        page.wait_for_selector(".prototype-hero")
        page.wait_for_selector("#fl-shared-site-menu")

        self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 394)
        menu = page.locator(".fl-mobile-menu-button")
        self.assertTrue(menu.is_visible())
        self.assertEqual(menu.get_attribute("aria-expanded"), "false")
        self.assertEqual(page.locator(".fl-site-nav > a").count(), 9)
        menu = page.locator(".fl-mobile-menu-button")
        self.assertTrue(menu.is_visible())
        self.assertEqual(menu.get_attribute("aria-expanded"), "false")
        self.assertFalse(page.locator(".fl-site-nav > a").first.is_visible())
        menu.click()
        self.assertEqual(menu.get_attribute("aria-expanded"), "true")
        self.assertTrue(page.locator(".fl-site-nav > a").first.is_visible())
        page.keyboard.press("Escape")
        self.assertEqual(menu.get_attribute("aria-expanded"), "false")

        self.assertTrue(page.locator(".prototype-hot-card").first.is_visible())
        self.assertEqual(page.locator(".prototype-hot-card").count(), 4)
        page.close()

    def test_models_directory_390px_opens_accessible_card_view(self):
        page = self.new_page()
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(f"{self.site.url}/models/all/")
        page.wait_for_selector("#model-directory")
        page.wait_for_function(
            "() => document.querySelector('#model-directory')?.dataset.catalogView === 'cards'"
        )
        self.assertTrue(page.locator("#model-directory .catalog-row").first.is_visible())
        self.assertEqual(page.locator("#model-directory").get_attribute("data-catalog-view"), "cards")
        self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 394)
        page.close()

    def test_featured_resource_link_filters_catalog(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}")
        page.wait_for_function("document.body.dataset.dataSource === 'network'")
        tab = page.locator(".prototype-tabs button[data-filter='free_quota']")
        tab.click()
        self.assertEqual(tab.get_attribute("aria-pressed"), "true")
        self.assertTrue(page.locator("#catalog-offers").is_visible())
        page.close()

    def test_student_filter_reveals_catalog_without_promoting_noindex_route(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}")
        tab = page.locator(".prototype-tabs button[data-filter='student']")
        tab.click()
        self.assertTrue(page.locator("#catalog-offers").is_visible())
        self.assertTrue(page.locator(".filter-chip[data-filter='student'].active").count())
        for link in page.locator(".featured-resource-link[data-filter='student']").all():
            self.assertEqual(link.get_attribute("href"), "#catalog-offers")
        page.close()

    def test_featured_resource_link_filters_catalog_without_stale_query(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}")
        page.wait_for_function("document.body.dataset.dataSource === 'network'")
        web = page.locator(".prototype-tabs button[data-filter='web']")
        web.click()
        self.assertEqual(web.get_attribute("aria-pressed"), "true")
        self.assertEqual(page.locator(".prototype-tabs button[aria-pressed='true']").count(), 1)
        self.assertTrue(page.locator("#catalog-offers").is_visible())
        page.close()

    def test_homepage_prototype_tabs_filter_the_catalog(self):
        page = self.new_page()
        page.goto(HTML_PATH.as_uri())
        page.wait_for_function("document.body.dataset.dataSource === 'embedded'")
        tab = page.locator(".prototype-tabs button[data-filter='agent']")
        tab.click()
        self.assertEqual(tab.get_attribute("aria-pressed"), "true")
        self.assertTrue(page.locator("#catalog-offers").is_visible())
        page.close()

    def test_web_offer_drawer_shows_usage_guide(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/offers/tinyfish-search-fetch-free/")
        page.wait_for_selector("main")
        self.assertIn("TinyFish", page.locator("main").inner_text())
        # Offer pages are Chinese-first since the 2026-10 Chinese copy pass.
        self.assertIn("Search 和 Fetch", page.locator("main").inner_text())
        self.assertGreater(page.locator("main a[href^='https://']").count(), 0)
        page.close()

    def test_http_protocol_prefers_network_json(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}")
        page.wait_for_function("document.body.dataset.dataSource === 'network'")
        page.click(".prototype-tabs button[data-filter='all']")
        ranked = read_ranked_offers()
        self.load_all_offers(page)
        self.assertEqual(self.visible_offers(page), len(active_offers()))
        item_list = page.evaluate("JSON.parse(document.getElementById('ld-dynamic').textContent)['@graph'][0]['itemListElement']")
        self.assertEqual(len(item_list), len(ranked))
        self.assertEqual([entry["name"] for entry in item_list[:5]], [offer["title"] for offer in ranked[:5]])
        self.assertEqual(len(page.problems), 0, (page.problems, page.bad_responses))


    def test_locale_query_switches_shell_language(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}?lang=en#catalog-offers")
        page.wait_for_function("document.body.dataset.dataSource !== undefined")
        self.assertEqual(page.evaluate("document.documentElement.lang"), "en")
        self.assertEqual(page.locator('[data-site-nav="logs"] span:last-child').inner_text(), "Discoveries")
        self.assertEqual(page.locator("[data-reference-locale-toggle]").inner_text(), "中文")

        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}?lang=zh-CN#catalog-offers")
        page.wait_for_function("document.body.dataset.dataSource !== undefined")
        self.assertEqual(page.evaluate("document.documentElement.lang"), "zh-CN")
        self.assertEqual(page.locator('[data-site-nav="logs"] span:last-child').inner_text(), "每日发现")
        self.assertEqual(page.locator("[data-reference-locale-toggle]").inner_text(), "EN")
        self.assertEqual(len(page.problems), 0, (page.problems, page.bad_responses))

    def test_locale_toggle_keeps_query_clean_and_preserves_hash(self):
        page = self.new_page()
        page.goto(f"{self.site.url}/{self.PAGE_URL_PATH}?lang=zh-CN#catalog-offers")
        page.wait_for_function("document.body.dataset.dataSource !== undefined")
        page.click("[data-reference-locale-toggle]")
        self.assertEqual(page.evaluate("document.documentElement.lang"), "en")
        # Locale lives in local storage now; the URL stays canonical (no ?lang=) with its hash.
        self.assertNotIn("?lang=", page.url)
        self.assertTrue(page.url.endswith("#catalog-offers"), page.url)
        self.assertEqual(len(page.problems), 0, page.problems)

    def test_http_protocol_falls_back_to_embedded_when_json_missing(self):
        with tempfile.TemporaryDirectory() as directory:
            design = Path(directory) / "design"
            design.mkdir()
            (design / HTML_PATH.name).write_text(HTML_PATH.read_text(encoding="utf-8"), encoding="utf-8")
            js = Path(directory) / "js"
            js.mkdir()
            (js / "freellm-sync.js").write_text((ROOT / "js" / "freellm-sync.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "reference-shell.js").write_text((ROOT / "js" / "reference-shell.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "site-navigation.js").write_text((ROOT / "js" / "site-navigation.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "scan-trust.js").write_text((ROOT / "js" / "scan-trust.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "offer-expiry-board.js").write_text((ROOT / "js" / "offer-expiry-board.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "project-feature-news.js").write_text((ROOT / "js" / "project-feature-news.js").read_text(encoding="utf-8"), encoding="utf-8")
            for source in (ROOT / "js").glob("homepage*.js"):
                (js / source.name).write_text(source.read_text(encoding="utf-8"), encoding="utf-8")
            css = Path(directory) / "css"
            css.mkdir()
            (css / "freellm-pastel-ui.css").write_text((ROOT / "css" / "freellm-pastel-ui.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "aurora-home.css").write_text((ROOT / "css" / "aurora-home.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "reference-ui.css").write_text((ROOT / "css" / "reference-ui.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "home-prototype-exact.css").write_text((ROOT / "css" / "home-prototype-exact.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "home-prototype-critical.css").write_text((ROOT / "css" / "home-prototype-critical.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "reference-rail.css").write_text((ROOT / "css" / "reference-rail.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "primary-menu.css").write_text((ROOT / "css" / "primary-menu.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "home-trust.css").write_text((ROOT / "css" / "home-trust.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "project-feature-news.css").write_text((ROOT / "css" / "project-feature-news.css").read_text(encoding="utf-8"), encoding="utf-8")
            for source in (ROOT / "css").glob("homepage*.css"):
                (css / source.name).write_text(source.read_text(encoding="utf-8"), encoding="utf-8")
            assets = Path(directory) / "assets" / "reference"
            assets.mkdir(parents=True)
            (assets / "home-hero.svg").write_text((ROOT / "assets" / "reference" / "home-hero.svg").read_text(encoding="utf-8"), encoding="utf-8")
            for name in ("rail-brand.png", "rail-bottom.png"):
                (assets / name).write_bytes((ROOT / "assets" / "reference" / name).read_bytes())
            data = Path(directory) / "data"
            data.mkdir()
            (data / "scan-summary.json").write_text((ROOT / "data" / "scan-summary.json").read_text(encoding="utf-8"), encoding="utf-8")
            (data / "offers.json").write_text(OFFERS_PATH.read_text(encoding="utf-8"), encoding="utf-8")
            (data / "offers.js").write_text(OFFERS_BUNDLE_PATH.read_text(encoding="utf-8"), encoding="utf-8")
            (data / "scan-summary.json").write_text((ROOT / "data" / "scan-summary.json").read_text(encoding="utf-8"), encoding="utf-8")
            # The expiry widget consumes canonical offers, not ranked-offers.json.
            # Only the two explicitly mocked ranking/signals calls should 404.
            (data / "offers.json").write_text(OFFERS_PATH.read_text(encoding="utf-8"), encoding="utf-8")
            (Path(directory) / "daily-update-status.json").write_text("{}\n", encoding="utf-8")
            site = _LocalSite(Path(directory))
            self.addCleanup(site.stop)
            page = self.new_page()
            page.goto(f"{site.url}/{self.PAGE_URL_PATH}")
            page.wait_for_function("document.body.dataset.dataSource === 'embedded-fallback'")
            page.click(".prototype-tabs button[data-filter='all']")
            self.load_all_offers(page)
            self.assertEqual(self.visible_offers(page), len(active_offers()))
            # 场景本身就是两个 data JSON 404；除此之外不允许任何失败请求或 JS 错误。
            self.assertEqual(
                sorted(url.rsplit("/", 1)[-1] for _, url in page.bad_responses),
                ["community-signals.json", "offers-ranked.json"],
            )
            self.assertEqual([p for p in page.problems if not p.startswith("Failed to load resource")], [], page.problems)

    def test_missing_data_shows_readable_error(self):
        with tempfile.TemporaryDirectory() as directory:
            design = Path(directory) / "design"
            design.mkdir()
            (design / HTML_PATH.name).write_text(HTML_PATH.read_text(encoding="utf-8"), encoding="utf-8")
            js = Path(directory) / "js"
            js.mkdir()
            (js / "freellm-sync.js").write_text((ROOT / "js" / "freellm-sync.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "reference-shell.js").write_text((ROOT / "js" / "reference-shell.js").read_text(encoding="utf-8"), encoding="utf-8")
            (js / "site-navigation.js").write_text((ROOT / "js" / "site-navigation.js").read_text(encoding="utf-8"), encoding="utf-8")
            for source in (ROOT / "js").glob("homepage*.js"):
                (js / source.name).write_text(source.read_text(encoding="utf-8"), encoding="utf-8")
            css = Path(directory) / "css"
            css.mkdir()
            (css / "freellm-pastel-ui.css").write_text((ROOT / "css" / "freellm-pastel-ui.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "aurora-home.css").write_text((ROOT / "css" / "aurora-home.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "reference-ui.css").write_text((ROOT / "css" / "reference-ui.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "home-prototype-exact.css").write_text((ROOT / "css" / "home-prototype-exact.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "reference-rail.css").write_text((ROOT / "css" / "reference-rail.css").read_text(encoding="utf-8"), encoding="utf-8")
            (css / "primary-menu.css").write_text((ROOT / "css" / "primary-menu.css").read_text(encoding="utf-8"), encoding="utf-8")
            for source in (ROOT / "css").glob("homepage*.css"):
                (css / source.name).write_text(source.read_text(encoding="utf-8"), encoding="utf-8")
            site = _LocalSite(Path(directory))
            self.addCleanup(site.stop)
            page = self.new_page()
            page.goto(f"{site.url}/{self.PAGE_URL_PATH}")
            page.wait_for_selector(".prototype-hot-card")
            self.assertTrue(page.locator(".prototype-home").is_visible())
            self.assertEqual(page.locator(".prototype-hot-card").count(), 4)


if __name__ == "__main__":
    unittest.main()
