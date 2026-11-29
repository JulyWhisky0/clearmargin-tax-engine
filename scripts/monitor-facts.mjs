import fs from 'node:fs';
import path from 'node:path';
import {
  FEDERAL_TAX_AUDIT_2026,
  NEWS_WATCH_FEEDS,
  STATE_TAXES_2026,
  PLATFORMS,
  GIG_PLATFORMS,
  IRS_SOURCES_2026,
  PLATFORM_FEE_SOURCES,
  GIG_SOURCES,
  ADDITIONAL_SOURCES,
} from '../dist/index.js';

const args = process.argv.slice(2);
const failOnAlert = args.includes('--fail-on-alert');
const asOfArg = args.find((a) => a.startsWith('--as-of='));
const windowArg = args.find((a) => a.startsWith('--window-days='));
const reportArg = args.find((a) => a.startsWith('--report-file='));

const asOfIso = asOfArg ? asOfArg.slice('--as-of='.length) : new Date().toISOString().slice(0, 10);
const asOfMs = Date.parse(`${asOfIso}T00:00:00Z`);
const windowDays = windowArg ? Math.max(1, Number(windowArg.slice('--window-days='.length)) || 14) : 14;
const reportFile = reportArg ? reportArg.slice('--report-file='.length) : '';

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;|&#38;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeXml(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const alerts = [];
const wafSkipped = [];
const monthlySearchQueue = [];
const httpChecked = [];
const staleItems = [];
const dueEvents = [];
const newsHits = [];
const feedErrors = [];

// 1. Audit HTTP Liveness & Numeric Anchors
const allSources = [
  ...Object.entries(IRS_SOURCES_2026).map(([k, v]) => ({ group: 'IRS', id: k, ...v })),
  ...Object.entries(PLATFORM_FEE_SOURCES).map(([k, v]) => ({ group: 'Platform', id: k, ...v })),
  ...Object.entries(GIG_SOURCES).map(([k, v]) => ({ group: 'Gig', id: k, ...v })),
  ...Object.entries(ADDITIONAL_SOURCES).map(([k, v]) => ({ group: 'Additional', id: k, ...v })),
];

async function checkSource(src) {
  const { strategy, watchAnchors } = {
    strategy: src.audit.monitorStrategy,
    watchAnchors: src.audit.watchAnchors ?? [],
  };
  if (strategy === 'rss-and-search' || strategy === 'calendar-only') {
    monthlySearchQueue.push(`${src.group}/${src.id} (${src.url})`);
    return;
  }

  try {
    const resp = await fetch(src.url, {
      method: 'GET',
      redirect: 'follow',
      headers: REQUEST_HEADERS,
      signal: AbortSignal.timeout(15000),
    });

    if (resp.status === 403 || resp.status === 429) {
      wafSkipped.push(`${src.group}/${src.id}: HTTP ${resp.status} (${src.url})`);
      return;
    }

    if (resp.status >= 400) {
      alerts.push(`[HTTP ${resp.status}] ${src.group}/${src.id}: ${src.url}`);
      return;
    }

    httpChecked.push(`${src.group}/${src.id}: HTTP ${resp.status}`);

    if (strategy === 'http-anchor' && watchAnchors.length > 0) {
      const text = stripHtml(await resp.text()).toLowerCase();
      for (const anchor of watchAnchors) {
        if (!text.includes(anchor.toLowerCase())) {
          alerts.push(
            `[ANCHOR MISSING] ${src.group}/${src.id} missing "${anchor}" at ${resp.url}`
          );
        }
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    alerts.push(`[FETCH ERROR] ${src.group}/${src.id}: ${msg} (${src.url})`);
  }
}

for (let i = 0; i < allSources.length; i += 5) {
  await Promise.all(allSources.slice(i, i + 5).map(checkSource));
}

// 2. Official News & RSS Feeds Sentinel
function extractRssItems(xml, feed) {
  const hits = [];
  const itemMatches = [
    ...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi),
    ...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi),
  ];
  const cutoffMs = asOfMs - windowDays * 86400000;

  for (const m of itemMatches) {
    const block = m[0];
    const title = decodeXml((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const linkAttr = (block.match(/<link[^>]*href="([^"]+)"/i) || [])[1];
    const linkText = decodeXml((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const link = linkAttr || linkText || feed.url;
    const dateRaw = decodeXml(
      (block.match(/<(?:pubDate|updated|published)[^>]*>([\s\S]*?)<\/(?:pubDate|updated|published)>/i) ||
        [])[1] || ''
    );
    const pubMs = dateRaw ? Date.parse(dateRaw) : NaN;
    if (Number.isFinite(pubMs) && pubMs < cutoffMs) continue;

    const desc = decodeXml(
      (block.match(/<(?:description|summary|content)[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/i) ||
        [])[1] || ''
    );
    const hay = `${title} ${desc}`.toLowerCase();
    const matched = feed.keywords.filter((kw) => hay.includes(kw.toLowerCase()));
    if (matched.length > 0 && title) {
      hits.push({
        feed: feed.name,
        title,
        link,
        date: Number.isFinite(pubMs) ? new Date(pubMs).toISOString().slice(0, 10) : 'recent',
        matched: matched.slice(0, 3),
      });
    }
  }
  return hits;
}

function extractIrsNewsroomLinks(html, feed) {
  const hits = [];
  const seen = new Set();
  for (const m of html.matchAll(/<a\b[^>]*href="(\/newsroom\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = m[1];
    if (seen.has(href)) continue;
    const title = decodeXml(m[2]);
    if (!title || title.length < 15) continue;
    const lower = title.toLowerCase();
    const matched = feed.keywords.filter((kw) => lower.includes(kw.toLowerCase()));
    if (matched.length > 0) {
      seen.add(href);
      hits.push({
        feed: feed.name,
        title,
        link: `https://www.irs.gov${href}`,
        date: asOfIso.slice(0, 7),
        matched: matched.slice(0, 3),
      });
    }
  }
  return hits;
}

for (const feed of NEWS_WATCH_FEEDS) {
  try {
    const resp = await fetch(feed.url, {
      redirect: 'follow',
      headers: REQUEST_HEADERS,
      signal: AbortSignal.timeout(15000),
    });
    if (!resp.ok) {
      feedErrors.push(`${feed.name}: HTTP ${resp.status} (${feed.url})`);
      continue;
    }
    const body = await resp.text();
    const hits =
      feed.kind === 'irs-newsroom-html'
        ? extractIrsNewsroomLinks(body, feed)
        : extractRssItems(body, feed);
    newsHits.push(...hits.slice(0, 8));
  } catch (err) {
    feedErrors.push(`${feed.name}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

// 3. Freshness TTL & Scheduled Events Scan
function scanAudit(label, audit) {
  const verifiedMs = Date.parse(`${audit.lastVerified}T00:00:00Z`);
  const daysSince = Math.floor((asOfMs - verifiedMs) / 86400000);
  if (daysSince > audit.reviewCadenceDays) {
    const line = `${label}: verified ${audit.lastVerified} (${daysSince}d ago > ${audit.reviewCadenceDays}d)`;
    staleItems.push(line);
    if (daysSince > audit.reviewCadenceDays * 2) {
      alerts.push(`[SEVERELY STALE] ${line}`);
    }
  }
  for (const ev of audit.scheduledEvents ?? []) {
    const evMs = Date.parse(`${ev.date}T00:00:00Z`);
    const daysUntil = Math.floor((evMs - asOfMs) / 86400000);
    if (daysUntil <= 14) {
      const status = daysUntil < 0 ? `OVERDUE ${Math.abs(daysUntil)}d` : `DUE in ${daysUntil}d`;
      const entry = `[${ev.severity.toUpperCase()}] ${label} (${ev.date}, ${status}): ${ev.summary}`;
      dueEvents.push({ severity: ev.severity, text: entry });
      if (ev.severity === 'critical') alerts.push(entry);
    }
  }
}

scanAudit('federal:2026', FEDERAL_TAX_AUDIT_2026);
for (const s of STATE_TAXES_2026) scanAudit(`state:${s.slug}`, s.audit);
for (const p of PLATFORMS) scanAudit(`platform:${p.slug}`, p.audit);
for (const g of GIG_PLATFORMS) scanAudit(`gig:${g.slug}`, g.audit);
for (const src of allSources) scanAudit(`source:${src.group}/${src.id}`, src.audit);

// 4. Report Rendering
const lines = [
  `# ClearMargin Fact-Change Monitor Report (${asOfIso})`,
  '',
  `- HTTP sources verified OK: **${httpChecked.length}**`,
  `- WAF/bot-guarded sources (monthly AI search queue): **${monthlySearchQueue.length + wafSkipped.length}**`,
  `- Alerts (broken URLs / missing anchors / critical events): **${alerts.length}**`,
  `- Due/overdue scheduled events: **${dueEvents.length}**`,
  `- Stale records (> cadence): **${staleItems.length}**`,
  `- News/RSS keyword matches (${windowDays}d window): **${newsHits.length}**`,
  '',
];

if (alerts.length > 0) {
  lines.push('## Alerts', ...alerts.map((a) => `- ${a}`), '');
}
if (dueEvents.length > 0) {
  lines.push('## Scheduled Fact Events (Due <= 14d or Overdue)', ...dueEvents.map((e) => `- ${e.text}`), '');
}
if (staleItems.length > 0) {
  lines.push('## Stale Audit Records', ...staleItems.slice(0, 25).map((s) => `- ${s}`), '');
}
if (newsHits.length > 0) {
  lines.push(
    '## News & RSS Signals',
    ...newsHits.map(
      (h) => `- **[${h.feed}]** (${h.date}) [${h.title}](${h.link}) — _keywords: ${h.matched.join(', ')}_`
    ),
    ''
  );
}
if (wafSkipped.length > 0) {
  lines.push('## WAF-Guarded Sources Returned 403/429 (Non-Fatal)', ...wafSkipped.map((w) => `- ${w}`), '');
}
if (feedErrors.length > 0) {
  lines.push('## Feed Warnings', ...feedErrors.map((f) => `- ${f}`), '');
}

const markdownReport = lines.join('\n');
console.log(markdownReport);

if (reportFile) {
  const absReport = path.resolve(reportFile);
  fs.mkdirSync(path.dirname(absReport), { recursive: true });
  fs.writeFileSync(absReport, markdownReport, 'utf8');
}

const hasFindings = alerts.length > 0 || dueEvents.length > 0 || staleItems.length > 0 || newsHits.length > 0;
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(
    process.env.GITHUB_OUTPUT,
    `has_findings=${hasFindings ? 'true' : 'false'}\nalerts_count=${alerts.length}\n`
  );
}

const webhookUrl = (process.env.ALERT_WEBHOOK_URL || '').trim();
if (webhookUrl && alerts.length > 0) {
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level: 'warning',
        source: 'clearmargin-fact-monitor',
        asOf: asOfIso,
        alertsCount: alerts.length,
        dueEventsCount: dueEvents.length,
        newsHitsCount: newsHits.length,
        summary: alerts.slice(0, 5).join(' | '),
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {}
}

if (failOnAlert && alerts.length > 0) {
  process.exit(2);
}
