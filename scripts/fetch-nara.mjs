// Download the National Archives (Office of the Federal Register) Electoral College
// results pages, one per election, into archive/nara/. Honours archives.gov's
// robots.txt Crawl-delay of 10 seconds.
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const dir = new URL("../archive/nara/", import.meta.url);
mkdirSync(dir, { recursive: true });
const years = [1789];
for (let y = 1792; y <= 2024; y += 4) years.push(y);
const pages = ["results", "about", "electors", ...years.map(String)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const p of pages) {
  const out = new URL(`${p}.html`, dir);
  if (existsSync(out) && !process.argv.includes("--force")) continue;
  const url = `https://www.archives.gov/electoral-college/${p}`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  writeFileSync(out, await res.text());
  console.log("saved", p);
  await sleep(10_000);
}
