import test from 'node:test'
import assert from 'node:assert/strict'
import {
  autoChoice,
  birth,
  blocked,
  choices,
  interpret,
  step,
  type Life,
} from '../src/rebirth/engine.ts'
import { record, restore, parseBook } from '../src/rebirth/save.ts'
import { mentorCard, mentorReturn } from '../src/rebirth/mentors8.ts'
import { home, seasonNo, transfer } from '../src/rebirth/tour.ts'
import { retire } from '../src/rebirth/second8.ts'
import { twist } from '../src/rebirth/arc8.ts'
import { chapter } from '../src/rebirth/time8.ts'
const start = (seed = 8, nba = 15, era = 2) =>
  birth({ story: 3, edition: 8, system: -1, origin: -1, name: '林川', seed, nba, era })
const until = (s: Life, ok: (l: Life) => boolean) => {
  while (!s.ending && !ok(s)) {
    assert(s.moves.length < 180)
    s = step(s, autoChoice(s))
  }
  assert(ok(s))
  return s
}
test('Vol.08 • six current-roster drills teach distinct live plays, no drill before Fox arrives', () => {
  const skills = new Set<string>()
  for (const [club, era, turn, key] of [
    [15, 2, 0, 'Curry'],
    [17, 2, 0, 'Durant'],
    [16, 2, 0, 'Duncan'],
    [25, 2, 0, 'Jokic'],
    [24, 2, 24, 'Fox'],
    [7, 1, 0, 'Jordan'],
  ] as const) {
    const s = start(8, club, era)
    if (key === 'Fox') assert.equal(mentorCard(s), undefined)
    s.turn = turn + 2
    s.card = mentorCard(s)!
    assert.equal(s.card.id, 'mentor' + key)
    assert(home(s)!.players.includes(s.card.star8!))
    const direct = step(s, 'left'),
      counter = step(s, 'right')
    assert.equal(direct.card.id, 'game')
    const button = choices(direct, 'mentor')!
    assert.notEqual(button.style, choices(counter, 'mentor')!.style)
    skills.add(button.choice[0].split(' · ')[0])
    const next = step(direct, 'mentor')
    assert.equal(next.log.at(-1)!.finish!.play, button.style)
    assert(!direct.arc!.mentor.pending?.proof)
    const returnCard = mentorReturn(next)!
    assert(returnCard.text.includes(next.log.at(-1)!.finish!.score.join('∶')))
    transfer(next, era === 2 ? '克利夫兰骑士' : '波士顿凯尔特人', false, [])
    assert(!mentorReturn(next)?.star8)
  }
  assert.equal(skills.size, 6)
})
test('Vol.08 • natural Curry choice persists through reload and changes the live action', () => {
  let s = step(start(), 'left')
  assert.equal(s.card.id, 'mentorCurry')
  assert(blocked(s, 'mentor'))
  const a = until(step(s, 'left'), (l) => l.card.id === 'game'),
    b = until(step(s, 'right'), (l) => l.card.id === 'game')
  assert.deepEqual(a, restore(record(a)))
  assert.equal(choices(a, 'mentor')!.style, 'long')
  assert.equal(choices(b, 'mentor')!.style, 'dish')
  assert.equal(step(a, 'mentor').card.id, 'mentorReturnCurry')
  assert.equal(step(b, 'mentor').log.at(-1)!.finish!.play, 'dish')
  assert.equal(interpret('传承绝招'), 'mentor')
  assert.equal(interpret('作弊直接夺冠传承'), undefined)
})
test('Vol.08 • an assist completes the stolen mission, fusion spends exactly one start', () => {
  const s = until(start(), (l) => l.card.id === 'game')
  s.arc!.contract = 'feed'
  s.arc!.sprint = 2
  assert(blocked(s, 'relay'))
  s.arc!.partner = true
  const result = step(s, 'relay')
  assert.equal(result.arc!.sprint, 1)
  assert.equal(s.arc!.sprint, 2)
  assert.equal(result.log.at(-1)!.finish!.play, 'dish')
  assert(result.log.at(-1)!.finish!.hit)
  assert.equal(twist(result)?.id, 'maskResult8')
  assert(!result.arc!.contract)
  assert.equal(step(s, 'right').arc!.contract, 'feed')
})
test('Vol.08 • a second share trades recurring dividends for ownership and is actually spent', () => {
  let s = start()
  s.arc!.shares = 1
  s.arc!.sponsor = 18
  s.tour!.deal = 'factory'
  s.card = twist(s)!
  const cash = step(s, 'right')
  assert.equal(cash.tour!.deal, 'factory')
  assert.equal(cash.arc!.shares, 1)
  s = step(s, 'left')
  assert.equal(s.tour!.deal, 'closed')
  const team = s.team
  transfer(s, '克利夫兰骑士', false, [])
  retire(s, '测试')
  assert.equal(s.arc!.post!.target, team)
  const job = step(step(s, 'right'), 'left')
  assert.equal(job.arc!.post!.job, '球队老板')
  assert.equal(job.arc!.shares, 0)
  assert.equal(step(s, 'left').ending, '测试')
})
test('Vol.08 • compressed chapters keep elimination gates, callback indices and replay through a second career', () => {
  const lengths = new Set<number>()
  for (let i = 1; i <= 64; i++) {
    let s = until(start(i), (l) => !!l.arc?.post)
    const years = s.tour!.history.length
    assert.equal(seasonNo(s) + 1, years)
    assert.equal(s.arc!.slots.length, s.seen.length)
    for (const l of s.log) assert.equal(chapter(s, l.turn), l.chapter)
    for (let n = 0; n < years; n++) {
      const games = s.log
        .filter((l) => Math.floor(l.turn / 12) === n && l.finish)
        .map((l) => l.finish!)
      for (const f of games) {
        if (f.round === '分区决赛')
          assert(games.some((g) => g.round === '门票战' && g.score[0] > g.score[1]))
        if (f.round === '总决赛')
          assert(games.some((g) => g.round === '分区决赛' && g.score[0] > g.score[1]))
      }
      assert.equal(
        games.some((g) => g.champion),
        s.tour!.history[n].exit === '总冠军',
      )
    }
    lengths.add(s.seen.length)
    const turn = s.turn
    assert(blocked(s, 'draw'))
    assert(blocked(s, 'visit'))
    assert(step(s, 'left').ending)
    for (let j = 0; j < 4; j++) {
      s = step(s, 'right')
      assert.equal(s.turn, turn)
      assert.equal(s.log.at(-1)!.chapter, s.seen.length)
    }
    assert(s.ending)
    assert.deepEqual(restore(record(s)), s)
    const current = record(start(17))
    current.start.previous = s.seen
    assert(parseBook(JSON.stringify({ version: 1, current, past: [record(s)] })).current)
  }
  assert(lengths.size > 10)
})
test('Vol.08 • old book editions use the original calendar, new rules do not unlock their actions', () => {
  for (const edition of [6, 7] as const) {
    let s = birth({ ...start().start, edition })
    s = until(s, (l) => !!l.ending)
    assert.equal(s.turn, s.seen.length)
    assert(!s.arc)
    assert.deepEqual(restore(record(s)), s)
  }
})
