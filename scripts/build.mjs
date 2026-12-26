// Build the tidy CSVs in data/ from the archived sources in archive/.
//
//   node scripts/build.mjs
//
// Inputs (all in archive/):
//   nara/<year>.html                 National Archives (Office of the Federal Register) Electoral College results pages
//   nara-others-expanded.csv         NARA "Others" columns split into named candidates, from NARA's own footnotes
//   nara-corrections.csv             two NARA state-table cells that contradict NARA's own totals
//   popular-vote-transcribed.csv     national popular vote as printed by Census (1824-1968), the Clerk of the House
//                                    (1972-1980) and the FEC (1984-2024); written by scripts/transcribe-popular-vote.py
//   popular-vote-printed-totals.csv  the total vote each source prints (none for the Census table)
// Outputs: data/electoral-votes.csv, data/popular-vote.csv, data/elections.csv
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const problems = [];
const fail = (m) => problems.push(m);

// ---------- tiny CSV helpers ----------
function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...b] = rows;
  return b.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
}
const esc = (v) => { const s = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function writeCSV(path, cols, rows) {
  writeFileSync(new URL(path, root), [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n") + "\n");
  console.log(`${path}: ${rows.length} rows`);
}

// ---------- NARA HTML tables ----------
const decode = (s) => s
  .replace(/<sup>(.*?)<\/sup>/gs, (_, x) => "^" + x.replace(/<[^>]+>/g, ""))
  .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&eacute;/g, "é")
  .replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " ").trim();
const tables = (html) => [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) =>
  [...m[0].matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) =>
    [...r[0].matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/t[hd]>/g)].map((c) => ({ cs: +(c[2].match(/colspan="(\d+)"/)?.[1] ?? 1), text: decode(c[3]) }))));
const num = (s) => { const t = s.replace(/\^\d+/g, "").replace(/[*()]/g, "").trim(); return t === "-" || t === "" ? 0 : Number(t.replace(/,/g, "")); };
const cleanName = (s) => s.replace(/\^\d+/g, "").replace(/\*/g, "").replace(/,? of [A-Z][A-Za-z .]+$/, "").replace(/, Esq$/, "").trim();
const cleanState = (s) => s.replace(/\^\d+/g, "").replace(/\*+/g, "").trim();

const YEARS = [1789]; for (let y = 1792; y <= 2024; y += 4) YEARS.push(y);
const ABBR = { CT: "Connecticut", DE: "Delaware", GA: "Georgia", MD: "Maryland", MA: "Massachusetts", NH: "New Hampshire", NJ: "New Jersey", PA: "Pennsylvania", SC: "South Carolina", VA: "Virginia" };

const others = parseCSV(read("archive/nara-others-expanded.csv"));
const corrections = parseCSV(read("archive/nara-corrections.csv"));

// footnote text for a state marker (^n or *, **, ...)
function footnote(notesText, marker) {
  if (!marker) return "";
  if (marker.startsWith("^")) {
    const n = marker.slice(1);
    const m = notesText.match(new RegExp(`\\^${n}(?!\\d)(.*?)(?=\\^\\d+|$)`));
    return m ? m[1].trim() : "";
  }
  const stars = marker.replace(/\s/g, "");
  const parts = notesText.split(/(?<!\*)(?=\*+[A-Z0-9])/).map((s) => s.trim());
  const hit = parts.find((p) => p.startsWith(stars) && !p.startsWith(stars + "*"));
  return hit ? hit.slice(stars.length).trim() : "";
}

const ev = []; // electoral-votes rows
const naraSummary = {};
for (const year of YEARS) {
  const T = tables(read(`archive/nara/${year}.html`));
  const sum = Object.fromEntries(T[0].filter((r) => r.length >= 2).map((r) => [r[0].text.replace(/:$/, ""), r.slice(1).map((c) => c.text).join(" :: ")]));
  naraSummary[year] = sum;
  const st = T[1];
  const notesText = [...T[0], ...st, ...(T[2] ?? [])].filter((r) => /^Notes/.test(r[0]?.text ?? "")).map((r) => r.slice(1).map((c) => c.text).join(" ")).join(" ");
  // state-table Notes rows with no ^n/* marker (e.g. 2004 Minnesota): attach to the one state they name
  const unmarked = st.filter((r) => /^Notes/.test(r[0]?.text ?? "")).map((r) => r.slice(1).map((c) => c.text).join(" ").trim()).filter((t) => t && !/^(\^\s*\d|\*)/.test(t));
  const unmarkedFor = (state) => unmarked.filter((t) => new RegExp(`(?<!West )\\b${state}\\b`).test(t)).join(" ");
  const unmarkedUsed = new Set();
  if (year === 1789) {
    // transposed table: one row per candidate, one column per state
    const states = st[0].slice(1, -1).map((c) => ABBR[c.text]);
    const electors = st.at(-1).slice(1, -1).map((c) => num(c.text));
    for (const r of st.slice(1, -1)) {
      const cand = cleanName(r[0].text);
      r.slice(1, -1).forEach((c, i) => { const v = num(c.text); if (v) ev.push({ year, state: states[i], state_electors: electors[i], office: "president_or_vice_president", candidate: cand, electoral_votes: v, note: "" }); });
    }
    continue;
  }
  const groups = []; for (const c of st[0].slice(2)) for (let i = 0; i < c.cs; i++) groups.push(c.text);
  const office = (g) => /President and/.test(g) ? "president_or_vice_president" : /Vice/.test(g) ? "vice_president" : "president";
  const names = st[1].map((c) => c.text);
  if (names.length !== groups.length) fail(`${year}: ${names.length} names vs ${groups.length} groups`);
  const colTotals = names.map(() => 0); let totalsRow = null;
  for (const r of st.slice(2)) {
    let cells = r.map((c) => c.text);
    if (/^Notes/.test(cells[0]) || cells.length < 3) continue;
    if (/^Totals?/.test(cells[0])) { totalsRow = cells; continue; }
    if (cells.length === names.length + 4 && cells[2] === cells[0]) cells = [cells[0], cells[1], ...cells.slice(4)]; // 2012 page repeats state and count
    if (cells.length !== names.length + 2) { fail(`${year} ${cells[0]}: ${cells.length} cells`); continue; }
    const state = cleanState(cells[0]);
    const marker = cells[0].match(/(\^\d+|\*+)\s*$/)?.[1] ?? "";
    let note = footnote(notesText, marker.trim());
    if (marker && !note) fail(`${year} ${state}: marker ${marker} has no matching footnote`);
    if (!note && unmarkedFor(state)) { note = unmarkedFor(state); unmarkedUsed.add(note); }
    const electors = num(cells[1]);
    cells.slice(2).forEach((c, i) => {
      let v = num(c);
      const off = office(groups[i]);
      if (/^Othe?r?s?\b|^Othes|^Other$/.test(names[i])) {
        colTotals[i] += v;
        if (!v) return;
        const ex = others.filter((o) => +o.year === year && o.state === state && o.office === off);
        const s = ex.reduce((a, o) => a + +o.electoral_votes, 0);
        if (s !== v) fail(`${year} ${state} ${off}: Others ${v} but expansion sums to ${s}`);
        for (const o of ex) ev.push({ year, state, state_electors: electors, office: off, candidate: o.candidate, electoral_votes: +o.electoral_votes, note: `Listed by NARA under "Others"; footnote: ${o.nara_footnote}` });
        return;
      }
      const cand = cleanName(names[i]);
      const fix = corrections.find((x) => +x.year === year && x.state === state && x.office === off && x.candidate === cand);
      let n = note;
      if (fix) { if (+fix.nara_state_row_value !== v) fail(`${year} ${state}: correction expects ${fix.nara_state_row_value}, page has ${v}`); v = +fix.corrected_value; n = [note, `NARA's state table shows ${fix.nara_state_row_value}; corrected to ${fix.corrected_value} to agree with NARA's own totals (see archive/nara-corrections.csv).`].filter(Boolean).join(" "); }
      colTotals[i] += fix ? +fix.nara_state_row_value : v;
      if (v) ev.push({ year, state, state_electors: electors, office: off, candidate: cand, electoral_votes: v, note: n });
    });
  }
  // an unmarked state-table note that names a state must reach that state's rows
  for (const t of unmarked) if (!unmarkedUsed.has(t) && ev.some((r) => r.year === year && new RegExp(`(?<!West )\\b${r.state}\\b`).test(t))) fail(`${year}: state-table note naming a state was not attached: ${t}`);
  // the table's own Totals row must equal the column sums as published
  if (!totalsRow) fail(`${year}: no Totals row`);
  else totalsRow.slice(2).forEach((t, i) => {
    let want = num(t); let got = colTotals[i];
    const fixes = corrections.filter((x) => +x.year === year && cleanName(names[i]) === x.candidate && office(groups[i]) === x.office);
    for (const f of fixes) got += +f.corrected_value - +f.nara_state_row_value;
    if (want !== got) fail(`${year} Totals ${names[i]}: NARA ${want} vs rows ${got}`);
  });
}

// state checks: every elector's vote accounted for, except where NARA notes electors who did not vote
const EXPECTED_SHORT = {
  "1808 Kentucky": "One elector from Kentucky did not vote.",
  "1816 Delaware": "One elector from Delaware did not vote.", "1816 Maryland": "Three electors from Maryland did not vote.",
  "1820 Mississippi": "One elector died.", "1820 Pennsylvania": "One elector died.", "1820 Tennessee": "One elector died.",
  "1824 Rhode Island vice_president": "NARA shows 3 of Rhode Island's 4 vice-presidential votes.",
  "1832 Maryland": "Two electors from Maryland did not vote.",
  "1872 Georgia president": "Greeley's 3 votes from Georgia were not counted.",
  "2000 District of Columbia": "One elector from the District of Columbia did not vote.",
};
const byState = new Map();
for (const r of ev) { const k = `${r.year}|${r.state}`; if (!byState.has(k)) byState.set(k, { year: r.year, state: r.state, electors: r.state_electors, president: 0, vice_president: 0, both: 0 }); byState.get(k)[r.office === "president_or_vice_president" ? "both" : r.office] += r.electoral_votes; }
const shortfalls = [];
for (const s of byState.values()) {
  const checks = s.year < 1804 ? [["both", 2 * s.electors]] : [["president", s.electors], ["vice_president", s.electors]];
  for (const [k, want] of checks) if (s[k] !== want) {
    const key1 = `${s.year} ${s.state}`, key2 = `${s.year} ${s.state} ${k}`;
    if (!(key1 in EXPECTED_SHORT) && !(key2 in EXPECTED_SHORT)) fail(`${s.year} ${s.state} ${k}: ${s[k]} votes for ${s.electors} electors`);
    shortfalls.push(`${s.year} ${s.state} ${k} ${s[k]}/${k === "both" ? 2 * s.electors : s.electors}`);
  }
}

// ---------- popular vote ----------
const pv = parseCSV(read("archive/popular-vote-transcribed.csv"));
const printed = Object.fromEntries(parseCSV(read("archive/popular-vote-printed-totals.csv")).map((r) => [r.year, r]));
const SOURCE = {
  census: "US Census Bureau, Historical Statistics of the United States, Colonial Times to 1970 (1975), Series Y 79-83",
  clerk: "Clerk of the US House of Representatives, Statistics of the Presidential and Congressional Election",
  fec: "Federal Election Commission, Federal Elections / Official Presidential General Election Results",
};
const popular = pv.map((r) => ({
  year: +r.year, label: r.candidate || r.party, candidate: r.candidate, party: r.party, kind: r.kind, popular_votes: +r.popular_votes,
  share_of_total: printed[r.year] ? (100 * +r.popular_votes / +printed[r.year].printed_total).toFixed(2) : "",
  source: r.source.startsWith("census") ? SOURCE.census : r.source.startsWith("clerk") ? SOURCE.clerk : SOURCE.fec,
  source_page: r.source_page, note: r.note,
}));
// names and party labels must have balanced parentheses (catches a nickname's "(" being read as the party delimiter)
const balanced = (t) => { let d = 0; for (const ch of t) { d += ch === "(" ? 1 : ch === ")" ? -1 : 0; if (d < 0) return false; } return d === 0; };
for (const r of popular) for (const f of ["label", "candidate", "party"]) if (!balanced(r[f])) fail(`${r.year} popular-vote ${f} has unbalanced parentheses: ${r[f]}`);
const seen = new Set(); for (const r of popular) { const k = `${r.year}|${r.label}`; if (seen.has(k)) fail(`duplicate popular-vote key ${k}`); seen.add(k); }
for (const [y, t] of Object.entries(printed)) {
  const s = popular.filter((r) => r.year === +y).reduce((a, r) => a + r.popular_votes, 0);
  if (s !== +t.printed_total && !(y === "1976" && s - +t.printed_total === 1)) fail(`${y}: popular rows sum to ${s}, printed total ${t.printed_total}`);
}

// ---------- elections ----------
const surname = (n) => n.replace(/,? Jr\.?$/, "").replace(/\(.*\)/, "").trim().split(/\s+/).at(-1).toLowerCase();
// Contingent elections and other outcomes not decided by an electoral-vote majority, with NARA's words
const CONTINGENT = {
  1800: { president: "Thomas Jefferson", vice_president: "Aaron Burr", by: "house_of_representatives", note: "Jefferson and Burr tied with 73 electoral votes each. NARA: \"The election was decided in the House of Representatives, with 10 State delegations voting for Jefferson, 4 voting for Burr and 2 making no choice.\"" },
  1824: { president: "John Quincy Adams", by: "house_of_representatives", note: "No candidate won a majority of electoral votes. NARA: \"the election was decided by the House of Representatives. In that vote, John Quincy Adams was elected President with 13 votes. Andrew Jackson received 7 votes and William H. Crawford received 4 votes.\"" },
};
// source caveats a standalone elections.csv user needs
const ELECTION_NOTES = {
  1960: "Census reports Kennedy ahead of Nixon by 118,574 votes. Its table excludes unpledged tickets and does not explain how Alabama's mixed Democratic elector slate was credited.",
};
const VP_SENATE = { 1836: { vice_president: "Richard M. Johnson", note: "NARA: \"Because no candidate for Vice President was elected by the people, the election was decided by the Senate. In that vote, Richard M. Johnson was elected Vice President with 33 votes. Francis Granger received 16 votes.\"" } };

const elections = [];
for (const year of YEARS) {
  const rows = ev.filter((r) => r.year === year);
  const tally = (off) => { const m = new Map(); for (const r of rows.filter((r) => r.office === off)) m.set(r.candidate, (m.get(r.candidate) ?? 0) + r.electoral_votes); return [...m].sort((a, b) => b[1] - a[1]); };
  const early = year < 1804;
  const P = tally(early ? "president_or_vice_president" : "president");
  const V = early ? P.slice(1) : tally("vice_president");
  const cast = early ? P.reduce((a, x) => a + x[1], 0) / 2 : P.reduce((a, x) => a + x[1], 0);
  const majority = Number((naraSummary[year]["Electoral Vote"] ?? naraSummary[year]["Electoral Vote*"] ?? "").match(/\/\s*(\d+)\s*$/)?.[1]);
  if (!majority) fail(`${year}: no majority figure in NARA summary`);
  const c = CONTINGENT[year];
  const president = c?.president ?? P[0][0];
  const presEV = P.find((x) => x[0] === president)[1];
  if (!c && presEV < majority) fail(`${year}: ${president} has ${presEV} < majority ${majority}`);
  // Before 1804 the runner-up is the person who came second and so became Vice President (NARA's "Main Opponent").
  const runner = P.find((x) => x[0] !== president);
  const vpRow = VP_SENATE[year] ? V.find((x) => x[0] === VP_SENATE[year].vice_president) : early ? (c?.vice_president ? P.find((x) => x[0] === c.vice_president) : V[0]) : V[0];
  // popular vote
  const pr = popular.filter((r) => r.year === year);
  let pop = {};
  if (pr.length) {
    const contenders = pr.filter((r) => r.kind === "candidate" || r.kind === "party_line").sort((a, b) => b.popular_votes - a.popular_votes);
    const match = contenders.filter((r) => r.candidate && surname(r.candidate) === surname(president));
    if (match.length !== 1) fail(`${year}: ${match.length} popular-vote rows match ${president}`);
    const me = match[0], leader = contenders[0], best = contenders.find((r) => r !== me);
    pop = {
      popular_vote_source: me.source, popular_vote_total: printed[year]?.printed_total ?? "",
      president_popular_votes: me.popular_votes, president_popular_share: me.share_of_total,
      popular_vote_leader: leader.label, popular_vote_leader_votes: leader.popular_votes,
      president_won_popular_vote: me === leader, president_popular_vote_margin: me.popular_votes - best.popular_votes, margin_against: best.label,
      margin_share_points: printed[year] ? (100 * (me.popular_votes - best.popular_votes) / +printed[year].printed_total).toFixed(2) : "",
    };
  }
  const notes = [];
  if (c) notes.push(c.note);
  if (VP_SENATE[year]) notes.push(VP_SENATE[year].note);
  if (ELECTION_NOTES[year]) notes.push(ELECTION_NOTES[year]);
  if (early) notes.push("Before the 12th Amendment (1804) each elector cast two votes for President; the person with the most votes (if a majority of electors) became President and the runner-up Vice President.");
  if (!pr.length) notes.push(year < 1824 ? "No national popular vote is recorded in the sources used (the Census series records popular votes from 1824)." : "");
  const shorts = shortfalls.filter((s) => s.startsWith(`${year} `));
  if (shorts.length) notes.push(`Electoral votes not all cast or not all shown by NARA: ${shorts.map((s) => s.slice(5)).join("; ")}.`);
  const naraNotes = (naraSummary[year].Notes ?? "").replace(/\s+/g, " ").trim();
  elections.push({
    year, electoral_votes_cast: cast, electoral_votes_needed: majority,
    president, president_electoral_votes: presEV, president_chosen_by: c?.by ?? "electoral_college",
    runner_up: runner?.[0] ?? "", runner_up_electoral_votes: runner?.[1] ?? "",
    vice_president: VP_SENATE[year]?.vice_president ?? vpRow?.[0] ?? "", vice_president_electoral_votes: vpRow?.[1] ?? "",
    vice_president_chosen_by: VP_SENATE[year] ? "senate" : early ? "electoral_college_runner_up" : "electoral_college",
    popular_vote_recorded: pr.length > 0,
    ...pop,
    notes: notes.filter(Boolean).join(" "),
    nara_notes: naraNotes,
  });
}

// the 1960 note's margin must match the data it describes
{ const e = elections.find((x) => x.year === 1960); if (e.president_popular_vote_margin !== 118574 || !e.notes.includes("118,574")) fail(`1960: margin ${e.president_popular_vote_margin} vs note`); }

if (problems.length) { console.error("BUILD CHECKS FAILED:\n  " + problems.join("\n  ")); process.exit(1); }

ev.sort((a, b) => a.year - b.year || a.state.localeCompare(b.state) || a.office.localeCompare(b.office) || b.electoral_votes - a.electoral_votes || a.candidate.localeCompare(b.candidate));
writeCSV("data/electoral-votes.csv", ["year", "state", "state_electors", "office", "candidate", "electoral_votes", "note"], ev);
popular.sort((a, b) => a.year - b.year || b.popular_votes - a.popular_votes);
writeCSV("data/popular-vote.csv", ["year", "label", "candidate", "party", "kind", "popular_votes", "share_of_total", "source", "source_page", "note"], popular);
writeCSV("data/elections.csv", ["year", "electoral_votes_cast", "electoral_votes_needed", "president", "president_electoral_votes", "president_chosen_by", "runner_up", "runner_up_electoral_votes", "vice_president", "vice_president_electoral_votes", "vice_president_chosen_by", "popular_vote_recorded", "popular_vote_source", "popular_vote_total", "president_popular_votes", "president_popular_share", "popular_vote_leader", "popular_vote_leader_votes", "president_won_popular_vote", "president_popular_vote_margin", "margin_against", "margin_share_points", "notes", "nara_notes"], elections);
console.log("shortfalls (expected, documented):", shortfalls.join("; "));
