import type { Pitch, Lead, Move } from './odds.ts'
export type Face =
  | 'hero'
  | 'coach'
  | 'rival'
  | 'agent'
  | 'mascot'
  | 'street'
  | 'system'
  | 'game'
  | 'night'
  | 'team'
export type Effect = Partial<
  Record<
    | 'skill'
    | 'health'
    | 'mind'
    | 'fame'
    | 'cash'
    | 'role'
    | 'coach'
    | 'rival'
    | 'agent'
    | 'mascot'
    | 'training'
    | 'party'
    | 'study'
    | 'teamplay'
    | 'rebellion',
    number
  >
>
export type Choice = [string, Effect, string]
export type Card = {
  star8?: string
  pitch?: Pitch
  settle?: { lead: Lead; ok: boolean; other?: Move }
  id: string
  face: Face
  title: string
  text: string
  left: Choice
  right: Choice
  eras?: number[]
}

export const cards: Card[] = [
  {
    id: 'chalk',
    face: 'coach',
    title: '粉笔的另一头',
    text: '梁策在黑板上画完最后一条线，把粉笔递给你。照这套跑法，最后接球的小个子会被两座山夹住。',
    left: [
      '给他画条出路',
      { study: 1, skill: 1, coach: 5, mind: -4 },
      '梁策擦掉了半块黑板，留你一起改战术到深夜。',
    ],
    right: [
      '把终结点换成自己',
      { role: 6, coach: -4, rebellion: 1 },
      '队长同意让你试一次。梁策在你名字下面重重画了个圈。',
    ],
  },
  {
    id: 'stairs',
    face: 'team',
    title: '第十七级台阶',
    text: '客场旅馆的楼梯第十七级总会吱呀响。凌晨五点，它已经响了八次。原来是队里的老将偷偷练折返。',
    left: [
      '跟他跑到天亮',
      { training: 1, skill: 2, health: -7, role: 3 },
      '你学会了用前脚掌卸力，早餐时端着盘子的手一直在抖。',
    ],
    right: [
      '借他一双软底鞋',
      { teamplay: 1, mind: 5, role: 3, health: -2 },
      '老将收下了鞋。全队都睡了个好觉，只有你醒着等鞋回来。',
    ],
  },
  {
    id: 'blindside',
    face: 'rival',
    title: '左手的秘密',
    text: '路野的右手还缠着绷带。他把球扔给你，指指空场，说今天谁敢用惯用手，谁就请客。',
    left: [
      '只用弱手单挑',
      { training: 1, rival: 5, skill: 2, health: -5 },
      '你俩一共投了四十次空气球，最后居然都能反手上篮了。',
    ],
    right: [
      '坐下拆他的脚步',
      { study: 1, rival: -4, skill: 1, mind: 4 },
      '你发现他转身前总会抿嘴。他发现你压根没打算陪练。',
    ],
  },
  {
    id: 'benchseat',
    face: 'team',
    title: '板凳尽头',
    text: '刚上调的小后卫把包放在了队长的老位置。更衣室突然安静下来，他还在兴高采烈地系鞋带。',
    left: [
      '把自己的位置给他',
      { teamplay: 1, role: -3, mind: 7, coach: 3 },
      '他悄悄跟你道了谢。你挨着冰桶换衣服，冻得直跺脚。',
    ],
    right: [
      '提议按命中率排座',
      { rebellion: 1, role: 4, coach: -5, fame: 3 },
      '大伙起哄架起了小篮筐。队长没笑，梁策也没笑。',
    ],
  },
  {
    id: 'photo',
    face: 'agent',
    title: '照片只够站一个人',
    text: '报社只给了半版。林鹿让你单独站在篮架下，可替你抢下关键篮板的中锋已经穿好了他最贵的西装。',
    left: [
      '喊他一起入镜',
      { teamplay: 1, role: 6, agent: -3, fame: 2 },
      '照片小了点，中锋却洗了二十份，给每个亲戚寄了一张。',
    ],
    right: [
      '独占半版头条',
      { agent: 6, fame: 8, role: -5 },
      '你的脸占满了报摊。中锋脱下西装，连衣架一起扔回柜子。',
    ],
  },
  {
    id: 'sneakers',
    face: 'agent',
    title: '两只左脚',
    text: '赞助商送来的样鞋竟然是两只左脚。林鹿已经替你谈好了出场费，台下还坐着一排等签名的小球迷。',
    left: [
      '改成现场拆鞋课',
      { cash: 4, agent: 5, fame: -3, study: 1 },
      '你讲清楚了鞋底的抓地纹路，孩子们却都在等你扣篮。',
    ],
    right: [
      '拿两只左鞋跳舞',
      { fame: 8, mind: 5, agent: -6, rebellion: 1 },
      '孩子们给这套舞取名叫螃蟹步，厂商当晚收回了样鞋。',
    ],
  },
  {
    id: 'catpaw',
    face: 'mascot',
    title: '猫爪印战术',
    text: '大橘趁人不备坐上了战术板。五枚橘色爪印刚好围住禁区，梁策盯着它们看了足足一分钟。',
    left: [
      '按爪印排练联防',
      { study: 1, skill: 1, mascot: 7, health: -4 },
      '第三次演练就封死了突破。大橘在战术板上又坐了一次。',
    ],
    right: [
      '擦掉证据救猫',
      { mascot: 5, coach: -3, mind: 6 },
      '梁策转身拿粉笔的工夫，战术没了。你柜子里多了条鱼干。',
    ],
  },
  {
    id: 'clockout',
    face: 'night',
    title: '打烊前一首',
    text: '夜场乐队的鼓手是个铁杆球迷。他说你罚球前拍球的节拍正好能接上副歌，想请你登台试一遍。',
    left: [
      '抱球登台合奏',
      { party: 1, fame: 6, mind: 6, health: -7 },
      '全场跟着你拍球的节奏跺脚。第二天起床时耳朵还在响。',
    ],
    right: [
      '记下拍子回馆练球',
      { training: 1, skill: 2, mind: -4 },
      '你把罚球动作压进四拍，连捡球的门卫都会哼副歌了。',
    ],
  },
  {
    id: 'icebucket',
    face: 'hero',
    title: '膝盖会说话',
    text: '起床时膝盖响了一声。队医说可以练，但建议你少跳。偏偏今天梁策要挑一个人练空接。',
    left: [
      '坐在场边冰敷',
      { health: 9, role: -4, study: 1 },
      '冰桶里的水都化了。你的膝盖松快了，空接名额也定了。',
    ],
    right: [
      '只练给别人抛球',
      { skill: 1, teamplay: 1, role: 5, mind: -4 },
      '中锋第一次不用弯腰接球了。海报上只有他和篮筐。',
    ],
  },
  {
    id: 'rim',
    face: 'street',
    title: '歪脖子篮筐',
    text: '老球场的篮筐被卡车蹭歪了。孩子们围着你打赌，说职业球员来了这里，也得重新学会投篮。',
    left: [
      '从底角找反弹点',
      { skill: 2, training: 1, health: -5 },
      '你终于把球弹进了筐。孩子们把那块砖叫作你的甜点位。',
    ],
    right: [
      '出钱换个新筐',
      { cash: -3, fame: 7, mind: 4 },
      '工人把旧筐焊成了长椅。椅背上刻着你的球衣号码。',
    ],
  },
  {
    id: 'scout',
    face: 'coach',
    title: '第一排的陌生人',
    text: '公开训练日，第一排有个人从头到尾只记失误。梁策说那是他的老朋友，专门替对手找破绽。',
    left: [
      '故意露出假破绽',
      { study: 1, role: 4, coach: -4, rebellion: 1 },
      '他记满三页才走。梁策罚你把今天所有走步都重做一遍。',
    ],
    right: [
      '请他指出真问题',
      { skill: 2, coach: 4, mind: -6 },
      '他一口气数了九条。最后一条是你听批评时爱翻白眼。',
    ],
  },
  {
    id: 'dinner',
    face: 'night',
    title: '包厢里的空椅',
    text: '林鹿在夜场订了一桌，正中间的椅子一直空着。她压低声音说，能决定下一份合同的人还在路上。',
    left: [
      '留下等人敬茶',
      { party: 1, agent: 6, cash: 5, health: -6 },
      '那人凌晨才到。你拿到一场商业赛的定金，错过了早班车。',
    ],
    right: [
      '把椅子让给乐手',
      { agent: -5, rebellion: 1, mind: 7 },
      '乐手坐下来拉了一支独奏。林鹿整晚没跟你说话。',
    ],
  },
  {
    id: 'whistle',
    face: 'coach',
    title: '哨子交给你',
    text: '梁策嗓子哑了，索性把哨子挂到你脖子上。队友们挤眉弄眼，指望今天的体能训练能早些结束。',
    left: [
      '带头加练一组',
      { role: 4, coach: 6, training: 1, health: -6 },
      '大家跟你跑完了最后一圈，回去时却没人肯帮你拎包。',
    ],
    right: [
      '改成全队躲避球',
      { teamplay: 1, mind: 7, coach: -5, role: 3 },
      '老将被球砸掉了假牙。梁策把没收的哨子锁进了抽屉。',
    ],
  },
  {
    id: 'mirror',
    face: 'rival',
    title: '模仿犯路野',
    text: '路野在采访时模仿了你的招牌转身，连摔倒后假装系鞋带都一模一样。记者把话筒递到你嘴边。',
    left: [
      '现场学他罚球',
      { fame: 6, rival: -4, mind: 4, rebellion: 1 },
      '你连他罚丢后挠眉毛的细节都没放过。路野提前退场了。',
    ],
    right: [
      '请他再转慢一点',
      { rival: 6, study: 1, skill: 1, fame: -3 },
      '慢动作里你看清了自己多余的垫步，记者却嫌你无趣。',
    ],
  },
  {
    id: 'duel',
    face: 'rival',
    title: '天亮前的赌局',
    text: '路野在训练馆门上贴了张纸条。谁先命中五个后仰跳投，谁就能拿走他珍藏的那双签名鞋。',
    left: [
      '压上自己的鞋',
      { rival: 4, training: 1, skill: 2, health: -6 },
      '打到天亮各中四球。你们光着脚回家，鞋还押在门卫室。',
    ],
    right: [
      '把纸条交给梁策',
      { coach: 5, rival: -6, role: 3 },
      '梁策收走纸条，第二天的训练课变成了全队后仰跳投。',
    ],
  },
  {
    id: 'seam',
    face: 'mascot',
    title: '裂开的笑脸',
    text: '大橘嘴角的线崩开了，笑容一路裂到耳根。还有五分钟就要出场，小裁缝的电话却怎么也打不通。',
    left: [
      '亲手把笑脸缝回去',
      { mascot: 8, role: -3, mind: 4 },
      '你错过了热身。大橘顶着歪嘴，给你比了整整一节的心。',
    ],
    right: [
      '把裂口改成信箱',
      { mascot: -3, fame: 7, agent: 3 },
      '现场收到了六百封球迷来信。大橘从嘴里掏纸掏到手酸。',
    ],
  },
  {
    id: 'film',
    face: 'team',
    title: '最后一把钥匙',
    text: '球馆管理员今晚只肯留一把钥匙。你想练投篮，替补们想关起门，悄悄研究怎么打赢首发。',
    left: [
      '自己包场练投篮',
      { training: 1, skill: 3, health: -6, role: -3 },
      '你练到掌心发红。替补们在门外商量出了专门防你的办法。',
    ],
    right: [
      '加入替补小分队',
      { teamplay: 1, study: 1, role: 5, coach: -4 },
      '你们画出了首发阵容的三处漏洞。第二天梁策找你谈话。',
    ],
  },
  {
    id: 'train',
    face: 'hero',
    title: '靠窗还是过道',
    text: '客场列车上只剩两个空位。一个挨着正在打盹的队医，另一个挨着摊开厚厚一叠对手资料的梁策。',
    left: [
      '挨着队医补觉',
      { health: 7, mind: 3, coach: -3 },
      '醒来肩上多了条毛毯。梁策已经找别人讲完了盯防任务。',
    ],
    right: [
      '替梁策抄一份',
      { study: 1, coach: 6, skill: 1, mind: -5 },
      '你从密密麻麻的记录里看出了一个规律，也把自己看晕车了。',
    ],
  },
  {
    id: 'kitchen',
    face: 'team',
    title: '一碗面条的重量',
    text: '队内称重前夜，厨师偷偷给你多卧了两个蛋。隔壁的年轻中锋正为增重发愁，盯着你的碗看了好久。',
    left: [
      '连汤带蛋端过去',
      { teamplay: 1, role: 5, health: -3 },
      '中锋把碗舔得发亮，第二天主动替你扛下了最重的沙袋。',
    ],
    right: [
      '吃完绕馆散步',
      { health: 5, mind: 4, role: -2 },
      '队医夸你的恢复做得好。中锋再没跟你坐过同一张桌子。',
    ],
  },
  {
    id: 'tickets',
    face: 'agent',
    title: '两张前排票',
    text: '林鹿抢到了两张前排票。老家教你投篮的启蒙老师正好进城，另一边，广告商也想带儿子来看球。',
    left: [
      '给老师留座',
      { mind: 8, fame: 3, agent: -4 },
      '老师举着你小时候的球衣站起来，全场都知道了你的小名。',
    ],
    right: [
      '送给广告商一家',
      { cash: 7, agent: 4, mind: -6 },
      '代言尾款提前到账。散场后，门卫转交了老师留给你的信。',
    ],
  },
  {
    id: 'paint',
    face: 'street',
    title: '墙上的第四个人',
    text: '街区新壁画上有三位球星，第四张脸还空着。画家把刷子递给你，说最后一笔得由本地人来画。',
    left: [
      '签上自己的名字',
      { fame: 7, role: -3, rebellion: 1 },
      '第二天签名旁边多了一行大字，问你什么时候拿冠军。',
    ],
    right: [
      '画上场边捡球的人',
      { teamplay: 1, mind: 5, fame: 3 },
      '捡球的老伯把梯子搬来了。他说自己的胡子还得再长点。',
    ],
  },
  {
    id: 'keys',
    face: 'night',
    title: '凌晨的后门',
    text: '夜场后门通向一块没人管的半场。舞池里跳得最好的那个人刚换上球鞋，正招手喊你过来。',
    left: [
      '跟着他换脚步',
      { party: 1, skill: 2, health: -5, mind: 3 },
      '他从没听过交叉步这个词，却让你连续两次踩到自己的脚。',
    ],
    right: [
      '回去做拉伸',
      { health: 7, mind: -3 },
      '你听着隔壁的欢呼拉完了整套动作，第二天小腿轻快了很多。',
    ],
  },
  {
    id: 'flag',
    face: 'mascot',
    title: '旗子比猫高',
    text: '赛前入场旗换了新杆，大橘得踮起脚才举得稳。它把另一头塞进你手里，指了指即将打开的闸门。',
    left: [
      '一起扛旗入场',
      { mascot: 6, fame: 4, role: -3, teamplay: 1 },
      '看台齐声喊着你们的名字。队长站在后头，脸被旗子盖住了。',
    ],
    right: [
      '把旗杆锯短一截',
      { cash: -2, mascot: 7, coach: 3 },
      '大橘终于能单手举旗了。器材室寄来的账单由你签收。',
    ],
  },
  {
    id: 'blind',
    face: 'coach',
    title: '闭上眼罚球',
    text: '练习结束，梁策让每人蒙眼罚十个球。旁边有人偷偷掀开眼罩，还朝你脚边扔了颗暗示用的小石子。',
    left: [
      '蒙紧眼罩听篮网',
      { training: 1, skill: 2, mind: -4 },
      '前七球都砸在前沿。第八球开始，你听到了干净的刷网声。',
    ],
    right: [
      '提议大家背筐投',
      { rebellion: 1, coach: -5, mind: 7, fame: 3 },
      '连梁策都忍不住试了一次。他进了，你被留下捡球。',
    ],
  },
  {
    id: 'tip',
    face: 'rival',
    title: '赛前那通电话',
    text: '路野打来电话，说对方中锋每次起跳前都会看一眼地板。情报免费，但他想知道你为什么总盯着底角。',
    left: [
      '交换各自的发现',
      { rival: 7, study: 1, skill: 1, role: -3 },
      '你俩聊到电话发烫。队长听说你把底角暗号也说了出去。',
    ],
    right: [
      '约他赛后再谈',
      { rival: -4, role: 4, coach: 3 },
      '路野挂得很快。队长松了口气，底角暗号不用临时换了。',
    ],
  },
  {
    id: 'rain',
    face: 'street',
    title: '一场迟到的雨',
    text: '露天球场刚打到决胜球，大雨倾盆。两个小队长都说自己领先，十几个孩子围着你等一个判决。',
    left: ['扔硬币定胜负', { mind: 5, fame: -3 }, '孩子们很快就散了。输的那队从此管你叫硬币裁判。'],
    right: [
      '包下室内馆接着打',
      { cash: -4, fame: 8, teamplay: 1, role: 2 },
      '两边又加赛了三场。你的名字被写进了街区联赛的发起人名单。',
    ],
  },
  {
    id: 'bath',
    face: 'hero',
    title: '空荡荡的浴室',
    text: '全队都去庆功了，浴室里只剩下你。镜子上有人用手指写了一句，赢球的时候你怎么也不笑。',
    left: [
      '去夜场补个笑脸',
      { party: 1, role: 5, mind: 4, health: -5 },
      '队友真的给你留了座位，蛋糕上还画了张气鼓鼓的脸。',
    ],
    right: [
      '把心事写进日记',
      { mind: 7, role: -3 },
      '写到最后一页，你终于想明白自己最害怕失去什么。',
    ],
  },
  {
    id: 'laces',
    face: 'team',
    title: '鞋带上的结',
    text: '队里流行把鞋带系成双结，说是能挡住霉运。偏偏你系完总觉得脚背发麻，大家还等着你带头表态。',
    left: [
      '换成两色鞋带',
      { fame: 4, teamplay: 1, role: 4, cash: -2 },
      '双色鞋带成了队里的新习惯，库管问你还有没有第三种颜色。',
    ],
    right: [
      '当场剪掉双结',
      { rebellion: 1, health: 5, role: -4 },
      '跑起来终于不勒脚了。迷信的替补把剪刀藏到了柜顶。',
    ],
  },
  {
    id: 'gifts',
    face: 'agent',
    title: '印错名的球衣',
    text: '仓库积着一批把你名字印反了的球衣。林鹿算了半天，发现拆线重印的费用比重新做一批还高。',
    left: [
      '办场背身签名会',
      { cash: 5, fame: 5, agent: 4, mind: -6 },
      '球衣全卖光了。你对着镜子签了两百个反字，头疼了一晚上。',
    ],
    right: [
      '捐给街区训练营',
      { fame: 8, mind: 4, agent: -4 },
      '孩子们倒着穿球衣跑满全场，训练营还真加了一堂背身课。',
    ],
  },
  {
    id: 'roof',
    face: 'street',
    title: '屋顶上的观众',
    text: '隔壁楼顶总有个孩子抱着本子看你训练。今天一张纸飞机落在你脚边，上面记着你连续七天的投篮落点。',
    left: [
      '请他当临时球探',
      { cash: -2, study: 1, skill: 2, fame: 3 },
      '他用红笔圈出了你最常打铁的位置。你们在那儿练到日落。',
    ],
    right: [
      '照着轨迹练反跑',
      { training: 1, skill: 2, health: -5 },
      '换了起步方向后，你终于甩开了总能猜中路线的陪练。',
    ],
  },
  {
    id: 'drums',
    face: 'night',
    title: '鼓手也要轮换',
    text: '夜场的驻唱乐队突然少了一个鼓手。老板说随便敲满三首就给钱，林鹿却已经把车停在门口等你。',
    left: [
      '坐下接过鼓槌',
      { party: 1, cash: 5, mind: 4, agent: -6 },
      '老板付了钱，还送你一副鼓槌。回程的车却已经开走了。',
    ],
    right: [
      '拉林鹿一起走',
      { agent: 6, health: 5, mind: -3 },
      '你终于赶上了正常的睡觉时间，梦里却一直有鼓点追着你跑。',
    ],
  },
  {
    id: 'ankles',
    face: 'rival',
    title: '护踝上的签名',
    text: '路野把新护踝递给你，让你签在最显眼的地方。他说每次低头系鞋带，都要提醒自己先过掉谁。',
    left: [
      '写上欢迎再来',
      { rival: 6, fame: 4, mind: -3 },
      '路野把签名朝外戴着。两边的球迷都等着看你们下次碰面。',
    ],
    right: [
      '当场教他防守滑步',
      { training: 1, skill: 1, rival: -6, role: 4 },
      '他脸色铁青地跟完了三组。队友们在你身后笑得站不稳。',
    ],
  },
  {
    id: 'fold',
    face: 'coach',
    title: '折起来的名单',
    text: '训练背心少了一件。梁策把分组名单折好放进口袋，问你今天愿不愿意当那个专给两边传球的人。',
    left: [
      '给两队做球',
      { teamplay: 1, skill: 2, coach: 4, role: -4 },
      '所有人都接到了舒服的传球。分组统计上却找不到你的名字。',
    ],
    right: [
      '带头打无背心组',
      { role: 5, coach: -3, rebellion: 1 },
      '你们约好把裤脚卷起来认人，第一球还是传给了对面。',
    ],
  },
  {
    id: 'fanmail',
    face: 'mascot',
    title: '寄给大橘的信',
    text: '一封写给大橘的信寄到了你家。小球迷想知道，为什么每次主队输球，大橘还是笑得那么开心。',
    left: [
      '请大橘亲手回信',
      { mascot: 8, mind: 5, teamplay: 1 },
      '大橘在纸上按了一个爪印，又在爪心画了一颗眼泪。',
    ],
    right: [
      '做个能翻面的嘴',
      { cash: -3, mascot: 4, fame: 7 },
      '新嘴巴能翻成委屈的弧线。球迷把它叫作分差指示器。',
    ],
  },
  {
    id: 'copilot',
    face: 'team',
    title: '全车最安静的人',
    text: '去球馆的小巴上，第一次进大名单的新秀紧张得直抠座椅。梁策让全车闭眼休息，你手里有本谜语书。',
    left: [
      '一路给他出谜语',
      { teamplay: 1, role: 4, mind: -4 },
      '新秀终于笑了。最后一题被后排装睡的中锋抢答了。',
    ],
    right: [
      '听从安排补觉',
      { coach: 5, health: 4, role: -4 },
      '梁策表扬你带头休息。队友们却说你的呼噜声盖过了引擎声。',
    ],
  },
  {
    id: 'taps',
    face: 'night',
    title: '不许看脚',
    text: '舞厅里有位老先生，能跟着任何曲子踩出同一种节拍。他问你，在球场上敢不敢故意慢半拍。',
    left: [
      '留到散场拜师',
      { party: 1, skill: 2, health: -6 },
      '你学会在重拍前停顿。第二天防守人被你晃得提前起跳。',
    ],
    right: [
      '带队友明早来学',
      { teamplay: 1, role: 5, study: 1, cash: -3 },
      '老先生收下了团体学费，全队第一次齐刷刷地踩错了拍子。',
    ],
  },
  {
    id: 'wire',
    face: 'agent',
    eras: [0],
    title: '十二个字的电报',
    text: '林鹿捏着一张空白电报纸。客场的报馆想要你对今晚的比赛放句狠话，预算只够拍十二个字。',
    left: [
      '发一句胜负宣言',
      { fame: 7, coach: -5, rebellion: 1 },
      '晚报把你的宣言排成了通栏，梁策把报纸贴在了罚球线旁。',
    ],
    right: [
      '只报全队平安',
      { teamplay: 1, role: 5, agent: -3 },
      '球员家属轮流打电话道谢。报馆退回了剩下八个字的钱。',
    ],
  },
  {
    id: 'noarc',
    face: 'coach',
    eras: [0],
    title: '这条线值几分',
    text: '你在地板上画了一道远投弧线。梁策拿着拖把走来，提醒你从这里进球，跟在篮下进球一样只算两分。',
    left: [
      '练到有人扑出来',
      { training: 1, skill: 2, health: -5, study: 1 },
      '防守人终于跨出禁区一步。你看见他身后空出了一条路。',
    ],
    right: [
      '借拖把练背身',
      { coach: 6, skill: 1, mind: -3 },
      '梁策举着拖把假装盖帽。你学会了贴着防守人的肩膀转身。',
    ],
  },
  {
    id: 'radio',
    face: 'street',
    eras: [0],
    title: '电台里的假动作',
    text: '电台请你演示招牌假动作。走进录音间才想起来，收音机那头的听众连你的鞋尖都看不见。',
    left: [
      '用鞋底演一遍',
      { fame: 6, mind: 4, health: -4 },
      '一阵急刹的鞋底声过后，导播说热线电话全打进来了。',
    ],
    right: [
      '把动作拆开讲清楚',
      { study: 1, skill: 2, rival: -3 },
      '一周后连街坊都会这招了。路野特地来问你还藏了几手。',
    ],
  },
  {
    id: 'vhs',
    face: 'team',
    eras: [1],
    title: '录像带的最后三秒',
    text: '看了半晚的比赛录像，偏偏最后一攻被录成了健美操。队友们正准备散场，你看见屏幕里熟悉的步法。',
    left: [
      '倒带研究交叉步',
      { study: 1, skill: 2, mind: -4 },
      '磁带卡进了机器。你总算把领操员那套变向学了个八成。',
    ],
    right: [
      '让全队跳一遍',
      { teamplay: 1, mind: 7, coach: -4 },
      '第二天大家入场时都在甩胳膊，梁策没收了录像机遥控器。',
    ],
  },
  {
    id: 'cassette',
    face: 'night',
    eras: [1],
    title: '随身听借我一晚',
    text: '夜场的混音师看中了你的热身磁带。他想把上面的喘气声和球鞋声，混进今晚压轴的舞曲里。',
    left: [
      '借给他换张入场券',
      { party: 1, fame: 7, mind: 4, health: -5 },
      '舞池里两百个人跟着你的喘气声起跳。你没舍得提前走。',
    ],
    right: [
      '守住更衣室的秘密',
      { role: 5, teamplay: 1, fame: -3 },
      '队长如释重负。原来磁带结尾还录进了他洗澡时唱的歌。',
    ],
  },
  {
    id: 'print',
    face: 'agent',
    eras: [1],
    title: '油墨还没干',
    text: '第一批复古球星卡正在印刷，林鹿发现排版师把你的身高多写了十公分。印刷厂只给你一分钟叫停。',
    left: [
      '自己掏钱重印',
      { cash: -3, agent: 5, fame: 4 },
      '第二版终于和你一样高了。厂长送了你一整张没裁的样卡。',
    ],
    right: [
      '在背面补一句玩笑',
      { fame: 7, mind: 4, agent: -4 },
      '卡背多了五个小字，含起跳高度。有人专程收这一版。',
    ],
  },
  {
    id: 'clip',
    face: 'agent',
    eras: [2],
    title: '被剪掉的七秒',
    text: '社交平台都在传你拒绝跟路野握手的短片。林鹿找到了原片，后面七秒拍着你俩拥抱后一起摔下台阶。',
    left: [
      '上传完整视频',
      { rival: 6, fame: 5, mind: -5 },
      '争执平息了。你的摔跤姿势却成了更热门的表情包。',
    ],
    right: [
      '把解释权交给路野',
      { rival: 8, agent: -5 },
      '路野只发了一张你俩贴着同款膏药的合照，评论区安静了。',
    ],
  },
  {
    id: 'map',
    face: 'coach',
    eras: [2],
    title: '冷得发蓝的底角',
    text: '教练组第一次打印出投篮热图，你最喜欢的底角蓝得像块冰。梁策准备把那块位置让给别人。',
    left: [
      '申请两周加练',
      { skill: 3, health: -7, training: 1 },
      '底角终于不再一片蓝，你的手腕也贴上了两层胶布。',
    ],
    right: [
      '给射手设计掩护',
      { teamplay: 1, study: 1, coach: 7, role: -3 },
      '队友的底角热图红了。你在战术板上的标记变成了一堵墙。',
    ],
  },
  {
    id: 'livecam',
    face: 'mascot',
    eras: [2],
    title: '大橘忘关直播',
    text: '大橘把直播手机落在器材间，镜头正对着你练庆祝动作。弹幕刷得飞快，有人已经猜出了下一步。',
    left: [
      '对镜头教完整版',
      { fame: 8, coach: -4, mascot: 3 },
      '当天晚上，半个看台都学会了你还没来得及用的新动作。',
    ],
    right: [
      '关播替大橘保密',
      { mascot: 8, role: 3, fame: -3 },
      '大橘连夜把你的柜门修好了。它还贴心地装了一道反锁。',
    ],
  },
  {
    id: 'gravity',
    face: 'coach',
    eras: [3],
    title: '球馆重力检修',
    text: '训练馆的重力旋钮卡在了八成。梁策说还有十分钟维修员才到，天花板上已经挂着两只篮球了。',
    left: [
      '试一次超长滞空',
      { training: 1, skill: 2, health: -5 },
      '你在空中多做了两次换手，落地才发现鞋子还飘在头顶。',
    ],
    right: [
      '测算新的抛物线',
      { study: 1, coach: 5, skill: 1, mind: -4 },
      '维修员收下了你的笔记，承诺下次给旋钮加个锁。',
    ],
  },
  {
    id: 'clone',
    face: 'rival',
    eras: [3],
    title: '路野的试用版',
    text: '路野把他自己的训练分身借给你。免费版只会往左突，付费解锁右手还得听完一段他亲自录的广告。',
    left: [
      '买下完整分身',
      { cash: -5, rival: 4, skill: 3, study: 1 },
      '广告长达十二分钟。分身却肯反复演示真人不肯教的转身。',
    ],
    right: [
      '约真人来防左手',
      { rival: 7, training: 1, health: -5 },
      '路野亲自来了。你们都笑了，因为他头三个回合真的只走左边。',
    ],
  },
  {
    id: 'holo',
    face: 'night',
    eras: [3],
    title: '全息舞池里有两个你',
    text: '夜场的全息投影抢先跳出了你下一秒的动作。舞池中央，两个你同时抬起了右脚，等着对方先落下。',
    left: [
      '临时换成左脚',
      { party: 1, skill: 2, mind: -5 },
      '全息分身踉跄了半拍。你第一次知道怎么晃开自己。',
    ],
    right: [
      '和分身排双人舞',
      { party: 1, cash: 4, fame: 6, health: -6 },
      '老板给你结了两份演出费，你也确实累得像演了两场。',
    ],
  },
]
