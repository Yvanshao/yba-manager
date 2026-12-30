import type { Life } from './engine.ts'
import type { Card } from './cards.ts'

// On a replay, use consequences of the player's own box scores before
// bringing back a day-to-day scene they have read in their previous life.
export function aftermath(s: Life): Card | undefined {
  if (!s.start.previous) return
  const games = s.log.filter((l) => l.finish)
  const last = games.at(-1)?.finish
  if (!last) return
  const fresh = (id: string) => !s.seen.includes(id) && !s.start.previous?.includes(id)
  const score = last.score.join('∶')
  const won = last.score[0] > last.score[1]
  const target = last.target
  const foe = last.matchup?.opponent ?? '对面'
  if (last.champion && fresh('ringSize'))
    return {
      id: 'ringSize',
      face: 'agent',
      title: '那枚戒指刻谁的名字',
      text:
        score +
        '。更衣室只剩下那位陪你练了半季、却没能登记上场的陪练。他拿一根细线，量了量自己的无名指。',
      left: [
        '订一枚同款送他',
        { cash: -Math.min(s.v.cash, 6), coach: 7, teamplay: 2 },
        '第二天你发现他戴在了哨子上。新一轮试训，他来替你挑陪练。',
      ],
      right: [
        '让他参加试训',
        { role: -6, training: 1, mind: 6 },
        '他赢走了你一部分上场时间。第一次轮换时，他伸手把你从地上拉了起来。',
      ],
    }
  if (!last.champion && last.matchup?.final && fresh('confetti'))
    return {
      id: 'confetti',
      face: 'night',
      title: '没能落下的彩带',
      text:
        '输给' +
        foe +
        '之后，场工拆下你们那一侧的礼炮。里面印着“' +
        s.start.name +
        '，总冠军”。他问能不能拿去给女儿过生日。',
      left: [
        '在背面写上比分',
        { mind: 8, study: 1 },
        '你写下' + score + '。小姑娘说，记住这两个数，下次考过它就好了。',
      ],
      right: [
        '带回去贴在篮筐上',
        { training: 2, health: -6 },
        '以后每投进一次，最后两个字都会抖一下。你练到手指发麻才回家。',
      ],
    }
  if (last.overtime && fresh('laundry'))
    return {
      id: 'laundry',
      face: 'team',
      title: '加时费，按心跳结算',
      text:
        '打到' +
        score +
        '，队医才帮你摘掉脉搏带。替补席上有个人的心跳比你还快，大橘说是它，队医说猫不在报销范围。',
      left: [
        '陪它慢跑放松',
        { health: 12, mascot: 8, training: 1 },
        '它终于承认，每次加时它都在头套里偷偷替你做罚球动作。',
      ],
      right: [
        '跟队医看曲线',
        { study: 2, coach: 5 },
        '峰值出现在你接球之前。下一次训练，教练先让全队练接球前的呼吸。',
      ],
    }
  if (target && fresh('credit'))
    return {
      id: 'credit',
      face: 'team',
      title: last.hit ? '照片里只有终结者' : '传出去的责任',
      text:
        target +
        (last.hit
          ? '收到一张定格在出手瞬间的照片。你的手只剩画面边缘的一截。'
          : '在更衣室门口等你。他把最后一球没进的责任全揽了下来。') +
        '记者把笔递给了你。',
      left: [
        '写下两个人的名字',
        { teamplay: 2, mind: 5 },
        '第三个人把掩护者也补了上去。纸上最后写满了五个人。',
      ],
      right: [
        '画出传球路线',
        { study: 2, fame: 4 },
        '报纸把你画的箭头印成了头版。孩子们在街上争着扮演传球的人。',
      ],
    }
  if (last.play === 'long' && fresh('chalkMark'))
    return {
      id: 'chalkMark',
      face: 'street',
      title: '鞋底大小的一块地板',
      text:
        '上一场的远投' +
        (last.hit ? '进了' : '偏了') +
        '。球馆翻新，木匠把你起跳的那块地板送了过来。脚印旁边还有一只更小的鞋印。',
      left: [
        '问跑腿的孩子',
        { mind: 7, teamplay: 1 },
        '他每晚都在学你的出手。你教他先把球传出去，再跑回那块地板。',
      ],
      right: [
        '拍卖地板',
        { cash: 11, fame: -3 },
        '一位球迷买下它，又给球馆装了块能写名字的地砖。你的名字排到了第二行。',
      ],
    }
  if (!won && !last.hit && fresh('silentCut'))
    return {
      id: 'silentCut',
      face: 'night',
      title: '这一球，关掉声音看',
      text:
        '你把输给' +
        foe +
        '的最后一攻看了十三遍。第十四遍，路野按掉声音。你终于看见弱侧有只手在招。',
      left: [
        '给那人打电话',
        { teamplay: 2, rival: 5 },
        '他接起来就说，明天还是那个点，我再跑一次。',
      ],
      right: [
        '请路野演一遍防守',
        { training: 2, health: -5, skill: 2 },
        '练到天亮他才松口，防你的时候，最怕你突然停下。',
      ],
    }
  if (won && last.play === 'drive' && fresh('shoePrint'))
    return {
      id: 'shoePrint',
      face: 'rival',
      title: '对面只寄来一只鞋',
      text: foe + '把上一场被你过掉的防守人那只鞋寄给了你。鞋底写着“第一步从哪儿开始？”',
      left: [
        '签在鞋跟',
        { fame: 8, rebellion: 1 },
        '第二天训练馆里清一色的人都在练后撤。你悄悄把球收到了另一边。',
      ],
      right: [
        '把示范寄回去',
        { study: 1, coach: -4, rival: 9 },
        '路野替你画了三个角度。你们意外弄明白了自己的启动习惯。',
      ],
    }
  const passes = games.filter((l) => l.finish!.play === 'dish')
  if (passes.length >= 3 && fresh('emptyAssist'))
    return {
      id: 'emptyAssist',
      face: 'coach',
      title: '把助攻也算给倒数第二个人',
      text:
        '你已在关键时刻分球 ' +
        passes.length +
        ' 次。队内训练开始给助攻之前那次传球记分。第一名竟然是负责发球的助教。',
      left: [
        '跟助教学发球',
        { study: 1, teamplay: 1, skill: 2 },
        '他把球擦干，教你从接球人的视角去看指尖。',
      ],
      right: [
        '让大家轮流发',
        { role: -3, coach: 9, mind: 7 },
        '中锋第一轮就发现了你的盲区，练习赛最后一次进攻走了那条线。',
      ],
    }
  if (s.titles >= 2 && fresh('cupDent'))
    return {
      id: 'cupDent',
      face: 'mascot',
      title: '冠军奖杯叠不起来',
      text:
        '大橘想把你的 ' +
        s.titles +
        ' 座奖杯叠成一座更高的，结果旧奖杯上磕出了一个坑。它把头套摘了下来，等着挨骂。',
      left: ['给凹痕挂牌', { mascot: 14, mind: 7 }, '铭牌上写着“此处曾试图超越上一年的自己”。'],
      right: [
        '拿它当训练靶',
        { skill: 2, training: 1, mascot: -4 },
        '一整晚，传球必须打中凹痕。第二天连老教练都来排队。',
      ],
    }
  if (s.v.role >= 65 && fresh('nameplate'))
    return {
      id: 'nameplate',
      face: 'team',
      title: '更衣柜开始收租',
      text: '新人把名字写在纸条上贴到你柜门边。上面写着，每天借你十分钟，五年后连本带利还你。',
      left: [
        '签下这笔长约',
        { role: -4, teamplay: 2, coach: 7 },
        '你让出十分钟战术课。新人第一次开口，就说出了你一直不敢说的轮换问题。',
      ],
      right: [
        '让他现在就还',
        { training: 1, skill: 2, health: -3 },
        '他当了十分钟陪练，一共断你三次球。你提议再练十分钟。',
      ],
    }
  if (games.length >= 6 && fresh('scoreboard'))
    return {
      id: 'scoreboard',
      face: 'street',
      title: '记分牌只有你这一栏',
      text:
        '旧街区给你做了一块私人记分牌。' +
        s.wins +
        ' 胜，' +
        (games.length - s.wins) +
        ' 负。有人觉得那一排输球的数字该擦掉。',
      left: [
        '留下每一场败仗',
        { mind: 8, study: 1 },
        '你在每个数字下面留了写字的空位。第二天那里全是孩子们画的战术。',
      ],
      right: [
        '改成社区挑战榜',
        { fame: 7, training: 1 },
        '第一位挑战者是当年的门卫。他一眼就看穿了你的假动作。',
      ],
    }
}
