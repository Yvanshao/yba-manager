# YBA Manager

**[在线试玩 V0.2 Alpha 1](https://yvanshao.github.io/yba-manager/)** · [游戏设计](docs/DESIGN.md) · [更新日志](CHANGELOG.md) · [路线图](docs/ROADMAP.md) · [构建与部署](https://github.com/Yvanshao/yba-manager/actions/workflows/pages.yml)

在原创的 Yvan Basketball Association 打出自己的生涯。当经理，接管球队或组建第九支队伍。做球员，从替补席争取首发，也可以接手现役角色。两条路线共用球员、比赛引擎和多赛季规则。

![选择生涯和执教球队](docs/images/career.png)

## 开始第一季

- **经理生涯**　试试霓港闪电的快速推进。先在「球队阵容」点两名球员互换位置，再用「培养签约」补短板。「教练组」可换帅、调整吉祥物和写实规则。
- **扩军挑战**　点击「自建球队」，选择城市、队名、图腾、球衣和配色。按位置从原队挑 5 名替补，再签下 5 名自由球员，控制在 122 M 工资帽内。
- **球员生涯**　新秀从替补打起。每轮训练一次，观看直播时通过「关键选择」自己突破、投三分或分球。教练依据能力和表现决定下一场首发。
- **自定义联盟**　在「导入 / 编辑」导出模板或直接编辑 JSON，验证后用于本次开局。支持 4～30 队，每队 10 人。项目未内置 NBA 名单、商业游戏评分、官方队标或球员肖像。请仅使用有权使用的数据。

![自定义球员](docs/images/createPlayer.png)
![经理中心与球队分析](docs/images/office.png)
![五个教练岗位与主场吉祥物](docs/images/staff.png)

## 比赛日

点击「进入比赛」观看 2D 像素球场与文字直播。经理可暂停换人、调整战术。音效默认关闭。也可「快速模拟本轮」，从赛程页打开分节成绩、全队统计与历史回放。常规赛前四晋级，单场半决赛后打三局两胜总决赛。决出冠军后可以进入下一季。

![比赛直播与临场指挥](docs/images/live.png)

## 进度保存

三个本地存档槽，无需注册或 API 密钥。使用同一浏览器和站点，重新打开后点击「读取存档」。本地和线上存档互不相通。V0.1 旧档载入时在内存升级，下一次自动保存写入新格式。直播中刷新会回到赛前。新赛季保留战绩、荣誉与个人赛季汇总，逐场回放仅限当前赛季。清除站点数据会删除存档。

## 本地运行

需要 Node.js 24 和 npm。

```sh
git clone https://github.com/Yvanshao/yba-manager.git
cd yba-manager
npm ci --ignore-scripts
npm run dev
```

打开终端显示的本机网址。运行 `npm test` 检查引擎与赛季逻辑，`npm run build` 进行 TypeScript 检查和静态构建，`npm run preview` 预览构建产物。

## 工程与发布

- React、TypeScript、Vite。纯 TypeScript 引擎在 `src/game`，不依赖 DOM。像素画与球场动画在 `src/art`，React 界面在 `src/ui`。
- GitHub Actions 对 main 的推送及拉取请求运行测试和构建。只有 main 上的非 PR 运行可部署 `dist/`。仓库 Pages 来源设为 GitHub Actions。相对资源路径兼容项目子目录。
- 核心测试覆盖联盟名单、主客场配对、战术和轮换、计分统计、加时赛、存档校验与冠军产生。

## 许可与素材

原创程序、程序绘制的队徽及球场、虚构联盟数据和文档按 [MIT](LICENSE) 开源。项目提供的 YBA Manager 品牌图片 `YBA-Manager-Logo.png` 单独保留权利，未包含在上述授权中。React、Lucide 图标和 Barlow Condensed 字体等第三方素材沿用各自许可，见[许可声明](public/THIRD_PARTY_NOTICES.txt)。
