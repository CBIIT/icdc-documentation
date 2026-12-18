#!/usr/bin/env node
/**
 * CRDC Sprint Review & Retrospective deck generator (pptxgenjs), shared by ICDC and CTDC.
 * Format baseline: CTDC Sprint 32 / ICDC Sprint 50 decks (Sept 2026), aligned Oct 2026 (ICDC Sprint 51).
 * The same file lives in CBIIT/icdc-documentation and CBIIT/ctdc-documentation: keep the two copies identical.
 * Charts on slides 5 and 7 are in story points (Fibonacci); ticket counts ride in the labels. Slide 3's wheel is ticket status (counts).
 * Statuses use one color each across the deck (STATUS below); slide 6 is an awards wall credited by the Developer field.
 *
 * Usage:   node build-deck.js config.sprintNN.json
 * Inputs:  config JSON (all sprint-specific text) + tickets JSON (raw Jira pull, see README.md)
 * Output:  <project>_Sprint<N>_Review_Retro_<meetingDateISO>.pptx in the current directory
 *
 * Every number on the deck is computed from tickets.json; the config carries only narrative.
 * Slide order is fixed (CTDC SKILL.md Section 11c, ICDC Section 9c): Cover · Agenda · Numbers · Velocity · Goal Scorecard · Work Type ·
 * Who Did the Work · Carry-Over · Team Announcements · [Data Loading on the Horizon] · [Presenter Intro per demo slot] ·
 * Retro break · Retro board. Bracketed slides come from cfg.horizon and cfg.demos; demo slides are always the last
 * slides before the retro. Every number describes the sprint as of close: nothing that closed afterward.
 */
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');

const cfgPath = process.argv[2];
if (!cfgPath) { console.error('usage: node build-deck.js config.json'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
// cfg.excludeTypes (e.g. ["Epic"]) drops issue types that are not sprint work before anything is counted
const d = JSON.parse(fs.readFileSync(path.resolve(path.dirname(cfgPath), cfg.ticketsFile), 'utf8')).filter(x => !(cfg.excludeTypes || []).includes(x.type));

// ---------- palette & type (CTDC SKILL.md Section 11b, ICDC Section 9b) ----------
const C = { blue: '20558A', dark: '143458', darkCard: '1E4470', light: 'EAF1F8', red: 'BE0000', green: '16A34A', amber: 'D97706', ink: '1F2937', muted: '64748B', line: 'E2E8F0', white: 'FFFFFF', pale: 'A9C3DF', ice: 'CADCFC' };
const H = 'Georgia', B = 'Calibri';
const SEV = { HIGH: C.red, MEDIUM: C.amber, LOW: C.blue };
// One color per Jira status, used everywhere a status is drawn (slide 3 wheel, slide 7 bars). Amber is NOT a status
// color: it means carried over / partial / medium. Mid-tone fills so dark ink labels read on every slice and bar.
const STATUS = { 'Closed': '22C55E', 'Ready for QA': '2DD4BF', 'Ready for Review': 'FACC15', 'In Progress': '60A5FA', 'On Hold': 'A78BFA', 'Open': 'CBD5E1' };
const statusKey = st => ({ 'Ready for QA Testing': 'Ready for QA', 'Testing': 'In Progress', 'Reopened': 'Open' })[st] || st;
const statusColor = st => STATUS[statusKey(st)] || C.muted;

// ---------- metrics, computed (never hand-counted) ----------
const total = d.length;
const done = d.filter(x => x.category === 'Done');
const st = s => d.filter(x => x.status === s).length;
const M = { total, done: done.length, pct: (100 * done.length / total).toFixed(1), inProg: st('In Progress'), rfr: st('Ready for Review'), rfqa: st('Ready for QA Testing'), hold: st('On Hold'), open: st('Open') + st('Reopened') };
M.motion = M.inProg + M.rfr + M.rfqa + st('Testing'); M.carry = total - M.done;
if (M.motion + M.hold + M.open + M.done !== total) throw new Error(`status buckets do not sum to ${total}; add any new Jira status to the buckets above`);
const types = [...new Set(d.map(x => x.type))];
const T = Object.fromEntries(types.map(t => [t, { done: done.filter(x => x.type === t).length, total: d.filter(x => x.type === t).length }]));
const cnt = (arr, f) => arr.reduce((m, x) => { const k = f(x); m[k] = (m[k] || 0) + 1; return m; }, {});
const devC = Object.entries(cnt(done.flatMap(x => x.dev), u => cfg.developerNames[u] || u)).sort((a, b) => b[1] - a[1]);
const pts = x => (typeof x.points === 'number' ? x.points : null);
const P = { committed: d.reduce((a, x) => a + (pts(x) || 0), 0), done: done.reduce((a, x) => a + (pts(x) || 0), 0), pointed: d.filter(x => pts(x) !== null).length, pointedDone: done.filter(x => pts(x) !== null).length };
P.carry = P.committed - P.done; P.pct = P.committed ? (100 * P.done / P.committed).toFixed(1) : '0.0';
const sumPts = arr => Math.round(10 * arr.reduce((a, x) => a + (pts(x) || 0), 0)) / 10;
const inMotion = x => ['In Progress', 'Ready for Review', 'Ready for QA Testing', 'Testing'].includes(x.status);
const TP = Object.fromEntries(types.map(t => [t, { done: sumPts(done.filter(x => x.type === t)), carry: sumPts(d.filter(x => x.type === t && x.category !== 'Done')) }]));
const carryPtsByStatus = Object.entries(d.filter(x => x.category !== 'Done').reduce((m, x) => { const k = statusKey(x.status); (m[k] = m[k] || []).push(x); return m; }, {}))
  .map(([k, xs]) => [`${k} (${xs.length})`, sumPts(xs), statusColor(k)]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const ptsMax = v => Math.max(5, Math.ceil(v * 1.15 / 5) * 5);
const NOZERO = '[=0]"";General';
const S = cfg.sprint, N1 = cfg.nextSprint;
// Velocity slide (4) from Jira's Velocity Chart is REQUIRED for ICDC and CTDC (decided Nov 2026); VS shifts later slide numbers
const VS = Array.isArray(cfg.velocity?.sprints) && cfg.velocity.sprints.length ? 1 : 0;
if (!VS) throw new Error('cfg.velocity is required: pull the Jira Velocity Chart (see README) before building the deck');
// Scope creep = points added after sprint start: tickets added mid-sprint (their points) + re-estimates on tickets already in it.
// From Jira's Sprint Report (issueKeysAddedDuringSprint, estimateStatistic vs currentEstimateStatistic). Computed, never typed.
const SC = cfg.velocity.scopeCreep || { added: [], reestimated: [], unpointedAdded: [] };
SC.added = SC.added || []; SC.reestimated = SC.reestimated || []; SC.unpointedAdded = SC.unpointedAdded || []; SC.removed = SC.removed || [];
SC.points = Math.round(10 * (SC.added.reduce((t, x) => t + (x.points || 0), 0) + SC.reestimated.reduce((t, x) => t + (x.to - x.from), 0))) / 10;
// Tickets removed from the sprint after it started (Sprint Report puntedIssues that were in the start commitment)
SC.removedPts = Math.round(10 * SC.removed.reduce((t, x) => t + (x.points || 0), 0)) / 10;
SC.net = Math.round(10 * (SC.points - SC.removedPts)) / 10;
SC.start = cfg.velocity.sprints[cfg.velocity.sprints.length - 1].committed;
if (Math.round(10 * (SC.start + SC.net)) !== Math.round(10 * P.committed)) console.warn(`WARNING scope creep does not reconcile: ${SC.start} at start + ${SC.points} creep - ${SC.removedPts} removed != ${P.committed} at close`);
const SCtext = [...SC.added.filter(x => x.points).map(x => `${x.key} added mid-sprint (${x.points} pt${x.points === 1 ? '' : 's'})`), ...SC.reestimated.map(x => `${x.key} re-estimated ${x.from} to ${x.to} (+${x.to - x.from})`)].join(' · ');
// goal status: 'delivered' | 'partial' | 'not_started' (legacy boolean `delivered` still accepted)
const gStatus = g => g.status || (g.delivered ? 'delivered' : 'partial');
const GS = { delivered: ['✓', 'DELIVERED', C.green], partial: ['▲', 'PARTIAL', C.amber], not_started: ['✗', 'NOT STARTED', C.red] };
const goalsDelivered = cfg.goals.filter(g => gStatus(g) === 'delivered').length;
// risks: HIGH and MEDIUM only (no green INFO: green means Closed), HIGH first, 3 to 5 rows
// Slide 9 is Team Announcements (rule 2026-11-20). cfg.announcements: [{ label, title, detail, nextStep }]; label is a short topic tag
// (e.g. "CMB V6", "MEVAL"). Older configs with cfg.risks[{ severity }] still build: the severity becomes the tag.
const ANN = cfg.announcements || cfg.risks || [];
if (!ANN.length || ANN.length > 5) throw new Error('cfg.announcements needs 1 to 5 items');
ANN.forEach(r => { if (!r.label && !['HIGH', 'MEDIUM'].includes(r.severity)) throw new Error(`announcement "${r.title}" needs a label (topic tag)`); });
if (!cfg.announcements) ANN.sort((a, b) => (a.severity === 'HIGH' ? 0 : 1) - (b.severity === 'HIGH' ? 0 : 1));
if (ANN.length < 3) console.warn(`warning: ${ANN.length} announcements; the standard is 3 to 5`);

// ---------- primitives ----------
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; pres.author = cfg.preparedBy.name; pres.title = `${cfg.project} Sprint ${S.number} Review & Retrospective`;
const FOOT = `${cfg.project} · Sprint ${S.number} Review & Retrospective · ${cfg.meeting.dateLong}`;
const tb = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, margin: 0, fontFace: B }, o));
const eyebrow = (s, t, x, y, color = C.red, w = 8) => tb(s, t.toUpperCase(), { x, y, w, h: 0.25, fontSize: 9.5, bold: true, color, charSpacing: 2.5 });
const header = (s, eye, t, sub) => { eyebrow(s, eye, 0.6, 0.45); tb(s, t, { x: 0.6, y: 0.72, w: 12.1, h: 0.7, fontFace: H, fontSize: 32, bold: true, color: C.ink }); if (sub) tb(s, sub, { x: 0.6, y: 1.42, w: 12.1, h: 0.32, fontSize: 12, italic: true, color: C.muted }); };
const footer = (s, n) => { s.addShape(pres.ShapeType.line, { x: 0.6, y: 6.95, w: 12.13, h: 0, line: { color: C.line, width: 0.75 } }); tb(s, FOOT, { x: 0.6, y: 7.02, w: 9, h: 0.25, fontSize: 8, color: C.muted }); tb(s, String(n), { x: 12.2, y: 7.02, w: 0.53, h: 0.25, fontSize: 8, color: C.muted, align: 'right' }); };
const box = (s, x, y, w, h, fill = C.white, line = C.line) => s.addShape(pres.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: line, width: 0.75 } });
const stripe = (s, x, y, h, color, w = 0.06) => s.addShape(pres.ShapeType.rect, { x, y, w, h, fill: { color }, line: { color } });
const pill = (s, t, x, y, w, color, fs = 9) => { s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.28, fill: { color }, line: { color }, rectRadius: 0.05 }); tb(s, t, { x, y, w, h: 0.28, fontSize: fs, bold: true, color: C.white, align: 'center', valign: 'middle' }); };
const darkBg = s => { s.background = { color: C.dark }; stripe(s, 0, 0, 7.5, C.red, 0.12); };

// ================= 1. COVER =================
{
  const s = pres.addSlide(); darkBg(s);
  eyebrow(s, `Cancer Research Data Commons · ${cfg.project}`, 0.95, 1.2, C.pale);
  tb(s, `Sprint ${S.number}`, { x: 0.95, y: 1.5, w: 10, h: 1.2, fontFace: H, fontSize: 60, bold: true, color: C.white });
  tb(s, 'Sprint Review & Retrospective', { x: 0.95, y: 2.65, w: 10, h: 0.6, fontFace: H, fontSize: 26, color: C.ice });
  s.addShape(pres.ShapeType.line, { x: 0.95, y: 3.45, w: 2.4, h: 0, line: { color: C.red, width: 1.5 } });
  const rows = [['Sprint dates', S.dateRange], ['Meeting', `${cfg.meeting.dayLong} · ${cfg.meeting.time}`], ['Reviewing', `Sprint ${S.number} (closed) · Sprint ${N1.number} is now active`]];
  rows.forEach((r, i) => s.addText([{ text: r[0] + '   ', options: { color: C.pale } }, { text: r[1], options: { bold: true, color: C.white } }], { x: 0.95, y: 3.75 + i * 0.38, w: 10, h: 0.35, fontFace: B, fontSize: 13, isTextBox: true, margin: 0 }));
  s.addShape(pres.ShapeType.roundRect, { x: 8.55, y: 5.15, w: 4.2, h: 1.65, fill: { color: C.darkCard }, line: { color: C.darkCard }, rectRadius: 0.06 });
  eyebrow(s, 'Prepared by', 8.8, 5.32, C.pale, 3.8);
  tb(s, cfg.preparedBy.name, { x: 8.8, y: 5.55, w: 3.8, h: 0.35, fontFace: H, fontSize: 15, bold: true, color: C.white });
  tb(s, cfg.preparedBy.title, { x: 8.8, y: 5.9, w: 3.8, h: 0.25, fontSize: 9.5, color: C.white });
  tb(s, cfg.preparedBy.org, { x: 8.8, y: 6.17, w: 3.8, h: 0.25, fontSize: 8.5, color: C.pale });
  tb(s, cfg.preparedBy.supporting, { x: 8.8, y: 6.42, w: 3.8, h: 0.25, fontSize: 8.5, color: C.pale });
}

// ================= 2. AGENDA =================
{
  const s = pres.addSlide(); header(s, 'Agenda', "Today's Agenda", cfg.agenda.subtitle); footer(s, 2);
  cfg.agenda.rows.forEach((r, i) => {
    const y = 1.95 + i * 0.79;
    box(s, 0.6, y, 12.13, 0.7, i % 2 ? C.white : C.light);
    tb(s, String(i + 1), { x: 0.85, y: y + 0.12, w: 0.5, h: 0.45, fontFace: H, fontSize: 20, bold: true, color: C.blue, valign: 'middle' });
    tb(s, r.title, { x: 1.35, y: y + 0.09, w: 9.5, h: 0.32, fontFace: H, fontSize: 15, bold: true, color: C.ink });
    tb(s, r.detail, { x: 1.35, y: y + 0.4, w: 9.5, h: 0.25, fontSize: 10.5, color: C.muted });
    tb(s, r.minutes, { x: 11.3, y: y + 0.12, w: 1.2, h: 0.45, fontSize: 11, bold: true, color: C.blue, align: 'right', valign: 'middle' });
  });
  tb(s, `Total: ${cfg.agenda.total}`, { x: 0.6, y: 6.68, w: 12.13, h: 0.25, fontSize: 10, bold: true, color: C.ink, align: 'right' });
}

// ================= 3. BY THE NUMBERS =================
{
  const s = pres.addSlide(); header(s, `Sprint ${S.number} · ${S.dateRangeShort}`, `Sprint ${S.number} by the Numbers`, `Velocity in story points (Jira Story Points field); ticket count shown alongside`); footer(s, 3);
  box(s, 0.6, 1.95, 3.5, 2.05, C.light, C.light);
  s.addText([{ text: String(P.done), options: { fontFace: H, fontSize: 60, bold: true, color: STATUS.Closed } }, { text: '  of ' + P.committed + ' pts', options: { fontFace: H, fontSize: 22, color: C.muted } }], { x: 0.8, y: 2.05, w: 3.2, h: 1.15, isTextBox: true, margin: 0, valign: 'middle' });
  eyebrow(s, 'Story points delivered', 0.8, 3.3, C.ink, 3);
  tb(s, `${P.pct}% of committed points · ${M.done} of ${total} tickets (${M.pct}%)`, { x: 0.8, y: 3.52, w: 3.2, h: 0.22, fontSize: 10, color: C.muted });
  // Stat cards (rule 2026-11-20, CTDC Sprint 35): the sprint's own totals only. Tickets in the sprint, Closed, Carry-over,
  // then Scope creep as its own card whenever points were added after the start. Never "closed since" or before/inside/after splits.
  const N = cfg.numbers || {}, N1 = cfg.nextSprint;
  const stats = [
    [String(total), 'Tickets in the sprint', `${M.done} closed + ${M.carry} carried over`, C.blue],
    [String(M.done), 'Closed', `${P.done} of ${P.committed} story points`, STATUS.Closed],
    [String(M.carry), 'Carry-over tickets', N.carryNote || (N1.inherited === M.carry ? `All ${M.carry} moved into Sprint ${N1.number}` : `${N1.inherited} of ${M.carry} are in Sprint ${N1.number}`), C.amber],
  ];
  if (SC.points) stats.push([`+${SC.points}`, 'Scope creep (story points)', `${SC.added.length} tickets added mid-sprint` + (SC.removedPts ? `; ${SC.removed.length} removed (${SC.removedPts} pts)` : '') + `: ${SC.start} at start → ${P.committed}`, C.red]);
  const nS = stats.length, pitch = nS > 3 ? 2.15 / 4 : 0.72, chh = nS > 3 ? 0.46 : 0.62;
  stats.forEach((k, i) => {
    const y = 1.95 + i * pitch;
    box(s, 4.3, y, 3.6, chh); stripe(s, 4.3, y, chh, k[3]);
    s.addText([{ text: k[0] + '   ', options: { fontFace: H, fontSize: nS > 3 ? 14 : 15, bold: true, color: k[3] } }, { text: k[1], options: { fontFace: B, fontSize: 10, bold: true, color: C.ink } }], { x: 4.5, y: y + (nS > 3 ? 0.02 : 0.05), w: 3.3, h: nS > 3 ? 0.26 : 0.3, isTextBox: true, margin: 0, valign: 'middle' });
    tb(s, k[2], { x: 4.5, y: y + (nS > 3 ? 0.27 : 0.36), w: 3.3, h: nS > 3 ? 0.17 : 0.22, fontSize: 8, color: C.muted });
  });
  // Breakdown table: Status · Tickets · Story points, one row per wheel status, each row filled in EXACTLY its wheel color
  box(s, 0.6, 4.25, 7.3, 2.45, C.light, C.light);
  tb(s, `How the ${total} tickets break down`, { x: 0.8, y: 4.38, w: 6.9, h: 0.3, fontFace: H, fontSize: 14, bold: true, color: C.blue });
  const brk = [['Closed', M.done], ['Ready for Review', M.rfr], ['Ready for QA', M.rfqa], ['In Progress', M.inProg + st('Testing')], ['On Hold', M.hold], ['Open', M.open]].filter(r => r[1] > 0);
  const keyOf = x => x.category === 'Done' ? 'Closed' : statusKey(x.status);
  const ptsOf = k => Math.round(10 * d.filter(x => keyOf(x) === k).reduce((a, x) => a + (pts(x) || 0), 0)) / 10;
  const cell = (text, o = {}) => ({ text: String(text), options: { fontFace: B, fontSize: 10.5, color: C.ink, valign: 'middle', margin: [0, 0.08, 0, 0.08], ...o } }); // table margins are inches
  const hdr = ['Status', 'Tickets', 'Story points'].map((h, j) => cell(h, { bold: true, color: C.white, fill: { color: C.blue }, align: j ? 'center' : 'left' }));
  const rows = brk.map(([k, v]) => { const f = { fill: { color: STATUS[k] } }; return [cell(k, { bold: true, ...f }), cell(v, { align: 'center', ...f }), cell(ptsOf(k), { align: 'center', ...f })]; });
  const tot = [cell('Total', { bold: true, fill: { color: C.white } }), cell(total, { bold: true, align: 'center', fill: { color: C.white } }), cell(P.committed, { bold: true, align: 'center', fill: { color: C.white } })];
  if (Math.round(10 * brk.reduce((a, [k]) => a + ptsOf(k), 0)) !== Math.round(10 * P.committed)) console.warn('WARNING slide 3 table points do not add up to the at-close total');
  s.addTable([hdr, ...rows, tot], { x: 0.8, y: 4.75, w: 6.9, colW: [3.5, 1.7, 1.7], rowH: Math.min(0.24, 1.85 / (rows.length + 2)), border: { type: 'solid', pt: 0.75, color: C.white } });
  // Wheel of ticket status: one slice per Jira status, ticket counts (not points), zero slices dropped
  const wheel = [['Closed', M.done], ['Ready for Review', M.rfr], ['Ready for QA', M.rfqa], ['In Progress', M.inProg + st('Testing')], ['On Hold', M.hold], ['Open', M.open]].filter(w => w[1] > 0).map(w => [...w, STATUS[w[0]]]);
  s.addChart(pres.ChartType.doughnut, [{ name: `Sprint ${S.number} ticket status`, labels: wheel.map(w => `${w[0]} (${w[1]})`), values: wheel.map(w => w[1]) }], {
    x: 8.3, y: 1.9, w: 4.4, h: 4.8, holeSize: 55, chartColors: wheel.map(w => w[2]), showLegend: true, legendPos: 'b', legendFontFace: B, legendFontSize: 9, legendColor: C.ink,
    showValue: true, showPercent: false, dataLabelColor: C.ink, dataLabelFontFace: B, dataLabelFontSize: 11, dataLabelFontBold: true, dataLabelFormatCode: NOZERO,
    showTitle: true, title: `Ticket status at sprint close (${total} tickets)`, titleFontFace: B, titleFontSize: 10, titleColor: C.muted,
  });
  s.addNotes(`Story points from customfield_10042: committed ${P.committed}, delivered ${P.done}, carried ${P.carry}; ${P.pointed}/${total} tickets pointed. Computed from ${cfg.ticketsFile}: Closed ${M.done}, Ready for Review ${M.rfr}, In Progress ${M.inProg}, Ready for QA ${M.rfqa}, On Hold ${M.hold}, Open ${M.open} = ${total}. ${cfg.numbers.speakerNote || ''}`);
}


// ================= 4. VELOCITY TREND (required: cfg.velocity) =================
// Source: Jira Velocity Chart for the board, /rest/greenhopper/1.0/rapid/charts/velocity?rapidViewId=<board>.
// cfg.velocity = { pulled: 'YYYY-MM-DD', sprints: [{ name: 'Sprint 47', committed: 70, completed: 24 }, ...] oldest first, points: [{ title, detail }] }
// "Commitment" is Jira's points at sprint start; "Completed" is points closed by sprint close. Averages computed here.
{
  const V = cfg.velocity, vs = V.sprints, n = vs.length, r1 = x => Math.round(10 * x) / 10;
  const avg = (a, k) => r1(a.reduce((t, x) => t + x[k], 0) / a.length), last3 = vs.slice(-3), cur = vs[n - 1];
  const s = pres.addSlide(); header(s, `Velocity · last ${n} sprints`, 'Velocity Trend', `Story points committed at sprint start vs. completed by sprint close, from the Jira Velocity Chart (pulled ${V.pulled})`); footer(s, 4);
  const labels = vs.map(x => x.name), maxV = Math.max(...vs.map(x => Math.max(x.committed, x.completed)));
  s.addChart(pres.ChartType.bar, [{ name: 'Commitment (pts)', labels, values: vs.map(x => x.committed) }, { name: 'Completed (pts)', labels, values: vs.map(x => x.completed) }], {
    x: 0.6, y: 1.95, w: 7.6, h: 4.8, barDir: 'col', barGrouping: 'clustered', chartColors: [C.pale, STATUS.Closed], showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: C.ink, dataLabelFontFace: B, dataLabelFontSize: 9, dataLabelFormatCode: 'General',
    showLegend: true, legendPos: 'b', legendFontFace: B, legendFontSize: 9, catAxisLabelFontFace: B, catAxisLabelFontSize: 9, catAxisLabelColor: C.ink, valAxisLabelFontFace: B, valAxisLabelFontSize: 9, valAxisLabelColor: C.muted,
    valGridLine: { color: C.line, size: 0.5 }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: ptsMax(maxV), valAxisMajorUnit: ptsMax(maxV) > 50 ? 20 : 10, barGapWidthPct: 50,
  });
  const cards = [
    [String(cur.completed), `Sprint ${S.number} completed`, `of ${cur.committed} committed at sprint start (${Math.round(100 * cur.completed / cur.committed)}%)`, STATUS.Closed],
    [String(avg(last3, 'completed')), 'Average completed, last 3 sprints', `${last3.map(x => x.completed).join(' · ')} pts`, C.blue],
    [String(avg(vs, 'completed')), `Average completed, last ${n} sprints`, `vs. ${avg(vs, 'committed')} pts committed on average`, C.blue],
    [`+${SC.points}`, 'Scope creep after sprint start', SC.summary || ((SCtext || 'No points added after sprint start') + (SC.unpointedAdded.length ? `; ${SC.unpointedAdded.length} more added unpointed` : '') + (SC.removedPts ? `; ${SC.removedPts} pts removed (${SC.removed.length} tickets)` : '')), C.amber],
  ];
  cards.forEach((k, i) => {
    const y = 1.95 + i * 0.68;
    box(s, 8.5, y, 4.23, 0.62); stripe(s, 8.5, y, 0.62, k[3]);
    s.addText([{ text: k[0] + '   ', options: { fontFace: H, fontSize: 15, bold: true, color: k[3] } }, { text: k[1], options: { fontFace: B, fontSize: 10, bold: true, color: C.ink } }], { x: 8.7, y: y + 0.05, w: 3.95, h: 0.3, isTextBox: true, margin: 0, valign: 'middle' });
    tb(s, k[2], { x: 8.7, y: y + 0.36, w: 3.95, h: 0.22, fontSize: 8, color: C.muted });
  });
  box(s, 8.5, 4.72, 4.23, 1.98, C.light, C.light);
  tb(s, 'What the trend tells us', { x: 8.7, y: 4.8, w: 3.9, h: 0.3, fontFace: H, fontSize: 13, bold: true, color: C.blue });
  (V.points || []).slice(0, 3).forEach((p, i) => {
    const y = 5.17 + i * 0.5;
    stripe(s, 8.7, y, 0.44, C.blue);
    tb(s, p.title, { x: 8.88, y, w: 3.75, h: 0.24, fontSize: 9.5, bold: true, color: C.ink });
    tb(s, p.detail, { x: 8.88, y: y + 0.23, w: 3.75, h: 0.22, fontSize: 8, color: C.muted, valign: 'top' });
  });
  s.addNotes(`Jira Velocity Chart, board ${V.board || ''}, pulled ${V.pulled}: ${vs.map(x => `${x.name} ${x.committed}/${x.completed}`).join('; ')}. Commitment is Jira's story points at sprint start; slide 3 counts points on every ticket in the sprint at close, the difference is scope creep: ${SCtext || 'none'}${SC.removed.length ? '; removed after start: ' + SC.removed.map(x => `${x.key} (${x.points})`).join(', ') : ''}${SC.unpointedAdded.length ? '; added unpointed: ' + SC.unpointedAdded.join(', ') : ''}. ${V.note || ''}`);
}

// ================= 4. GOAL SCORECARD =================
{
  const jiraGoal = (S.goal || '').trim();
  const sub = cfg.scorecard.subtitle || (jiraGoal ? 'Scored against the sprint goal recorded in Jira' : `Scored against the ${cfg.goals.length} workstreams the sprint carried, not against raw ticket completion`);
  const s = pres.addSlide(); header(s, 'Goal Scorecard', `Sprint ${S.number} Goal Scorecard`, sub); footer(s, 4 + VS);
  box(s, 0.6, 1.95, 12.13, 0.95, C.light, C.light);
  eyebrow(s, jiraGoal ? `Sprint ${S.number} goal (Jira)` : (cfg.scorecard.bannerEyebrow || `Sprint ${S.number} workstreams`), 0.85, 2.08, C.muted, 8);
  tb(s, jiraGoal ? `“${jiraGoal}”` : cfg.scorecard.bannerText, { x: 0.85, y: 2.36, w: 8.6, h: 0.4, fontFace: H, fontSize: 14, bold: true, italic: true, color: C.ink, valign: 'middle' });
  const allDone = goalsDelivered === cfg.goals.length, pc = allDone ? C.green : goalsDelivered ? C.green : C.amber;
  s.addShape(pres.ShapeType.roundRect, { x: 9.6, y: 2.13, w: 2.9, h: 0.6, fill: { color: pc }, line: { color: pc }, rectRadius: 0.06 });
  tb(s, `${goalsDelivered ? '✓' : '▲'}  ${goalsDelivered} OF ${cfg.goals.length} DELIVERED`, { x: 9.6, y: 2.13, w: 2.9, h: 0.6, fontFace: H, fontSize: 15, bold: true, color: C.white, align: 'center', valign: 'middle' });
  const rowH = cfg.goals.length <= 4 ? 0.76 : 0.6, gap = cfg.goals.length <= 4 ? 0.86 : 0.68;
  cfg.goals.forEach((g, i) => {
    const [mark, word, col] = GS[gStatus(g)], y = 3.1 + i * gap;
    box(s, 0.6, y, 12.13, rowH); stripe(s, 0.6, y, rowH, col);
    // one status badge per row (mark + word in a pill), vertically centered: no stacked glyphs that collide on short rows
    pill(s, `${mark}  ${word}`, 0.82, y + (rowH - 0.28) / 2, 1.15, col, 8);
    tb(s, g.title, { x: 2.15, y: y + 0.07, w: 7.0, h: 0.3, fontFace: H, fontSize: 13, bold: true, color: C.ink });
    tb(s, g.detail, { x: 2.15, y: y + 0.36, w: 7.0, h: rowH - 0.36, fontSize: 8.5, color: C.muted, valign: 'top' });
    tb(s, g.refs, { x: 9.3, y: y + 0.07, w: 3.25, h: rowH - 0.14, fontSize: 8.5, bold: true, color: C.blue, align: 'right', valign: 'middle' });
  });
  s.addShape(pres.ShapeType.line, { x: 0.6, y: 6.58, w: 12.13, h: 0, line: { color: C.red, width: 1 } });
  tb(s, cfg.scorecard.bottomLine, { x: 0.6, y: 6.62, w: 12.13, h: 0.32, fontSize: 9, bold: true, color: C.ink });
}

// ================= 5. WORK TYPE =================
{
  const s = pres.addSlide(); header(s, 'Throughput', 'Breakdown by Work Type', `Story points closed vs. carried, by issue type: ${P.committed} pts across ${total} tickets (ticket counts in the labels)`); footer(s, 5 + VS);
  const order0 = types.sort((a, b) => (TP[b].done + TP[b].carry) - (TP[a].done + TP[a].carry) || T[b].total - T[a].total);
  const order = order0.slice().reverse(); // first category draws at the bottom: biggest type on top, value axis stays at the bottom
  const labels = order.map(t => `${t} (${T[t].done} of ${T[t].total})`);
  const maxT = Math.max(...order.map(t => TP[t].done + TP[t].carry));
  s.addChart(pres.ChartType.bar, [{ name: 'Closed (pts)', labels, values: order.map(t => TP[t].done) }, { name: 'Carried over (pts)', labels, values: order.map(t => TP[t].carry) }], {
    x: 0.6, y: 1.95, w: 7.2, h: 4.8, barDir: 'bar', barGrouping: 'stacked', chartColors: [STATUS.Closed, C.amber], showValue: true, dataLabelPosition: 'ctr', dataLabelColor: C.ink, dataLabelFontFace: B, dataLabelFontSize: 10, dataLabelFormatCode: NOZERO,
    showLegend: true, legendPos: 'b', legendFontFace: B, legendFontSize: 9, catAxisLabelFontFace: B, catAxisLabelFontSize: 10, catAxisLabelColor: C.ink, valAxisLabelFontFace: B, valAxisLabelFontSize: 9, valAxisLabelColor: C.muted, valGridLine: { color: C.line, size: 0.5 }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: ptsMax(maxT), valAxisMajorUnit: ptsMax(maxT) > 50 ? 10 : 5, barGapWidthPct: 60,
    showValAxisTitle: true, valAxisTitle: 'Story points', valAxisTitleFontFace: B, valAxisTitleFontSize: 10, valAxisTitleColor: C.ink,
    showCatAxisTitle: true, catAxisTitle: 'Issue type (tickets closed of total)', catAxisTitleFontFace: B, catAxisTitleFontSize: 10, catAxisTitleColor: C.ink,
  });
  box(s, 8.15, 1.95, 4.58, 4.75, C.light, C.light);
  tb(s, 'What the shape tells us', { x: 8.4, y: 2.1, w: 4.1, h: 0.35, fontFace: H, fontSize: 15, bold: true, color: C.blue });
  cfg.workType.points.slice(0, 4).forEach((p, i) => {
    const step = cfg.workType.points.length > 3 ? 1.0 : 1.3, y = 2.6 + i * step;
    stripe(s, 8.4, y, step - 0.2, C.blue); // always neutral: green and amber mean Closed and Carried over in the chart beside it
    tb(s, p.title, { x: 8.6, y, w: 3.95, h: 0.3, fontSize: 10.5, bold: true, color: C.ink });
    tb(s, p.detail, { x: 8.6, y: y + 0.3, w: 3.95, h: step - 0.5, fontSize: 9, color: C.muted, valign: 'top' });
  });
}

// ================= 6. WHO DID THE WORK: AWARDS WALL =================
// One card per person. Credit and the ticket/point stat come from the Developer field (customfield_23650), never the
// Assignee. cfg.team.awards: [{ dev: 'jiraUsername', emoji, award, reason }] in display order; an entry with no `dev`
// (e.g. QA) supplies its own `name` and `stat`. Any Developer without an entry gets a generic card so nobody is left off.
{
  const s = pres.addSlide(); header(s, 'Team', 'Who Did the Work', 'Sprint awards, credited by the Jira Developer field: the person who did the work'); footer(s, 6 + VS);
  const byDev = {}; done.forEach(x => x.dev.forEach(u => { (byDev[u] = byDev[u] || []).push(x); }));
  const stat = u => { const xs = byDev[u] || [], p = sumPts(xs); return `${xs.length} ticket${xs.length === 1 ? '' : 's'}${p ? ` · ${p} pts` : ''}`; };
  const cards = (cfg.team.awards || []).map(a => a.dev ? { ...a, name: cfg.developerNames[a.dev] || a.dev, stat: stat(a.dev) } : a);
  Object.keys(byDev).sort((x, y) => byDev[y].length - byDev[x].length).forEach(u => { if (!cards.some(c => c.dev === u)) cards.push({ dev: u, name: cfg.developerNames[u] || u, stat: stat(u), emoji: '⭐', award: 'Shipped It', reason: byDev[u].map(x => x.key).join(' · ') }); });
  const n = cards.length, cols = n <= 3 ? n : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), gx = 0.2, gy = 0.2;
  const cw = (12.13 - gx * (cols - 1)) / cols, ch = Math.min(2.3, (4.85 - gy * (rows - 1)) / rows), big = ch >= 2;
  cards.forEach((c, i) => {
    const x = 0.6 + (i % cols) * (cw + gx), y = 1.9 + Math.floor(i / cols) * (ch + gy), qa = !c.dev;
    box(s, x, y, cw, ch, C.white, C.line); s.addShape(pres.ShapeType.rect, { x, y, w: cw, h: 0.08, fill: { color: qa ? C.blue : STATUS.Closed }, line: { color: qa ? C.blue : STATUS.Closed } });
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.2, y: y + 0.28, w: 0.78, h: 0.78, fill: { color: C.light }, line: { color: C.light } });
    tb(s, c.emoji || '⭐', { x: x + 0.2, y: y + 0.28, w: 0.78, h: 0.78, fontSize: 24, align: 'center', valign: 'middle' });
    tb(s, (c.award || '').toUpperCase(), { x: x + 1.15, y: y + 0.26, w: cw - 1.3, h: 0.3, fontSize: 9, bold: true, color: C.red, charSpacing: 2 });
    tb(s, c.name, { x: x + 1.15, y: y + 0.54, w: cw - 1.3, h: 0.38, fontFace: H, fontSize: big ? 16 : cols >= 4 ? 12 : 14, bold: true, color: C.ink });
    tb(s, c.stat || '', { x: x + 1.15, y: y + 0.9, w: cw - 1.3, h: 0.24, fontSize: 9.5, bold: true, color: qa ? C.blue : C.green });
    tb(s, c.reason || '', { x: x + 0.2, y: y + 1.22, w: cw - 0.4, h: ch - 1.32, fontSize: 9.5, color: C.muted, valign: 'top' });
  });
  s.addNotes(`Credit: ${cfg.team.creditNote || cfg.team.whyDisagree || 'Developer field (customfield_23650).'} Developer tally: ${devC.map(([k, v]) => `${k} ${v}`).join(', ')}.`);
}

const DM = (cfg.demos || []).length; // demo slots (built just before the retro break)
const HZ = cfg.horizon ? 1 : 0; // optional Data Loading on the Horizon slide, after announcements

// ================= 7. CARRY-OVER =================
{
  const s = pres.addSlide(); header(s, 'Looking ahead', `Carry-Over into Sprint ${N1.number}`, `Sprint ${N1.number} is already running: ${N1.dateRange}`); footer(s, 7 + VS);
  tb(s, 'Unfinished story points at close, by status (tickets in parentheses)', { x: 0.6, y: 1.95, w: 7, h: 0.3, fontSize: 10, color: C.muted, align: 'center' });
  const cmax = ptsMax(carryPtsByStatus[0][1]), clabels = carryPtsByStatus.map(x => x[0]);
  s.addChart(pres.ChartType.bar, carryPtsByStatus.map((x, i) => ({ name: x[0], labels: clabels, values: carryPtsByStatus.map((_, j) => (j === i ? x[1] : 0)) })), {
    x: 0.6, y: 2.2, w: 7.0, h: 4.5, barDir: 'bar', barGrouping: 'stacked', chartColors: carryPtsByStatus.map(x => x[2]), showLegend: false,
    showValue: true, dataLabelPosition: 'ctr', dataLabelColor: C.ink, dataLabelFontFace: B, dataLabelFontSize: 10, dataLabelFontBold: true, dataLabelFormatCode: NOZERO,
    catAxisLabelFontFace: B, catAxisLabelFontSize: 10, catAxisLabelColor: C.ink, catAxisOrientation: 'maxMin', valAxisLabelFontFace: B, valAxisLabelFontSize: 9, valAxisLabelColor: C.muted,
    valGridLine: { color: C.line, size: 0.5 }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: cmax, valAxisMajorUnit: cmax > 30 ? 10 : 5, barGapWidthPct: 60,
  });
  box(s, 8.0, 1.95, 4.73, 1.25, C.light, C.light);
  tb(s, String(P.carry), { x: 8.15, y: 1.98, w: 1.85, h: 1.2, fontFace: H, fontSize: 44, bold: true, color: C.amber, valign: 'middle', align: 'center' });
  tb(s, `story points carried in ${M.carry} unfinished tickets; ${N1.inherited} of ${M.carry} are in Sprint ${N1.number}. ${cfg.carry.bigNote}`, { x: 10.05, y: 2.05, w: 2.55, h: 1.1, fontSize: 9, color: C.ink, valign: 'middle' });
  const facts = [{ title: `Sprint ${N1.number} is ${Math.round(100 * N1.inherited / N1.total)}% inherited`, detail: `${N1.inherited} open carry-overs of ${N1.total} tickets; ${N1.total - N1.inherited} tickets are new to Sprint ${N1.number}.` }, ...cfg.carry.facts].slice(0, 4);
  facts.forEach((f, i) => {
    const y = 3.4 + i * 0.85;
    box(s, 8.0, y, 4.73, 0.75);
    tb(s, f.title, { x: 8.2, y: y + 0.07, w: 4.35, h: 0.28, fontFace: H, fontSize: 12, bold: true, color: C.blue });
    tb(s, f.detail, { x: 8.2, y: y + 0.35, w: 4.35, h: 0.38, fontSize: 8.5, color: C.muted, valign: 'top' });
  });
}

// ================= 8. TEAM ANNOUNCEMENTS =================
// Framed as announcements, not a decision list: blue topic tag, Georgia title, muted detail, bold blue "What's next:".
{
  const s = pres.addSlide();
  header(s, 'Announcements', 'Team Announcements', `What everyone should know going into the rest of Sprint ${cfg.nextSprint.number}`); footer(s, 8 + VS);
  const n = ANN.length, gap = n <= 4 ? 1.22 : 0.98, rh = n <= 4 ? 1.08 : 0.88;
  ANN.forEach((r, i) => {
    const y = 1.95 + i * gap, col = r.label ? C.blue : (SEV[r.severity] || C.amber);
    box(s, 0.6, y, 12.13, rh); stripe(s, 0.6, y, rh, col);
    pill(s, r.label || r.severity, 0.85, y + rh / 2 - 0.14, 0.85, col, 8);
    tb(s, r.title, { x: 1.9, y: y + 0.12, w: 6.8, h: 0.32, fontFace: H, fontSize: 12.5, bold: true, color: C.ink });
    tb(s, r.detail, { x: 1.9, y: y + 0.46, w: 6.8, h: rh - 0.5, fontSize: 9, color: C.muted, valign: 'top' });
    tb(s, "What's next: " + r.nextStep, { x: 8.95, y: y + 0.12, w: 3.6, h: rh - 0.24, fontSize: 9, bold: true, color: C.blue, valign: 'middle' });
  });
}

// ================= OPTIONAL: DATA LOADING ON THE HORIZON =================
// cfg.horizon: { title, subtitle, rows: [{ stage, study, coming, status, epic }], note }. Absent = no slide.
if (cfg.horizon) {
  const Hz = cfg.horizon, s = pres.addSlide();
  header(s, 'Data loading', Hz.title || 'Data Loading on the Horizon', Hz.subtitle || ''); footer(s, 9 + VS);
  const stageCol = { 'NEXT UP': C.blue, 'FURTHER OUT': C.muted };
  const cell = (t, o = {}) => ({ text: String(t), options: { fontFace: B, fontSize: 10, color: C.ink, valign: 'middle', margin: [0, 0.08, 0, 0.08], ...o } });
  const hdr = ['Stage', 'Study', "What's coming", 'Where it stands', 'Epic'].map(h => cell(h, { bold: true, color: C.white, fill: { color: C.blue } }));
  const rows = Hz.rows.map((r, i) => {
    const f = { fill: { color: i % 2 ? C.white : C.light } };
    return [cell(r.stage, { ...f, bold: true, fontSize: 8.5, color: stageCol[r.stage] || C.ink, charSpacing: 1 }), cell(r.study, { ...f, bold: true, fontFace: H, fontSize: 11 }), cell(r.coming, { ...f, color: C.muted, fontSize: 9.5 }), cell(r.status, { ...f, fontSize: 9.5 }), cell(r.epic, { ...f, bold: true, color: C.blue, fontSize: 9.5 })];
  });
  const rh = Math.min(0.62, 4.3 / (rows.length + 0.6));
  s.addTable([hdr, ...rows], { x: 0.6, y: 1.95, w: 12.13, colW: [1.25, 2.75, 3.75, 3.33, 1.05], rowH: [0.36, ...rows.map(() => rh)], border: { type: 'solid', pt: 0.75, color: C.line } });
  if (Hz.note) tb(s, Hz.note, { x: 0.6, y: 6.5, w: 12.13, h: 0.3, fontSize: 9, italic: true, color: C.muted });
}

// ================= OPTIONAL: PRESENTER INTRO (CTDC SKILL.md Section 11e, ICDC Section 9e), one per cfg.demos slot; always the last slides before the retro =================
// cfg.demos: [{ title, why, minutes, presenters: [{ role, name, focus }], see: [..], tickets }]. Absent = no slide.
(cfg.demos || []).forEach((dm, i) => {
  const s = pres.addSlide(); footer(s, 8 + VS + HZ + 1 + i);
  eyebrow(s, `Slot ${i + 1}`, 0.6, 0.45); tb(s, `${dm.minutes} MINUTES`, { x: 9.73, y: 0.45, w: 3.0, h: 0.25, fontSize: 9.5, bold: true, color: C.muted, charSpacing: 2.5, align: 'right' });
  tb(s, dm.title, { x: 0.6, y: 0.72, w: 12.1, h: 0.7, fontFace: H, fontSize: 32, bold: true, color: C.ink });
  tb(s, dm.why, { x: 0.6, y: 1.42, w: 12.1, h: 0.32, fontSize: 12, italic: true, color: C.blue });
  const ps = dm.presenters.slice(0, 2), ph = ps.length > 1 ? 2.2 : 2.6;
  ps.forEach((p, j) => {
    const y = 2.05 + j * (ph + 0.2);
    box(s, 0.6, y, 5.2, ph, C.light, C.light); stripe(s, 0.6, y, ph, C.blue);
    eyebrow(s, p.role, 0.9, y + 0.25, C.red, 4.7);
    tb(s, p.name, { x: 0.9, y: y + 0.55, w: 4.7, h: 0.5, fontFace: H, fontSize: 22, bold: true, color: C.ink });
    tb(s, p.focus, { x: 0.9, y: y + 1.1, w: 4.7, h: ph - 1.25, fontSize: 11, color: C.muted, valign: 'top' });
  });
  tb(s, "What you'll see", { x: 6.3, y: 2.05, w: 6.4, h: 0.4, fontFace: H, fontSize: 16, bold: true, color: C.blue });
  s.addText(dm.see.map(t => ({ text: t, options: { bullet: { code: '25A0' }, breakLine: true, paraSpaceAfter: 16 } })), { x: 6.3, y: 2.6, w: 6.4, h: 3.6, fontFace: B, fontSize: 13, color: C.ink, valign: 'top', isTextBox: true, margin: 0 });
  s.addText([{ text: 'Tickets  ', options: { color: C.muted } }, { text: dm.tickets, options: { bold: true, color: C.blue } }], { x: 6.3, y: 6.35, w: 6.4, h: 0.3, fontFace: B, fontSize: 10, align: 'right', isTextBox: true, margin: 0 });
  if (dm.notes) s.addNotes(dm.notes);
});

// ================= 9. RETRO BREAK =================
{
  const s = pres.addSlide(); darkBg(s);
  eyebrow(s, 'Up next', 0.95, 1.35, C.pale);
  tb(s, 'Retrospective', { x: 0.95, y: 1.65, w: 9, h: 1.1, fontFace: H, fontSize: 54, bold: true, color: C.white });
  tb(s, 'Liked  ·  Lacked  ·  Learned', { x: 0.95, y: 2.7, w: 9, h: 0.55, fontFace: H, fontSize: 24, color: C.ice });
  s.addShape(pres.ShapeType.line, { x: 0.95, y: 3.4, w: 2.4, h: 0, line: { color: C.red, width: 1.5 } });
  const steps = ['Silent brainstorm: everyone drops cards, nobody talks', 'Group similar cards', 'Discuss as a team', 'Dot-vote the top 3 action items', 'Assign an owner and a deadline to each'];
  steps.forEach((t, i) => {
    tb(s, String(i + 1), { x: 0.95, y: 3.75 + i * 0.44, w: 0.4, h: 0.4, fontFace: H, fontSize: 15, bold: true, color: C.red, valign: 'middle' });
    tb(s, t, { x: 1.4, y: 3.75 + i * 0.44, w: 6.3, h: 0.4, fontSize: 12.5, color: C.white, valign: 'middle' });
  });
  tb(s, '10 min', { x: 7.7, y: 3.75, w: 0.9, h: 0.4, fontSize: 10.5, bold: true, color: C.pale, valign: 'middle' });
  tb(s, '20 minute block', { x: 0.95, y: 6.05, w: 4, h: 0.3, fontSize: 10.5, bold: true, color: C.pale });
  s.addShape(pres.ShapeType.roundRect, { x: 9.3, y: 3.65, w: 3.45, h: 2.5, fill: { color: C.darkCard }, line: { color: C.darkCard }, rectRadius: 0.06 });
  tb(s, '⚠  A note on timing', { x: 9.55, y: 3.8, w: 3.0, h: 0.35, fontFace: H, fontSize: 13, bold: true, color: C.white });
  tb(s, cfg.retro.timingNote, { x: 9.55, y: 4.18, w: 3.0, h: 1.8, fontSize: 9.5, color: C.ice, valign: 'top' });
}

// ================= 10. RETRO BOARD =================
{
  const s = pres.addSlide(); header(s, 'Retro board', 'Open the Board and Start Dropping Cards', '10 minutes, silent: the timer starts when everyone is in'); footer(s, 10 + VS + DM + HZ);
  const url = cfg.retro.boardUrl;
  box(s, 0.6, 2.05, 12.13, 1.55, C.light, C.light);
  eyebrow(s, `retrotool.io  ·  Sprint ${S.number} board`, 0.9, 2.2, C.muted, 8);
  tb(s, url, { x: 0.9, y: 2.5, w: 11.5, h: 0.6, fontFace: H, fontSize: 24, bold: true, color: C.blue, valign: 'middle', hyperlink: { url } });
  tb(s, 'Click the link, or type it in: the board is open now.', { x: 0.9, y: 3.15, w: 11.5, h: 0.3, fontSize: 10, italic: true, color: C.muted });
  const cols = [['LIKED', C.green, 'What worked and should keep happening.', cfg.retro.liked], ['LACKED', C.amber, 'What was missing, slow, or in the way.', cfg.retro.lacked], ['LEARNED', C.blue, `What we know now that we did not on ${S.startLong}.`, cfg.retro.learned]];
  cols.forEach((c, i) => {
    const x = 0.6 + i * 4.11;
    box(s, x, 3.85, 3.91, 2.3); s.addShape(pres.ShapeType.rect, { x, y: 3.85, w: 3.91, h: 0.09, fill: { color: c[1] }, line: { color: c[1] } });
    tb(s, c[0], { x: x + 0.2, y: 4.05, w: 3.5, h: 0.4, fontFace: H, fontSize: 18, bold: true, color: c[1] });
    tb(s, c[2], { x: x + 0.2, y: 4.5, w: 3.5, h: 0.3, fontSize: 10, bold: true, color: C.ink });
    tb(s, c[3], { x: x + 0.2, y: 4.82, w: 3.5, h: 1.2, fontSize: 9, color: C.muted, valign: 'top' });
  });
  s.addShape(pres.ShapeType.rect, { x: 0.6, y: 6.35, w: 12.13, h: 0.45, fill: { color: C.dark }, line: { color: C.dark } });
  tb(s, 'Ground rules:   no talking during the brainstorm   ·   cards are about the work, not the people   ·   every action item leaves with an owner and a date', { x: 0.6, y: 6.35, w: 12.13, h: 0.45, fontSize: 9.5, color: C.white, align: 'center', valign: 'middle' });
}

const out = `${cfg.project}_Sprint${S.number}_Review_Retro_${cfg.meeting.dateISO}.pptx`;
pres.writeFile({ fileName: out }).then(() => console.log('wrote', out, `| ${total} tickets, ${M.done} closed, ${M.carry} carry`));
