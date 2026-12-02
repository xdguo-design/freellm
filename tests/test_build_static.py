import json
import tempfile
import unittest
from pathlib import Path

from scripts.build_static import (
    build,
    normalize_home_section_priority,
    update_home_hotspots,
    update_home_latest_discovery,
    update_trust_copy,
)


class BuildStaticTests(unittest.TestCase):
    def test_home_discovery_shows_unique_new_count_and_all_entries_link(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            log_dir = root / "daily-log"
            log_dir.mkdir()
            (log_dir / "2026-10-11.json").write_text(json.dumps({
                "date": "2026-10-11",
                "events": [
                    {"eventType": "new", "id": "model-a", "title": "Model A"},
                    {"eventType": "new_route", "id": "offer-b", "title": "Offer B"},
                    {"eventType": "recovered", "id": "old-c", "title": "Old C"},
                ],
                "curatedEvents": [
                    {"eventType": "new", "id": "model-a", "title": "Model A"},
                ],
            }, ensure_ascii=False), encoding="utf-8")
            source = '<div id="home-latest-discovery"><span>旧标签</span><a>单条旧资源</a></div>'

            rendered = update_home_latest_discovery(source, data_path)

            self.assertIn("新增 2 项", rendered)
            self.assertIn('href="/logs/#discovery-day-2026-10-11"', rendered)
            self.assertIn("查看今日发现", rendered)
            self.assertIn("每日发现", rendered)
            self.assertNotIn("Model A", rendered)
            self.assertNotIn("Offer B", rendered)

    def test_home_discovery_shows_zero_when_latest_log_has_no_additions(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            log_dir = root / "daily-log"
            log_dir.mkdir()
            (log_dir / "2026-10-12.json").write_text(json.dumps({
                "date": "2026-10-12",
                "events": [{"eventType": "recovered", "id": "offer-a"}],
            }), encoding="utf-8")
            source = '<div id="home-latest-discovery">placeholder</div>'

            rendered = update_home_latest_discovery(source, root / "offers.json")

            self.assertIn("新增 0 项", rendered)
            self.assertIn('href="/logs/#discovery-day-2026-10-12"', rendered)

    def test_home_discovery_uses_generic_link_when_no_valid_log_exists(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            log_dir = root / "daily-log"
            log_dir.mkdir()
            (log_dir / "2026-10-12.json").write_text("not json", encoding="utf-8")
            source = '<div id="home-latest-discovery">placeholder</div>'

            rendered = update_home_latest_discovery(source, root / "offers.json")

            self.assertIn("暂无日志", rendered)
            self.assertIn('href="/logs/"', rendered)
            self.assertIn("查看每日发现", rendered)

    def test_home_scan_summary_follows_resource_catalog(self):
        html = (
            '<section id="weekly-changes">Scan summary</section>'
            '<section id="catalog-offers">Resource catalog</section>'
        )

        rendered = normalize_home_section_priority(html)

        self.assertLess(rendered.index('id="catalog-offers"'), rendered.index('id="weekly-changes"'))

    def test_trust_copy_distinguishes_source_and_verification_status(self):
        rendered = update_trust_copy("每日核验 · 真实免费 / 通过人工核验，确认可免费使用")
        self.assertIn("官方来源 · 条件透明", rendered)
        self.assertIn("显示官方条件与最近核验日期", rendered)
        self.assertNotIn("每日核验 · 真实免费", rendered)

    def test_build_renders_current_count_static_offer_and_detail_url(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            html_path = root / "index.html"
            offer = {
                "id": "x", "order": 1, "date": "2026-09-06", "name": "X",
                "provider": "X", "model": "X", "type": ["free"],
                "productType": "api", "freeMechanism": "permanent",
                "freeSummary": "每月免费额度", "validitySummary": "长期",
                "accessSummary": "全球", "title": "X", "why": "x",
                "mechanism": "x", "validity": "x", "access": "x",
                "command": "x", "register": "https://example.com",
                "links": [["官方", "https://example.com"]],
                "sourceUrls": ["https://example.com"], "evidence": "x",
                "status": "verified", "confidence": "high",
                "lastVerifiedAt": "2026-09-06",
            }
            data_path.write_text(json.dumps([offer]), encoding="utf-8")
            (root / "scan-summary.json").write_text(json.dumps({
                "schemaVersion": 1,
                "date": "2026-10-09",
                "snapshotDate": "2026-10-08",
                "newCount": 1,
                "newModels": 0,
                "models": 3,
                "offers": 1,
            }), encoding="utf-8")
            html_path.write_text(
                '<b id="heroCount">27</b>'
                '<b data-category-count="all">27</b>'
                '<div id="catalog-offer-rows"></div>'
                '<script type="application/json" id="offer-data">[]</script>'
                '<script type="application/ld+json" id="ld-dynamic">'
                '{"@graph":[{"itemListElement":[]}]}</script>',
                encoding="utf-8",
            )

            self.assertTrue(build(data_path, html_path))
            rendered = html_path.read_text(encoding="utf-8")

            # Hero total and the "全部" chip share one count (scripts/site_counts.py).
            self.assertIn('<b id="heroCount">1</b>', rendered)
            self.assertIn('<b data-category-count="all">1</b>', rendered)
            self.assertIn('href="/offers/x/"', rendered)
            self.assertIn('"url": "https://freellm.top/offers/x/"', rendered)

    def test_build_writes_external_offer_bundle_and_removes_legacy_inline_data(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            html_path = root / "index.html"
            data_path.write_text(json.dumps([{
                "id": "x", "order": 1, "date": "2026-09-06", "name": "X", "provider": "X", "model": "X", "type": ["free"], "productType": "api", "freeMechanism": "permanent", "freeSummary": "free", "validitySummary": "ongoing", "accessSummary": "global", "title": "X", "why": "x", "mechanism": "x", "validity": "x", "access": "x", "command": "x", "register": "https://example.com", "links": [["x", "https://example.com"]], "sourceUrls": ["https://example.com"], "evidence": "x", "status": "verified", "confidence": "high", "lastVerifiedAt": "2026-09-06"
            }]), encoding="utf-8")
            html_path.write_text('<script type="application/json" id="offer-data">\n[]\n</script>', encoding="utf-8")
            self.assertTrue(build(data_path, html_path))
            rendered = html_path.read_text(encoding="utf-8")
            bundle = data_path.with_suffix(".js").read_text(encoding="utf-8")
            self.assertNotIn('id="offer-data"', rendered)
            self.assertIn('"id":"x"', bundle)
            self.assertTrue(bundle.startswith("window.FREELLM_OFFERS = "))

    def test_static_catalog_pins_key_offers_first_and_renders_marks(self):
        from scripts.build_static import render_static_catalog

        def offer(offer_id, order, **extra):
            base = {
                "id": offer_id, "order": order, "date": "2026-09-06", "name": offer_id,
                "provider": "P", "model": "M", "type": ["free"], "productType": "api",
                "freeMechanism": "permanent", "freeSummary": "free", "validitySummary": "ongoing",
                "accessSummary": "global", "title": offer_id, "why": "x", "mechanism": "x",
                "validity": "x", "access": "x", "command": "x", "register": "https://example.com",
                "links": [["x", "https://example.com"]], "sourceUrls": ["https://example.com"],
                "evidence": "x", "status": "verified", "confidence": "high",
                "lastVerifiedAt": "2026-09-06",
            }
            base.update(extra)
            return base

        data = [
            offer("plain", 1),
            offer("keyed", 2, key=True),
            offer("cn-twin", 3, key=True, editions=["cn", "intl"], editionOf="cn", siblingEditionId="intl-twin"),
            offer("intl-twin", 4, editions=["cn", "intl"], editionOf="intl", siblingEditionId="cn-twin",
                  handsOn={"testedAt": "2026-09-15", "note": "实测通过"}),
            offer("dual-entry", 5, editions=["cn", "intl"], handsOn={"testedAt": "2026-09-15", "note": "x"}),
        ]
        rendered = render_static_catalog(data)

        self.assertLess(rendered.index('data-detail="keyed"'), rendered.index('data-detail="plain"'))
        self.assertLess(rendered.index('data-detail="cn-twin"'), rendered.index('data-detail="plain"'))
        self.assertIn("★ 重点", rendered)
        self.assertIn("国内版", rendered)
        self.assertIn("国际版", rendered)
        self.assertIn("国内+国际双入口", rendered)
        self.assertIn('href="/offers/intl-twin/"', rendered)
        self.assertIn("也有国际版", rendered)
        self.assertIn("也有国内版", rendered)
        self.assertIn("✓ 实测好用", rendered)

    def test_build_injects_latest_daily_log_date_and_link(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            log_dir = root / "daily-log"
            html_path = root / "index.html"
            offer = {"id": "x", "order": 1, "date": "2026-09-06", "name": "X", "provider": "X", "model": "X", "type": ["free"], "productType": "api", "freeMechanism": "permanent", "freeSummary": "free", "validitySummary": "ongoing", "accessSummary": "global", "title": "X", "why": "x", "mechanism": "x", "validity": "x", "access": "x", "command": "x", "register": "https://example.com", "links": [["x", "https://example.com"]], "sourceUrls": ["https://example.com"], "evidence": "x", "status": "verified", "confidence": "high", "lastVerifiedAt": "2026-09-06"}
            data_path.write_text(json.dumps([offer]), encoding="utf-8")
            log_dir.mkdir()
            (log_dir / "2026-09-10.json").write_text(json.dumps({"date": "2026-09-10", "events": [{"eventType": "new"}]}), encoding="utf-8")
            html_path.write_text('<span>▣ &nbsp;2026 年 9 月 7 日</span><script type="application/json" id="offer-data">[]</script><script type="application/ld+json" id="ld-dynamic">{"@graph":[{}]}</script>', encoding="utf-8")
            self.assertTrue(build(data_path, html_path))
            rendered = html_path.read_text(encoding="utf-8")
            self.assertIn("2026 年 9 月 10 日", rendered)
            self.assertIn('href="/logs/"', rendered)

    def test_build_injects_dynamic_daily_update_badge(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            log_dir = root / "daily-log"
            html_path = root / "index.html"
            offer = {"id": "x", "order": 1, "date": "2026-09-06", "name": "X", "provider": "X", "model": "X", "type": ["free"], "productType": "api", "freeMechanism": "permanent", "freeSummary": "free", "validitySummary": "ongoing", "accessSummary": "global", "title": "X", "why": "x", "mechanism": "x", "validity": "x", "access": "x", "command": "x", "register": "https://example.com", "links": [["x", "https://example.com"]], "sourceUrls": ["https://example.com"], "evidence": "x", "status": "verified", "confidence": "high", "lastVerifiedAt": "2026-09-06"}
            data_path.write_text(json.dumps([offer]), encoding="utf-8")
            log_dir.mkdir()
            (log_dir / "2026-09-10.json").write_text(json.dumps({
                "date": "2026-09-10",
                "events": [{"eventType": "new"}],
                "curatedEvents": [{"eventType": "new"}, {"eventType": "recovered"}],
            }), encoding="utf-8")
            html_path.write_text('<span>▣ &nbsp;2026 年 9 月 7 日</span><span id="daily-log-badge" data-new-count="0" data-change-count="0">今日有更新</span><script type="application/json" id="offer-data">[]</script><script type="application/ld+json" id="ld-dynamic">{"@graph":[{}]}</script>', encoding="utf-8")

            self.assertTrue(build(data_path, html_path))
            rendered = html_path.read_text(encoding="utf-8")
            self.assertIn('id="daily-log-badge" data-new-count="2" data-change-count="3">新增 2 项</span>', rendered)


    def test_build_emits_ranked_runtime_data_when_ranking_artifact_exists(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            html_path = root / "index.html"

            def offer(offer_id, order):
                return {
                    "id": offer_id, "order": order, "date": "2026-09-01", "name": offer_id,
                    "provider": "Example", "model": offer_id, "type": ["free"], "productType": "api",
                    "freeMechanism": "permanent", "freeSummary": "free", "validitySummary": "ongoing",
                    "accessSummary": "global", "title": offer_id, "why": "x", "mechanism": "x",
                    "validity": "x", "access": "x", "command": "x", "register": "https://example.com",
                    "links": [["x", "https://example.com"]], "sourceUrls": ["https://example.com"],
                    "evidence": "x", "status": "verified", "confidence": "high",
                    "lastVerifiedAt": "2026-09-01",
                }

            data_path.write_text(json.dumps([offer("old-first", 1), offer("ranked-first", 2)]), encoding="utf-8")
            (root / "ranked-offers.json").write_text(json.dumps({
                "version": 1,
                "asOf": "2026-09-22",
                "items": [
                    {
                        "rank": 1, "id": "ranked-first", "rankingScore": 88.5,
                        "components": {"freshnessScore": 100}, "penaltyScore": 0,
                        "penalties": [], "manualBoost": 0, "pinned": False,
                    },
                    {
                        "rank": 2, "id": "old-first", "rankingScore": 55.0,
                        "components": {"freshnessScore": 20}, "penaltyScore": 0,
                        "penalties": [], "manualBoost": 0, "pinned": False,
                    },
                ],
            }), encoding="utf-8")
            html_path.write_text(
                '<body><div id="catalog-offer-rows"></div>'
                '<script type="application/ld+json" id="ld-dynamic">'
                '{"@graph":[{"itemListElement":[]}]}</script></body>',
                encoding="utf-8",
            )

            self.assertTrue(build(data_path, html_path))

            ranked = json.loads((root / "offers-ranked.json").read_text(encoding="utf-8"))
            self.assertEqual([item["id"] for item in ranked], ["ranked-first", "old-first"])
            self.assertEqual([item["order"] for item in ranked], [1, 2])
            self.assertEqual(ranked[0]["sourceOrder"], 2)
            self.assertEqual(ranked[0]["rankingScore"], 88.5)
            self.assertEqual(ranked[0]["ranking"]["asOf"], "2026-09-22")

            bundle = (root / "offers.js").read_text(encoding="utf-8")
            self.assertLess(bundle.index('"id":"ranked-first"'), bundle.index('"id":"old-first"'))
            rendered = html_path.read_text(encoding="utf-8")
            self.assertIn('data-offers-url="../data/offers-ranked.json"', rendered)

    def test_build_rejects_stale_ranking_artifact(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data_path = root / "offers.json"
            html_path = root / "index.html"
            offer = {
                "id": "current", "order": 1, "date": "2026-09-01", "name": "current",
                "provider": "Example", "model": "current", "type": ["free"], "productType": "api",
                "freeMechanism": "permanent", "freeSummary": "free", "validitySummary": "ongoing",
                "accessSummary": "global", "title": "current", "why": "x", "mechanism": "x",
                "validity": "x", "access": "x", "command": "x", "register": "https://example.com",
                "links": [["x", "https://example.com"]], "sourceUrls": ["https://example.com"],
                "evidence": "x", "status": "verified", "confidence": "high",
                "lastVerifiedAt": "2026-09-01",
            }
            data_path.write_text(json.dumps([offer]), encoding="utf-8")
            (root / "ranked-offers.json").write_text(json.dumps({
                "version": 1, "asOf": "2026-09-22",
                "items": [{"rank": 1, "id": "stale", "rankingScore": 50}],
            }), encoding="utf-8")
            html_path.write_text("<body></body>", encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "does not match offers data"):
                build(data_path, html_path)


if __name__ == "__main__":
    unittest.main()

    def test_shared_counts_separate_ended_review_and_current_offers(self):
        from scripts.site_counts import compute_site_counts, is_active_offer

        offers = [
            {"id": "active", "status": "verified"},
            {"id": "ended", "status": "expired"},
            {"id": "review", "status": "needs_review"},
            {"id": "past-date", "status": "verified", "expires_at": "2026-10-13"},
        ]
        counts = compute_site_counts(offers, [], "2026-10-20")
        self.assertEqual(counts["offers"], 1)
        self.assertEqual(counts["offersTotal"], 4)
        self.assertEqual(counts["offersExpired"], 2)
        self.assertEqual(counts["offersNeedsReview"], 1)
        self.assertEqual(counts["offersInactive"], 3)
        self.assertFalse(is_active_offer(offers[1], "2026-10-20"))
        self.assertFalse(is_active_offer(offers[2], "2026-10-20"))
        self.assertFalse(is_active_offer(offers[3], "2026-10-20"))

    def test_static_catalog_uses_chinese_overlay_and_hides_non_current_offers(self):
        from scripts.build_static import render_static_catalog

        data = [
            {
                "id": "active", "status": "verified", "title": "Active offer", "provider": "Provider",
                "freeSummary": "ENGLISH-ONLY-FREE-SUMMARY", "freeSummaryZh": "中文免费额度摘要",
                "validitySummary": "Ongoing", "accessSummary": "Global", "lastVerifiedAt": "2026-10-20",
            },
            {
                "id": "review", "status": "needs_review", "title": "REVIEW-ONLY-TITLE", "provider": "Provider",
                "freeSummary": "REVIEW-ONLY-SUMMARY", "lastVerifiedAt": "2026-10-20",
            },
            {
                "id": "ended", "status": "expired", "title": "ENDED-ONLY-TITLE", "provider": "Provider",
                "freeSummary": "ENDED-ONLY-SUMMARY", "lastVerifiedAt": "2026-10-20",
            },
        ]
        rendered = render_static_catalog(data, reference_date="2026-10-20")
        self.assertIn("中文免费额度摘要", rendered)
        self.assertNotIn("ENGLISH-ONLY-FREE-SUMMARY", rendered)
        self.assertNotIn("REVIEW-ONLY-TITLE", rendered)
        self.assertNotIn("ENDED-ONLY-TITLE", rendered)



class HomeHotspotTests(unittest.TestCase):
    """The hotspot board must follow the daily brief instead of ageing in place."""

    SECTION = (
        '<section class="prototype-hot" aria-labelledby="prototype-hot-title">'
        '<div class="prototype-hot-head">'
        '<div class="prototype-hot-title"><h2 id="prototype-hot-title">近期 AI 热点</h2>'
        '<p>公众号精选 · 1 篇，发布于 2026-10-11</p></div>'
        '<div class="prototype-hot-metrics"><span>1 篇公众号精选</span></div>'
        '</div>'
        '<div class="prototype-hot-grid">'
        '<article class="prototype-hot-card"><h3>手写旧卡</h3>'
        '<a href="https://mp.weixin.qq.com/s/OLD" target="_blank">阅读原文 →</a></article>'
        '</div>'
        '</section>'
    )

    def _brief(self, root: Path, date: str = "2026-12-02") -> None:
        news_dir = root / "news"
        news_dir.mkdir(exist_ok=True)
        (news_dir / f"{date}.json").write_text(json.dumps({
            "schemaVersion": 1,
            "date": date,
            "titleZh": "测试日报标题足够长",
            "summaryZh": "摘要" * 20,
            "items": [
                {
                    "newsId": f"n{index}",
                    "title": f"日报文章 {index}",
                    "account": "量子位",
                    "publishedAt": f"{date}T09:0{index}:00+08:00",
                    "url": f"https://mp.weixin.qq.com/s/LIVE{index}",
                    "summaryZh": "这条新闻讲了一件与免费额度有关的事。",
                    "tags": ["模型发布"],
                    "relatedLinks": [],
                }
                for index in range(1, 5)
            ],
        }, ensure_ascii=False), encoding="utf-8")

    def test_brief_replaces_the_hand_written_cards(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "offers.json").write_text("[]", encoding="utf-8")
            self._brief(root)

            rendered = update_home_hotspots(self.SECTION, root / "offers.json")

            self.assertIn("fl-hotspot-live", rendered)
            self.assertIn("https://mp.weixin.qq.com/s/LIVE1", rendered)
            self.assertIn("每日 AI 日报 · 最近一期 2026-12-02", rendered)
            # Only the rendered grid counts; the hand-written cards live on
            # inside the fallback template and must not be injected into it.
            grid = rendered.split("<template", 1)[0]
            self.assertEqual(grid.count('class="prototype-hot-card'), 4)
            self.assertNotIn("手写旧卡", grid)

    def test_brief_is_wrapped_in_an_inert_fallback_template(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "offers.json").write_text("[]", encoding="utf-8")
            self._brief(root)

            rendered = update_home_hotspots(self.SECTION, root / "offers.json")

            # The hand-written board has to survive for days without a brief.
            self.assertIn("<template data-hotspot-fallback>", rendered)
            self.assertIn("手写旧卡", rendered)

    def test_board_restores_when_the_brief_disappears(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "offers.json").write_text("[]", encoding="utf-8")
            self._brief(root)
            live = update_home_hotspots(self.SECTION, root / "offers.json")

            (root / "news" / "2026-12-02.json").unlink()
            restored = update_home_hotspots(live, root / "offers.json")

            self.assertIn("手写旧卡", restored)
            self.assertNotIn("fl-hotspot-live", restored)
            self.assertNotIn("data-hotspot-fallback", restored)
            self.assertIn("公众号精选 · 1 篇，发布于 2026-10-11", restored)

    def test_live_builds_are_idempotent(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "offers.json").write_text("[]", encoding="utf-8")
            self._brief(root)

            once = update_home_hotspots(self.SECTION, root / "offers.json")
            twice = update_home_hotspots(once, root / "offers.json")

            self.assertEqual(once, twice)
