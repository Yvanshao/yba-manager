# YBA Manager

**[立即试玩 V0.1 Alpha](https://yvanshao.github.io/yba-manager/)** · [游戏设计](docs/DESIGN.md) · [开发路线图](docs/ROADMAP.md) · [构建与部署](https://github.com/Yvanshao/yba-manager/actions/workflows/pages.yml)

在虚构的 YBA（Yvan Basketball Association）接管一支球队。从 80 名球员组成的联盟中选择你的十人阵容，决定谁来首发、用什么战术、打多快。带队打完 14 轮主客场常规赛，争取前四席位，通过单场半决赛和三局两胜总决赛争夺冠军。

![创建生涯与八支球队](docs/images/career.png)

## 第一场比赛

1. 输入经理姓名，选队后点击「开启生涯」。留空时使用 Yvan。
2. 在「球队阵容」依次选中两名球员交换位置。切换到对手可查看对方的三分、传球、防守等能力。
3. 在「战术设置」决定进攻、防守和节奏。遇到擅长远投的对手，可以试试扩防外线，代价是篮下更容易失守。
4. 点击「进入比赛」观看像素球场和文字直播，或选「快速模拟本轮」直接查看统计。「赛程赛果」可回放已完成的比赛。出局后仍可观战至赛季结束。

![经理中心、首发与积分榜](docs/images/office.png)

![同一回合驱动球场动画、计分和文字直播](docs/images/live.png)

无需注册或 API 密钥。三个存档槽位保存在当前浏览器的 localStorage，换设备、换浏览器或切换线上与本地地址不会同步。直播终场才写入本轮结果，刷新后通过右上角「读取存档」继续。手机端表格可横向滚动。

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

## 路线图

V0.1 支持单赛季和基础轮换。下一阶段优先考虑赛季个人数据、比赛平衡和存档导出，再逐步加入动态成长、临场换人、合同交易和长期经营。详见[开发路线图](docs/ROADMAP.md)。

## 许可与素材

原创程序、程序绘制的队徽及球场、虚构联盟数据和文档按 [MIT](LICENSE) 开源。项目提供的 YBA Manager 品牌图片 `YBA-Manager-Logo.png` 单独保留权利，未包含在上述授权中。React、Lucide 图标和 Barlow Condensed 字体等第三方素材沿用各自许可，见[许可声明](public/THIRD_PARTY_NOTICES.txt)。
