import { useEffect, useState } from 'react'
import type { Life } from './engine.ts'
import { fixture, seasonNo } from './tour.ts'
import { seasonIndex } from './nba.ts'
import './frames.css'

export const scenes = {
  court0: '训练馆 · 跳投练习',
  court1: '木顶球馆 · 封闭训练',
  court2: '午后 · 空场',
  locker1: '更衣室 · 赛前',
  locker2: '更衣室 · 储物柜',
  arena1: '比赛日 · 满场观众',
  street0: '街头球场 · 黄昏',
  street1: '街头球场 · 篮板',
  ball1: '训练室 · 球影',
}
type Photo = keyof typeof scenes
const mobile = '(max-width: 540px)'
const path = (kind: Photo, small: boolean) =>
  './frames/' + (small ? 'small/' : 'wide/') + kind + '.webp'

function matchPhoto(era: number, turn: number): Photo {
  if (era === 0) return turn % 12 === 3 ? 'court1' : turn % 12 === 7 ? 'court2' : 'arena1'
  return turn % 12 === 7 && turn < 36 ? 'court0' : 'arena1'
}

// Warm only the scheduled match, never guess which story a player will pick.
export function useMatchPhoto(s: Life) {
  useEffect(() => {
    if (
      s.era === 3 ||
      !!s.arc?.post ||
      (s.tour ? !fixture({ ...s, turn: s.turn + 1 }) || s.tour.rehab : s.turn % 4 !== 2) ||
      (s.turn === 30 && s.flags.includes('leave'))
    )
      return
    const linkInfo = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection
    if (linkInfo?.saveData || linkInfo?.effectiveType?.includes('2g')) return
    const next = matchPhoto(s.era, s.turn + 1)
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    link.type = 'image/webp'
    link.fetchPriority = 'low'
    link.href = path(next, window.matchMedia(mobile).matches)
    document.head.append(link)
    return () => link.remove()
  }, [s.era, s.turn, s.flags])
}

function PhotoFile({ kind }: { kind: Photo }) {
  const [fallback, retry] = useState(false)
  return (
    <picture>
      {!fallback && (
        <>
          <source type="image/webp" media={mobile} srcSet={path(kind, true)} />
          <source type="image/webp" srcSet={path(kind, false)} />
        </>
      )}
      <img
        alt={scenes[kind] + '，氛围配图'}
        src={'./frames/' + kind + '.jpg'}
        width={800}
        height={450}
        draggable={false}
        decoding="async"
        fetchPriority="high"
        onError={(e) => {
          if (!fallback) retry(true)
          else e.currentTarget.style.visibility = 'hidden'
        }}
      />
    </picture>
  )
}

export function frame(s: Life): keyof typeof scenes | 'signal' | undefined {
  const { id, face } = s.card
  if (
    [
      'portal8',
      'rewind8',
      'receipt8',
      'turnstile7',
      'askmeteor',
      'endmeteor',
      'askforge',
      'endforge',
      'asksystem',
      'endsystem',
      'pact',
      'invoice',
      'interrupt',
      'shadow',
      'shadowEnd',
      'radioDay',
      'gravity',
      'glitch',
      'verdict',
      'blackout',
    ].includes(id)
  )
    return 'signal'
  if (
    s.era === 3 ||
    [
      'start',
      'ticket',
      'contract',
      'presscat',
      'deadline',
      'kiosk',
      'back',
      'chair',
      'heir',
      'seat',
      'rematch',
      'board',
      'lesson',
    ].includes(id)
  )
    return
  const alt = (s.turn + s.start.seed) % 2
  if (id === 'second8') return 'locker1'
  if (id === 'echo8') return s.arc?.post?.ally ? 'court1' : 'street0'
  if (id === 'game') return matchPhoto(s.era, s.turn)
  if (id === 'nbaStar' || id.endsWith('star'))
    return (['court1', 'court2', 'court0'] as const)[s.era]
  if (face === 'coach' || id.endsWith('rehab') || id.endsWith('bench'))
    return s.era === 0 || (s.era === 1 && alt) ? 'locker2' : 'locker1'
  if (face === 'street') return alt ? 'street0' : 'street1'
  if (face === 'team') return (['court1', 'court2', 'court0'] as const)[(s.era + alt) % 3]
  if (face === 'agent' || face === 'night' || face === 'rival')
    return alt ? 'ball1' : face === 'rival' ? 'court1' : 'locker2'
}
export function FieldPhoto({ s, kind }: { s: Life; kind: NonNullable<ReturnType<typeof frame>> }) {
  const y = [1964, 1986, 2016, 2048][s.era] + (s.tour ? seasonNo(s) : seasonIndex(s))
  if (kind === 'signal')
    return (
      <div className="rbTimeSlip">
        <svg viewBox="0 0 480 270" role="img" aria-label="时间异常，篮球切开了计时器">
          <g transform="translate(240 136) rotate(-16)" fill="none">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                rx={128 + i * 11}
                ry={24 + i * 3}
                transform={'rotate(' + i * 13 + ')'}
                stroke={i % 3 === 0 ? '#f37b4e' : '#59cdd0'}
                opacity={1 - i * 0.065}
              />
            ))}
            <circle r="76" fill="#e65c34" stroke="#ffd686" strokeWidth="4" />
            <path
              d="M-76 0H76M0 -76V76M-45 -61Q22 0 -45 61M45 -61Q-22 0 45 61"
              stroke="#121b29"
              strokeWidth="5"
            />
            {Array.from({ length: 60 }, (_, i) => (
              <path
                key={i}
                transform={'rotate(' + i * 6 + ')'}
                d={i % 5 ? 'M0 88v5' : 'M0 83v16'}
                stroke="#fff1b5"
                strokeWidth={i % 5 ? 1 : 3}
              />
            ))}
          </g>
          <path d="M20 165L460 101" stroke="#ffebbc" strokeWidth="2" />
          <path d="M114 135L361 101V139L114 172Z" fill="#101c28" />
          <text
            x="240"
            y="144"
            fill="#ffe4a2"
            fontWeight="900"
            fontFamily="monospace"
            textAnchor="middle"
            fontSize="23"
            transform="rotate(-8 240 135)"
          >
            {s.card.id.endsWith('meteor')
              ? '00:00 + 01'
              : y + ' // ' + String(s.seen.length + 1).padStart(2, '0')}
          </text>
        </svg>
      </div>
    )
  return (
    <figure className="rbFrame" data-scene={kind} data-period={s.era}>
      <PhotoFile key={kind} kind={kind} />
      {s.card.id !== 'game' && (
        <figcaption>
          <strong>{y}</strong>　{scenes[kind]}　/　情境配图
        </figcaption>
      )}
    </figure>
  )
}
