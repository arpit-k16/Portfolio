# IPL auction strategy for Royal Challengers Bangalore

This SQL project analyses ball-by-ball data from nine IPL seasons (2008–2016) to inform RCB's 2017 auction strategy.

## Questions explored

- Which players consistently contribute with the bat, the ball, or both?
- How do venues and the decision to bat first or chase affect results?
- Which bowlers build pressure through dot balls, and how does bowling performance vary by venue?

## SQL approach

The analysis joins ball-by-ball, match, player, venue and wicket data. Common table expressions and window functions such as `LAG` and `RANK` compare trends and rank players. The player and venue queries use minimum-appearance filters before ranking performance.

## Deliverables

- [SQL analysis](IPL.sql)
- [RCB auction strategy presentation](IPL_RCB_Auction_Strategy.pptx.pptx)
- [Analysis questions and answers](Tasks-IPL-Answers.docx)
