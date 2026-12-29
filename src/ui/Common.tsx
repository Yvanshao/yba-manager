import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { teams } from '../game/league.ts'
import { badge } from '../art/badges.ts'
import { harbor } from '../art/harbor.ts'
export function Emblem({ id, size = 44 }: { id: number; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => badge(ref.current!.getContext('2d')!, teams[id]), [id])
  return (
    <canvas className="emblem" aria-hidden ref={ref} width={36} height={36} style={{ width: size }} />
  )
}
export function Scene({ id }: { id: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => harbor(ref.current!.getContext('2d')!, teams[id]), [id])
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
  return (
    <span className="row teamName">
      <Emblem id={id} size={28} />
      {teams[id].name}
    </span>
  )
}
