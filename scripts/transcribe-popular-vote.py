import re, csv, sys
base = sys.argv[1]
rows = []
totals = []
def add(year, source, page, cand, party, votes, kind="candidate", note=""):
    rows.append(dict(year=year, source=source, source_page=page, candidate=cand, party=party, popular_votes=votes, kind=kind, note=note))

# ---- Census, Historical Statistics of the US, Series Y 79-83 (hand transcription) ----
HSUS = """
1968|1073|Richard M. Nixon|Republican|31785480
1968|1073|Hubert H. Humphrey|Democratic|31275166
1968|1073|George C. Wallace|American Independent|9906473
1968|1073|Henning A. Blomen|Socialist Labor|52588
1968|1073|Dick Gregory||47133|HSUS footnote 1: total vote for Gregory includes write-in votes as well as votes for the Freedom and Peace Party, the Peace Freedom Alternative, the Peace and Freedom Party, and the New Party.
1968|1073|Fred Halstead|Socialist Workers|41388
1968|1073|Eldridge Cleaver|Peace and Freedom|36563
1968|1073|Eugene J. McCarthy||25552|HSUS footnote 2: total vote for McCarthy includes write-in votes as well as votes for the Alternative in November Party, and the New Party.
1968|1073|E. Harold Munn|Prohibition|15123
1964|1073|Lyndon B. Johnson|Democratic|43129566
1964|1073|Barry M. Goldwater|Republican|27178188
1964|1073|Eric Hass|Socialist Labor|45219
1964|1073|Clifton DeBerry|Socialist Workers|32720
1964|1073|E. Harold Munn|Prohibition|23267
1960|1073|John F. Kennedy|Democratic|34226731
1960|1073|Richard M. Nixon|Republican|34108157
1960|1073|Eric Hass|Socialist Labor|47522
1960|1073|Rutherford L. Decker|Prohibition|46203
1960|1073|Orval E. Faubus|National States Rights|44977
1960|1073|Farrell Dobbs|Socialist Workers|40165
1960|1073|Charles L. Sullivan|Constitution|18162
1956|1073|Dwight D. Eisenhower|Republican|35590472
1956|1073|Adlai E. Stevenson|Democratic|26022752
1956|1073|T. Coleman Andrews|States' Rights|111178
1956|1073|Eric Hass|Socialist Labor|44450
1956|1073|Enoch A. Holtwick|Prohibition|41937
1952|1073|Dwight D. Eisenhower|Republican|33936234
1952|1073|Adlai E. Stevenson|Democratic|27314992
1952|1073|Vincent Hallinan|Progressive|140023
1952|1073|Stuart Hamblen|Prohibition|72949
1952|1073|Eric Hass|Socialist Labor|30267
1952|1073|Darlington Hoopes|Socialist|20203
1952|1073|Douglas A. MacArthur|Constitution|17205
1952|1073|Farrell Dobbs|Socialist Workers|10312
1948|1073|Harry S. Truman|Democratic|24179345
1948|1073|Thomas E. Dewey|Republican|21991291
1948|1073|Strom Thurmond|States' Rights|1176125
1948|1073|Henry Wallace|Progressive|1157326
1948|1073|Norman Thomas|Socialist|139572
1948|1073|Claude A. Watson|Prohibition|103900
1948|1073|Edward A. Teichert|Socialist Labor|29241
1948|1073|Farrell Dobbs|Socialist Workers|13614
1944|1073|Franklin D. Roosevelt|Democratic|25606585
1944|1073|Thomas E. Dewey|Republican|22014745
1944|1073|Norman Thomas|Socialist|80518
1944|1073|Claude A. Watson|Prohibition|74758
1944|1073|Edward A. Teichert|Socialist Labor|45336
1940|1073|Franklin D. Roosevelt|Democratic|27307819
1940|1073|Wendell L. Willkie|Republican|22321018
1940|1073|Norman Thomas|Socialist|99557
1940|1073|Roger Q. Babson|Prohibition|57812
1940|1073|Earl Browder|Communist|46251
1940|1073|John W. Aiken|Socialist Labor|14892
1936|1073|Franklin D. Roosevelt|Democratic|27752869
1936|1073|Alfred M. Landon|Republican|16674665
1936|1073|William Lemke|Union|882479
1936|1073|Norman Thomas|Socialist|187720
1936|1073|Earl Browder|Communist|80159
1936|1073|D. Leigh Colvin|Prohibition|37847
1936|1073|John W. Aiken|Socialist Labor|12777
1932|1073|Franklin D. Roosevelt|Democratic|22809638
1932|1073|Herbert C. Hoover|Republican|15758901
1932|1073|Norman Thomas|Socialist|881951
1932|1073|William Z. Foster|Communist|102785
1932|1073|William D. Upshaw|Prohibition|81869
1932|1073|Verne L. Reynolds|Socialist Labor|33276
1932|1073|William H. Harvey|Liberty|53425
1928|1073|Herbert C. Hoover|Republican|21391993
1928|1073|Alfred E. Smith|Democratic|15016169
1928|1073|Norman Thomas|Socialist|267835
1928|1073|Verne L. Reynolds|Socialist Labor|21603
1928|1073|William Z. Foster|Workers|21181
1928|1073|William F. Varney|Prohibition|20106
1924|1073|Calvin Coolidge|Republican|15718211
1924|1073|John W. Davis|Democratic|8385283
1924|1073|Robert M. LaFollette|Progressive|4831289
1924|1073|Herman P. Faris|Prohibition|57520
1924|1073|Frank T. Johns|Socialist Labor|36428
1924|1073|William Z. Foster|Workers|36386
1924|1073|Gilbert O. Nations|American|23967
1920|1073|Warren G. Harding|Republican|16143407
1920|1073|James M. Cox|Democratic|9130328
1920|1073|Eugene V. Debs|Socialist|919799
1920|1073|P. P. Christensen|Farmer-Labor|265411
1920|1073|Aaron S. Watkins|Prohibition|189408
1920|1073|James E. Ferguson|American|48000
1920|1073|W. W. Cox|Socialist Labor|31715
1916|1073|Woodrow Wilson|Democratic|9127695
1916|1073|Charles E. Hughes|Republican|8533507
1916|1073|A. L. Benson|Socialist|585113
1916|1073|J. Frank Hanly|Prohibition|220506
1916|1073|Arthur E. Reimer|Socialist Labor|13403
1912|1073|Woodrow Wilson|Democratic|6296547
1912|1073|Theodore Roosevelt|Progressive|4118571
1912|1073|William H. Taft|Republican|3486720
1912|1073|Eugene V. Debs|Socialist|900672
1912|1073|Eugene W. Chafin|Prohibition|206275
1912|1073|Arthur E. Reimer|Socialist Labor|28750
1908|1073|William H. Taft|Republican|7675320
1908|1073|William J. Bryan|Democratic|6412294
1908|1073|Eugene V. Debs|Socialist|420793
1908|1073|Eugene W. Chafin|Prohibition|253840
1908|1073|Thomas L. Hisgen|Independence|82872
1908|1073|Thomas E. Watson|People's|29100
1908|1073|August Gillhaus|Socialist Labor|14021
1904|1073|Theodore Roosevelt|Republican|7628461
1904|1073|Alton B. Parker|Democratic|5084223
1904|1073|Eugene V. Debs|Socialist|402283
1904|1073|Silas C. Swallow|Prohibition|258536
1904|1073|Thomas E. Watson|People's|117183
1904|1073|Charles H. Corregan|Socialist Labor|31249
1900|1073|William McKinley|Republican|7218491
1900|1073|William J. Bryan|Democratic|6356734|HSUS footnote 5: includes a variety of joint tickets with People's Party electors committed to Bryan.
1900|1073|John C. Wooley|Prohibition|208914
1900|1073|Eugene V. Debs|Socialist|87814
1900|1073|Wharton Barker|People's|50373
1900|1073|Jos. F. Malloney|Socialist Labor|39739
1896|1073|William McKinley|Republican|7102246
1896|1073|William J. Bryan|Democratic|6492559|HSUS footnote 5: includes a variety of joint tickets with People's Party electors committed to Bryan.
1896|1073|John M. Palmer|National Democratic|133148
1896|1073|Joshua Levering|Prohibition|132007
1896|1073|Charles H. Matchett|Socialist Labor|36274
1896|1073|Charles E. Bentley|Nationalist|13969
1892|1073|Grover Cleveland|Democratic|5555426
1892|1073|Benjamin Harrison|Republican|5182690
1892|1073|James B. Weaver|People's|1029846
1892|1073|John Bidwell|Prohibition|264133
1892|1073|Simon Wing|Socialist Labor|21164
1888|1073|Benjamin Harrison|Republican|5447129
1888|1073|Grover Cleveland|Democratic|5537857
1888|1073|Clinton B. Fisk|Prohibition|249506
1888|1073|Anson J. Streeter|Union Labor|146935
1884|1073|Grover Cleveland|Democratic|4879507
1884|1073|James G. Blaine|Republican|4850293
1884|1073|Benjamin F. Butler|Greenback-Labor|175370
1884|1073|John P. St. John|Prohibition|150369
1880|1073|James A. Garfield|Republican|4453295
1880|1073|Winfield S. Hancock|Democratic|4414082
1880|1073|James B. Weaver|Greenback-Labor|308578
1880|1073|Neal Dow|Prohibition|10305
1876|1073|Rutherford B. Hayes|Republican|4036572
1876|1073|Samuel J. Tilden|Democratic|4284020
1876|1073|Peter Cooper|Greenback|81737
1872|1073|Ulysses S. Grant|Republican|3596745
1872|1073|Horace Greeley|Democratic|2843446|HSUS footnote 6: Greeley died shortly after the election and presidential electors supporting him cast their votes for other candidates, including 3 for Greeley, which were not counted.
1872|1073|Charles O'Connor|Straight Democratic|29489
1868|1073|Ulysses S. Grant|Republican|3013421
1868|1073|Horatio Seymour|Democratic|2706829
1864|1074|Abraham Lincoln|Republican|2206938
1864|1074|George B. McClellan|Democratic|1803787
1860|1074|Abraham Lincoln|Republican|1865593
1860|1074|J. C. Breckinridge|Democratic (S)|848356
1860|1074|Stephen A. Douglas|Democratic|1382713
1860|1074|John Bell|Constitutional Union|592906
1856|1074|James Buchanan|Democratic|1832955
1856|1074|John C. Fremont|Republican|1339932
1856|1074|Millard Fillmore|American|871731
1852|1074|Franklin Pierce|Democratic|1601117
1852|1074|Winfield Scott|Whig|1385453
1852|1074|John P. Hale|Free Soil|155825
1848|1074|Zachary Taylor|Whig|1360967
1848|1074|Lewis Cass|Democratic|1222342
1848|1074|Martin Van Buren|Free Soil|291263
1844|1074|James K. Polk|Democratic|1338464
1844|1074|Henry Clay|Whig|1300097
1844|1074|James G. Birney|Liberty|62300
1840|1074|William H. Harrison|Whig|1274624
1840|1074|Martin Van Buren|Democratic|1127781
1836|1074|Martin Van Buren|Democratic|765483
1836|1074|Whig tickets (William H. Harrison, Hugh L. White, Daniel Webster)|Whig|739795|HSUS prints one combined popular vote for the three Whig candidates; footnote 7: Whig tickets were pledged to various candidates in various States.
1832|1074|Andrew Jackson|Democratic|687502
1832|1074|Henry Clay|National Republican|530189
1828|1074|Andrew Jackson|Democratic|647286
1828|1074|John Q. Adams|National Republican|508064
1824|1074|John Q. Adams||108740|HSUS: no distinct party designations in 1824.
1824|1074|Andrew Jackson||153544|HSUS: no distinct party designations in 1824.
1824|1074|Henry Clay||47136|HSUS: no distinct party designations in 1824.
1824|1074|W. H. Crawford||46618|HSUS: no distinct party designations in 1824.
"""
for line in HSUS.strip().split("\n"):
    p = line.split("|")
    add(int(p[0]), "census-hsus-1975", p[1], p[2], p[3], int(p[4]), note=p[5] if len(p) > 5 else "")

# ---- Clerk of the House, Statistics of the Presidential and Congressional Election ----
CLERK = """
1972|52|George McGovern|Democratic|28901598|party_line|Democratic party line only; the Clerk reports popular votes by party, and McGovern's votes on other lines (e.g. Liberal, in Others) are not separated.
1972|52|Richard M. Nixon|Republican|46740323|party_line|Republican party line only; Nixon's votes on the Conservative line are reported separately (Conservative row).
1972|52||American Independent|993199|party_line|
1972|52||Peace and Freedom|64098|party_line|
1972|52||Socialist Workers|96176|party_line|
1972|52||Socialist Labor|53617|party_line|
1972|52||Prohibition|13444|party_line|
1972|52||Communist|25222|party_line|
1972|52||Libertarian|2691|party_line|
1972|52||Conservative|401862|party_line|
1972|52|Write-in||10776|write_in|
1972|52|Scattering||12915|scattering|
1972|52||Others|309231|other_parties|Clerk column "Others": other party lines, including the Liberal Party (state footnotes on the page).
1976|56|Jimmy Carter||40825839|candidate|
1976|56|Gerald R. Ford||39147770|candidate|
1976|56|MacBride||171627|candidate|Surname only, as printed by the Clerk.
1976|56|McCarthy||680390|candidate|Surname only, as printed by the Clerk.
1976|56|Camejo||90287|candidate|Surname only, as printed by the Clerk.
1976|56|LaRouche||40043|candidate|Surname only, as printed by the Clerk.
1976|56|Hall||58692|candidate|Surname only, as printed by the Clerk.
1976|56|Anderson||152513|candidate|Surname only, as printed by the Clerk.
1976|56|Maddox||168264|candidate|Surname only, as printed by the Clerk.
1976|56|Levin||9322|candidate|Surname only, as printed by the Clerk.
1976|56|Bubar||15902|candidate|Surname only, as printed by the Clerk.
1976|56|Wright||49014|candidate|Surname only, as printed by the Clerk.
1976|56|Zeidler||5991|candidate|Surname only, as printed by the Clerk.
1976|56|Other||187693|other|Clerk column "Other": scattering, write-ins and other candidates (state footnotes on the page).
1980|73|Jimmy Carter|Democratic|35480948|party_line|Democratic party line only.
1980|73|Ronald Reagan|Republican|43642639|party_line|Republican party line only; votes on the Conservative line in New York are in Other.
1980|73||Independent|5251421|party_line|Clerk column "Independent"; John B. Anderson's votes on the Liberal line in New York (467,801) are in Other.
1980|73||Libertarian|920049|party_line|
1980|73||Citizens|232533|party_line|
1980|73||Socialist Workers|48650|party_line|
1980|73||Communist|43896|party_line|
1980|73||American Independent|41157|party_line|
1980|73||American|14230|party_line|
1980|73||Workers World|13213|party_line|
1980|73||Statesman|7127|party_line|
1980|73||Socialist|6720|party_line|
1980|73||Other|780988|other_parties|Clerk column "Other"; for New York it includes 467,801 votes for the Liberal party, 256,131 for the Conservative party and 24,159 for the Right-to-Life party (Clerk footnote 4).
1980|73|Write-in||13280|write_in|
"""
for line in CLERK.strip().split("\n"):
    p = line.split("|")
    add(int(p[0]), f"clerk-{p[0]}", p[1], p[2], p[3], int(p[4]), p[5], p[6])
totals += [(1972, "clerk-1972", "52", 77625152, ""), (1976, "clerk-1976", "56", 81603346, "The candidate columns printed in the Total row sum to 81,603,347, one more than the printed total (checked against the page image)."), (1980, "clerk-1980", "73", 86496851, "")]

# ---- FEC 1984 and 1988 (scanned; hand transcription from the page images) ----
FEC8488 = """
1984|15|Ronald Reagan|Republican|54455075
1984|15|Walter F. Mondale|Democratic|37577185
1984|15|John B. Anderson|National Unity Party of Ky|1479
1984|15|Gerald Baker|Big Deal|892
1984|15|David Bergland|Libertarian|227204
1984|15|Delmar Dennis|American|13149
1984|15|Earl F. Dodge|Prohibition|4235
1984|15|Gus Hall|Communist|36225
1984|15|Gavrielle Holmes|Workers World|2656
1984|15|Larry Holmes|Workers World|15327
1984|15|Sonia Johnson|Citizens|71976
1984|15|Lyndon H. LaRouche, Jr.|Independent|78773
1984|15|Arthur J. Lowery|United Sovereign Citizens|822
1984|15|Mel Mason|Socialist Workers|24681
1984|15|Bob Richards|Populist|66241
1984|15|Dennis L. Serrette|Independent Alliance|46809
1984|15|Ed Winn|Workers League|10798
1984|15|Write-in||19315
1988|15|George Bush|Republican|48886097
1988|15|Michael S. Dukakis|Democratic|41809074
1988|15|Delmar Dennis|American|3475
1988|15|Earl Dodge|Prohibition|8002
1988|15|David Duke|Populist|47047
1988|15|Lenora B. Fulani|New Alliance|217219
1988|15|James C. Griffin|American Independent|27818
1988|15|Jack Herer|GrassRoots|1949
1988|15|Larry Holmes|Workers World|7846
1988|15|Willa Kenoyer|Socialist|3882
1988|15|Lyndon H. LaRouche|National Economic|25562
1988|15|Herbert Lewin|Peace & Freedom|10370
1988|15|William A. Marra|Right to Life|20504
1988|15|John G. Martin|Third World Assembly|236
1988|15|Eugene J. McCarthy|Consumer|30905
1988|15|Ronald E. Paul|Libertarian|432179
1988|15|James Mac Warren|Socialist Workers|15604
1988|15|Edward Winn|Workers League|18693
1988|15|Louie G. Youngkeit|Independent|372
1988|15|Write-in||21041
1988|15|None of Above|(Nevada option)|6934
"""
for line in FEC8488.strip().split("\n"):
    p = line.split("|")
    kind = "write_in" if p[2] == "Write-in" else "none_of_these" if p[2].startswith("None") else "candidate"
    add(int(p[0]), f"fec-{p[0]}", p[1], p[2], p[3], int(p[4]), kind)
totals += [(1984, "fec-1984", "15", 92652842, ""), (1988, "fec-1988", "15", 91594809, "")]

# ---- FEC 1992-2020: from the PDF text layer of the "Presidential Popular Vote Summary" ----
SPEC = [(1992, "1992-federalelections92", "Bill Clinton (Democrat)", "9"), (1996, "1996-federalelections96", "1996 POPULAR VOTE SUMMARY", "11"),
        (2000, "2000-federalelections00", "2000 PRESIDENTIAL POPULAR VOTE SUMMARY", "11"), (2004, "2004-federalelections2004", "2004 PRESIDENTIAL POPULAR VOTE SUMMARY", "5"),
        (2008, "2008-federalelections2008", "2008 PRESIDENTIAL POPULAR VOTE SUMMARY", "5"), (2012, "2012-federalelections2012", "2012 PRESIDENTIAL POPULAR VOTE SUMMARY", "5"),
        (2016, "2016-federalelections2016", "2016 PRESIDENTIAL POPULAR VOTE SUMMARY", "5"), (2020, "2020-federalelections2020", "2020 PRESIDENTIAL POPULAR VOTE SUMMARY", "5")]
NOTES = {1996: "FEC: totals do not include the 123,000 write-in and blank votes that were compiled as one total in New York.", 2000: "FEC: totals do not include the 138,216 miscellaneous write-in, blank and void votes that were compiled as one total in New York.", 2004: "FEC: totals do not include the 57,230 miscellaneous write-in, blank and void votes that were compiled as one total in New York."}
FIX = {"Yorkers": "Workers", "Yorld": "World", "Yrite-In": "Write-In", "Mac Yarren": "Mac Warren", "M arsha": "Marsha", "J ames": "James", "J . Buchanan": "J. Buchanan", "F . Dodge": "F. Dodge", "Constititution": "Constititution"}
for year, f, marker, page in SPEC:
    L = open(f"{base}/archive/fec/{year}-excerpt.txt", encoding="utf-8").read().split("\n")
    start = next(i for i, l in enumerate(L) if marker in l)
    if year == 1992: start -= 1
    pending = ""
    for l in L[start:start + 90]:
        s = l.strip()
        if re.match(r"(?i)^total:?\s", s):
            m = re.search(r"([\d,]{5,})", s); totals.append((year, f"fec-{year}", page, int(m.group(1).replace(",", "")), NOTES.get(year, ""))); break
        m = re.match(r"^(.*?)\s{2,}([\d,]+)\*?\s+[\d.]*%?\s*$", s) or re.match(r"^(.*?)\s{2,}([\d,]+)\*?\s+\.so\s*$", s)
        if not m:
            if s and not re.search(r"(?i)candidate \(party|popular vote|for all candidates", s): pending = (pending + " " + s).strip()
            else: pending = ""
            continue
        label = (pending + " " + m.group(1)).strip(); pending = ""
        for a, b in FIX.items(): label = label.replace(a, b)
        mm = re.match(r"^(.*?)\s*\(([^()]*)\)$", label)  # party is the last parenthesised group; earlier ones are nicknames, e.g. "James (Jim) Hedges (Prohibition, Independent)"
        cand, party = (mm.group(1), mm.group(2)) if mm else (label, "")
        kind = "write_in" if cand.lower().startswith("write-in") else "none_of_these" if cand.startswith("None of These") else "candidate"
        add(year, f"fec-{year}", page, cand, party, int(m.group(2).replace(",", "")), kind)

# ---- FEC 2024: column totals of the state-by-state results (pages 2-6) ----
FEC24 = """
2024|2|Shiva Ayyadurai|IND, NPY|28437
2024|2|Jay J Bowman|IND|5975
2024|2|Claudia De La Cruz|IND, PAF, PSL, SLF, SLP, UN, WP|166175
2024|2|Richard Duncan|NON|12805
2024|2|Laura Ebke|LPU|859
2024|3|Lucifer "Justin Case" Everylove|UN|2653
2024|3|Rachele Fruit|IND, SWP|4118
2024|3|Chris Garrity|IND|5297
2024|3|Kamala D. Harris|D, DFL, DNL, WF|75017613
2024|3|Blake Huber|APV|2196
2024|3|Robert F. Kennedy, Jr.|AIP, IDE, IND, NLP, NPA, PC, PET, TK, UN, WTP|756393
2024|4|Joseph Kishore|NPA, SEP|4651
2024|4|Chase Oliver|IND, LBF, LIB, LPN|650126
2024|4|Mattie Preston|GTJ|2857
2024|4|Joel Skousen|CON, IAP|12786
2024|4|Peter Sonski|ASF, ASP, IND, OTH, SOL|44000
2024|4|Jill Stein|BP, GPF, GR, GRE, IND, KYP, MTP, OTH, PET, PG, WG|862049
2024|5|William P. Stodden|SOC|364
2024|5|Vermin Supreme|C|921
2024|5|Randall A. Terry|AMC, CON, CPF, IND, MSC, USC, UST|41294
2024|5|Donald J. Trump|R, C|77302580
2024|5|Robert "Robby" Wells|PTY|359
2024|6|Cornel West|AUR, IND, JFA, LMN, NPA, PAJ, PRO, UC, UN, UPC|82644
2024|6|Michael Wood|P|1144
2024|6|None of These Candidates (Nevada)||19625
2024|6|Write-in votes (scattered)||210381
"""
for line in FEC24.strip().split("\n"):
    p = line.split("|")
    kind = "write_in" if p[2].startswith("Write-in") else "none_of_these" if p[2].startswith("None") else "candidate"
    add(int(p[0]), "fec-2024", p[1], p[2], p[3], int(p[4]), kind)
totals.append((2024, "fec-2024", "6", 155238302, ""))

rows.sort(key=lambda r: (r["year"], -r["popular_votes"]))
with open(f"{base}/archive/popular-vote-transcribed.csv", "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
with open(f"{base}/archive/popular-vote-printed-totals.csv", "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["year", "source", "source_page", "printed_total", "note"]); [w.writerow(t) for t in sorted(totals)]
print(len(rows), "rows;", len(totals), "totals")
