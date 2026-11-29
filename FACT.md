# Fact check: us-presidential-elections

Claim (README "What stands out"): of the 51 elections from 1824 to 2024 with a recorded national popular vote, four were won with an Electoral College majority by a candidate with fewer popular votes than his main rival: 1876 Hayes (185 of 369 electoral votes; Tilden led by 247,448), 1888 Harrison (233 of 401; Cleveland led by 90,728), 2000 Bush (271 of 537; Gore led by 537,179, 0.51 points) and 2016 Trump (304 of 538; Clinton led by 2,868,686, 2.10 points). In 1824 the House chose John Quincy Adams, who trailed Jackson by 44,804 popular votes and 84 to 99 electoral votes. Hayes won by one electoral vote (185 to Tilden's 184; 185 needed).

Recompute (run in the dataset root):

```sh
node -e 'const fs=require("fs");const csv=t=>{const L=t.trim().split("\n");const p=l=>{const o=[];let f="",q=false;for(let i=0;i<l.length;i++){const c=l[i];if(q){if(c==="\""){if(l[i+1]==="\""){f+="\"";i++}else q=false}else f+=c}else if(c==="\"")q=true;else if(c===","){o.push(f);f=""}else f+=c}o.push(f);return o};const h=p(L[0]);return L.slice(1).map(l=>Object.fromEntries(p(l).map((v,i)=>[h[i],v])))};const E=csv(fs.readFileSync("data/elections.csv","utf8"));const rec=E.filter(e=>e.popular_vote_recorded==="true");console.log("elections with a recorded popular vote:",rec.length,rec[0].year+"-"+rec.at(-1).year);const lost=rec.filter(e=>e.president_won_popular_vote==="false");console.log("Electoral College majority winners who trailed:",lost.filter(e=>e.president_chosen_by==="electoral_college").length);for(const e of lost)console.log(e.year,e.president,"chosen by",e.president_chosen_by,"EV",e.president_electoral_votes+"/"+e.electoral_votes_cast,"needed",e.electoral_votes_needed,"runner-up",e.runner_up,e.runner_up_electoral_votes,"| popular",e.president_popular_votes,"vs",e.margin_against,e.popular_vote_leader_votes,"margin",e.president_popular_vote_margin,e.margin_share_points?("("+e.margin_share_points+" points of "+e.popular_vote_total+")"):"")'
```

Output:

```
elections with a recorded popular vote: 51 1824-2024
Electoral College majority winners who trailed: 4
1824 John Quincy Adams chosen by house_of_representatives EV 84/261 needed 131 runner-up Andrew Jackson 99 | popular 108740 vs Andrew Jackson 153544 margin -44804 
1876 Rutherford B. Hayes chosen by electoral_college EV 185/369 needed 185 runner-up Samuel J. Tilden 184 | popular 4036572 vs Samuel J. Tilden 4284020 margin -247448 
1888 Benjamin Harrison chosen by electoral_college EV 233/401 needed 201 runner-up Grover Cleveland 168 | popular 5447129 vs Grover Cleveland 5537857 margin -90728 
2000 George W. Bush chosen by electoral_college EV 271/537 needed 270 runner-up Albert Gore, Jr. 266 | popular 50455156 vs Al Gore 50992335 margin -537179 (-0.51 points of 105396641)
2016 Donald Trump chosen by electoral_college EV 304/538 needed 270 runner-up Hillary Clinton 227 | popular 62984828 vs Hillary Clinton 65853514 margin -2868686 (-2.10 points of 136669276)
```

Also check: `grep -E '^(1876|1888|2000|2016|1824),' data/popular-vote.csv` against the page images in `archive/census/chY-excerpt-Y79-83.pdf` (printed page 1073-1074) and `archive/fec/2000-excerpt.pdf`, `archive/fec/2016-excerpt.pdf`; 2000 share uses FEC's printed total 105,396,641, which excludes 138,216 New York write-in, blank and void votes (FEC note).

Things a fact checker should look at:

- The 1824–1968 popular vote comes from the Census Bureau’s federal compilation, Historical Statistics, Series Y 79–83. Its upstream sources include Stanwood, Burnham, two works by Robinson, and Governmental Affairs Institute publications.
- The two NARA corrections in `archive/nara-corrections.csv` (1800 Virginia Burr, 1936 Colorado Garner).
- 1972 and 1980 popular votes are Clerk party lines, not candidate totals (e.g. Nixon 1972 excludes his Conservative-line votes).
- The licence: US-PD rests on NARA's stated policy plus 17 U.S.C. 105 for FEC, Census and the Clerk; none of the other three sites states a reuse policy we could find.
