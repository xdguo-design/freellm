"""Embed the JSON source into the static HTML fallback block."""

from __future__ import annotations

import argparse
import html as html_lib
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from crawler.schema import validate_offers
from scripts.site_counts import compute_site_counts, is_active_offer as _shared_is_active_offer, reference_date_for
from crawler.source_tiers import THIRD_PARTY_SHORT_ZH, is_third_party_relay
from scripts import daily_discoveries as discoveries

START = '<script type="application/json" id="offer-data">'
END = "</script>"
LD_START = '<script type="application/ld+json" id="ld-dynamic">'
STATIC_OFFER_START = '<!-- STATIC-OFFERS:START -->'
STATIC_OFFER_END = '<!-- STATIC-OFFERS:END -->'
SITE_URL = "https://freellm.top"


SITE_CHROME = '''<script defer src="/js/site-navigation.js?v=20261015-spa2"></script>
<aside id="fl-shared-site-menu" class="fl-site-rail" aria-label="FreeLLM 主导航">
  <a class="fl-site-brand" href="/">
    <span class="fl-site-brand-mark" aria-hidden="true">AI</span>
    <span class="fl-site-brand-copy"><strong>FreeLLM</strong><small>AI for Everyone</small></span>
  </a>
  <nav class="fl-site-nav">
    <a href="/" data-site-nav="home" aria-current="page"><span class="fl-site-nav-icon" aria-hidden="true">⌂</span><span>首页</span></a>
    <a href="/models/" data-site-nav="models"><span class="fl-site-nav-icon" aria-hidden="true">▣</span><span>模型</span></a>
    <a href="/skills/" data-site-nav="skills"><span class="fl-site-nav-icon" aria-hidden="true">✦</span><span>技能</span></a>
    <a href="/prompts/" data-site-nav="prompts" aria-label="Prompt 模板库 / Prompt library"><span class="fl-site-nav-icon" aria-hidden="true">✧</span><span>提示词</span></a>
    <a href="/public-api/" data-site-nav="public-api" aria-label="公益 AI API 导航 / Public AI APIs"><span class="fl-site-nav-icon" aria-hidden="true">♡</span><span>公益站</span></a>
    <a href="/tools/" data-site-nav="tools"><span class="fl-site-nav-icon" aria-hidden="true">⌘</span><span>工具</span></a>
    <a href="/workflow/" data-site-nav="workflow"><span class="fl-site-nav-icon" aria-hidden="true">⌁</span><span>工作流</span></a>
    <a href="/logs/" data-site-nav="logs"><span class="fl-site-nav-icon" aria-hidden="true">◷</span><span>每日发现</span></a>
    <a href="/about/" data-site-nav="about"><span class="fl-site-nav-icon" aria-hidden="true">ⓘ</span><span>关于</span></a>
  </nav>
  <div class="fl-site-rail-note" aria-hidden="true"></div>
  <div class="prototype-rail-footer"><strong>FreeLLM</strong><span>让优质的 AI 资源<br>触手可及。</span><small>© 2026 FreeLLM</small></div>
</aside>
<div class="fl-site-ribbon">
  <span class="fl-site-ribbon-title">FREE AI INDEX / 免费 AI 资源导航</span>
  <span class="fl-site-ribbon-actions"><a href="/favorites/">我的收藏</a><a href="/skills/">技能实测 ↗</a></span>
</div>'''


def remove_legacy_global_nav(html: str) -> str:
    """The universal rail owns site navigation; page headers keep only local actions."""
    return re.sub(r'<nav class="top-nav"[^>]*>.*?</nav>', "", html, flags=re.I | re.S)


def ensure_pastel_shell(html: str) -> str:
    """Render the visual shell in HTML itself instead of depending on JS to add it."""
    updated = html
    # SITE_CHROME below owns the navigation initializer. Older generated pages
    # may have copies both before and after the rail, so remove them first.
    updated = re.sub(r'<script\b[^>]*\bsrc="/js/site-navigation\.js[^"]*"[^>]*></script>\s*', "", updated, flags=re.I)
    updated = re.sub(
        r'<html(?![^>]*\bclass=)([^>]*)>',
        r'<html class="fl-pastel-ui"\1>',
        updated,
        count=1,
        flags=re.I,
    )
    updated = re.sub(
        r'<html([^>]*\bclass=")([^"]*)(")',
        lambda m: f'<html{m.group(1)}{m.group(2)}{" " if m.group(2) else ""}fl-pastel-ui{m.group(3)}'
        if "fl-pastel-ui" not in m.group(2).split()
        else m.group(0),
        updated,
        count=1,
        flags=re.I,
    )
    body_match = re.search(r'<body([^>]*)>', updated, flags=re.I)
    if body_match:
        attrs = body_match.group(1)
        if 'class="' in attrs:
            attrs = re.sub(
                r'class="([^"]*)"',
                lambda m: f'class="{m.group(1)}{" " if m.group(1) else ""}fl-ui-v2"' if "fl-ui-v2" not in m.group(1).split() else m.group(0),
                attrs,
                count=1,
            )
        else:
            attrs += ' class="fl-ui-v2"'
        if 'data-fl-section=' not in attrs:
            attrs += ' data-fl-section="home"'
        replacement = f'<body{attrs}>'
        updated = updated[:body_match.start()] + replacement + updated[body_match.end():]

    theme_tag = '<link rel="stylesheet" href="../css/freellm-pastel-ui.css?v=20261013-overflow">'
    updated = re.sub(
        r'<link rel="stylesheet" href="(?:\.\./|/)?css/freellm-pastel-ui\.css(?:\?[^"]*)?">',
        theme_tag,
        updated,
        count=1,
    )
    if "freellm-pastel-ui.css" not in updated and "</head>" in updated:
        updated = updated.replace("</head>", theme_tag + "</head>", 1)

    # Always normalize the shell. Older generated HTML may already contain
    # a ten-item rail, so "only inject if missing" would preserve stale navigation.
    shell_pattern = r'<aside\b(?=[^>]*\bclass="[^"]*\bfl-site-rail\b)[^>]*>.*?</aside>\s*<div class="fl-site-ribbon"[^>]*>.*?</div>'
    matches = list(re.finditer(shell_pattern, updated, flags=re.I | re.S))
    if matches:
        first = matches[0]
        rebuilt = updated[: first.start()] + SITE_CHROME + updated[first.end() :]
        tail_start = first.start() + len(SITE_CHROME)
        tail = re.sub(
            r'\s*<aside\b(?=[^>]*\bclass="[^"]*\bfl-site-rail\b)[^>]*>.*?</aside>\s*<div class="fl-site-ribbon"[^>]*>.*?</div>',
            "",
            rebuilt[tail_start:],
            flags=re.I | re.S,
        )
        updated = rebuilt[:tail_start] + tail
    else:
        updated = re.sub(
            r'(<body[^>]*>)',
            lambda m: m.group(1) + "\n" + SITE_CHROME,
            updated,
            count=1,
            flags=re.I,
        )
    return updated



def offer_href(offer: dict) -> str:
    offer_id = str(offer.get("id") or "").strip()
    if not offer_id:
        raise ValueError("Offer is missing id")
    return f"/offers/{quote(offer_id, safe='')}/"


def key_first(offers: list[dict]) -> list[dict]:
    """Use ranking order when present; otherwise preserve the legacy key/order fallback."""
    if any("rankingScore" in offer for offer in offers):
        return sorted(offers, key=lambda offer: int(offer.get("order") or 0))
    return sorted(offers, key=lambda offer: (not offer.get("key"), int(offer.get("order") or 0)))


def apply_precomputed_ranking(data: list[dict], data_path: Path) -> list[dict]:
    """Merge the deterministic TypeScript ranking artifact into public offer rows.

    Ranking metadata is deliberately separate from data/offers.json so curation data stays
    human-readable. A missing ranking artifact is tolerated for isolated/unit-test builds,
    while an existing-but-stale artifact fails loudly instead of silently serving bad order.
    """
    ranking_path = data_path.with_name("ranked-offers.json")
    if not ranking_path.is_file():
        return data

    try:
        payload = json.loads(ranking_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"Invalid ranking artifact {ranking_path}: {error}") from error

    entries = payload.get("items") if isinstance(payload, dict) else None
    if not isinstance(entries, list):
        raise ValueError(f"Invalid ranking artifact {ranking_path}: items must be a list")

    source_ids = [str(item.get("id") or "") for item in data]
    ranking_ids = [str(item.get("id") or "") for item in entries]
    if not all(source_ids) or len(set(source_ids)) != len(source_ids):
        raise ValueError("Offer source contains missing or duplicate ids")
    if not all(ranking_ids) or len(set(ranking_ids)) != len(ranking_ids):
        raise ValueError("Ranking artifact contains missing or duplicate ids")
    if set(source_ids) != set(ranking_ids):
        missing = sorted(set(source_ids) - set(ranking_ids))
        extra = sorted(set(ranking_ids) - set(source_ids))
        raise ValueError(
            f"Ranking artifact does not match offers data; missing={missing}, extra={extra}"
        )

    by_id = {str(entry["id"]): entry for entry in entries}
    ranked: list[dict] = []
    for offer in data:
        offer_id = str(offer["id"])
        entry = by_id[offer_id]
        rank = int(entry.get("rank") or 0)
        if rank <= 0:
            raise ValueError(f"Ranking artifact has invalid rank for {offer_id}: {rank}")
        enriched = dict(offer)
        enriched["sourceOrder"] = int(offer.get("order") or 0)
        enriched["order"] = rank
        enriched["rankingScore"] = entry.get("rankingScore") or 0
        enriched["ranking"] = {
            "asOf": payload.get("asOf"),
            "components": entry.get("components") or {},
            "penaltyScore": entry.get("penaltyScore") or 0,
            "penalties": entry.get("penalties") or [],
            "manualBoost": entry.get("manualBoost") or 0,
            "pinned": bool(entry.get("pinned")),
        }
        ranked.append(enriched)

    return sorted(ranked, key=lambda offer: int(offer["order"]))


NETWORK_REGION_LABELS = {
    "both": "国内外均可用",
    "cn": "仅国内可用",
    "intl": "仅国外可用",
}
NETWORK_METHOD = "本机大陆网络直连 + check-host.net 海外节点（US×2 / DE / SG / JP / UK）"
NETWORK_NOTE = "仅实测网络可达性与往返延迟，不代表注册门槛或模型生成速度"


def render_network_chips(offer: dict) -> list[str]:
    """绿色实测标签：网络可达性 + 国内/国外分类 + 往返延迟。

    数据来自 scripts/probe_offer_network.py 的双视角实测（大陆直连 +
    check-host.net 海外节点），只描述网络层，不描述注册门槛或模型生成速度。
    """
    check = offer.get("networkCheck")
    if not isinstance(check, dict):
        return []
    region = check.get("region")
    if region not in NETWORK_REGION_LABELS and region != "none":
        return []

    latencies = []
    if check.get("cnMs"):
        latencies.append(f"国内 {check['cnMs']}ms")
    if check.get("intlMs"):
        latencies.append(f"海外 {check['intlMs']}ms")
    speed = " · ".join(latencies)
    title = f"实测于 {check.get('checkedAt')}｜{NETWORK_METHOD}"
    if check.get("cnHost"):
        title += f"｜国内经 {check['cnHost']}"
    if speed:
        title += f"｜{speed}"
    title += f"｜{NETWORK_NOTE}"
    title = html_lib.escape(title)

    if region == "none":
        chips = [f'<span class="flag-chip flag-net-fail" title="{title}">✗ 本次未连通</span>']
    else:
        chips = [
            f'<span class="flag-chip flag-net-ok" title="{title}">✓ 实测通过</span>',
            f'<span class="flag-chip flag-net-region">{NETWORK_REGION_LABELS[region]}</span>',
        ]
        if speed:
            chips.append(f'<span class="flag-chip flag-net-speed">{html_lib.escape(speed)}</span>')

    dead = [str(url) for url in (check.get("deadTargets") or [])]
    if dead:
        dead_title = html_lib.escape("域名无法解析：" + "；".join(dead))
        chips.append(f'<span class="flag-chip flag-net-dead" title="{dead_title}">⚠ {len(dead)} 个链接解析失败</span>')
    return chips


def render_offer_flags(offer: dict) -> str:
    chips = []
    # Expired offers never carry positive verification chips (实测通过 / 加精 /
    # 实测好用 / 接口已验证): past tests must not read as current availability.
    inactive = offer.get("status") in {"expired", "needs_review"}
    featured = offer.get("featured")
    if not inactive and isinstance(featured, dict) and featured.get("reason"):
        title = html_lib.escape(f"加精｜{featured['reason']}")
        chips.append(f'<span class="flag-chip flag-featured" title="{title}">◆ 加精</span>')
    if offer.get("key") and not inactive:
        chips.append('<span class="flag-chip flag-key">★ 重点</span>')
    if not inactive:
        chips.extend(render_network_chips(offer))
    edition_of = offer.get("editionOf")
    editions = offer.get("editions") or []
    if edition_of == "cn":
        chips.append('<span class="flag-chip flag-edition">国内版</span>')
    elif edition_of == "intl":
        chips.append('<span class="flag-chip flag-edition">国际版</span>')
    elif "cn" in editions and "intl" in editions:
        chips.append('<span class="flag-chip flag-edition">国内+国际双入口</span>')
    elif "cn" in editions:
        chips.append('<span class="flag-chip flag-edition">国内版</span>')
    elif "intl" in editions:
        chips.append('<span class="flag-chip flag-edition">国际版</span>')
    sibling = offer.get("siblingEditionId")
    if sibling:
        label = "也有国内版" if edition_of == "intl" else "也有国际版"
        chips.append(f'<a class="flag-chip flag-sibling" href="/offers/{quote(str(sibling), safe="")}/">{label} ↗</a>')
    if inactive:
        pass
    elif offer.get("handsOn"):
        chips.append('<span class="flag-chip flag-hands-on">✓ 实测好用</span>')
    elif offer.get("endpointCheck") and offer["endpointCheck"].get("verdict") != "NETWORK_ERROR":
        check = offer["endpointCheck"]
        label = "接口已验证" if offer.get("usageGuide", {}).get("endpoint") else "官网已验证"
        ms = check.get("ms")
        suffix = f" · {int(ms)}ms" if isinstance(ms, int) else ""
        chips.append(f'<span class="flag-chip flag-endpoint">✓ {label}{suffix}</span>')
    if not chips:
        return ""
    return '<div class="offer-card-flags">' + "".join(chips) + "</div>"


def is_active_offer(offer: dict, today: str) -> bool:
    """One lifecycle predicate for both no-JS fallback and visible counters.

    Delegates to scripts/site_counts.py so every page shares one definition.
    """
    return _shared_is_active_offer(offer, today)


def offer_filter_categories(offer: dict) -> set[str]:
    """Mirror js/homepage.js offerCategories for stable SSR facet counts."""
    type_values = offer.get("type") or []
    capability_values = offer.get("capabilities") or []
    if isinstance(type_values, str):
        type_values = [type_values]
    if isinstance(capability_values, str):
        capability_values = [capability_values]
    tokens = set(type_values) | set(capability_values) | {offer.get("productType")}
    kind, mechanism = offer.get("productType"), offer.get("freeMechanism")
    ide = kind == "free_ide" or bool(tokens & {"ide", "free_ide"})
    web = kind == "web_infrastructure" or "web" in tokens
    local = kind in {"open_weights", "payg"} or bool(tokens & {"download", "payg"})
    result: set[str] = set()
    if "student" in tokens or offer.get("studentSummary"):
        result.add("student")
    if kind == "api":
        result.add("model")
    if mechanism in {"daily_quota", "weekly_quota", "monthly_quota", "permanent"} and not ide and not local:
        result.add("free_quota")
    if mechanism in {"trial", "limited_time_free"}:
        result.add("credits")
    if ide:
        result.add("ide")
    if mechanism == "first_month_promo" or offer.get("timeWindow") or "promo" in tokens:
        result.add("promo")
    if web:
        result.add("web")
    if local:
        result.add("download_lowcost")
    return result


def render_static_catalog(data: list[dict], limit: int = 11, reference_date: str | None = None) -> str:
    cards = []
    reference_date = reference_date or date.today().isoformat()
    for offer in key_first([item for item in data if is_active_offer(item, reference_date)])[:limit]:
        href = offer_href(offer)
        title = html_lib.escape(str(offer.get("title") or offer.get("name") or "AI offer"))
        provider = html_lib.escape(str(offer.get("provider") or "Official provider"))
        summary = html_lib.escape(str(offer.get("freeSummaryZh") or offer.get("freeSummary") or offer.get("mechanism") or "See official terms"))
        validity = html_lib.escape(str(offer.get("validitySummaryZh") or offer.get("validitySummary") or offer.get("validity") or "See official terms"))
        access = html_lib.escape(str(offer.get("accessSummaryZh") or offer.get("accessSummary") or offer.get("access") or "See official terms"))
        checked = html_lib.escape(str(offer.get("lastVerifiedAt") or "Unknown"))
        last_checked = str(offer.get("lastVerifiedAt") or "")
        try:
            needs_review = (date.today() - date.fromisoformat(last_checked)).days > 14
        except ValueError:
            needs_review = True
        review_badge = (
            '<span class="offer-lifecycle offer-needs-review" '
            'style="display:inline-block;background:#fef3c7;color:#92400e;'
            'border-radius:999px;padding:3px 9px;font-weight:700">待复核</span>'
            if needs_review else ''
        )
        cards.append(
            f'<article class="offer static-offer" data-detail="{html_lib.escape(str(offer["id"]))}">'
            f'<div class="offer-card-top"><div class="provider-name"><strong>{title}</strong>'
            f'<small>{provider}</small></div><a class="row-arrow" href="{href}" aria-label="查看 {title} 详情">→</a></div>'
            f'{render_offer_flags(offer)}{review_badge}'
            f'<div class="offer-card-body"><div class="offer-card-metrics">'
            f'<div class="offer-card-metric"><label>免费方式</label><p>{summary}</p></div>'
            f'<div class="offer-card-metric"><label>有效期</label><p>{validity}</p></div>'
            f'<div class="offer-card-metric"><label>地区</label><p>{access}</p></div>'
            f'</div></div><div class="offer-card-footer"><small>核验于 {checked}</small>'
            f'<a class="offer-detail-link" href="{href}">查看详情 ↗</a></div></article>'
        )
    return STATIC_OFFER_START + "".join(cards) + STATIC_OFFER_END


def replace_static_catalog(html: str, data: list[dict], scan_offer_count: int | None = None, reference_date: str | None = None) -> str:
    """Render first-paint catalog counters from the shared count helper.

    hero total, the "全部" chip and the result line all use the same
    active-offer count (scripts/site_counts.py); ``scan_offer_count`` is only
    accepted as a cross-check and must agree with it.
    """
    reference_date = reference_date or date.today().isoformat()
    counts = compute_site_counts(data, [], reference_date)
    count = counts["offersTotal"]
    active = [offer for offer in data if is_active_offer(offer, reference_date)]
    active_count = counts["offers"]
    if isinstance(scan_offer_count, int) and scan_offer_count != active_count:
        raise ValueError(
            f"data/scan-summary.json offers={scan_offer_count} disagrees with the shared active-offer count {active_count}; "
            "rerun scripts/build_seo_pages.py before scripts/build_static.py"
        )
    hero_count = active_count
    updated = re.sub(
        r'(<span>资源总览</span><strong>)\d+(</strong>)',
        rf"\g<1>{hero_count}\g<2>",
        html,
        count=1,
    )
    updated = re.sub(r'(<b id="heroCount">)[^<]*(</b>)', rf"\g<1>{hero_count}\g<2>", updated, count=1)
    updated = re.sub(
        r'(<b data-category-count="all">)[^<]*(</b>)',
        rf"\g<1>{active_count}\g<2>",
        updated,
        count=1,
    )
    updated = re.sub(
        r'(<button class="filter-chip active" data-filter="all"[^>]*>[^<]*<em>)[^<]*(</em>)',
        rf"\g<1>{active_count}\g<2>",
        updated,
        count=1,
    )
    updated = re.sub(
        r'(<p id="catalog-result-count"[^>]*>Showing )\d+( offers</p>)',
        rf"\g<1>{active_count}\g<2>",
        updated,
        count=1,
    )
    # Crawler-visible facet totals should be useful even when JS is disabled.
    for category in ("free_quota", "model", "credits", "ide", "promo", "student", "web", "download_lowcost"):
        category_count = sum(category in offer_filter_categories(offer) for offer in active)
        updated = re.sub(
            rf'(<b data-category-count="{category}">)[^<]*(</b>)',
            lambda match: f"{match.group(1)}{category_count}{match.group(2)}",
            updated,
            count=1,
        )
        updated = re.sub(
            rf'(<button[^>]*data-filter="{category}"[^>]*>(?:(?!</button>).)*?<em>)[^<]*(</em>)',
            lambda match: f"{match.group(1)}{category_count}{match.group(2)}",
            updated,
            count=1,
            flags=re.S,
        )
    updated = re.sub(
        r'(<p id="catalog-result-count"[^>]*>)[^<]*(</p>)',
        lambda m: f"{m.group(1)}{active_count} 个当前有效资源（存档共 {count} 条，{counts['offersExpired']} 条已结束、{counts['offersNeedsReview']} 条待核验）{m.group(2)}",
        updated,
        count=1,
    )
    inactive_count = counts["offersInactive"]
    featured_count = sum(1 for offer in active if (offer.get("featured") or {}).get("reason"))
    for chip, value in (("expired", inactive_count), ("featured", featured_count)):
        updated = re.sub(
            rf'(<button[^>]*data-filter="{chip}"[^>]*>(?:(?!</button>).)*?<em>)[^<]*(</em>)',
            lambda match, value=value: f"{match.group(1)}{value}{match.group(2)}",
            updated,
            count=1,
            flags=re.S,
        )
    updated = updated.replace(
        "分类可以重叠；目录按有效优惠入口计数，扫描汇总按资源快照计数，口径不同。",
        "分类可以重叠；全站资源数统一按“当前有效资源”（不含已结束）计数。",
    )
    updated = updated.replace(
        "分类可以重叠，一条资源可能同时属于多个入口。",
        "分类可以重叠；全站资源数统一按“当前有效资源”（不含已结束）计数。",
    )
    static_catalog = render_static_catalog(data, reference_date=reference_date)
    marker_pattern = rf"({re.escape(STATIC_OFFER_START)}).*?({re.escape(STATIC_OFFER_END)})"
    if re.search(marker_pattern, updated, flags=re.S):
        updated = re.sub(marker_pattern, static_catalog, updated, count=1, flags=re.S)
    else:
        updated = re.sub(
            r'(<div id="catalog-offer-rows"[^>]*>)\s*</div>',
            rf"\g<1>{static_catalog}</div>",
            updated,
            count=1,
        )
    return updated


def update_trust_copy(html: str) -> str:
    return (
        html
        .replace("每日核验 · 真实免费", "官方来源 · 条件透明")
        .replace("通过人工核验，确认可免费使用", "显示官方条件与最近核验日期")
    )


def remove_legacy_app(html: str) -> str:
    return re.sub(
        r'\s*<div class="app legacy-app">.*?(?=\s*<script type="application/json" id="offer-data">)',
        "\n",
        html,
        count=1,
        flags=re.S,
    )


def update_daily_log_summary(html: str, data_path: Path) -> str:
    log_dir = data_path.parent / "daily-log"
    log_paths = sorted(log_dir.glob("*.json")) if log_dir.is_dir() else []
    if not log_paths:
        return html
    try:
        latest = json.loads(log_paths[-1].read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return html
    date = latest.get("date") if isinstance(latest, dict) else None
    if not isinstance(date, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
        return html
    events = [
        event
        for key in ("events", "curatedEvents")
        for event in (latest.get(key) or [])
        if isinstance(event, dict)
    ]
    new_count = sum(1 for event in events if event.get("eventType") in {"new", "new_route"})
    change_count = sum(1 for event in events if event.get("eventType") in {"new", "new_route", "recovered", "offline", "source_unavailable"})
    badge = f"新增 {new_count} 项" if new_count else ("今日有变化" if change_count else "今日无新增")
    year, month, day = date.split("-")
    label = f"{year} 年 {int(month)} 月 {int(day)} 日"
    replacement = f'▣ &nbsp;{label}</span><a class="intel-log-link" href="/logs/">查看今日变化 →</a>'
    updated = re.sub(r"▣\s*&nbsp;[^<]+</span>(?:<a class=\"intel-log-link\"[^>]*>查看(?:今日更新|今日变化) →</a>)?", replacement, html, count=1)
    badge_markup = f'<span class="intel-update-badge" id="daily-log-badge" data-new-count="{new_count}" data-change-count="{change_count}">{badge}</span>'
    return re.sub(r'<span[^>]*id="daily-log-badge"[^>]*>.*?</span>', badge_markup, updated, count=1, flags=re.S)


def update_home_latest_discovery(html: str, data_path: Path) -> str:
    """Show the latest daily-log additions count and link to the full discovery list."""
    marker = '<div id="home-latest-discovery"'
    if marker not in html:
        return html
    log_dir = data_path.parent / "daily-log"
    log_paths = sorted(log_dir.glob("*.json")) if log_dir.is_dir() else []
    logs = []
    for path in log_paths:
        try:
            candidate = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError, TypeError):
            continue
        if isinstance(candidate, dict) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(candidate.get("date") or "")):
            logs.append(candidate)
    log_date = discoveries.latest_log_date(logs)

    if log_date:
        # Same rule as /logs/: an id is a discovery only on its first logged date.
        new_count = len(discoveries.first_seen_discoveries(logs).get(log_date, []))
        count_text = f"新增 {new_count} 项"
        href = f"/logs/#discovery-day-{log_date}"
        link_title = f"查看 {log_date} 的每日发现"
        link_text = "查看今日发现 →"
    else:
        count_text = "暂无日志"
        href = "/logs/"
        link_title = "打开每日发现"
        link_text = "查看每日发现 →"
    text = (
        '<span class="home-latest-discovery-label">每日发现</span>'
        f'<strong class="home-latest-discovery-count">{count_text}</strong>'
        f'<a href="{href}" title="{link_title}">{link_text}</a>'
    )
    replacement = f'<div id="home-latest-discovery" class="home-latest-discovery">{text}</div>'
    return re.sub(
        r'<div id="home-latest-discovery"[^>]*>.*?</div>',
        lambda _match: replacement,
        html, count=1, flags=re.S,
    )


def update_prototype_updates_table(html: str, data_path: Path) -> str:
    """Replace the placeholder rows of the homepage prototype-updates table
    with the latest events from the daily-log pipeline."""
    try:
        catalog = json.loads(data_path.read_text(encoding="utf-8"))
        offer_ids = {
            str(item.get("id"))
            for item in catalog
            if isinstance(item, dict) and item.get("id")
        }
    except (OSError, json.JSONDecodeError, TypeError):
        offer_ids = set()
    log_dir = data_path.parent / "daily-log"
    all_logs = []
    for path in sorted(log_dir.glob("*.json")):
        try:
            log = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if isinstance(log, dict):
            all_logs.append(log)
    # A new/new_route row is shown only on the first date its id was logged
    # (the 「每日发现」 rule), so scanner re-detections never repeat here.
    first_seen = {
        (day, discoveries.event_identity(event))
        for day, items in discoveries.first_seen_discoveries(all_logs).items()
        for event in items
    }
    events: list[dict] = []
    for log in reversed(all_logs[-7:]):
        day = str(log.get("date") or "")
        for field in ("events", "curatedEvents"):
            for event in log.get(field) or []:
                if not (isinstance(event, dict) and event.get("eventType") and event.get("asOf")):
                    continue
                if event.get("eventType") in discoveries.DISCOVERY_EVENT_TYPES:
                    if (day, discoveries.event_identity(event)) not in first_seen:
                        continue
                    first_seen.discard((day, discoveries.event_identity(event)))
                events.append(event)
    if not events:
        return html
    events.sort(key=lambda event: str(event["asOf"]), reverse=True)
    events = events[:8]

    kind_labels = {"model": "AI 模型", "offer": "免费接入", "tool": "开发工具", "agent": "AI Agent", "skill": "Skill"}
    state_labels = {
        "new": ("新发现", "state-new"),
        "new_route": ("新渠道", "state-api"),
        "recovered": ("已恢复", "state-updated"),
        "offline": ("暂时下线", "state-off"),
        "source_unavailable": ("源不可用", "state-off"),
    }
    # Relative labels are anchored to the newest event, not the build day, so
    # the generated markup stays byte-stable for --check runs on later days.
    today = date.fromisoformat(str(events[0]["asOf"]))
    rows = []
    for event in events:
        details = event.get("details") if isinstance(event.get("details"), dict) else {}
        provider = str(details.get("provider") or event.get("id") or "?")
        if is_third_party_relay(event):
            provider = f"{provider}（{THIRD_PARTY_SHORT_ZH}）"
        title = str(event.get("title") or event.get("id") or "?")
        label, state = state_labels.get(str(event.get("eventType")), (str(event.get("eventType")), "state-off"))
        try:
            delta = (today - date.fromisoformat(str(event["asOf"]))).days
        except ValueError:
            delta = -1
        when = "今天" if delta == 0 else "昨天" if delta == 1 else f"{delta} 天前" if delta >= 0 else str(event["asOf"])
        kind = kind_labels.get(str(event.get("kind")), "AI 模型")
        offer_id = str(details.get("id") or event.get("id") or "")
        if event.get("kind") == "offer" and offer_id in offer_ids:
            action_href = offer_href({"id": offer_id})
            action_label = "查看详情 ↗"
        else:
            action_href = "/models/"
            action_label = "浏览模型库 →"
        initial = (provider[:1] or "?").upper()
        rows.append(
            f'<tr><td><b class="prototype-update-logo">{html_lib.escape(initial)}</b>'
            f"<strong>{html_lib.escape(title)}</strong></td>"
            f"<td>{html_lib.escape(kind)}</td><td>{when}</td>"
            f'<td><i class="{state}">{html_lib.escape(label)}</i></td>'
            f"<td>{html_lib.escape(provider)}</td>"
            f'<td><a href="{html_lib.escape(action_href)}">{action_label}</a></td></tr>'
        )
    updated, replaced = re.subn(
        r'(<table class="prototype-update-table">.*?<tbody>).*?(</tbody>)',
        lambda match: match.group(1) + "".join(rows) + match.group(2),
        html,
        count=1,
        flags=re.S,
    )
    if replaced:
        updated = updated.replace("<th>热度</th>", "<th>提供方</th>", 1)
    return updated


def update_static_item_list(html: str, data: list[dict]) -> str:
    start = html.find(LD_START)
    if start < 0:
        return html
    content_start = start + len(LD_START)
    end = html.find(END, content_start)
    if end < 0:
        raise SystemExit("Missing JSON-LD script closing tag in static HTML")
    try:
        structured = json.loads(html[content_start:end])
    except json.JSONDecodeError as error:
        raise SystemExit(f"Invalid static JSON-LD: {error}") from error
    structured["@graph"][0]["itemListElement"] = [
        {
            "@type": "ListItem",
            "position": index,
            "name": offer["title"],
            "url": f"{SITE_URL}{offer_href(offer)}",
        }
        for index, offer in enumerate(data, start=1)
    ]
    replacement = "\n  " + json.dumps(structured, ensure_ascii=False, indent=2) + "\n  "
    return html[:content_start] + replacement + html[end:]


HOME_ASSET_SOURCES = (
    "css/homepage.css",
    "css/homepage-editorial.css",
    "js/homepage.js",
    "js/homepage-i18n.js",
)


def _git_blob_fingerprint(data: bytes) -> str:
    header = f"blob {len(data)}\0".encode("ascii")
    return hashlib.sha1(header + data).hexdigest()[:10]


def _home_asset_manifest(html_path: Path) -> dict[str, tuple[Path, Path, str]]:
    if html_path.parent.name != "design":
        return {}
    root = html_path.resolve().parents[1]
    manifest: dict[str, tuple[Path, Path, str]] = {}
    for relative in HOME_ASSET_SOURCES:
        source = root / relative
        if not source.is_file():
            return {}
        data = source.read_bytes()
        # Git stores text assets with LF endings. Normalize Windows checkouts
        # before deriving the fingerprint so the generated URL is identical
        # on Windows and Linux CI.
        fingerprint = _git_blob_fingerprint(data.replace(b"\r\n", b"\n"))
        target = source.with_name(f"{source.stem}.{fingerprint}{source.suffix}")
        web_ref = "../" + target.relative_to(root).as_posix()
        manifest[relative] = (source, target, web_ref)
    return manifest


def update_home_asset_references(html: str, html_path: Path) -> tuple[str, dict[str, tuple[Path, Path, str]]]:
    manifest = _home_asset_manifest(html_path)
    updated = html
    for relative, (_source, _target, web_ref) in manifest.items():
        path = Path(relative)
        prefix = "../" + path.parent.as_posix() + "/"
        pattern = re.escape(prefix + path.stem) + r"(?:\.[0-9a-f]{10})?" + re.escape(path.suffix)
        updated = re.sub(pattern, web_ref, updated)
    return updated, manifest


def sync_home_asset_fingerprints(manifest: dict[str, tuple[Path, Path, str]], check: bool) -> bool:
    ok = True
    for _relative, (source, target, _web_ref) in manifest.items():
        expected = source.read_bytes()
        if check:
            if not target.is_file() or target.read_bytes() != expected:
                print(f"stale: {target} is missing or does not match {source}")
                ok = False
            continue

        target.write_bytes(expected)
        fingerprinted = re.compile(
            rf"^{re.escape(source.stem)}\.[0-9a-f]{{10}}{re.escape(source.suffix)}$"
        )
        for candidate in source.parent.iterdir():
            if candidate != target and candidate.is_file() and fingerprinted.fullmatch(candidate.name):
                candidate.unlink()
    return ok



def normalize_home_section_priority(html: str) -> str:
    """Keep the full catalog before scan details and student benefits."""
    weekly_match = re.search(
        r'<section\b[^>]*\bid=["\']weekly-changes["\'][^>]*>.*?</section>\s*',
        html,
        flags=re.I | re.S,
    )
    offers_match = re.search(
        r'<section\b[^>]*\bid=["\']catalog-offers["\'][^>]*>.*?</section>\s*',
        html,
        flags=re.I | re.S,
    )
    if weekly_match and offers_match and weekly_match.start() < offers_match.start():
        weekly = weekly_match.group(0)
        html = html[:weekly_match.start()] + html[weekly_match.end():]
        offers_match = re.search(
            r'<section\b[^>]*\bid=["\']catalog-offers["\'][^>]*>.*?</section>\s*',
            html,
            flags=re.I | re.S,
        )
        if offers_match:
            html = html[:offers_match.end()] + weekly + html[offers_match.end():]

    student_match = re.search(
        r'<section\b[^>]*\bid=["\']student-offers["\'][^>]*>.*?</section>\s*',
        html,
        flags=re.I | re.S,
    )
    compare_match = re.search(r'<section\b[^>]*\bid=["\']catalog-compare["\']', html, flags=re.I)
    offers_match = re.search(r'<section\b[^>]*\bid=["\']catalog-offers["\']', html, flags=re.I)
    if not student_match or not compare_match or not offers_match:
        return html

    student = student_match.group(0)
    without_student = html[:student_match.start()] + html[student_match.end():]
    compare_match = re.search(r'<section\b[^>]*\bid=["\']catalog-compare["\']', without_student, flags=re.I)
    if not compare_match:
        return html

    # Student benefits are useful, but must never interrupt the discovery/catalog flow.
    # Keep them immediately after the main resource catalog and before comparison/download/FAQ.
    return without_student[:compare_match.start()] + student + without_student[compare_match.start():]

def sync_home_scan_snapshot(html: str, summary: dict) -> str:
    """Keep static first-paint counters aligned with the canonical scan summary.

    An editorial discovery date may be newer than the last actual automated
    scan. Never label that editorial date as an observed scan.
    """
    for key in ("newCount", "newModels", "models", "offers"):
        value = summary.get(key)
        if not isinstance(value, int) or isinstance(value, bool) or value < 0:
            raise ValueError(f"Invalid scan summary value: {key}")
        html = re.sub(
            rf'(<strong data-scan-stat="{key}">)[^<]*(</strong>)',
            lambda m, value=value: m.group(1) + str(value) + m.group(2),
            html,
        )
    snapshot_date = str(summary.get("snapshotDate") or summary.get("date") or "")
    if snapshot_date:
        label = snapshot_date if summary.get("scanRunToday") is True else f"最近扫描：{snapshot_date}"
        html = re.sub(
            r'(<span data-scan-date>)[^<]*(</span>)',
            lambda m: m.group(1) + label + m.group(2),
            html,
        )
    return html

def update_eval_leaderboard(html: str) -> str:
    """Insert the real-evaluation leaderboard (data/evaluations/latest.json) into the homepage."""
    from scripts.eval_integration import LEADERBOARD_CSS, leaderboard_html

    html = re.sub(r"<!--fl-evalboard-->.*?<!--/fl-evalboard-->", "", html, flags=re.S)
    board = leaderboard_html(6)
    anchor = '<section class="prototype-hot"'
    if not board or anchor not in html:
        return html
    block = f"<!--fl-evalboard--><style>{LEADERBOARD_CSS}</style>{board}<!--/fl-evalboard-->"
    return html.replace(anchor, block + anchor, 1)


# The whole section is the unit of replacement: the heading, the metric chips
# and the grid all describe the same board, and patching only the grid left a
# live-mode heading behind after the brief went away.
HOTSPOT_ANCHOR_RE = re.compile(
    r'(<section class="prototype-hot"[^>]*>)(.*?)(</section>)',
    re.S,
)
# The grid holds nested <div>s, so a non-greedy match stopped at the first
# card's inner </div> and appended live cards on top of the static ones. The
# grid is the section's last child, so anchor the close to the end of the body.
HOTSPOT_GRID_RE = re.compile(r'(<div class="prototype-hot-grid">).*?(</div>)\s*$', re.S)
HOTSPOT_FALLBACK_RE = re.compile(r"<!--fl-hotspot-static-->(.*?)<!--/fl-hotspot-static-->", re.S)
HOTSPOT_TEMPLATE_RE = re.compile(r"<template data-hotspot-fallback>(.*?)</template>", re.S)
HOTSPOT_COVER_CLASSES = ("cover-1", "cover-2", "cover-3", "cover-4")
HOTSPOT_META_CLASSES = ("pm-1", "pm-2", "pm-2", "pm-1")


def _hotspot_month_day(value: object) -> str:
    """Render a published date the way the board labels its covers (10 月 11 日)."""
    text = str(value or "")[:10]
    try:
        month, day = int(text[5:7]), int(text[8:10])
    except ValueError:
        return ""
    return f"{month} 月 {day} 日"


def _hotspot_cards_markup(record: dict) -> str:
    from html import escape

    items = [item for item in (record.get("items") or []) if isinstance(item, dict)][:4]
    cards = []
    for index, item in enumerate(items):
        title = str(item.get("title") or "").strip()
        account = str(item.get("account") or "").strip()
        url = str(item.get("url") or "").strip()
        if not title or not url:
            continue
        day = _hotspot_month_day(item.get("publishedAt"))
        tags = [str(tag).strip() for tag in (item.get("tags") or []) if str(tag).strip()][:3]
        cover_class = HOTSPOT_COVER_CLASSES[index % len(HOTSPOT_COVER_CLASSES)]
        meta_class = HOTSPOT_META_CLASSES[index % len(HOTSPOT_META_CLASSES)]
        # The cover is a display slot, not a second title: the approved board
        # puts a short brand line there and the full headline in <h3>. Repeating
        # the title above itself read as a duplicate and cut words mid-phrase,
        # so the cover carries the account name and the <h3> carries the story.
        tag_markup = "".join(
            f'<span class="{"tp" if offset == 0 else "tb" if offset == 1 else "tgr"}">{escape(tag)}</span>'
            for offset, tag in enumerate(tags)
        )
        cards.append(
            f'<article class="prototype-hot-card{" is-featured" if index == 0 else ""}">'
            f'<div class="prototype-hot-cover {cover_class}">'
            f'<span class="prototype-heat">{escape(day)} · {escape(account)}</span>'
            f"<strong>{escape(account)}</strong></div>"
            f"<h3>{escape(title)}</h3>"
            f'<div class="prototype-meta"><span class="pm {meta_class}">{escape(account[:1])}</span>'
            f"公众号 · {escape(account)} · {escape(str(item.get('publishedAt') or '')[:10])}</div>"
            f'<p>{escape(str(item.get("summaryZh") or "")[:120])}</p>'
            f'<div class="prototype-tags">{tag_markup}</div>'
            f'<a href="{escape(url)}" target="_blank" rel="noopener noreferrer">阅读原文 →</a></article>'
        )
    return "".join(cards)


def update_home_hotspots(html: str, data_path: Path) -> str:
    """Drive the homepage hotspot board from the newest daily brief.

    Before 2026-12-02 the four cards were hand-written markup that aged with
    the site: the board still advertised 2026-10-11 articles under a "近期"
    heading. The daily brief (data/news/*.json) already carries verified
    titles, accounts and original links, so render straight from it.

    The hand-written board stays available as a fallback for days with no
    brief. It is kept inside a <template data-hotspot-fallback> that ships with
    every live build -- template content is inert, so it never renders, is
    never matched by .prototype-hot-card selectors, and survives the next
    build. Storing the snapshot anywhere else let a live board overwrite it.
    """
    match = HOTSPOT_ANCHOR_RE.search(html)
    if not match:
        return html
    current = match.group(2)

    template_match = HOTSPOT_TEMPLATE_RE.search(current)
    if template_match:
        fallback = template_match.group(1)
    elif "<!--fl-hotspot-static-->" in current:
        fallback = HOTSPOT_FALLBACK_RE.search(current).group(1)
    else:
        fallback = current

    news_dir = data_path.parent / "news"
    records = []
    if news_dir.is_dir():
        for path in sorted(news_dir.glob("*.json"), reverse=True):
            try:
                value = json.loads(path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                continue
            if isinstance(value, dict) and value.get("items"):
                records.append(value)
    cards = _hotspot_cards_markup(records[0]) if records else ""

    if not cards:
        # No brief today: restore the hand-written board untouched.
        return HOTSPOT_ANCHOR_RE.sub(lambda m: m.group(1) + fallback + m.group(3), html, count=1)

    body = HOTSPOT_GRID_RE.sub(
        lambda m: m.group(1) + f"<!--fl-hotspot-live-->{cards}<!--/fl-hotspot-live-->" + m.group(2),
        fallback,
        count=1,
    )
    latest = str(records[0].get("date") or "")[:10]
    body = re.sub(
        r'(<h2 id="prototype-hot-title">)[^<]*(</h2><p>)[^<]*(</p>)',
        lambda m: m.group(1)
        + "近期 AI 热点"
        + m.group(2)
        + f"每日 AI 日报 · 最近一期 {latest}"
        + m.group(3),
        body,
        count=1,
    )
    # The metric chips described the old hand-picked board; with a live brief
    # they would keep asserting a stale count and topic split.
    shown = len([item for item in (records[0].get("items") or []) if isinstance(item, dict)][:4])
    body = re.sub(
        r'(<div class="prototype-hot-metrics">).*?(</div>)',
        lambda m: m.group(1)
        + f"<span>{shown} 条日报摘要</span>"
        + "<span>微信公众号</span>"
        + "<span>每条带原文</span>"
        + m.group(2),
        body,
        count=1,
        flags=re.S,
    )
    body = f'{body}<template data-hotspot-fallback>{fallback}</template>'
    return HOTSPOT_ANCHOR_RE.sub(lambda m: m.group(1) + body + m.group(3), html, count=1)


def build(data_path: Path, html_path: Path, check: bool = False) -> bool:
    errors = validate_offers(data_path)
    if errors:
        raise SystemExit("Invalid offers data:\n" + "\n".join(errors))
    source_data = json.loads(data_path.read_text(encoding="utf-8"))
    ranked_data = apply_precomputed_ranking(source_data, data_path)
    html = html_path.read_text(encoding="utf-8")
    updated = re.sub(
        r'\s*<script type="application/json" id="offer-data">.*?</script>\s*',
        "\n",
        html,
        count=1,
        flags=re.S,
    )
    updated = update_trust_copy(updated)
    updated = remove_legacy_app(updated)
    scan_path = data_path.with_name("scan-summary.json")
    scan_offer_count = None
    reference_date = None
    if scan_path.exists():
        scan_summary = json.loads(scan_path.read_text(encoding="utf-8"))
        if not isinstance(scan_summary.get("offers"), int) or scan_summary["offers"] < 0:
            raise ValueError("Invalid canonical scan offer count")
        scan_offer_count = scan_summary["offers"]
        reference_date = reference_date_for(scan_summary.get("date"))
    updated = replace_static_catalog(updated, source_data, scan_offer_count=scan_offer_count, reference_date=reference_date)
    updated = normalize_home_section_priority(updated)
    updated = update_static_item_list(updated, source_data)
    updated = update_daily_log_summary(updated, data_path)
    updated = update_home_latest_discovery(updated, data_path)
    updated = update_prototype_updates_table(updated, data_path)
    updated = update_eval_leaderboard(updated)
    updated = update_home_hotspots(updated, data_path)
    if scan_path.exists():
        updated = sync_home_scan_snapshot(updated, scan_summary)
    updated = ensure_pastel_shell(remove_legacy_global_nav(updated))
    updated = re.sub(
        r'(<body\b)([^>]*)(>)',
        lambda match: (
            match.group(1)
            + re.sub(r'\s+data-offers-url="[^"]*"', "", match.group(2))
            + ' data-offers-url="../data/offers-ranked.json"'
            + match.group(3)
        ),
        updated,
        count=1,
        flags=re.I,
    )
    updated, asset_manifest = update_home_asset_references(updated, html_path)

    bundle_path = data_path.with_suffix(".js")
    ranked_path = data_path.with_name("offers-ranked.json")
    bundle = "window.FREELLM_OFFERS = " + json.dumps(ranked_data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    ranked_json = json.dumps(ranked_data, ensure_ascii=False, separators=(",", ":")) + "\n"

    if check:
        ok = True
        if updated != html:
            print(f"stale: {html_path} does not contain the current generated homepage markup")
            ok = False
        if not bundle_path.exists() or bundle_path.read_text(encoding="utf-8") != bundle:
            print(f"stale: {bundle_path} does not contain the current offers bundle")
            ok = False
        if not ranked_path.exists() or ranked_path.read_text(encoding="utf-8") != ranked_json:
            print(f"stale: {ranked_path} does not contain the current ranked offers")
            ok = False
        if not sync_home_asset_fingerprints(asset_manifest, check=True):
            ok = False
        if ok:
            print(f"current: {html_path}")
            print(f"current: {bundle_path}")
            print(f"current: {ranked_path}")
        return ok

    sync_home_asset_fingerprints(asset_manifest, check=False)
    html_path.write_text(updated, encoding="utf-8")
    bundle_path.write_text(bundle, encoding="utf-8")
    ranked_path.write_text(ranked_json, encoding="utf-8")
    print(
        f"built: {html_path}, {bundle_path}, and {ranked_path} "
        f"from {data_path} ({len(source_data)} offers)"
    )
    return True


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default="data/offers.json")
    parser.add_argument("--html", default="design/free-china-ai-index.html")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    return 0 if build(Path(args.data), Path(args.html), args.check) else 1


if __name__ == "__main__":
    raise SystemExit(main())
