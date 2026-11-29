# Promotion pack: us-presidential-elections

Link: https://datahub.io/core/us-presidential-elections

Rules for every post: say "recorded popular vote" for 1876 and 1888 (sources then covered only the candidates and states they list); give percentage-point margins only for 2000 and 2016 (no printed total before 1972); do not call any election "stolen" or say the Electoral College "overrode" voters. 1824 is separate: no one won an Electoral College majority and the House chose Adams.

## One-liner

Every US presidential election, 1789-2024: electoral votes by state and candidate (National Archives), the national popular vote from 1824 (Census, Clerk of the House, FEC) and one row per election with the winner and whether he led the popular vote. Public domain.

## Short post (Bluesky / X)

Four US presidents won an Electoral College majority while trailing the recorded popular vote: Hayes 1876 (Tilden ahead by 247,448), Harrison 1888 (Cleveland +90,728), Bush 2000 (Gore +537,179) and Trump 2016 (Clinton +2,868,686). Official sources, 1789-2024: https://datahub.io/core/us-presidential-elections

## Longer post (dev.to / Discord)

We built a tidy dataset of every US presidential election from 1789 to 2024 from official federal publications: the National Archives' Electoral College pages for electoral votes by state and candidate (with faithless electors, split states and contested votes noted), and the national popular vote as printed by the Census Bureau's Historical Statistics (1824-1968), the Clerk of the House (1972-1980) and the Federal Election Commission (1984-2024).

What stands out: of the 51 elections with a recorded national popular vote, four were won with an Electoral College majority by a candidate who got fewer popular votes than his main rival. Rutherford B. Hayes in 1876 (Samuel Tilden led by 247,448 votes; Hayes won 185 electoral votes to 184), Benjamin Harrison in 1888 (Grover Cleveland led by 90,728), George W. Bush in 2000 (Al Gore led by 537,179, 0.51 points) and Donald Trump in 2016 (Hillary Clinton led by 2,868,686, 2.10 points). In 1824 no candidate won an electoral majority and the House chose John Quincy Adams, who had trailed Andrew Jackson in both counts.

Read before using: early popular votes exclude states whose legislatures chose the electors; the 1824–1968 Census table excludes unpledged tickets and minor candidates polling under 10,000 votes, and prints no national total; 1972 and 1980 are party-line totals; names are as each source prints them.

## Chart idea

Bar chart, 1824-2024: the elected President's popular-vote margin over his strongest rival, bars below zero in a second colour for 1824, 1876, 1888, 2000 and 2016. Title: "Recorded popular-vote margin of the elected President, 1824–2024". Subtitle: "Votes, not shares. 1836 compares combined Whig tickets; 1960 follows Census’s published figures; 1972 and 1980 compare party lines, not complete candidate totals. No national total is printed before 1972." The dataset page carries this view.
