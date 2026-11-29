// Download the Federal Election Commission "Federal Elections" reports (official
// presidential popular vote, 1984-2024) into archive/fec/. Honours fec.gov's
// robots.txt Crawl-delay of 10 seconds.
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const dir = new URL("../archive/fec/", import.meta.url);
mkdirSync(dir, { recursive: true });
export const FEC = {
  1984: "/documents/1548/federalelections84.pdf",
  1988: "/documents/1550/federalelections88.pdf",
  1992: "/documents/1552/federalelections92.pdf",
  1996: "/documents/1554/federalelections96.pdf",
  2000: "/documents/1556/federalelections00.pdf",
  2004: "/documents/1632/federalelections2004.pdf",
  2008: "/documents/1665/federalelections2008.pdf",
  2012: "/documents/1689/federalelections2012.pdf",
  2016: "/documents/1889/federalelections2016.pdf",
  2020: "/documents/4227/federalelections2020.pdf",
  2024: "/documents/5644/2024presgeresults.pdf",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [year, path] of Object.entries(FEC)) {
    const out = new URL(`${year}-${path.split("/").pop()}`, dir);
    if (existsSync(out) && !process.argv.includes("--force")) continue;
    const url = `https://www.fec.gov${path}`;
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    writeFileSync(out, Buffer.from(await res.arrayBuffer()));
    console.log("saved", year);
    await sleep(10_000);
  }
}
