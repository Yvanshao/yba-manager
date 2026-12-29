# YBA Manager · V0.3 Alpha 1

**[在线试玩](https://yvanshao.github.io/yba-manager/)**　[设计与验收](docs/DESIGN.md)　[名单来源](src/packs/README.md)　[更新日志](CHANGELOG.md)　[路线图](docs/ROADMAP.md)　[构建与部署](https://github.com/Yvanshao/yba-manager/actions/workflows/pages.yml)

用喜欢的主队试一笔现实中难以达成的交易，或者以新秀身份争取第一份职业合同。两个视角使用同一套球员、比赛、联盟规则和赛季系统。

![选择主队，默认 2026–27 名单](docs/images/v03-home.png)

## 第一场怎么打

- **经理生涯**　按中英文姓名、城市、分区或队名找主队。第一场前先去「交易选秀」，选本队球员与目标，可附带或索要本季首轮签。对方会考虑年龄、合同、潜力、阵容与体系，可能还价。每季一次交易，签位也能直接选新人。
- **阵容经营**　在「球队阵容」点两人互换，在「培养签约」训练或签下同位置自由球员。开季前可调整预备队，季末前记得续约。十人比赛名单的模拟工资帽为 122 M。还能自建球队、扩军、换帅和选择主场吉祥物。
- **现有球员**　选择「现有球员」并搜索“詹姆斯”。默认 2026–27 名单中勒布朗在费城，切到历史季 2024–25 则在湖人。搜索 CJ 可找到 CJ麦科勒姆。选择预备队员开局会提拔至替补。
- **自创新秀**　填写或沿用默认档案。输入打法描述，在本地生成球探报告，分配 365 点能力。选目标与经纪人，比较试训邀请、合同和预期时间，亲自决定签约去向。训练、个人回合选择和事件影响轮换与声望，到期后可续约或转会。
- **其他联盟**　原创 YBA 有 8、16、30 队三种规模。可在「导入 / 编辑」修改或导入 YBA-2 十人模板。请只使用有权使用的内容。

![现有球员与历史表现](docs/images/v03-player.png)
![新秀报告和能力调整](docs/images/v03-scout.png)
![球队邀请和试训结果](docs/images/v03-offers.png)

## 比赛日

经理可暂停换人与布置战术，个人生涯可选择突破、外线出手或传球。可以跳节、调速或跳至终场，经理还能一次模拟至多 10 轮常规赛。赛后拖动分差曲线定位回合。音效默认关闭，「游戏指南」中可减少动效。

30 队双循环每队 58 场，NBA 两个赛季包均为东西区各前八晋级，区内每轮单场淘汰，跨区总决赛三局两胜。原创或扩军档按全联盟排名确定席位。赛制、轮换、评分、工资与合同都是游戏规则。

![非官方 NBA 模式使用抽象号码战术板](docs/images/v03-court.png)
![原创联盟像素比赛](docs/images/v03-yba.png)
![战报与回合回看](docs/images/v03-result.png)

## 存档

三个本地槽位，无需注册。读取 V0.1 或 V0.2 时在内存迁移，保留原名单和晋级规则，下一次保存时更新。进入直播后刷新会回到赛前。每季保留战绩、人员变动和荣誉，逐场回放只保留当前赛季。清除浏览器站点数据会删除存档，请先在「管理存档」导出备份。更换浏览器或设备后从「读取存档」导入自己的备份。生涯备份与联盟编辑模板用途不同。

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

[现实赛季数据包与译名](src/packs/README.md) 按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 单独发布。原资料来自 English Wikipedia contributors，已筛选、规范化、转译。2026-12-29 整理的快照不实时同步。没有官方授权或背书，不含官方队标、商业游戏评分及真人照片。

## 路线

下一步优先改进犯规和罚球、轮换负荷、合同和训练平衡，继续检验不同初始阵容的跨季表现。见[完整路线图](docs/ROADMAP.md)。
