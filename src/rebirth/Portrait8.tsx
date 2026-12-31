import { useState, type ReactNode } from 'react'
import type { Life } from './engine.ts'
import { matchupStar, opponent } from './nba.ts'
import { home } from './tour.ts'
import './portrait8.css'

const photos: Record<string, [string, string, string]> = {
  '斯蒂芬·库里': ['curry', '2016', '50% 44%'],
  '凯文·杜兰特': ['thunder', '2014', '50% 15%'],
  '尼古拉·约基奇': ['jokic', '2018', '50% 30%'],
  '史蒂夫·科尔': ['kerr', '2015', '50% 12%'],
  '蒂姆·邓肯': ['duncan', '2014', '50% 75%'],
  '迈克尔·乔丹': ['jordan', '1987', '50% 21%'],
  '达龙·福克斯': ['fox', '2016 · 肯塔基大学', '50% 8%'],
  '拉里·伯德': ['bird', '1985', '50% 12%'],
  魔术师约翰逊: ['magic', '约1987', '50% 10%'],
}
export function subject(s: Life) {
  if (!s.arc || s.arc.post || s.era === 3) return
  const h = home(s),
    c = s.card
  if (!h) return
  const defender =
    c.id === 'game' ? matchupStar(s, s.tour?.season.phase === '总决赛')?.name : undefined
  const opponentName =
    defender && photos[defender] && defender !== '达龙·福克斯' ? defender : undefined
  const name =
    (c.star8 && photos[c.star8] && c.star8 !== '达龙·福克斯'
      ? c.star8
      : (opponentName ?? c.star8)) ??
    (c.text.includes(h.coach) && photos[h.coach] ? h.coach : undefined) ??
    (['unit7', 'captain7', 'rehab7'].includes(c.id)
      ? [h.coach, ...h.players].find((n) => photos[n] && c.title.includes(n))
      : undefined)
  if (
    !name ||
    !(name === opponentName || h.players.includes(name) || h.coach === name) ||
    !photos[name]
  )
    return
  if (name === '达龙·福克斯' && !c.id.startsWith('mentorReturn')) return
  const team = opponentName === name ? opponent(s, s.tour?.season.phase === '总决赛') : s.team
  const [id, year, focus] =
    name === '凯文·杜兰特' && team.includes('勇士') ? ['warrior', '2019', '50% 17%'] : photos[name]
  return { name, id, year, focus }
}
const failed = new Set<string>()
export function Portrait8({ s, children }: { s: Life; children: ReactNode }) {
  const p = subject(s)
  const [error, fail] = useState('')
  const job = s.arc?.post?.job
  if (job && s.card.id === 'project8')
    return (
      <>
        {children}
        <div className="rbPass8">
          <small>YBA　/　第二人生</small>
          <strong>{job}</strong>
          <span>{job === '球队老板' ? s.arc!.post!.target : s.team}</span>
          <b>
            {s.start.name}　·　{s.titles} 冠
          </b>
        </div>
      </>
    )
  if (!p || error === p.id || failed.has(p.id)) return children
  const src = './people8/' + p.id + '.webp'
  return (
    <div className={'rbPerson' + (['bird', 'magic', 'fox'].includes(p.id) ? ' rbArchive' : '')}>
      <picture>
        {!['bird', 'magic', 'fox'].includes(p.id) && (
          <source media="(max-width: 540px)" srcSet={'./people8/small/' + p.id + '.webp'} />
        )}
        <img
          src={src}
          alt={p.name + ' · ' + p.year + ' 资料照片'}
          style={{ objectPosition: p.focus }}
          decoding="async"
          onError={() => {
            failed.add(p.id)
            fail(p.id)
          }}
        />
      </picture>
      <span>
        {p.name}　/　{p.year} 资料照
      </span>
    </div>
  )
}
