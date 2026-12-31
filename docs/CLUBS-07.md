# Vol.07 球队资料与演绎边界

## 时间口径

游戏中“1964”指 1963–64 赛季，“1986”指 1985–86 赛季，“2016”指 2015–16 赛季。三个剧本分别沿用开局的 9、23、30 支球队，每支球队有五季资料，共 310 个球队赛季。保留原有球队顺序和城市标签，不模拟扩军、改名或迁址。

- 每季选取 2 至 4 名曾在该队当季出赛的代表球员和一名当季执教者。季中换帅或交易时按整季取样，不对应某个比赛日。例如 2015–16 骑士选布拉特，实际赛季中泰伦·卢接任。1964–65 张伯伦计入费城，旧金山名单不再重复。
- 同队名单和主教练不变时沿用上一季记录。多季之间可以变更战术和目标。第六季起沿用最后的阵容原型，标为平行世界。2048 继续使用原创世界。
- 人名、所属球队与赛季是历史参照。队规、球权、战术倾向、竞争对象、经营方向、1 至 5 档强度及人物互动均为游戏演绎。没有引用真人私下谈话、商业游戏评分、照片或队徽，也不代表 NBA、球队或球员授权。
- 个别球员兼任主教练。波士顿的比尔·拉塞尔和底特律的戴夫·德布斯切尔可以同时出现在两栏。大名单、伤病天数、停赛、赛中交易日期及助教代班不在资料范围内。

## 资料索引

核对时间为 2026 年 12 月 31 日。结合 NBA 赛季回顾及 StatsCrew 的公开赛季记录手工选取人物，未引入第三方整库、原文报道或运行时网络依赖。下列代码与 [开局名单](../src/rebirth/seasons.ts) 同序。StatsCrew 链接末尾用赛季开始年，如 `t-CHI/y-1987` 为 1987–88 公牛。

| 剧本 | 开始年范围 | StatsCrew 球队代码 |
| --- | --- | --- |
| [古典](https://www.nba.com/news/history-season-review-1963-64) | 1963 至 1967 | BOS CIN PHI NYK SFW LAL STL BAL DET |
| [黄金](https://www.nba.com/news/history-season-review-1985-86) | 1985 至 1989 | BOS MIL PHI ATL DET WSB NJN CHI CLE IND NYK LAL HOU DEN DAL UTA SAC POR SAS SEA LAC PHO GSW |
| [现代](https://www.nba.com/news/history-season-review-2015-16) | 2015 至 2019 | CLE TOR MIA ATL BOS CHO IND DET CHI WAS ORL MIL NYK BRK PHI GSW SAS OKC LAC POR DAL MEM HOU UTA SAC DEN NOP MIN PHO LAL |

### 可复核的换人节点

- [1963–64 旧金山](https://www.statscrew.com/basketball/stats/t-SFW/y-1963)与[1964–65 费城](https://www.statscrew.com/basketball/stats/t-PHI/y-1964)体现张伯伦的去向。[1966–67 波士顿](https://www.statscrew.com/basketball/stats/t-BOS/y-1966)由拉塞尔执教。
- 对照 [1985–86 教练表](https://www.basketball-reference.com/leagues/NBA_1986_coaches.html)、[公牛首季](https://www.statscrew.com/basketball/stats/t-CHI/y-1985)、[1987–88 公牛](https://www.statscrew.com/basketball/stats/t-CHI/y-1987)和 [NBA 对公牛人事的回顾](https://www.nba.com/news/chicago-bulls-honor-late-jerry-krause-moment-silence)，第三季加入皮蓬，第五季由菲尔·杰克逊执教。
- 对照 [2015–16 雷霆](https://www.statscrew.com/basketball/stats/t-OKC/y-2015)、[2016–17 勇士](https://www.statscrew.com/basketball/stats/t-GSW/y-2016)和 [2019–20 勇士](https://www.statscrew.com/basketball/stats/t-GSW/y-2019)，第二季杜兰特加入勇士，第五季改用格林和帕斯卡尔。
- [湖人历任主教练](https://www.nba.com/lakers/history/owners-gm-coach)与[科比最后一季](https://www.statscrew.com/basketball/stats/t-LAL/y-2015)、[詹姆斯的湖人首季](https://www.statscrew.com/basketball/stats/t-LAL/y-2018)、[戴维斯加入](https://www.statscrew.com/basketball/stats/t-LAL/y-2019)分开处理。另见 [2015–16 骑士](https://www.statscrew.com/basketball/stats/t-CLE/y-2015)。
