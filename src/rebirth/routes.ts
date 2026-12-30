import { pathFor } from './draw.ts'
import type { Life, Start } from './engine.ts'
import type { Card } from './cards.ts'

// Only the last life's event keys travel with a new save. Replays never consult
// the mutable bookshelf. Alternate the opening, its consequences and the finale together.
export function route(start: Start) {
  if (start.edition === 6) return pathFor(start)
  const prior = start.previous?.[0]
  if (!prior || prior === 'shadow') return 'ticket'
  if (prior === 'radioDay') return 'shadow'
  return 'radio'
}
export function opening(start: Start): Card | undefined {
  switch (route(start)) {
    case 'radio':
      return {
        id: 'radioDay',
        face: 'street',
        title: '有人提前解说了你的绝杀',
        text: '试训馆还没开灯，收音机里有人喊出了你的全名。“最后一球，他要投了……”你还没摸到球。路野拔掉电源，解说却没停。',
        left: [
          '照播报投一球',
          { skill: 2, health: -4, role: 7, training: 1 },
          '空心。门内响起掌声。播音员开始念你的首发名单，念到一半，哭了。',
        ],
        right: [
          '把球塞给路野',
          { rival: 12, role: 4, teamplay: 1 },
          '路野上篮。收音机安静了十秒，随后有人问，刚才是谁改了稿子？',
        ],
      }
    case 'shadow':
      return {
        id: 'shadow',
        face: 'night',
        title: '试训名单上有两个你',
        text: '你赶到球馆时，“你”已经投进了第十球。对方穿着你的旧鞋，脚下没有影子。教练说名单只剩一个位置。',
        left: [
          '和影子同场',
          { teamplay: 1, role: 4, mind: -4 },
          '第一次挡拆，他连眼神都不用看。你们平分了上场时间，也平分了一张工资单。',
        ],
        right: [
          '抢下他的球衣',
          { role: 9, rebellion: 1, health: -5 },
          '你冲在他前面签到。镜子里的人没再跟你抬手，他低头记下你的第一步。',
        ],
      }
  }
}
const actions = (s: Life) => s.moves.filter((a) => a !== 'draw')
export function routeCard(s: Life): Card | undefined {
  const path = route(s.start)
  if (path === 'open' || path === 'ticket' || s.story?.suspended || s.turn % 4 === 3) return
  const radio = path === 'radio'
  const picked = (id: string) => actions(s)[s.seen.indexOf(id)] === 'left'
  const first = picked(radio ? 'radioDay' : 'shadow')
  const due = (id: string, turn: number) => s.turn >= turn && !s.seen.includes(id)
  if (radio) {
    if (due('frequency', 4))
      return {
        id: 'frequency',
        face: 'agent',
        title: '午夜台招一名替补解说',
        text:
          (first ? '播音员寄来那张没念完的名单。' : '路野守着收音机，终于等到那句改过的解说。') +
          '原来每一场被你改掉的比赛，都得有人重新讲一遍。今晚门票战的稿子，最后一行空着。',
        left: [
          '写自己杀进禁区',
          { fame: 5, health: -4 },
          '你在话筒前练到嗓子哑。门票战突破时，会有人替你报出空隙。',
        ],
        right: [
          '把话筒给替补',
          { teamplay: 1, coach: 5 },
          '替补们第一次听见自己的名字。门票战分球，他们会提前跑到位。',
        ],
      }
    if (due('broadcast', 8))
      return {
        id: 'broadcast',
        face: 'team',
        title: '对手也在听你的频道',
        text:
          (s.log.find((l) => l.turn === 7 && l.finish)?.finish?.hit
            ? '你刚刚打成的那一球，'
            : '你刚刚投丢的那一球，') +
          '在客队更衣室响了七遍。' +
          (picked('frequency') ? '有人在背你的突破路线。' : '连替补的名字都没念错。') +
          '林鹿递来一份独家转播合同。',
        left: [
          '卖掉独播权',
          { cash: 22, agent: 8, coach: -8 },
          '钱到了。下一季门票战，对手也会提前听见你最拿手的那一招。',
        ],
        right: [
          '教街坊说暗语',
          { study: 1, cash: 0, mind: 6 },
          '你把篮筐叫作月亮。下一季门票战，听懂暗语的人能先动半步。',
        ],
      }
    if (due('receiver', 21))
      return {
        id: 'receiver',
        face: 'rival',
        title: '来电显示，五年后的你',
        text:
          (picked('broadcast') ? '付费频道忽然免费了。' : '“今晚没有月亮。”暗语对上了。') +
          '电话那头说，他正给最后一次错失冠军的自己解说。录音里，所有观众都在喊你的名字，只有路野在喊停。',
        left: [
          '问路野为什么',
          { rival: 12, mind: -4 },
          '路野听了一夜。他说，那是膝盖撑不住时你们约好的停球信号。',
        ],
        right: [
          '把录音倒过来听',
          { study: 2, coach: -3 },
          '人群的喊声里藏着另一个名字。那是一个从没出过场的替补。',
        ],
      }
    if (due('deadAir', 37))
      return {
        id: 'deadAir',
        face: 'coach',
        title: '解说席空了',
        text:
          (picked('receiver') ? '路野把暂停牌塞到你手里。' : '板凳末端的新人认出了自己的声音。') +
          '你发现未来那个解说员正是自己。留给你一整季的直播，和一个必须亲口宣布的退场时刻。',
        left: [
          '轮休，坐上解说席',
          { role: -9, health: 18, study: 1 },
          '你第一次从高处看队友怎么跑空。这一季剩下的分球更稳。',
        ],
        right: [
          '让新人接班',
          { teamplay: 2, fame: 6 },
          '每次你准备强突，他都先喊一声“掩护”。这季剩下的突破更稳。',
        ],
      }
    if (due('lastCall', 52))
      return {
        id: 'lastCall',
        face: 'street',
        title: '请给这一生收个尾',
        text:
          (first ? '当年没念完的名单翻到了背面。' : '路野把没有电源的收音机放在你脚边。') +
          '第一行写着你，第二行写着“听众”。直播还有最后一个空格。',
        left: [
          '留给全队接话',
          { teamplay: 2, mind: 6 },
          '板凳席挤到麦克风前。最后一战分球时，他们会一起喊出空位。',
        ],
        right: [
          '自己喊出绝杀',
          { fame: 9, mind: -4 },
          '你终于听懂第一天那句播报。最后一战远投时，你知道该在哪个字落地前出手。',
        ],
      }
  } else {
    if (due('mirrorStep', 5))
      return {
        id: 'mirrorStep',
        face: 'night',
        title: '镜子只肯教一招',
        text:
          (first ? '工资单下面有一行小字，合约只到门票战。' : '穿走你旧鞋的人敲响更衣室的镜子。') +
          '影子一手指篮下，一手指远处。你选一招，他会带走另外一招。',
        left: [
          '留下第一步',
          { health: -3, training: 1 },
          '两双脚重新合上。门票战突破有利，影子带走了你的投篮。',
        ],
        right: [
          '拿回投篮手',
          { skill: 1, study: 1 },
          '指尖重新有了球的重量。门票战远投有利，影子带走了你的第一步。',
        ],
      }
    if (due('reverse', 12))
      return {
        id: 'reverse',
        face: 'rival',
        title: '路野带着你的弱点来了',
        text:
          '路野昨晚跟另一个你练了一整宿。' +
          (picked('mirrorStep') ? '那个家伙只会远投。' : '那个家伙一步就过了我。') +
          '他现在要把防守报告交给对手。',
        left: [
          '让他交出去',
          { rival: 6, rebellion: 1 },
          '报告里写的全是影子的习惯。下次门票战，你留下的那招反而更难防。',
        ],
        right: [
          '买下训练笔记',
          { mind: 8, study: 2 },
          '你用一周替补训练换回笔记。下一场门票战，分球时能看清夹击外的人。',
        ],
      }
    if (due('doublePay', 24))
      return {
        id: 'doublePay',
        face: 'agent',
        title: '联盟只认一个工资账户',
        text:
          (first ? '那张对半开的工资单终于被人看懂了。' : '影子拿着你第一次签到时的笔迹来讨薪。') +
          '他没要钱，只想让自己的名字出现在技术统计里一次。',
        left: [
          '把一次助攻给他',
          { fame: -4, mind: 9, teamplay: 2 },
          '统计表闪了一下。影子第一次在你起跳前伸手护住了你的膝盖。',
        ],
        right: [
          '让他自己去挣',
          { role: 9, rival: -5 },
          '影子去练防守。你每次运球，都多听见半拍脚步。',
        ],
      }
    if (due('blackout', 39))
      return {
        id: 'blackout',
        face: 'night',
        title: '停电时，只有他看得见球',
        text:
          (picked('doublePay')
            ? '他还记得那次助攻，隔着黑暗把球递给你。'
            : '他终于断下你的运球，黑暗里传来一声笑。') + '电工只剩一只灯泡，照亮篮筐还是脚下？',
        left: ['照篮筐', { training: 1, health: -4 }, '你学会只靠声音找掩护。这季剩下的远投更稳。'],
        right: ['照两双脚', { teamplay: 1, mind: 6 }, '你终于看清他的反跑。这季剩下的分球更稳。'],
      }
    if (due('shadowEnd', 51))
      return {
        id: 'shadowEnd',
        face: 'team',
        title: '合影那天，多了一个人',
        text:
          '快门按下去，影子第一次有了脸。' +
          (picked('doublePay') ? '他手里攥着那页技术统计。' : '他的球衣背后印着“抢断”。') +
          '他问，最后一战结束以后，能不能有自己的名字？',
        left: [
          '给他自己的号码',
          { fame: -3, mind: 10 },
          '合影里多出一件零号球衣。最后一战，分球时他会替你挡住追兵。',
        ],
        right: [
          '带着他一起上场',
          { role: 7, training: 1 },
          '两双脚踩上同一块地板。最后一战的远投，你们会一起抬手。',
        ],
      }
  }
}
export function routePlan(s: Life) {
  const path = route(s.start)
  if (path === 'open' || path === 'ticket') return
  const radio = path === 'radio'
  const moves = actions(s)
  const pick = (id: string) => moves[s.seen.indexOf(id)] === 'left'
  const move = pick(radio ? 'frequency' : 'mirrorStep') ? 'drive' : radio ? 'dish' : 'long'
  const tag = radio ? '午夜电台' : '影子训练'
  if (s.turn === 7) return { tag, move, bonus: 0.13 }
  if (s.turn === 19) {
    if (radio && pick('broadcast')) return { tag: '对手买了直播', move, bonus: -0.09 }
    return { tag, move: !radio && !pick('reverse') ? 'dish' : move, bonus: 0.1 }
  }
  if (s.turn >= 39 && s.turn < 48 && s.seen.includes(radio ? 'deadAir' : 'blackout'))
    return {
      tag,
      move: radio ? (pick('deadAir') ? 'dish' : 'drive') : pick('blackout') ? 'long' : 'dish',
      bonus: 0.09,
    }
  if (s.turn === 59)
    return { tag, move: pick(radio ? 'lastCall' : 'shadowEnd') ? 'dish' : 'long', bonus: 0.14 }
}
export function routeEnding(s: Life) {
  if (s.log.at(-1)?.finish?.champion) {
    if (s.seen.includes('lastCall')) return '给自己解说夺冠的人'
    if (s.seen.includes('shadowEnd')) return '一个人的双人王朝'
  }
  return ''
}
