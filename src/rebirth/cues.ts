import type { Life } from './engine.ts'

export function cue(life: Life) {
  const line = life.log.at(-1)
  if (!line) return
  if (line.changes.includes('捧起冠军奖杯')) return 'crown'
  if (
    life.skills.some(
      (i) =>
        i >= 8 &&
        (line.result + line.changes.join('')).includes(
          i === 8 ? '领悟「节奏欺诈师」' : '领悟「全场火力」',
        ),
    )
  )
    return 'fusion'
  if (['interrupt', 'pact', 'heir', 'leave'].includes(life.card.id)) return 'flash'
}

// Short original filtered noise effects only. No samples or background track.
export function playCue(ctx: AudioContext, kind: NonNullable<ReturnType<typeof cue>>) {
  const seconds = kind === 'crown' ? 1.15 : kind === 'fusion' ? 0.55 : 0.3
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const start = ctx.currentTime,
    source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    volume = ctx.createGain()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(kind === 'flash' ? 3200 : 280, start)
  filter.frequency.exponentialRampToValueAtTime(
    kind === 'flash' ? 120 : kind === 'fusion' ? 4600 : 1250,
    start + seconds * 0.65,
  )
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(0.16, start + seconds * 0.17)
  volume.gain.exponentialRampToValueAtTime(0.001, start + seconds)
  source.connect(filter).connect(volume).connect(ctx.destination)
  source.start()
}
