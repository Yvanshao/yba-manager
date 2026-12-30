import test from 'node:test'
import assert from 'node:assert/strict'
import { birth, step, autoChoice, gameContext, blocked, type Life } from '../src/rebirth/engine.ts'
import { album, moment, outcome, sceneFor } from '../src/rebirth/stills.ts'
import { record, restore } from '../src/rebirth/save.ts'

function start(seed: number, story?: 2 | 3) {
  return birth({ seed, story, name: '球员', era: seed % 4, origin: -1, system: -1 })
}
test('opening photo follows the choice, skill draws and free actions do not forge a scene', () => {
  const s = start(2, 3)
  assert.equal(sceneFor(s), 'tunnel')
  const draw = step(s, 'draw')
  assert.equal(album(draw).length, 0)
  assert.equal(album(step(draw, 'rest')).length, 0)
  assert.equal(album(step(draw, 'right'))[0].plate, 'ticket')
  assert.equal(album(step(draw, 'left'))[0].plate, 'duel')
  const next = step(step(draw, 'right'), 'left')
  assert.deepEqual(
    album(next).map((x) => x.plate),
    ['ticket', 'bus'],
  )
  assert.deepEqual(album(restore(record(next))), album(next))
})

test('each finish agrees with the actual shot, target, overtime, scoreboard and trophy across replay formats', () => {
  let shots = 0,
    cats = 0,
    crowns = 0,
    overtime = 0,
    missedThenWon = 0
  for (const story of [undefined, 2, 3] as const) {
    for (let i = 0; i < 32; i++) {
      let s: Life = start(i * 987673, story)
      while (!s.ending) {
        if (s.tickets) s = step(s, 'draw')
        const game = s.card.id === 'game'
        const act = game
          ? i % 2 === 0
            ? 'special'
            : autoChoice(s)
          : s.turn === 0
            ? 'right'
            : !blocked(s, 'left')
              ? 'left'
              : autoChoice(s)
        const next = step(s, act)
        const line = next.log.at(-1)!
        assert.equal(!!line.finish, game)
        if (line.finish) {
          const f = line.finish
          const plate = moment(next, next.log.length - 1)
          assert.ok(line.result.includes(f.score.join('比')))
          assert.equal(f.score[0] > f.score[1], next.wins > s.wins)
          assert.equal(f.hit, line.result.includes('命中！'))
          assert.equal(f.champion, next.titles > s.titles)
          assert.equal(f.overtime, line.result.includes('打进加时'))
          assert.equal(f.target, act === 'special' ? gameContext(s).teammate : undefined)
          if (f.champion) {
            assert.equal(plate, 'crown')
            crowns++
          } else if (f.target === '大橘') {
            assert.equal(plate, 'cat')
            cats++
          } else assert.equal(plate, f.hit ? 'swish' : 'miss')
          if (f.overtime) overtime++
          if (!f.hit && next.wins > s.wins) {
            assert.match(outcome(f), /偏出 · 加时 · 胜/)
            missedThenWon++
          }
          shots++
        }
        s = next
      }
      const book = album(s)
      assert.equal(
        book.filter((x) => x.line.finish).length,
        s.seen.filter((id) => id === 'game').length,
      )
      assert.deepEqual(album(restore(record(s))), book)
      assert.equal(new Set(book.map((x) => Math.floor(x.line.turn / 12))).size, 5)
      assert.deepEqual(Object.keys(record(s)).sort(), ['moves', 'start'])
    }
  }
  assert.ok(cats && crowns && overtime && missedThenWon)
  console.log('Album audit', { shots, cats, crowns, overtime, missedThenWon })
})
