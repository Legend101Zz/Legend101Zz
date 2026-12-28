#!/usr/bin/env node
/**
 * chart.mjs — draws my GitHub years as a riso print.
 *
 * The hosted card services were returning 503 and 402, and none of them looked like the
 * rest of my work. This asks the GitHub API and draws into assets/:
 *
 *   contributions.svg   the tape: every year since 2021 as a weekly strip, then the last
 *                       year day by day as halftone dots, with a subtle print-head rule
 *   contributions.json  the same data, for the hoverable version at comreton.com/tape
 *   registers.svg       the machine's front panel, lifetime counters
 *   streak.svg          current daily streak, longest streak, and rolling 365-day total
 *   radar.svg           commits / PRs / issues / reviews / stars / repos, as a web
 *   languages.svg       what I write — averaged per repo, so one huge bundle cannot win
 *   manga.svg           because I have been reading manga longer than I have been coding
 *
 * Run: GITHUB_TOKEN=… node tools/chart.mjs [username]
 */
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const USER = process.argv[2] || 'Legend101Zz';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const OUT = path.join(ROOT, 'assets');
const FIRST_YEAR = 2021;

const INK = {
  paper: '#F1EADB',
  paper2: '#E6DDC9',
  ink: '#22304A',
  soft: '#5C6A82',
  teal: '#177C80',
  red: '#DF5C3A',
  amber: '#F7CE6D',
  ochre: '#D99B26',
  rust: '#9B4D33',
  pine: '#2F855A',
  indigo: '#6B5B95',
  screen: '#16202F',
  screenTop: '#111926',
  cyan: '#58D6D8',
  g1: '#8CD99B',
  g2: '#40C463',
  g3: '#2B9648',
  g4: '#1A6533',
  gSpark: '#B8F5C5',
};
const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const SERIF = "Georgia,'Iowan Old Style',Palatino,serif";
const SANS = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const quantile = (sorted, p) => {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[idx];
};

if (!TOKEN) { console.error('chart: set GITHUB_TOKEN'); process.exit(1); }

const gql = async (query, variables) => {
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'comreton-chart' },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!j.data) { console.error('chart: API said', JSON.stringify(j).slice(0, 400)); process.exit(1); }
  return j.data;
};

/* ------------------------------------------------------------------ data */
const thisYear = new Date().getUTCFullYear();
const years = [];
for (let y = FIRST_YEAR; y <= thisYear; y++) years.push(y);

const yearQuery = `query($u:String!){ user(login:$u){
  ${years.map((y) => `y${y}: contributionsCollection(from:"${y}-01-01T00:00:00Z", to:"${y}-12-31T23:59:59Z"){
      contributionCalendar{ totalContributions weeks{ firstDay contributionDays{ date contributionCount } } }
      totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions }`).join('\n')}
  rolling: contributionsCollection{
    contributionCalendar{ totalContributions weeks{ firstDay contributionDays{ date contributionCount } } }
    totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions }
}}`;

const u = (await gql(yearQuery, { u: USER })).user;

// repos, paginated — he has hundreds, and 100 was not enough to be fair to Rust and C++
let repos = [], cursor = null;
for (let page = 0; page < 4; page++) {
  const d = await gql(
    `query($u:String!,$c:String){ user(login:$u){ repositories(first:100, after:$c, ownerAffiliations:OWNER, isFork:false, orderBy:{field:PUSHED_AT,direction:DESC}){
      pageInfo{ hasNextPage endCursor }
      nodes{ name stargazerCount isArchived primaryLanguage{name} languages(first:10, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name } } } } }}}`,
    { u: USER, c: cursor }
  );
  const r = d.user.repositories;
  repos = repos.concat(r.nodes);
  if (!r.pageInfo.hasNextPage) break;
  cursor = r.pageInfo.endCursor;
}
const stars = repos.reduce((n, r) => n + r.stargazerCount, 0);

// repos he contributes to but does not own — Brian2, Caravan and friends, where the C++ is
const contributed = (await gql(
  `query($u:String!){ user(login:$u){ repositoriesContributedTo(first:100, includeUserRepositories:false,
     contributionTypes:[COMMIT, PULL_REQUEST, REPOSITORY]){
     nodes{ nameWithOwner stargazerCount languages(first:10, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name } } } } }}}`,
  { u: USER }
)).user.repositoriesContributedTo.nodes;

const roll = u.rolling;
const rollWeeks = roll.contributionCalendar.weeks;
const rollDays = rollWeeks.flatMap((w) => w.contributionDays);
const rollTotal = roll.contributionCalendar.totalContributions;

const perYear = years.map((y) => {
  const c = u[`y${y}`];
  return {
    year: y,
    total: c.contributionCalendar.totalContributions,
    commits: c.totalCommitContributions,
    prs: c.totalPullRequestContributions,
    issues: c.totalIssueContributions,
    reviews: c.totalPullRequestReviewContributions,
    weeks: c.contributionCalendar.weeks.map((w) => w.contributionDays.reduce((n, d) => n + d.contributionCount, 0)),
  };
});
const allTime = perYear.reduce((n, y) => n + y.total, 0);
const totalCommits = perYear.reduce((n, y) => n + y.commits, 0);
const totalPRs = perYear.reduce((n, y) => n + y.prs, 0);
const totalIssues = perYear.reduce((n, y) => n + y.issues, 0);
const totalReviews = perYear.reduce((n, y) => n + y.reviews, 0);

// Measure both the lifetime longest streak and the current daily streak across
// the full deduplicated history so streaks > 365 days are never truncated.
const byDate = new Map();
for (const y of years) {
  for (const w of u[`y${y}`].contributionCalendar.weeks) {
    for (const d of w.contributionDays) byDate.set(d.date, d.contributionCount);
  }
}
const allDays = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0]));
const today = new Date().toISOString().slice(0, 10);

let best = 0, bestStart = '', bestEnd = '', run = 0, runStart = '';
for (const [date, n] of allDays) {
  if (n > 0) {
    if (run === 0) runStart = date;
    run++;
    if (run > best) { best = run; bestStart = runStart; bestEnd = date; }
  } else run = 0;
}

const pastDays = allDays.filter(([date]) => date <= today);
let cur = 0, curStart = '';
for (let i = pastDays.length - 1; i >= 0; i--) {
  const [date, n] = pastDays[i];
  if (n > 0) { cur++; curStart = date; }
  else if (date !== today) break;
}
const busiest = rollDays.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a), rollDays[0]);

/* languages: each repo votes with its own shares, so one 40 MB bundle cannot own the chart */
const share = new Map();
let counted = 0;
const vote = (r, weight) => {
  const edges = r.languages.edges.filter((e) => !['EJS', 'Handlebars', 'Blade', 'Procfile'].includes(e.node.name));
  const tot = edges.reduce((n, e) => n + e.size, 0);
  if (!tot) return;
  counted++;
  for (const e of edges) share.set(e.node.name, (share.get(e.node.name) || 0) + (weight * e.size) / tot);
};
for (const r of contributed) vote(r, 0.6);     // partial vote: I write in them, I did not start them
for (const r of repos) vote(r, 1);

const ranked = [...share].sort((a, b) => b[1] - a[1]);
const langs = ranked.slice(0, 8);
const alsoWrites = ranked.slice(8, 14).map(([n]) => n);
const langTotal = langs.reduce((n, l) => n + l[1], 0) || 1;

await mkdir(OUT, { recursive: true });
await writeFile(
  path.join(OUT, 'contributions.json'),
  JSON.stringify({ user: USER, generated: new Date().toISOString(), rollTotal, allTime, best, bestStart, bestEnd, cur, curStart, busiest, perYear, days: rollDays }, null, 0)
);

const paperPattern = (id = 'g') => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
      <circle cx="1.5" cy="1.5" r="0.85" fill="${INK.teal}" opacity=".10"/>
    </pattern>`;

const crtGrad = (id = 'crt') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${INK.screenTop}"/>
      <stop offset="100%" stop-color="${INK.screen}"/>
    </linearGradient>`;

/* ------------------------------------------------------------- the tape */
{
  const W = 880;
  const padX = 24;
  const yearTop = 80;
  const yearH = 26;
  const tapeH = perYear.length * yearH;
  const divY = yearTop + tapeH + 10;
  const sec2Y = divY + 22;
  const monthY = sec2Y + 20;
  const gridTop = monthY + 8;

  const nWeeks = rollWeeks.length;
  const gridLeft = 58;
  const gridW = W - gridLeft - padX;
  const P = gridW / nWeeks;
  const gridBottom = gridTop + 7 * P;
  const footDivY = gridBottom + 14;
  const footY = footDivY + 22;
  const H = Math.ceil(footY + 20);

  // Robust percentile / log scaling so one massive spike day/week never crushes normal activity
  const activeWeeks = perYear.flatMap((y) => y.weeks).filter((n) => n > 0).sort((a, b) => a - b);
  const wkCap = Math.max(quantile(activeWeeks, 0.96), 80);
  const wkL2 = Math.max(quantile(activeWeeks, 0.35), 14);
  const wkL3 = Math.max(quantile(activeWeeks, 0.72), 28);
  const wkL4 = Math.max(quantile(activeWeeks, 0.90), 65);
  const wkMega = Math.max(quantile(activeWeeks, 0.985), 250);

  const activeDays = rollDays.map((d) => d.contributionCount).filter((n) => n > 0).sort((a, b) => a - b);
  const t2 = Math.max(quantile(activeDays, 0.35), 3);
  const t3 = Math.max(quantile(activeDays, 0.72), 10);
  const t4 = Math.max(quantile(activeDays, 0.89), 30);
  const tPeak = Math.max(quantile(activeDays, 0.985), 120);
  const dayLevel = (n) => (n === 0 ? 0 : n >= t4 ? 4 : n >= t3 ? 3 : n >= t2 ? 2 : 1);

  // Section 1: Year-by-year weekly tape strips
  const stripLeft = 74;
  const stripRight = W - 98;
  const stripW = stripRight - stripLeft;
  let tape = '';
  perYear.forEach((y, yi) => {
    const cy = yearTop + yi * yearH + yearH / 2;
    const isLatest = y.year === thisYear;
    tape += `<line x1="${stripLeft}" y1="${cy.toFixed(1)}" x2="${stripRight}" y2="${cy.toFixed(1)}" stroke="${INK.ink}" stroke-width="0.7" opacity=".08"/>`;
    tape += `<text x="${padX}" y="${(cy + 4).toFixed(1)}" font-size="11.5" font-weight="${isLatest ? 700 : 500}" fill="${isLatest ? INK.ink : INK.soft}" font-family="${MONO}">${y.year}</text>`;
    tape += `<text x="${W - padX}" y="${(cy + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="${isLatest ? 700 : 500}" fill="${isLatest ? INK.g4 : INK.soft}" font-family="${MONO}">${y.total.toLocaleString('en')}</text>`;

    y.weeks.forEach((n, wi) => {
      const cx = stripLeft + (wi / 52) * stripW;
      const tip = `<title>${y.year} week ${wi + 1}: ${n.toLocaleString('en')}</title>`;
      if (n === 0) {
        tape += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.2" fill="${INK.ink}" opacity=".13">${tip}</circle>`;
        return;
      }
      const norm = Math.min(1, Math.log1p(n) / Math.log1p(wkCap));
      const r = 2.0 + norm * 3.15;
      const fill = n >= wkL4 ? INK.g4 : n >= wkL3 ? INK.g3 : n >= wkL2 ? INK.g2 : INK.g1;
      if (n >= wkMega) {
        tape += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 1.45).toFixed(2)}" fill="none" stroke="${INK.g3}" stroke-width="0.95" opacity=".55"/>`;
      }
      tape += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(2)}" fill="${fill}" opacity=".95">${tip}</circle>`;
      if (n >= wkMega) {
        tape += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.55" fill="${INK.gSpark}" opacity=".95"/>`;
      }
    });
  });

  // Section 2: Rolling 365 days, day by day as GitHub-green halftone matrix
  const radii = [1.25, 2.55, 3.45, 4.2, 4.85];
  const fills = [INK.ink, INK.g1, INK.g2, INK.g3, INK.g4];
  const opacities = [0.13, 0.95, 0.95, 0.96, 0.98];
  let dots = '', peaks = '';
  rollWeeks.forEach((w, wi) => {
    w.contributionDays.forEach((d) => {
      const wd = new Date(d.date + 'T00:00:00Z').getUTCDay();
      const cx = gridLeft + wi * P + P / 2;
      const cy = gridTop + wd * P + P / 2;
      const L = dayLevel(d.contributionCount);
      const t = `<title>${d.contributionCount.toLocaleString('en')} on ${d.date}</title>`;
      dots += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${radii[L].toFixed(2)}" fill="${fills[L]}" opacity="${opacities[L]}">${t}</circle>`;
      if (d.contributionCount >= tPeak) {
        peaks += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.25" fill="none" stroke="${INK.g3}" stroke-width="0.95" opacity=".55"/>`;
        peaks += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.7" fill="${INK.gSpark}" opacity=".95"><animate attributeName="opacity" values=".95;.45;.95" dur="2.8s" begin="${((wi % 7) * 0.35).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
      }
    });
  });

  // Month labels with collision guard (prevents "decjan" overlap when year starts mid-month)
  const rawMonths = [];
  let lastM = -1;
  rollWeeks.forEach((w, wi) => {
    const d = new Date(w.firstDay + 'T00:00:00Z');
    const m = d.getUTCMonth();
    if (m !== lastM) {
      rawMonths.push({
        wi,
        x: gridLeft + wi * P + P / 2,
        label: d.toLocaleString('en', { month: 'short', timeZone: 'UTC' }).toLowerCase(),
      });
      lastM = m;
    }
  });
  if (rawMonths.length >= 2 && rawMonths[1].wi - rawMonths[0].wi <= 2) rawMonths.shift();
  let months = '', lastLabelX = -100;
  for (const m of rawMonths) {
    if (m.x - lastLabelX >= 36 && m.x <= W - padX - 20) {
      months += `<text x="${m.x.toFixed(1)}" y="${monthY}" font-size="9.5" fill="${INK.soft}" font-family="${MONO}">${m.label}</text>`;
      lastLabelX = m.x;
    }
  }

  const wdLabels = [
    ['mon', 1],
    ['wed', 3],
    ['fri', 5],
  ]
    .map(([name, row]) => `<text x="${padX}" y="${(gridTop + row * P + P / 2 + 3).toFixed(1)}" font-size="9" fill="${INK.soft}" font-family="${MONO}">${name}</text>`)
    .join('');

  // Matching color + size halftone legend
  const legXs = [748, 763, 779, 796, 813];
  const legendDots = legXs
    .map((lx, i) => `<circle cx="${lx}" cy="${footY - 3.5}" r="${[1.4, 2.2, 3.1, 4.0, 4.7][i]}" fill="${fills[i]}" opacity="${i === 0 ? 0.22 : opacities[i]}"/>`)
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${allTime} contributions since ${FIRST_YEAR}">
  <defs>
    ${paperPattern('tp-dot')}
    <clipPath id="tp-grid"><rect x="${gridLeft - 6}" y="${gridTop - 6}" width="${gridW + 12}" height="${(7 * P + 12).toFixed(1)}" rx="4"/></clipPath>
    <linearGradient id="tp-head" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${INK.g1}" stop-opacity="0"/>
      <stop offset=".85" stop-color="${INK.g2}" stop-opacity=".14"/>
      <stop offset="1" stop-color="${INK.g3}" stop-opacity=".28"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="${INK.paper}"/>
  <rect width="${W}" height="${H}" rx="12" fill="url(#tp-dot)"/>
  <rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="8" fill="none" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>

  <!-- Editorial Header -->
  <text x="${padX}" y="38" font-size="21" font-style="italic" fill="${INK.ink}" font-family="${SERIF}">the tape</text>
  <text x="112" y="37" font-size="11.5" fill="${INK.soft}" font-family="${MONO}">every year since ${FIRST_YEAR}</text>
  <text x="${W - padX}" y="37" text-anchor="end" font-size="12.5" font-weight="700" fill="${INK.g4}" font-family="${MONO}">${allTime.toLocaleString('en')} contributions</text>
  <line x1="${padX}" y1="50" x2="${W - padX}" y2="50" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>

  <!-- Section 1: Yearly Weekly Strips -->
  <text x="${padX}" y="68" font-size="9" letter-spacing="0.8" fill="${INK.soft}" font-family="${MONO}">ONE DOT PER WEEK · ${FIRST_YEAR}–${thisYear}</text>
  <text x="${W - padX}" y="68" text-anchor="end" font-size="9" fill="${INK.soft}" opacity=".78" font-family="${MONO}">log-scaled · deeper green = heavier week</text>
  ${tape}

  <!-- Section 2: Rolling 365-Day Halftone Grid -->
  <line x1="${padX}" y1="${divY}" x2="${W - padX}" y2="${divY}" stroke="${INK.ink}" stroke-width="1" opacity=".14"/>
  <text x="${padX}" y="${sec2Y}" font-size="9" letter-spacing="0.8" fill="${INK.soft}" font-family="${MONO}">DAY BY DAY · LAST 365 DAYS</text>
  <text x="${W - padX}" y="${sec2Y}" text-anchor="end" font-size="9" fill="${INK.soft}" opacity=".82" font-family="${MONO}">${rollTotal.toLocaleString('en')} in last year · peak ${busiest.contributionCount.toLocaleString('en')} on ${busiest.date}</text>

  ${months}${wdLabels}${dots}${peaks}

  <!-- Subtle precision print-head hairline -->
  <g clip-path="url(#tp-grid)">
    <g>
      <rect x="${gridLeft - 36}" y="${gridTop - 4}" width="26" height="${(7 * P + 8).toFixed(1)}" fill="url(#tp-head)"/>
      <line x1="${gridLeft - 10}" y1="${gridTop - 4}" x2="${gridLeft - 10}" y2="${(gridBottom + 4).toFixed(1)}" stroke="${INK.g3}" stroke-width="1" opacity=".36"/>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="${Math.ceil(gridW + 56)} 0" dur="10s" repeatCount="indefinite"/>
    </g>
  </g>

  <!-- Footer & Matching Halftone Legend -->
  <line x1="${padX}" y1="${footDivY.toFixed(1)}" x2="${W - padX}" y2="${footDivY.toFixed(1)}" stroke="${INK.ink}" stroke-width="1" opacity=".12"/>
  <text x="${padX}" y="${footY.toFixed(1)}" font-size="10" fill="${INK.soft}" font-family="${MONO}">daily streak ${cur.toLocaleString('en')}d · longest ${best.toLocaleString('en')}d · busiest ${busiest.contributionCount.toLocaleString('en')} on ${busiest.date}</text>
  <text x="736" y="${footY.toFixed(1)}" text-anchor="end" font-size="9.5" fill="${INK.soft}" font-family="${MONO}">less</text>
  ${legendDots}
  <text x="${W - padX}" y="${footY.toFixed(1)}" text-anchor="end" font-size="9.5" fill="${INK.soft}" font-family="${MONO}">more</text>
</svg>`;
  await writeFile(path.join(OUT, 'contributions.svg'), svg);
}

/* ------------------------------------------------------ the front panel */
{
  const regs = [
    ['CONTRIBUTIONS', allTime.toLocaleString('en')],
    ['COMMITS', totalCommits.toLocaleString('en')],
    ['PULL REQUESTS', totalPRs.toLocaleString('en')],
    ['REVIEWS', totalReviews.toLocaleString('en')],
    ['REPOS', String(repos.length)],
    ['DAILY STREAK', `${cur.toLocaleString('en')}d`],
  ];
  const W = 880, H = 82, cell = (W - 28) / regs.length;
  const dividers = regs.slice(1).map((_, i) => {
    const x = (14 + cell * (i + 1)).toFixed(1);
    return `<line x1="${x}" y1="18" x2="${x}" y2="${H - 18}" stroke="${INK.amber}" stroke-width="1" opacity=".14"/>`;
  }).join('');
  const cells = regs.map(([k, v], i) => {
    const cx = (14 + cell * i + cell / 2).toFixed(1);
    return `<text x="${cx}" y="42" text-anchor="middle" font-size="21" font-weight="600" fill="${INK.amber}" font-family="${MONO}">${v}</text>
    <text x="${cx}" y="60" text-anchor="middle" font-size="8.8" fill="${INK.paper}" opacity=".68" letter-spacing="1.1" font-family="${MONO}">${k}</text>`;
  }).join('');
  await writeFile(path.join(OUT, 'registers.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="registers">
  <defs>${crtGrad('reg-crt')}</defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#reg-crt)"/>
  <rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="8" fill="none" stroke="${INK.amber}" stroke-width="1" opacity=".22"/>
  ${dividers}${cells}
  <circle cx="${W - 18}" cy="${H - 16}" r="3.2" fill="${INK.red}"><animate attributeName="opacity" values=".3;1;.3" dur="2.4s" repeatCount="indefinite"/></circle>
</svg>`);
}

/* --------------------------------------------------------- daily streak */
{
  const W = 880, H = 108;
  const fmtDate = (d) => d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '—';
  const todayCount = byDate.get(today) || 0;
  await writeFile(path.join(OUT, 'streak.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="daily streak: ${cur} days active since ${curStart}, longest streak ${best} days">
  <defs>${crtGrad('st-crt')}</defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#st-crt)"/>
  <rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="8" fill="none" stroke="${INK.amber}" stroke-width="1" opacity=".22"/>
  <line x1="293" y1="20" x2="293" y2="88" stroke="${INK.amber}" stroke-width="1" opacity=".16"/>
  <line x1="586" y1="20" x2="586" y2="88" stroke="${INK.amber}" stroke-width="1" opacity=".16"/>

  <!-- Left: Current Daily Streak -->
  <circle cx="96" cy="29" r="3.8" fill="${INK.red}">
    <animate attributeName="opacity" values=".35;1;.35" dur="1.8s" repeatCount="indefinite"/>
  </circle>
  <text x="155" y="33" text-anchor="middle" font-size="10" fill="${INK.amber}" opacity=".82" letter-spacing="1.4" font-family="${MONO}">DAILY STREAK</text>
  <text x="147" y="67" text-anchor="middle" font-size="28" font-weight="700" fill="${INK.amber}" font-family="${MONO}">${cur.toLocaleString('en')}d</text>
  <text x="147" y="88" text-anchor="middle" font-size="11" fill="${INK.paper}" opacity=".74" font-family="${SANS}">since ${esc(fmtDate(curStart))} · ${todayCount} today</text>

  <!-- Center: Longest Streak -->
  <text x="440" y="33" text-anchor="middle" font-size="10" fill="${INK.amber}" opacity=".82" letter-spacing="1.4" font-family="${MONO}">LONGEST STREAK</text>
  <text x="440" y="67" text-anchor="middle" font-size="28" font-weight="700" fill="${INK.paper}" font-family="${MONO}">${best.toLocaleString('en')}d</text>
  <text x="440" y="88" text-anchor="middle" font-size="11" fill="${INK.paper}" opacity=".74" font-family="${SANS}">${esc(fmtDate(bestStart))} → ${esc(fmtDate(bestEnd))}</text>

  <!-- Right: Rolling Year & Peak Day -->
  <text x="733" y="33" text-anchor="middle" font-size="10" fill="${INK.amber}" opacity=".82" letter-spacing="1.4" font-family="${MONO}">LAST 365 DAYS</text>
  <text x="733" y="67" text-anchor="middle" font-size="28" font-weight="700" fill="${INK.cyan}" font-family="${MONO}">${rollTotal.toLocaleString('en')}</text>
  <text x="733" y="88" text-anchor="middle" font-size="11" fill="${INK.paper}" opacity=".74" font-family="${SANS}">peak ${busiest.contributionCount.toLocaleString('en')} on ${esc(fmtDate(busiest.date))}</text>
</svg>`);
}

/* -------------------------------------------------------------- the web */
{
  const axes = [
    ['commits', totalCommits],
    ['pull requests', totalPRs],
    ['reviews', totalReviews],
    ['issues', totalIssues],
    ['stars', stars],
    ['repos', repos.length],
  ];
  const W = 430, H = 326, cx = W / 2, cy = 172, rad = 75;
  const max = Math.max(...axes.map((a) => a[1]), 1);
  const pt = (i, k) => {
    const a = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * rad * k, cy + Math.sin(a) * rad * k];
  };
  const norm = (v) => Math.max(0.14, Math.log10(v + 1) / Math.log10(max + 1));

  const outerHex = axes.map((_, i) => pt(i, 1).map((n) => n.toFixed(1)).join(',')).join(' ');
  const rings = [0.25, 0.5, 0.75, 1]
    .map((k) => `<polygon points="${axes.map((_, i) => pt(i, k).map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${k === 1 ? INK.paper2 : 'none'}" fill-opacity="${k === 1 ? 0.35 : 0}" stroke="${INK.ink}" stroke-width="${k === 1 ? 1.0 : 0.75}" opacity="${k === 1 ? 0.3 : 0.16}"/>`)
    .join('');
  const spokes = axes
    .map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0].toFixed(1)}" y2="${pt(i, 1)[1].toFixed(1)}" stroke="${INK.ink}" stroke-width="0.75" opacity=".18"/>`)
    .join('');
  const poly = axes.map((a, i) => pt(i, norm(a[1])).map((n) => n.toFixed(1)).join(',')).join(' ');
  const knots = axes
    .map((a, i) => {
      const [x, y] = pt(i, norm(a[1]));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${INK.red}" stroke="${INK.paper}" stroke-width="1.6"><title>${a[0]}: ${a[1].toLocaleString('en')}</title></circle>`;
    })
    .join('');

  // Hand-tuned label coordinates around each vertex so nothing ever collides with header or footer
  const labelPos = [
    { x: cx, y: 69, anchor: 'middle' },           // commits (top)
    { x: pt(1, 1)[0] + 14, y: 129, anchor: 'start' },  // pull requests (upper-right)
    { x: pt(2, 1)[0] + 14, y: 207, anchor: 'start' },  // reviews (lower-right)
    { x: cx, y: 266, anchor: 'middle' },          // issues (bottom)
    { x: pt(4, 1)[0] - 14, y: 207, anchor: 'end' },    // stars (lower-left)
    { x: pt(5, 1)[0] - 14, y: 129, anchor: 'end' },    // repos (upper-left)
  ];
  const labels = axes
    .map((a, i) => {
      const p = labelPos[i];
      return `<text x="${p.x.toFixed(1)}" y="${p.y}" text-anchor="${p.anchor}" font-size="10.5" fill="${INK.ink}" font-family="${MONO}">${a[0]}</text>
    <text x="${p.x.toFixed(1)}" y="${p.y + 14}" text-anchor="${p.anchor}" font-size="11.5" font-weight="700" fill="${INK.red}" font-family="${MONO}">${a[1].toLocaleString('en')}</text>`;
    })
    .join('');

  await writeFile(path.join(OUT, 'radar.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="what the work is made of">
  <defs>${paperPattern('rd-dot')}</defs>
  <rect width="${W}" height="${H}" rx="12" fill="${INK.paper}"/>
  <rect width="${W}" height="${H}" rx="12" fill="url(#rd-dot)"/>
  <rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="8" fill="none" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>

  <text x="20" y="34" font-size="16.5" font-style="italic" fill="${INK.ink}" font-family="${SERIF}">what the work is made of</text>
  <text x="${W - 20}" y="33" text-anchor="end" font-size="9.5" fill="${INK.soft}" font-family="${MONO}">since ${FIRST_YEAR}</text>
  <line x1="20" y1="45" x2="${W - 20}" y2="45" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>

  ${rings}${spokes}
  <circle cx="${cx}" cy="${cy}" r="2.2" fill="${INK.ink}" opacity=".3"/>
  <polygon points="${poly}" fill="${INK.teal}" fill-opacity=".26" stroke="${INK.teal}" stroke-width="2.2" stroke-linejoin="round">
    <animate attributeName="fill-opacity" values=".22;.34;.22" dur="4.5s" repeatCount="indefinite"/>
  </polygon>
  ${knots}${labels}

  <line x1="20" y1="${H - 34}" x2="${W - 20}" y2="${H - 34}" stroke="${INK.ink}" stroke-width="1" opacity=".12"/>
  <text x="20" y="${H - 17}" font-size="9.2" fill="${INK.soft}" font-family="${MONO}">log-scaled · otherwise commits would eat the web</text>
</svg>`);
}

/* ---------------------------------------------------------- the languages */
{
  const W = 430, H = 326;
  const barX = 20, barW = W - 40, barY = 56, barH = 12;
  const inks = [INK.ink, INK.teal, INK.red, INK.ochre, INK.soft, INK.rust, INK.pine, INK.indigo];
  let x = barX, segs = '';
  langs.forEach(([name, v], i) => {
    const w = (barW * v) / langTotal;
    const gap = i < langs.length - 1 ? 1.6 : 0;
    segs += `<rect x="${x.toFixed(1)}" y="${barY}" width="${Math.max(2, w - gap).toFixed(1)}" height="${barH}" fill="${inks[i]}"><title>${esc(name)}: ${((v / langTotal) * 100).toFixed(1)}%</title></rect>`;
    x += w;
  });

  const maxLang = langs[0]?.[1] || 1;
  const trackX = 176, trackW = 166;
  const rows = langs.map(([name, v], i) => {
    const pct = ((v / langTotal) * 100).toFixed(1);
    const y = 92 + i * 22;
    const fillW = Math.max(3, (v / maxLang) * trackW);
    return `<rect x="20" y="${y - 9}" width="10" height="10" rx="2.5" fill="${inks[i]}"/>
    <text x="38" y="${y}" font-size="11.5" fill="${INK.ink}" font-family="${MONO}">${esc(name)}</text>
    <rect x="${trackX}" y="${y - 6.5}" width="${trackW}" height="5" rx="2.5" fill="${INK.ink}" opacity=".09"/>
    <rect x="${trackX}" y="${y - 6.5}" width="${fillW.toFixed(1)}" height="5" rx="2.5" fill="${inks[i]}" opacity=".86"/>
    <text x="${W - 20}" y="${y}" text-anchor="end" font-size="11.5" font-weight="600" fill="${INK.soft}" font-family="${MONO}">${pct}%</text>`;
  }).join('');

  const alsoText = alsoWrites.slice(0, 5).join(' · ');

  await writeFile(path.join(OUT, 'languages.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="most used languages">
  <defs>
    ${paperPattern('lg-dot')}
    <clipPath id="lg-bar"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="4"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" rx="12" fill="${INK.paper}"/>
  <rect width="${W}" height="${H}" rx="12" fill="url(#lg-dot)"/>
  <rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="8" fill="none" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>

  <text x="20" y="34" font-size="16.5" font-style="italic" fill="${INK.ink}" font-family="${SERIF}">what I actually write</text>
  <text x="${W - 20}" y="33" text-anchor="end" font-size="9.5" fill="${INK.soft}" font-family="${MONO}">${counted} repos, averaged</text>
  <line x1="20" y1="45" x2="${W - 20}" y2="45" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>

  <g clip-path="url(#lg-bar)">${segs}</g>
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="4" fill="none" stroke="${INK.ink}" stroke-width="0.8" opacity=".25"/>
  ${rows}

  <line x1="20" y1="${H - 54}" x2="${W - 20}" y2="${H - 54}" stroke="${INK.ink}" stroke-width="1" opacity=".12"/>
  <text x="20" y="${H - 35}" font-size="9.3" fill="${INK.ink}" font-family="${MONO}">also: ${esc(alsoText)}</text>
  <text x="20" y="${H - 17}" font-size="9.2" fill="${INK.soft}" font-family="${MONO}">own + contributed repos · Java &amp; C++ at work &amp; Brian2</text>
</svg>`);
}

/* ------------------------------------------------------------- the manga */
{
  const src = await readFile(path.join(ROOT, 'assets/manga-source.svg'), 'utf8').catch(() => null);
  const d = src && src.match(/<path[^>]*fill="rgb\(1\.7[^"]*"[^>]*\bd="([^"]+)"/)?.[1];
  if (d) {
    const W = 430, H = 216;
    await writeFile(path.join(OUT, 'manga.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="a manga lover, running">
  <defs>${paperPattern('mg-dot')}</defs>
  <rect width="${W}" height="${H}" rx="12" fill="${INK.paper}"/>
  <rect width="${W}" height="${H}" rx="12" fill="url(#mg-dot)"/>
  <rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="8" fill="none" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>
  <text x="20" y="34" font-size="16.5" font-style="italic" fill="${INK.ink}" font-family="${SERIF}">off the clock</text>
  <line x1="20" y1="44" x2="${W - 20}" y2="44" stroke="${INK.ink}" stroke-width="1" opacity=".16"/>
  <circle cx="304" cy="122" r="62" fill="${INK.amber}" opacity=".9"/>
  <circle cx="304" cy="122" r="62" fill="none" stroke="${INK.ink}" stroke-width="1.4" opacity=".5"/>
  <g stroke="${INK.red}" stroke-width="2.4" stroke-linecap="round" opacity=".8">
    <line x1="158" y1="84" x2="220" y2="84"><animate attributeName="x1" values="158;128;158" dur="1.1s" repeatCount="indefinite"/><animate attributeName="opacity" values=".1;.9;.1" dur="1.1s" repeatCount="indefinite"/></line>
    <line x1="148" y1="122" x2="226" y2="122"><animate attributeName="x1" values="148;112;148" dur=".85s" repeatCount="indefinite"/><animate attributeName="opacity" values=".15;1;.15" dur=".85s" repeatCount="indefinite"/></line>
    <line x1="166" y1="160" x2="224" y2="160"><animate attributeName="x1" values="166;136;166" dur="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".1;.8;.1" dur="1.3s" repeatCount="indefinite"/></line>
  </g>
  <g transform="translate(304 122)">
    <animateTransform attributeName="transform" type="translate" values="304 122; 304 114; 304 122" dur="1.05s" repeatCount="indefinite" additive="replace"/>
    <g transform="scale(0.029) translate(-2000 -2000)">
      <path d="${d}" fill="${INK.ink}"/>
    </g>
  </g>
  <text x="20" y="108" font-size="12.5" font-weight="600" fill="${INK.ink}" font-family="${MONO}">a manga lover</text>
  <text x="20" y="128" font-size="10.5" fill="${INK.soft}" font-family="${MONO}">longer than I have</text>
  <text x="20" y="144" font-size="10.5" fill="${INK.soft}" font-family="${MONO}">been writing code</text>
  <text x="20" y="${H - 18}" font-size="9.5" fill="${INK.red}" font-family="${MONO}">→ so PanelSummary turns PDFs into it</text>
</svg>`);
  } else console.warn('chart: no manga-source.svg, skipping manga.svg');
}

/* GitHub's image proxy caches README images hard, so stamp the URLs with today's date + hour
   — a new URL is a new cache entry, and the profile updates the moment the numbers or SVGs do. */
{
  const now = new Date();
  const stamp = now.toISOString().slice(0, 13).replace(/[-T:]/g, '');
  const readme = path.join(ROOT, 'README.md');
  const before = await readFile(readme, 'utf8');
  const after = before.replace(/\.\/assets\/(banner|contributions|registers|streak|radar|languages|manga)\.svg(\?v=\d+)?/g, `./assets/$1.svg?v=${stamp}`);
  if (after !== before) { await writeFile(readme, after); console.log(`chart: stamped README image urls v=${stamp}`); }
}

console.log(`chart: ${allTime} contributions since ${FIRST_YEAR} · ${langs.length} languages · daily ${cur}d · best ${best}d → assets/`);
console.log('chart: ' + langs.map(([n, v]) => `${n} ${((v / langTotal) * 100).toFixed(1)}%`).join(' · '));
