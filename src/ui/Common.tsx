import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { fact } from '../game/nba.ts'
import { teams } from '../game/league.ts'
import { badge } from '../art/badges.ts'
import { harbor } from '../art/harbor.ts'
export const LeagueContext = createContext(teams)
export const useLeague = () => useContext(LeagueContext)
export function Emblem({ id, size = 44 }: { id: number; size?: number }) {
  const teams = useLeague()
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => badge(ref.current!.getContext('2d')!, teams[id]), [id, teams])
  return (
    <canvas
      className="emblem"
      aria-hidden
      ref={ref}
      width={36}
      height={36}
      style={{ width: size }}
    />
  )
}
export function Scene({ id }: { id: number }) {
  const teams = useLeague()
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => harbor(ref.current!.getContext('2d')!, teams[id]), [id, teams])
  return (
    <canvas
      className="scene"
      role="img"
      aria-label={teams[id].name + ' 球员与黄昏球场'}
      ref={ref}
      width={260}
      height={120}
    />
  )
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <div className="between">
        <h2>{title}</h2>
        <button className="icon" onClick={close} aria-label="关闭">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export function Heading({ children, overline }: { children: ReactNode; overline: string }) {
  return (
    <div className="heading">
      <div className="eyebrow">
        <i />
        {overline}
      </div>
      <h1>{children}</h1>
    </div>
  )
}
export function TeamName({ id }: { id: number }) {
  const teams = useLeague()
  return (
    <span className="row teamName">
      <Emblem id={id} size={28} />
      {teams[id].name}
    </span>
  )
}

declare const __LOCAL_PORTRAITS__: string[]
const localPortraits = new Map(
  __LOCAL_PORTRAITS__.map((file) => [file.slice(0, file.lastIndexOf('.')), file]),
)

export function Portrait({ p, color }: { p: import('../game/league.ts').Player; color: string }) {
  const [failed, setFailed] = useState<string>()
  if (p.uid.startsWith('nba')) {
    const file = localPortraits.get(fact(p)?.name ?? '') ?? localPortraits.get(p.name)
    if (file && file !== failed)
      return (
        <img
          src={'./portraits.local/' + encodeURIComponent(file)}
          alt={p.name + ' 的本地照片'}
          onError={() => setFailed(file)}
          width={64}
          height={68}
          style={{ objectFit: 'cover', objectPosition: '50% 20%', flexShrink: 0 }}
        />
      )
    return (
      <strong className="jersey" style={{ color }}>
        #{p.number}
      </strong>
    )
  }
  const skin = ['#efaa71', '#d78251', '#9d563a', '#713824'][p.skin]
  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      role="img"
      aria-label={p.name + ' 球员像素头像'}
      style={{ flexShrink: 0 }}
    >
      <rect width="32" height="32" fill="#242b39" />
      <path fill={color} d="M2 32v-6h4v-2h5v-2h10v2h5v2h4v6Z" />
      <path fill="#161728" d="M9 24h3v2h8v-2h3v3h-3v2h-8v-2H9Z" />
      <path fill={skin} d="M9 7h14v6h2v4h-2v3h-3v5h-8v-5H9v-3H7v-4h2Z" />
      <path fill="#341c29" opacity=".33" d="M20 8h3v11h-3v2h-8v-2h7v-2h1Z" />
      <path
        fill="#121523"
        d={
          [
            'M8 13V6h2V4h12v2h2v7h-2V9H10v4Z',
            'M7 13V6h2V3h3V2h7v1h4v2h2v7h-4V9h-4v1h-5V9h-2v4Z',
            'M9 11V7h2V5h10v2h2v4h-1V8H10v3Z',
          ][p.hair]
        }
      />
      <path fill="#181622" d="M11 12h4v1h-4Zm7 0h3v1h-3Zm-6 2h2v2h-2Zm6 0h2v2h-2Zm-4 4h4v1h-4Z" />
      <path stroke="#fff3d5" fill="none" d="M6 25v7m20-7v7" />
    </svg>
  )
}
