import { Portrait8 } from './Portrait8.tsx'
import { numberOf } from './time8.ts'
import { FieldPhoto, frame } from './FieldPhoto.tsx'
import { ReadPlay } from './ReadPlay.tsx'
import { useState } from 'react'
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import { Art } from './Art.tsx'
import { Print } from './Print.tsx'
import { album, labels, moment, outcome, sceneFor, type Plate } from './stills.ts'
import { eras, gameContext, type Life } from './engine.ts'

function Picture({ plate, s }: { plate: Plate; s: Life }) {
  if (plate === 'duel') return <Art scene="rival" era={s.era} />
  return <Print plate={plate} s={s} />
}
type Direction = 'left' | 'right' | 'special'
export function Scene({
  s,
  direction,
  diagram,
}: {
  s: Life
  direction?: Direction
  diagram: boolean
}) {
  const g = s.card.id === 'game' ? gameContext(s) : null
  const first = s.card.id === 'start'
  const plate = first && direction ? (direction === 'left' ? 'duel' : 'cat') : sceneFor(s)
  const pass = direction === 'special'
  const assist = g && pass
  const shot = frame(s)
  return (
    <div className="rbPhoto" data-side={direction}>
      {g && (diagram || (direction && (!assist || g.teammate !== '大橘'))) ? (
        <ReadPlay s={s} direction={direction} />
      ) : assist && g.teammate === '大橘' ? (
        <Print plate="cat" s={s} />
      ) : (
        <Portrait8 s={s}>
          {shot ? (
            <FieldPhoto kind={shot} s={s} />
          ) : plate ? (
            <Picture s={s} plate={plate} />
          ) : (
            <Art scene={s.card.face} era={s.era} />
          )}
        </Portrait8>
      )}
      {g && (
        <>
          <div className="rbClock">
            <b>
              {g.score} – {g.score + g.down}
            </b>
            <span>{g.defense}</span>
          </div>
          <div className="rbLens" key={direction}>
            <b>
              {pass
                ? g.teammate + ' · ' + (g.open ? '空位' : '被紧逼')
                : direction === 'left'
                  ? '攻筐 · 2 分'
                  : direction === 'right'
                    ? '远投 · ' + g.shot + ' 分'
                    : g.down
                      ? '落后 ' + g.down + ' 分'
                      : '平分'}
            </b>
            {direction && (
              <span>
                {(direction === 'left' ? 2 : g.shot) > g.down
                  ? g.down
                    ? '命中反超'
                    : '命中领先'
                  : (direction === 'left' ? 2 : g.shot) === g.down
                    ? '命中打平'
                    : '两分不够'}
                {pass ? ' · ' + g.shot + ' 分' : ''}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  )
}
function Shot({ s, item }: { s: Life; item: ReturnType<typeof album>[number] }) {
  const { plate, line } = item,
    game = line.finish
  return (
    <div className="rbPhoto rbStill" key={line.turn}>
      <Picture plate={plate} s={s} />
      <div className="rbStamp">
        {+eras[s.era][1] + Math.floor(line.turn / 12)}　/　
        {String(numberOf(s, line)).padStart(2, '0')}
      </div>
      <div className="rbStrip">
        <b>{game ? outcome(game) : labels[plate]}</b>
        <strong>{game ? game.score.join(' – ') : s.start.name}</strong>
      </div>
    </div>
  )
}

export function Highlight({ s }: { s: Life }) {
  const i = s.log.length - 1,
    plate = moment(s, i)
  return plate ? <Shot s={s} item={{ plate, line: s.log[i] }} /> : null
}
export function Gallery({ s }: { s: Life }) {
  const items = album(s)
  const [i, set] = useState(items.length - 1)
  if (!items.length) return null
  const current = items[i]
  return (
    <section className="rbGallery" aria-label="生涯相册">
      <div className="rbFilmHead">
        <span>
          <Camera size={16} /> 生涯相册
        </span>
        <button aria-label="上一张" disabled={i === 0} onClick={() => set(i - 1)}>
          <ChevronLeft size={19} />
        </button>
        <span>
          {i + 1} / {items.length}
        </span>
        <button aria-label="下一张" disabled={i === items.length - 1} onClick={() => set(i + 1)}>
          <ChevronRight size={19} />
        </button>
      </div>
      <div aria-live="polite">
        <Shot s={s} item={current} />
        <p>
          <b>
            {current.line.title}　/　{current.line.choice}
          </b>
          <br />
          {current.line.result}
        </p>
      </div>
      <div className="rbReel">
        {Array.from(
          { length: s.tour ? Math.floor(Math.max(0, s.turn - 1) / 12) + 1 : 5 },
          (_, year) => {
            const ix = items.findIndex((it) => Math.floor(it.line.turn / 12) === year)
            return ix < 0 ? null : (
              <button
                key={year}
                onClick={() => set(ix)}
                aria-pressed={Math.floor(current.line.turn / 12) === year}
              >
                第 {year + 1} 季
              </button>
            )
          },
        )}
      </div>
    </section>
  )
}
