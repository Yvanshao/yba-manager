import { choices } from './engine.ts'
import { arcPrize, newScene } from './arc8.ts'
import { mentorLabels } from './mentors8.ts'
import { numberOf } from './time8.ts'
import { useMatchPhoto } from './FieldPhoto.tsx'
import { clubProfile } from './clubs7.ts'
import { home as homeUnit, summary } from './tour.ts'
import { power, systems7, personal } from './rules7.ts'
import { intervention, interventions, playbook } from './odds.ts'
import { Bulletin, EraReport, LeagueBar, Meetings } from './EraReport.tsx'
import { clubs } from './seasons.ts'
import { nbaLife, guest, seasonIndex } from './nba.ts'
import { Scene, Highlight, Gallery } from './Gallery.tsx'
import { cue, playCue } from './cues.ts'
import {
  type Relic,
  identity,
  keepsakes,
  relics,
  facts,
  extra as unlock,
  forkCard,
  debt,
} from './forks.ts'
import { useState, useEffect, useRef } from 'react'
import {
  Volume2,
  VolumeX,
  Trophy,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Shuffle,
  Users,
  Activity,
  Orbit,
  ChevronsRight,
  Ticket,
  ChevronRight,
  Flame,
  History,
  Pause,
  Radio,
  Zap,
} from 'lucide-react'
import { Modal } from '../ui/Common.tsx'
import { Art } from './Art.tsx'
import {
  birth,
  step,
  blocked,
  people,
  eras,
  systems,
  origins,
  personLabel,
  talents,
  status,
  labels,
  length,
  year,
  interpret,
  goal,
  major,
  familiar,
  special,
  autoChoice,
  type Life,
  type Start,
  type Action,
} from './engine.ts'
import { bookKey, parseBook, remember, restore, type Book } from './save.ts'
import { scripted, threads, transition, world } from './director.ts'
import './rebirth.css'

function load(): Book | null {
  try {
    const data = localStorage.getItem(bookKey)
    return data === null ? { version: 1, past: [] } : parseBook(data)
  } catch {
    return null
  }
}
type Panel =
  | 'league'
  | 'after'
  | 'bind'
  | 'stats'
  | 'system'
  | 'journal'
  | 'network'
  | 'archive'
  | 'skill'
  | 'input'
  | 'guide'
  | 'restart'
  | null
type Show = (p: Panel) => void
function Setting({
  name,
  options,
  selected,
  change,
}: {
  name: string
  options: string[]
  selected: number
  change: (n: number) => void
}) {
  return (
    <label>
      {name}
      <select value={selected} onChange={(e) => change(+e.target.value)}>
        <option value={-1}>随机</option>
        {options.map((v, i) => (
          <option key={i} value={i}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )
}
function Legacy({
  options,
  value,
  choose,
}: {
  options: Relic[]
  value?: Relic
  choose: (k?: Relic) => void
}) {
  if (!options.length) return null
  return (
    <div className="rbHeir">
      <label>
        只带一件去下一世
        <select
          value={value ?? ''}
          onChange={(e) => choose((e.target.value as Relic) || undefined)}
        >
          <option value="">空手出发</option>
          {options.map((k) => (
            <option key={k} value={k}>
              {relics[k]}
            </option>
          ))}
        </select>
      </label>
      <small>只会改变一次相遇，不继承属性。</small>
    </div>
  )
}
function Landing({
  relic,
  choose,
  play,
  resume,
  book,
  show,
}: {
  relic?: Relic
  choose: (k?: Relic) => void
  play: (s: Start) => void
  resume: () => void
  book: Book | null
  show: Show
}) {
  const [era, age] = useState(2),
    [club, setClub] = useState(-1),
    [origin, setOrigin] = useState(-1),
    [system, setSystem] = useState(-1),
    [name, setName] = useState('')
  const latest = book?.past[0]
  const active = book?.current ? restore(book.current) : null
  const [custom, toggle] = useState(false)
  const squad = clubs[era] && club >= 0 ? clubProfile(era, club, 0) : undefined
  const visual = active?.era ?? (era < 0 ? 2 : era)
  return (
    <div className="rbLanding">
      <div className="rbCover" data-era={visual}>
        <div className="rbPrint">
          <span>YBA　/　命运特刊</span>
          <span>VOL. 08　✦　RE:BIRTH</span>
        </div>
        <div className="rbCoverTitle">
          无限重生<span>∞</span>
        </div>
        <Art scene="hero" era={visual} />
        <div className="rbMotto">你可以开挂，但命运永远不会按照剧本发展。</div>
      </div>
      <div className="rbLaunch" data-era={visual}>
        <div className="rbKicker">
          <Orbit size={18} /> {active ? '未完待续' : '篮球人生模拟'}　 /　
          {active ? 'RESUME' : 'NEW LIFE'}
        </div>
        {active ? (
          <>
            <h1>
              {active.start.name}
              {active.arc?.post ? '的第二人生' : '的第 ' + (year(active) + 1) + ' 季'}
            </h1>
            <p>
              {eras[active.era][0]}时代　·　{active.team}　·　{status(active)}
            </p>
            <Bulletin era={active.era} season={year(active)} />
            {active.era < 3 && !nbaLife(active) && (
              <small>这份旧档保留原创球队。下一世可进入 NBA 剧情。</small>
            )}
            <div className="rbResume">
              <b>
                第 {active.seen.length + 1} 幕　{active.card.title}
              </b>
              <p>{active.card.text}</p>
              {!active.arc && <small>本世沿用旧规则，下一世启用 Vol.08 传承与退役分岔。</small>}
            </div>
            <button className="rbMain" onClick={resume}>
              继续这一世 <ArrowRight />
            </button>
            <button className="rbLink" onClick={() => show('restart')}>
              放弃本世并重新开局
            </button>
          </>
        ) : (
          <>
            <h1>下一世，你是谁？</h1>
            <div className="rbYears" aria-label="选择年代">
              {[0, 1, 2, 3, -1].map((i) => (
                <button
                  key={i}
                  aria-pressed={i === era}
                  onClick={() => {
                    age(i)
                    setClub(-1)
                  }}
                >
                  {eras[i]?.[1] ?? '随机'}
                </button>
              ))}
            </div>
            <Bulletin era={era} />
            {era === 3 ? (
              <p>2048 · 原创未来联盟。越过最外圈，远投可以拿四分。</p>
            ) : era < 0 ? (
              <p>随机进入三个 NBA 年代或 2048 原创未来联盟。</p>
            ) : (
              <small className="rbNBAHint">
                {eras[era][2]}　/　动态生涯 · 球星互动与赛果为虚构
              </small>
            )}
            {latest && <small className="rbNBAHint">再活一世 · 新的开场与前世未见的故事优先</small>}
            <div className="rbFields">
              {clubs[era] && (
                <Setting name="NBA 主队" options={clubs[era]} selected={club} change={setClub} />
              )}
              {clubs[era] && club >= 0 && (
                <small className="rbNBAHint">
                  {squad &&
                    squad.goal +
                      ' · ' +
                      squad.coach +
                      ' / ' +
                      squad.scheme +
                      ' · ' +
                      squad.players.join('、')}
                </small>
              )}
              <label>
                姓名
                <input
                  value={name}
                  maxLength={12}
                  placeholder="留空随机取名"
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <button className="rbSwitch" onClick={() => toggle(!custom)} aria-expanded={custom}>
                <Shuffle size={17} />
                {custom ? '随机身份与系统' : '自选身份与系统'} <ChevronRight size={16} />
              </button>
              {custom && (
                <>
                  <Setting name="身份" options={origins} selected={origin} change={setOrigin} />
                  <Setting
                    name="系统"
                    options={systems.map((s) => s[0])}
                    selected={system}
                    change={setSystem}
                  />
                </>
              )}
            </div>
            {latest && (
              <Legacy value={relic} choose={choose} options={keepsakes(restore(latest))} />
            )}
            <button
              disabled={!book}
              className="rbMain"
              onClick={() => {
                const seed = crypto.getRandomValues(new Uint32Array(1))[0]
                play({
                  name: name.trim() || ['沈望', '洛一', '顾北', '乔星', '秦风', '江照'][seed % 6],
                  seed,
                  ...(latest ? { previous: restore(latest).seen } : {}),
                  era,
                  ...(era === 3 ? {} : { nba: club }),
                  origin: custom ? origin : -1,
                  system: custom ? system : -1,
                })
              }}
            >
              {era < 0 ? '抽取我的人生' : '开启这一世'} <ArrowRight />
            </button>
          </>
        )}
        <div className="rbSplit">
          <button onClick={() => show('guide')}>
            <BookOpen size={17} />
            玩法
          </button>
          <button onClick={() => show('archive')}>
            <History size={17} />
            往世档案 {book?.past.length ?? 0}
          </button>
        </div>
      </div>
    </div>
  )
}
function Reality({ s, show }: { s: Life; show: Show }) {
  return (
    <div className="rbReality">
      <div className="rbKicker">01 / 现实世界</div>
      <h2>{s.start.name}</h2>
      <div className="rbMeta">
        {s.age + year(s)} 岁 · {s.height} cm · {origins[s.origin]}
      </div>
      <p>
        {s.team}　/　{status(s)}
        {!s.arc?.post && identity(s) && <span className="rbCareer">{identity(s)}</span>}
      </p>
      {s.arc?.post ? (
        <div className="rbTeamBrief">
          <b>球员篇 · {s.arc.post.ending}</b>
          <small>
            {s.arc.post.friend} / {s.arc.post.target}
          </small>
        </div>
      ) : (
        s.tour && (
          <div className="rbTeamBrief">
            <b>
              第 {year(s) + 1} 季 · {summary(s)}
            </b>
            {homeUnit(s) && (
              <small>
                {homeUnit(s)!.coach} · {homeUnit(s)!.goal} / {homeUnit(s)!.scheme}
              </small>
            )}
            {s.tour.deal && (
              <small>
                场外 ·{' '}
                {
                  {
                    iron: '失手代言',
                    hearing: '联盟审查',
                    school: '投篮学校',
                    factory: '器材股东',
                    closed: '已解约',
                  }[s.tour.deal]
                }
              </small>
            )}
          </div>
        )
      )}
      {(['skill', 'health', 'mind', 'fame', 'role'] as const).map((k) => (
        <div className="rbValue" key={k}>
          <span>{labels[k]}</span>
          <div>
            <i style={{ width: s.v[k] + '%', background: s.v[k] < 25 ? '#ff785d' : undefined }} />
          </div>
          <b>{s.v[k]}</b>
        </div>
      ))}
      <div className="rbSplit">
        资金{' '}
        <b>
          {s.v.cash} 万{s.tour && s.v.cash === 100 ? '（已满）' : ''}
        </b>
      </div>
      <div className="rbSplit">
        关键战{' '}
        <b>
          {s.wins} 胜　{s.titles} 冠
        </b>
      </div>
      <button className="rbOutline" onClick={() => show('network')}>
        <Users size={17} />
        人物关系 <ChevronRight size={16} />
      </button>
      <button className="rbLink" onClick={() => show('journal')}>
        <History size={16} />
        记录与相册 · {s.achievements.length} 成就
      </button>
    </div>
  )
}
function System({ s, draw }: { s: Life; draw: () => void }) {
  const quit = s.flags.includes('quit')
  return (
    <div className="rbSystem" data-sys={s.system}>
      <div className="rbKicker">
        <Radio size={16} /> {quit ? '信号中断' : '02 / 已绑定'}　LV.{s.level}
      </div>
      <h2>{quit ? '系统已离职' : systems[s.system][0]}</h2>
      {!quit && !s.arc?.post && (
        <div className="rbQuest">
          <b>
            {systems[s.system][2]}　{s.progress}/{goal(s)}
          </b>
          <p>
            {s.tour
              ? systems7[s.system]
              : '每完成一次记一点。每六幕额外记一点。完成任务得一张技能券和一点命运。'}
          </p>
          {s.tour && (
            <small>
              补投 ×{s.tour.rewind}　
              {s.tour.bonus ? '复刻待用' : s.system === 1 ? '混沌 ' + s.tour.chaos + '/3' : ''}
            </small>
          )}
          <div>
            <i style={{ width: (100 * s.progress) / goal(s) + '%' }} />
          </div>
        </div>
      )}
      <div className="rbSplit">
        命运点 <b>✦ {s.focus}</b>
      </div>
      <button
        className="rbMain"
        disabled={!s.tickets || !!s.ending || !!s.arc?.post}
        onClick={draw}
      >
        <Ticket size={18} />
        {s.plot && s.skills.filter((i) => i < 8).length >= 5
          ? '转化为 2 命运点'
          : '抽取技能'}　× {s.tickets}
      </button>
      {s.arc && (
        <>
          <h3>{s.arc.post ? '退役资产' : '手记与奇遇'}</h3>
          <div className="rbTalents">
            {[...mentorLabels(s), ...arcPrize(s)].map((x) => (
              <div key={x}>
                <b>{x}</b>
              </div>
            ))}
            <div>
              <small>
                累计底薪 {s.arc.salary} 万 · 锅厂 {s.arc.sponsor} 万
              </small>
            </div>
          </div>
        </>
      )}
      <h3>已获得的能力</h3>
      <div className="rbTalents">
        {s.skills.map((i) => (
          <div key={i}>
            <b>
              {i >= 8 ? '✦ ' : ''}
              {talents[i][0]}
            </b>
            <small>{talents[i][1]}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
function Voices({ s }: { s: Life }) {
  const cast = world(s)
  const bond = s.story!.bond
  const ties = {
    stranger: '短约球员',
    promise: '约好两声暗号',
    sold: '目睹你卖掉跑法',
    partner: '随队搭档',
    opponent: '已转投' + cast.club,
  }
  return (
    <>
      <div className="rbNote">
        <b>
          {cast.mate} · {ties[bond]}
        </b>
        <p>{cast.bio}</p>
      </div>
      <div className="rbNote">
        <b>
          {cast.foe} · {cast.club}
        </b>
        <p>{cast.scout}</p>
      </div>
      <h3>他们记得</h3>
      {[...s.log]
        .reverse()
        .filter((l) => l.reaction)
        .map((l, i) => (
          <div key={i} className="rbNote">
            <small>
              第 {numberOf(s, l)} 幕 · {l.choice}
            </small>
            <p>{l.reaction}</p>
          </div>
        ))}
    </>
  )
}
function Network({ s }: { s: Life }) {
  return (
    <>
      {s.plot && (
        <div className="rbMatches">
          {s.tour && homeUnit(s) && (
            <>
              <h3>{s.team} · 队内关系</h3>
              <p>
                主教练 {homeUnit(s)!.coach}　/　{homeUnit(s)!.culture}。
                {homeUnit(s)!.parallel ? '平行续写。' : ''}
              </p>
              {homeUnit(s)!.players.map((n) => (
                <div key={n}>
                  {n}　{(s.tour!.trust[n] ?? 0) < 0 ? '队内竞争' : '默契'} {s.tour!.trust[n] ?? 0}
                </div>
              ))}
              {Object.keys(s.tour.trust)
                .filter((n) => !homeUnit(s)!.players.includes(n))
                .map((n) => (
                  <small key={n}>
                    昔日队友 · {n}　默契 {s.tour!.trust[n]}　
                  </small>
                ))}
            </>
          )}
          <h3>平行人生 · 关系与改写</h3>
          {Object.entries(s.plot.links).map(([n, k]) => (
            <div key={n}>
              {n} · {k === 1 ? '合作伙伴' : '长期对手'}
            </div>
          ))}
          {s.plot.future.map((x, i) => (
            <div key={i}>{x}</div>
          ))}
          {!s.plot.future.length && !Object.keys(s.plot.links).length && (
            <small>球星交往、提前发现新人和夺冠会在这里留下记录。</small>
          )}
        </div>
      )}
      <Meetings s={s} />
      {people.map((k, i) => (
        <div className="rbFriend" key={k}>
          <Art scene={k} era={s.era} />
          <div>
            <b>
              {personLabel(s, k)} · {['教练', '宿敌', '经纪人', '吉祥物'][i]}
            </b>
            　<small>信任 {s.v[k]}</small>
            <p>{s.memory[k]}</p>
          </div>
        </div>
      ))}
      {s.story && <Voices s={s} />}
    </>
  )
}
function Journal({ s }: { s: Life }) {
  return (
    <>
      <Gallery s={s} />
      {s.ending && s.era < 3 && <EraReport s={s} />}
      {s.story &&
        threads(s).map((t) => (
          <div className="rbThread" key={t}>
            未完 · {t}
          </div>
        ))}
      {s.achievements.length > 0 && <p className="rbAward">{s.achievements.join('　/　')}</p>}
      {s.log.length === 0 ? (
        <p>第一幕的决定还在你手里。</p>
      ) : (
        [...s.log].reverse().map((line, i) => (
          <div className="rbNote" key={i}>
            <b>
              {numberOf(s, line)}　{line.title} · {line.choice}
            </b>
            <p>{line.result}</p>
            {line.reaction && <p className="rbQuote">{line.reaction}</p>}
            <small>{line.changes.join('　')}</small>
          </div>
        ))
      )}
    </>
  )
}
function Conclusion({ s }: { s: Life }) {
  return (
    <div className="rbEnd">
      <div className="rbPrint">
        YBA　/　人生档案{' '}
        <span>
          {Number(eras[s.era][1])} — {Number(eras[s.era][1]) + year(s)}
        </span>
      </div>
      <Highlight s={s} />
      <h1>{s.ending}</h1>
      <b>
        {s.start.name}　/　{origins[s.origin]} → {status(s)}　/　{s.wins} 胜 {s.titles} 冠
      </b>
      <p>
        你在{eras[s.era][0]}时代醒来，以「{talents[s.skills[0]][0]}」起步。
        {s.flags.includes('defied') ? '你亲手撕掉了上一世的退役预告。' : ''}
        {s.flags.includes('benchBoss') ? '你在球员合同上加上了教练的职责。' : ''}
        {s.flags.includes('history') ? '你改写了运球的历史。' : ''}
        {s.flags.includes('quit') ? '你亲手批准了系统的辞职信。' : ''}
        {s.flags.includes('friends') ? '当年的宿敌成了最可靠的搭档。' : ''}
        {s.flags.includes('duo') ? '大橘的爪印和你的名字留在同一份合同上。' : ''}
        {s.achievements.includes('消失的四十七场')
          ? '那四十七份战报，只有你和' + world(s).foe + '读过。'
          : ''}
        {s.story?.bond === 'partner' && world(s).mate + '把那张末班车票带到了最后一季。'}
        {s.story?.bond === 'opponent' && world(s).mate + '在对面的球员通道朝你敲了两下。'}
        {s.flags.includes('mop') ? '你退场时，清洁工还用拖把比划着那半拍。' : ''}
        {s.flags.includes('lecture') ? '那堂空圈公开课，后来成了全队的必修课。' : ''}
        {s.start.story === 3 && (
          <>
            {s.seen.includes('radioDay')
              ? '你的名字留在午夜台的最后一段录音里。'
              : s.seen.includes('shadow')
                ? '那张合影里多出来的人，穿着你的旧鞋。'
                : s.flags.includes('changed')
                  ? '第一季，你用练过的出手改写了街区的篮球故事。'
                  : s.seen.includes('archive')
                    ? '第一季的尝试留在了对手的防守教材里。'
                    : ''}
            {s.flags.includes('back') ? '你曾暂别赛场，又带着第六把椅子的秘密归队。' : ''}
            {debt(s) ? '你把突破留给了系统。' : ''}
            {s.flags.includes('spent') ? '前世的掩护，替你挡下了这一世的追兵。' : ''}
          </>
        )}
        {s.arc?.post?.job && '球员篇「' + s.arc.post.ending + '」。'}
        {s.tour &&
          '共 ' +
            s.seen.length +
            ' 幕，换队 ' +
            s.tour.transfers +
            ' 次，使用补投 ' +
            s.tour.stolen +
            ' 次，复刻 ' +
            s.tour.copies +
            ' 次。'}
        {s.plot?.future.filter((x) => !x.includes('夺冠')).join('。')}
        {s.plot?.future.some((x) => !x.includes('夺冠')) ? '。' : ''}
        {s.tour
          ? '第' + (year(s) + 1) + '季 · ' + s.team + ' · ' + s.tour.end + '。'
          : '最后一年，你在' + s.team + '打完了最后一球。'}
        {s.log.at(-1)?.result}
      </p>
      <p>{s.skills.map((i) => talents[i][0]).join(' · ')}</p>
    </div>
  )
}
function After({ s, close }: { s: Life; close: () => void }) {
  const line = s.log.at(-1)!
  return (
    <div className="rbAfter" data-cue={cue(s)} aria-live="polite">
      {cue(s) === 'crown' && (
        <div className="rbBanner">
          <Trophy /> 第 {s.titles} 冠 · 冠军之夜
        </div>
      )}
      {cue(s) === 'fusion' && <div className="rbBanner">✦ 技能融合</div>}
      <Highlight s={s} />
      <div className="rbPrint">
        第 {numberOf(s, line)} 幕　/　{line.title}
      </div>
      <h2>{line.choice}</h2>
      <p>{line.result}</p>
      {line.reaction && <blockquote>{line.reaction}</blockquote>}
      <div className="rbDelta">
        {line.changes.map((v, i) => (
          <span key={i} data-bad={/ [-−]/.test(v)}>
            {v}
          </span>
        ))}
      </div>
      {s.story &&
        threads(s, line.turn).map((t) => (
          <div className="rbThread" key={t}>
            待续 · {t}
          </div>
        ))}
      {line.finish && s.turn % 12 === 0 && !s.ending && !s.arc?.post && (
        <Bulletin era={s.era} season={year(s)} />
      )}
      <button className="rbMain" autoFocus onClick={close}>
        {s.ending
          ? '查看这一生'
          : s.card.id === 'interrupt'
            ? '接听紧急呼叫'
            : s.story?.returned === s.turn
              ? '回到现场'
              : '继续下一幕'}{' '}
        <ArrowRight />
      </button>
    </div>
  )
}
function Hand({ s, act, show }: { s: Life; act: (a: Action) => void; show: Show }) {
  useMatchPhoto(s)
  const [delta, drag] = useState(0)
  const [diagram, flip] = useState(false)
  const [preview, aim] = useState<'left' | 'right' | 'special'>()
  const inspect = (k: 'left' | 'right' | 'special') => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') aim(k)
    },
    onPointerLeave: () => aim(undefined),
    onFocus: () => aim(k),
    onBlur: () => aim(undefined),
  })
  const start = useRef<number | null>(null)
  const extra = special(s)
  const left = s.card.left[0],
    right = s.card.right[0]
  const note = s.log.at(-1)
  return (
    <div className="rbHand">
      <div className="rbPrint">
        <span>
          {Number(eras[s.era][1]) + year(s)}　/　{eras[s.era][0]}时代
        </span>
        <span>
          {s.arc?.post
            ? '退役后 · ' + (s.arc.post.job ?? '新邀请')
            : s.tour
              ? '第 ' + (year(s) + 1) + ' 季 · ' + summary(s)
              : '第 ' + (s.turn + 1) + ' / ' + length + ' 幕'}
        </span>
      </div>
      <div className="rbTrack">
        <i
          style={{
            width:
              (s.arc?.post
                ? 100
                : s.tour
                  ? (100 * ((s.turn % 12) + 1)) / 12
                  : (100 * s.turn) / length) + '%',
          }}
        />
      </div>
      <LeagueBar s={s} open={() => show('league')} />
      <article
        key={'card-' + s.seen.length}
        className={
          'rbCard' +
          (major(s) ? ' rbImportant' : '') +
          ([
            'interrupt',
            'pact',
            'turnstile7',
            'hearing7',
            'portal8',
            'maskResult8',
            'receipt8',
            'shares8',
          ].includes(s.card.id)
            ? ' rbFlash'
            : '')
        }
        style={{ transform: 'translateX(' + delta + 'px) rotate(' + delta / 18 + 'deg)' }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          start.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (start.current !== null && e.isPrimary)
            drag(Math.max(-120, Math.min(120, e.clientX - start.current)))
        }}
        onPointerCancel={() => {
          start.current = null
          drag(0)
        }}
        onPointerUp={(e) => {
          if (start.current === null || !e.isPrimary) return
          const d = e.clientX - start.current
          start.current = null
          drag(0)
          if (Math.abs(d) > 60) act(d > 0 ? 'right' : 'left')
        }}
      >
        <Scene
          s={s}
          diagram={diagram}
          direction={Math.abs(delta) > 24 ? (delta < 0 ? 'left' : 'right') : preview}
        />
        {s.card.id !== 'game' && Math.abs(delta) > 24 && (
          <div className="rbGesture">{delta < 0 ? left : right}</div>
        )}
        <div className="rbText">
          <div>
            {s.card.id === 'game'
              ? '关键球'
              : major(s)
                ? '命运转折'
                : '第 ' + (year(s) + 1) + ' 季'}
            　/　
            {s.arc?.post
              ? '第二人生'
              : s.arc && s.turn - (s.arc.slots.at(-1) ?? s.turn) > 1
                ? '日常快进 · 第 ' + (s.seen.length + 1) + ' 幕'
                : s.story
                  ? transition(s)
                  : ['新秀', '磨合', '突破', '巅峰', '终章'][year(s)]}
          </div>
          {s.card.id === 'game' && (
            <button
              className="rbRead"
              aria-pressed={diagram}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => flip(!diagram)}
            >
              {diagram ? '看现场' : '看站位'}
            </button>
          )}
          {nbaLife(s) && (
            <div className="rbHeadline">
              {s.arc?.post?.job === '球队老板' ? s.arc.post.target : s.team}　/　
              {s.tour ||
              s.card.pitch ||
              s.card.settle ||
              s.card.id === 'recruit' ||
              s.card.id === 'nbaStar' ||
              s.card.id === 'game'
                ? 'NBA 虚构剧情'
                : '平行人生'}
            </div>
          )}
          <h2>{s.card.title}</h2>
          {s.card.id === 'archive' && (
            <aside className="rbFact">
              {s.era === 3 ? '未来规则' : 'NBA 史实'} · {facts[s.era]}
              <strong>平行人生 ↓</strong>
            </aside>
          )}
          <p>{s.card.text}</p>
        </div>
      </article>
      <div className="rbChoices">
        {(['left', 'right'] as const).map((key) => (
          <button key={key} {...inspect(key)} onClick={() => act(key)} disabled={!!blocked(s, key)}>
            {key === 'left' && <ArrowLeft />}
            <span>
              {s.card[key][0]}
              {blocked(s, key) && <small>{blocked(s, key)}</small>}
            </span>
            {key === 'right' && <ArrowRight />}
          </button>
        ))}
      </div>
      {s.arc &&
        (['mentor', 'relay', 'dash', 'decoy', 'rescue', 'favor'] as const).map((k) => {
          const move = choices(s, k)
          return move ? (
            <button key={k} className="rbSecret" disabled={!!blocked(s, k)} onClick={() => act(k)}>
              ✦ {move.choice[0]}
            </button>
          ) : null
        })}
      {(['power', 'copy', 'tandem'] as const).map((key) => {
        const move = power(s, key)
        return move ? (
          <button className="rbSecret" key={key} onClick={() => act(key)}>
            ✦ {move.choice[0]}
          </button>
        ) : null
      })}
      {!blocked(s, 'hangup') && (
        <button className="rbSecret" onClick={() => show('input')}>
          办理退役
        </button>
      )}
      {(['signature', 'legacy'] as const).map((k) => {
        const move = unlock(s, k)
        if (!move) return null
        const reason = blocked(s, k)
        return (
          <button key={k} className="rbSecret" disabled={!!reason} onClick={() => act(k)}>
            ✦ {move.choice[0]}
            {move.cost ? ' · 命运 −1' : ''} {reason}
          </button>
        )
      })}
      {s.card.pitch && (
        <div className="rbAgency">
          {interventions.map((k) => {
            const c = intervention(s, k)
            return c ? (
              <button key={k} onClick={() => act(k)} disabled={!!blocked(s, k)}>
                {c[0]}
                {blocked(s, k) && ' · ' + blocked(s, k)}
              </button>
            ) : null
          })}
        </div>
      )}
      <div className="rbTools">
        {extra && (
          <button
            {...inspect('special')}
            disabled={!!blocked(s, 'special')}
            onClick={() => act('special')}
          >
            <Zap size={16} />
            {extra.choice[0]}
            {extra.cost ? ' · ✦' + extra.cost : ''}
          </button>
        )}
        {newScene(s) ||
        personal(s) ||
        s.card.settle ||
        s.card.id === 'nbaStar' ||
        forkCard(s) ||
        (s.story && scripted(s.card.id)) ? (
          <button onClick={() => show('journal')}>
            回顾前情 <History size={16} />
          </button>
        ) : (
          <button onClick={() => show('input')}>
            {s.tour && !blocked(s, 'visit') ? '自由行动 · 约球星' : '自由行动'}{' '}
            <ChevronRight size={16} />
          </button>
        )}
      </div>
      {note ? (
        <button
          className="rbFeedback"
          aria-live="polite"
          key={'feedback-' + s.moves.length}
          onClick={() => show('journal')}
        >
          <b>{note.choice}</b> {note.result}
          {note.reaction && <small className="rbQuote">{note.reaction}</small>}
          <small>{note.changes.join('　')}</small>
        </button>
      ) : (
        <p className="rbTip">左右滑卡、按方向键或点选下方行动</p>
      )}
    </div>
  )
}

function FreeAction({ s, act }: { s: Life; act: (a: Action) => void }) {
  const [text, write] = useState('')
  const action = interpret(text.trim())
  const why = action ? blocked(s, action) : text ? '暂未识别这个行动，换一种说法。' : ''
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (action && !why) act(action)
      }}
    >
      <p>
        本地规则判定 · 未连接大模型。
        {!blocked(s, 'hangup')
          ? s.arc
            ? '输入「正式退役」确认，之后可封存或开启第二人生。'
            : '输入「正式退役」确认，本世立即结束。返回可继续选队。'
          : s.card.pitch
            ? '本幕可输入「' +
              interventions
                .filter((k) => intervention(s, k))
                .map(
                  (k) =>
                    ({
                      inspect: '调查',
                      wait: '观望',
                      bargain: '谈判',
                      contact: '找熟人',
                      resist: '拒绝系统',
                    })[k],
                )
                .join('」「') +
              '」。'
            : s.card.id === 'game'
              ? s.arc
                ? '可输入五外、传承、接力、起跑、补投或暗号，须有对应能力。'
                : '可以试着指挥五外，消耗 1 点命运。'
              : '试试约宿敌训练、请吉祥物试训、投资球馆、提议五外、假退役或休整。'}
      </p>
      {s.tour && !blocked(s, 'visit') && (
        <button type="button" onClick={() => write('约球星')}>
          约球星合练 · 1 命运点
        </button>
      )}
      <input
        className="rbEntry"
        autoFocus
        maxLength={80}
        placeholder="这一次，我想……"
        value={text}
        onChange={(e) => write(e.target.value)}
      />
      <p>
        {why ||
          (action ? '将代替本幕的两个选项，结果取决于当前处境。' : '未识别的行动不会消耗回合。')}
      </p>
      <button className="rbMain" disabled={!action || !!why}>
        执行行动
      </button>
    </form>
  )
}
export function Rebirth() {
  const [book, setBook] = useState(load),
    [s, set] = useState<Life | null>(null),
    [panel, show] = useState<Panel>(null)
  const [inspect, view] = useState<Life | null>(null),
    [msg, notify] = useState(''),
    [error, warn] = useState(false),
    [auto, setAuto] = useState(0)
  const [skip, setSkip] = useState(false)
  const relic = book?.nextRelic
  function choose(value?: Relic) {
    if (book && !book.current) persist({ ...book, nextRelic: value })
  }
  const audio = useRef<AudioContext | null>(null)
  const [sound, enable] = useState(false)
  useEffect(
    () => () => {
      void audio.current?.close()
    },
    [],
  )
  function persist(next: Book) {
    setBook(next)
    try {
      localStorage.setItem(bookKey, JSON.stringify(next))
      warn(false)
    } catch {
      warn(true)
    }
  }
  function save(next: Life) {
    set(next)
    persist(remember(book!, next))
  }
  function act(a: Action, automated = false) {
    if (!s || s.ending) return
    const why = blocked(s, a)
    if (why) {
      notify(why)
      return
    }
    const next = step(s, a)
    save(next)
    const fx = cue(next)
    if (sound && audio.current && fx) playCue(audio.current, fx)
    notify('')
    const pause =
      !automated &&
      ((major(s) && !['chair', 'stamp'].includes(s.card.id)) ||
        cue(next) === 'fusion' ||
        s.card.id === 'start' ||
        next.achievements.length > s.achievements.length ||
        (s.v.role < 78 && next.v.role >= 78))
    show(a === 'draw' ? 'skill' : pause ? 'after' : null)
    if (next.ending) window.scrollTo(0, 0)
    if (
      next.ending ||
      (auto === 1 && major(next)) ||
      (auto === 2 &&
        (newScene(next) ||
          (next.arc && next.card.id === 'game' && next.turn % 12 >= 7) ||
          personal(next) ||
          next.card.id === 'contract' ||
          next.card.id === 'nbaStar' ||
          next.card.pitch?.id === 'meteor' ||
          next.card.id === 'endmeteor' ||
          next.card.id === 'revolt' ||
          next.card.id === 'deadline' ||
          forkCard(next) ||
          (!!next.story && scripted(next.card.id)) ||
          next.turn % 12 === 11))
    )
      setAuto(0)
  }
  function home() {
    set(null)
    setSkip(false)
    setAuto(0)
    show(null)
    notify('')
    view(null)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!s || panel || s.ending) return
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        setAuto(0)
        act(e.key === 'ArrowLeft' ? 'left' : 'right')
      }
    }
    window.addEventListener('keydown', key)
    const fast = !auto && skip && familiar(s)
    const timer =
      auto || fast
        ? window.setInterval(
            () => {
              if (!document.hidden) act(autoChoice(s), true)
            },
            fast ? 700 : 1500,
          )
        : undefined
    return () => {
      window.removeEventListener('keydown', key)
      window.clearInterval(timer)
    }
  }, [s, panel, auto, skip])
  const draw = () => {
    setAuto(0)
    act('draw')
  }
  const opened = panel === 'archive' ? inspect : s
  const titles = {
    league: 'NBA 联盟局势',
    after: '这一刻的回响',
    bind: '系统觉醒',
    stats: '人物状态',
    network: '人物关系',
    system: '系统面板',
    input: '自由行动',
    journal: '人生记录',
    archive: '往世档案',
    skill: '技能揭晓',
    guide: '怎么玩',
    restart: '重新开局',
  }
  const close = () => {
    show(null)
    view(null)
  }
  const start = (settings: Start) => {
    save(birth({ ...settings, edition: 8, story: 3, ...(relic ? { relic } : {}) }))
    show('bind')
    window.scrollTo(0, 0)
  }
  return (
    <div className="rb" data-era={s?.era ?? 2}>
      <div className="rbNav">
        <button className="rbTitle" onClick={home}>
          <span className="logo" />
          <b>YBA</b>
          <span>无限重生</span>
        </button>
        <div>
          {s && !s.ending && typeof AudioContext !== 'undefined' && (
            <button
              aria-label="音效"
              aria-pressed={sound}
              onClick={() => {
                if (!audio.current) audio.current = new AudioContext()
                if (!sound) {
                  void audio.current.resume()
                  playCue(audio.current, 'flash')
                }
                enable(!sound)
              }}
            >
              {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          )}
          {s && !s.ending && (
            <button onClick={home}>
              <History size={16} />
              存档首页
            </button>
          )}
          {s && (
            <button aria-label="游戏说明" onClick={() => show('guide')}>
              <BookOpen size={17} />
            </button>
          )}
          {!s && (
            <a href="#classic">
              经典模式 <ChevronRight size={16} />
            </a>
          )}
        </div>
      </div>
      {!book && <p role="alert">无法读取重生存档，已停止写入以保护原记录。经典模式仍可使用。</p>}
      {error && book && (
        <button role="alert" onClick={() => persist(book)}>
          自动保存失败，点击重试。请勿刷新。
        </button>
      )}
      {!s ? (
        <Landing
          relic={relic}
          choose={choose}
          play={start}
          resume={() => set(restore(book!.current!))}
          show={show}
          book={book}
        />
      ) : s.ending ? (
        <div className="rbCurtain">
          <Conclusion s={s} />
          <Legacy value={relic} choose={choose} options={keepsakes(s)} />
          <button className="rbMain" onClick={home}>
            再活一世 <ArrowRight />
          </button>
          <div className="rbSplit">
            <button onClick={() => show('journal')}>查看一生与相册</button>
            <button onClick={() => show('network')}>最后的关系</button>
          </div>
        </div>
      ) : (
        <div className="rbBoard">
          <aside>
            <Reality s={s} show={show} />
          </aside>
          <div className="rbCenter">
            <div className="rbMobile">
              <button onClick={() => show('stats')}>
                <Activity size={15} />
                状态
              </button>
              <button onClick={() => show('journal')}>记录 / 相册</button>
              <button onClick={() => show('network')}>
                <Users size={15} />
                关系
              </button>
              <button onClick={() => show('system')}>
                <Flame size={15} />
                {s.arc?.post ? '生涯资产' : '系统 · ' + s.tickets + ' 券'}
              </button>
            </div>
            {msg && (
              <button className="rbMsg" onClick={() => notify('')}>
                {msg} ×
              </button>
            )}
            <Hand
              key={s.seen.length}
              s={s}
              act={(a) => {
                setAuto(0)
                act(a)
              }}
              show={show}
            />
            {s.start.previous && !s.arc?.post && (
              <label className="rbReplay">
                <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} />
                {skip && familiar(s) ? '自动选择中 · 取消勾选可停止' : '自动处理上世见过的日常'}
                <small>剧情和比赛由你决定</small>
              </label>
            )}
            <div className="rbSpeed">
              {s.arc?.post ? (
                <small>退役后的选择由你决定</small>
              ) : auto ? (
                <button onClick={() => setAuto(0)}>
                  <Pause size={14} />
                  暂停推进
                </button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      if (!s.arc) {
                        setAuto(1)
                        return
                      }
                      let next = s
                      while (!next.ending && !major(next)) next = step(next, autoChoice(next))
                      save(next)
                      notify('已代选 ' + (next.seen.length - s.seen.length) + ' 幕日常，详情见回顾')
                    }}
                    disabled={major(s)}
                  >
                    <ChevronsRight size={16} />
                    只管关键
                  </button>
                  <button onClick={() => setAuto(2)}>
                    <ChevronsRight size={16} />
                    自动人生
                  </button>
                </>
              )}
              <small>{error ? '未保存' : '已自动保存'}</small>
            </div>
          </div>
          <aside>
            <System s={s} draw={draw} />
          </aside>
        </div>
      )}
      {panel && (
        <Modal key={panel} title={titles[panel]} close={close}>
          {panel === 'league' && s && <EraReport s={s} />}
          {panel === 'after' && s && <After s={s} close={close} />}

          {panel === 'guide' && (
            <>
              <p>
                新档自动略过部分无事发生的日子。「只管关键」会代选日常，遇到关键决定即停。球星手记在比赛中提供新行动，↑
                代表时机合适。退役后可直接封存或接起电话，再选职业。
              </p>
              <p>
                人物照片为资料图，拍摄年份与虚构剧情时间可能不同。
                <a href="./people8/CREDITS.txt" target="_blank" rel="noreferrer">
                  摄影署名与许可
                </a>
              </p>
              <p>
                选择 1964、1986 或 2016 进入 NBA
                背景。年份按赛季结束年计算。点每幕上方的「联盟局势」切换五年史实，和自己打出的结果对照。在剧情中可以调查、观望、攒人情或谈判。新档的技能抽取含初始能力共五栏，剧情教学和融合仍可额外获得能力。新的轮回会根据上一世的经历调整开场和日常事件。球队和球星用真实名称，互动、转会邀请与赛果均为游戏虚构。关键选择后先看结果，点击继续或按
                Esc
                翻篇。在人生记录里翻看生涯相册，点选赛季可以跳到那一年的第一张画面。人物关系保留回声，人生记录里可查尚未完结的线索。需要当面答复的剧情只能选择卡上行动。
              </p>
              <p>
                新档每季幕数随遭遇变化，生涯最多 8 季。常规赛缩编为揭幕战和 9 场模拟，至少 4
                胜才有门票战。门票战、分区决赛、总决赛依次淘汰，输球直接进入休赛期。受伤休战时由队友代打常规赛。合同、年龄和健康决定能否续打，第六季起按第五季班底架空续写。旧档仍按原赛制重放。
              </p>
              <p>
                每个系统有自己的任务。积累技能券抽取不重复的能力，用命运点干预剧情。自由行动使用本地规则，提出行动前可查看支持范围。
              </p>
              <p>
                勾选「自动处理上世见过的日常」会按角色状态代选重复日常，照常结算并写入记录，回到首页后关闭。
                「只管关键」自动处理日常选择，比赛和稀有事件停下。「自动人生」会在赛季决战等转折暂停。关闭网页后不会继续运行。
              </p>
              <p>
                保留一份当前人生和最近 20
                份结局。经典模式的三个存档独立保存。进度仅在本浏览器内有效。
              </p>
            </>
          )}
          {panel === 'restart' && book && (
            <>
              <p>将放弃尚未结束的这一世。已完成的档案和经典模式不会受影响。</p>
              <button
                className="rbMain"
                onClick={() => {
                  persist({ version: 1, past: book.past })
                  home()
                }}
              >
                确认放弃本世
              </button>
            </>
          )}
          {panel === 'archive' &&
            (opened ? (
              <>
                <Conclusion s={opened} />
                <Network s={opened} />
                <Journal s={opened} />
              </>
            ) : book?.past.length ? (
              book.past.map((r, i) => {
                const life = restore(r)
                return (
                  <button className="rbArchive" key={i} onClick={() => view(life)}>
                    {life.start.name} · {life.ending}
                    <span>{life.titles} 冠 ›</span>
                  </button>
                )
              })
            ) : (
              <p>第一世结束后，档案会保存在这里。</p>
            ))}
          {s && panel === 'stats' && <Reality s={s} show={show} />}
          {s && panel === 'system' && <System s={s} draw={draw} />}
          {s && panel === 'journal' && <Journal s={s} />}
          {s && panel === 'network' && <Network s={s} />}
          {s && panel === 'input' && <FreeAction s={s} act={act} />}
          {s && panel === 'skill' && (
            <div className="rbReveal">
              {cue(s) === 'fusion' && <div className="rbBanner">✦ 技能融合</div>}
              <Art scene="system" era={s.era} />
              <h2>{s.log.at(-1)?.result}</h2>
              <p className="rbQuote">{s.log.at(-1)?.reaction}</p>
              {s.skills
                .filter((i) => s.log.at(-1)?.result.includes(talents[i][0]))
                .map((i) => (
                  <p key={i}>{talents[i][1]}</p>
                ))}
              <button className="rbMain" onClick={close}>
                收下奖励
              </button>
            </div>
          )}
          {s && panel === 'bind' && (
            <div className="rbReveal">
              {nbaLife(s) ? (
                <>
                  <Bulletin era={s.era} season={seasonIndex(s)} />
                  <b>
                    本季揭幕战 · {guest(s).ally ? '与' : '对阵'}
                    {guest(s).name}
                    {guest(s).ally ? '并肩' : ''}
                  </b>
                </>
              ) : (
                <Art scene="system" era={s.era} />
              )}
              <h2>{systems[s.system][0]}</h2>
              <p>「{systems[s.system][1]}」</p>
              {s.tour && <p>{systems7[s.system]}</p>}
              <b>
                {s.start.name} · {s.age} 岁 · {origins[s.origin]} · {s.team}
              </b>
              <p>
                {s.plot && s.era !== 3 && (
                  <>
                    <small>
                      {homeUnit(s)
                        ? '主帅 · ' +
                          homeUnit(s)!.coach +
                          ' / ' +
                          homeUnit(s)!.scheme +
                          ' · ' +
                          homeUnit(s)!.goal
                        : '当季冠军教练 · ' +
                          playbook(s).coach +
                          ' / 战术演绎 · ' +
                          playbook(s).scheme}
                    </small>
                    <br />
                  </>
                )}
                {eras[s.era][1]} 年　{eras[s.era][2]}
                <br />
                <small>
                  {nbaLife(s) ? 'NBA 背景 · 虚构互动与赛果' : '平行世界 · 原创人物与球队'}
                  {s.start.relic ? ' · 携带' + relics[s.start.relic] : ''}
                </small>
                <br />
                初始能力　{talents[s.skills[0]][0]} · {talents[s.skills[0]][1]}
              </p>
              <button className="rbMain" onClick={close}>
                进入第一幕 <ArrowRight />
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
