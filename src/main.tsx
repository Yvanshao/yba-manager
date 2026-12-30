import { Rebirth } from './rebirth/Rebirth.tsx'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, FolderOpen, CloudCheck, TriangleAlert, Plus } from 'lucide-react'
import { teams } from './game/league.ts'
import {
  encodeCareer,
  matchInput,
  seasonLength,
  readCareer,
  playRound,
  stage,
  finals,
  type Career,
} from './game/season.ts'
import { simulate, type Match, type Input, type Order } from './game/match.ts'
import { Create } from './ui/Create.tsx'
import { Office } from './ui/Office.tsx'
import { Modal, TeamName, LeagueContext } from './ui/Common.tsx'
import { MatchView } from './ui/MatchView.tsx'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
import './season.css'
import './broadcast.css'
const key = (slot: number) => 'yba:alpha:slot:' + slot
function load(slot: number) {
  try {
    const data = localStorage.getItem(key(slot))
    return data === null ? null : readCareer(data)
  } catch {
    return 'error'
  }
}
type Screen = { match: Match; input: Input; next?: Career }
function App() {
  const [classic, setClassic] = useState(location.hash === '#classic')
  useEffect(() => {
    const route = () => setClassic(location.hash === '#classic')
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  return classic ? <Classic /> : <Rebirth />
}

function Classic() {
  const [career, setCareer] = useState<Career | null>(null)
  const [quiet, setQuiet] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [slot, setSlot] = useState(0)
  const [error, warn] = useState(false)
  const [dialog, show] = useState<'help' | 'files' | 'replace' | null>(null)
  const [pending, prepare] = useState<Career | null>(null)
  const [screen, setScreen] = useState<Screen | null>(null)
  const [version, refresh] = useState(0)
  function top() {
    window.scrollTo(0, 0)
  }
  function save(c: Career, index = slot) {
    setCareer(c)
    setSlot(index)
    try {
      localStorage.setItem(key(index), encodeCareer(c))
      warn(false)
    } catch {
      warn(true)
    }
  }
  function enter(c: Career | null, index: number) {
    setCareer(c)
    setSlot(index)
    warn(false)
    show(null)
    prepare(null)
    refresh((v) => v + 1)
    top()
  }
  function reset() {
    if (!error || confirm('当前进度未保存，确定离开？')) enter(null, 0)
  }
  function start(c: Career) {
    const free = [0, 1, 2].find((i) => load(i) === null)
    if (free === undefined) {
      prepare(c)
      show('replace')
      return
    }
    save(c, free)
    top()
  }
  function play(live: boolean, orders: Order[] = []) {
    const { match, career: next, result } = playRound(career!, orders)
    if (!live) save(next)
    setScreen({ match, input: result, next: live ? next : undefined })
    if (!orders.length) top()
  }
  return (
    <LeagueContext.Provider value={career?.league ?? teams}>
      <header>
        <div className="wrap between">
          <div className="row brand">
            <span className="logo" role="img" aria-label="YBA 标志" />
            <strong>
              YBA <em>MANAGER</em>
            </strong>
            <span className="alpha">V0.3 ALPHA 2</span>
            {!career && (
              <a href="#rebirth" className="backRebirth">
                无限重生
              </a>
            )}
          </div>
          <div className="row tools">
            {career && (
              <span className={error ? 'warning save' : 'save'}>
                {error ? <TriangleAlert size={15} /> : <CloudCheck size={16} />}
                {error ? '未保存' : '已自动保存'}
              </span>
            )}
            {!screen && (
              <button className="plain" onClick={() => show('files')}>
                <FolderOpen size={18} />
                {career ? '管理存档' : '读取存档'}
              </button>
            )}
            <button className="plain" onClick={() => show('help')}>
              <BookOpen size={18} />
              游戏指南
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <p role="alert" className="warning">
            本地保存失败。请允许本站使用浏览器存储并检查剩余空间。
            <button className="plain" onClick={() => save(career!)}>
              重试保存
            </button>
          </p>
        )}
        {screen ? (
          <MatchView
            {...screen}
            live={!!screen.next}
            career={career!}
            order={(o) => play(true, [...(screen.input.orders ?? []), o])}
            close={() => {
              setScreen(null)
              top()
            }}
            done={() => {
              if (screen.next) {
                save(screen.next)
                setScreen({ ...screen, next: undefined })
              }
              top()
            }}
          />
        ) : career ? (
          <Office
            key={version}
            c={career}
            play={play}
            update={(plan) => save({ ...career, plan })}
            review={(r) => {
              const input = matchInput(career, r)
              setScreen({ input, match: simulate(input) })
              top()
            }}
            save={save}
          />
        ) : (
          <Create start={start} />
        )}
      </main>
      {dialog && (
        <Modal
          title={dialog === 'help' ? '游戏指南' : dialog === 'files' ? '本地存档' : '选择存档位置'}
          close={() => show(null)}
        >
          {dialog === 'help' ? (
            <div className="help">
              <label>
                <input
                  type="checkbox"
                  checked={quiet}
                  onChange={(e) => {
                    setQuiet(e.target.checked)
                    document.documentElement.dataset.motion = e.target.checked ? 'off' : 'on'
                  }}
                />{' '}
                减少动态效果（本次游戏）
              </label>
              <h3>01　接管球队</h3>
              <p>
                选经理或球员生涯。经理可扩军、选秀、签约和聘用教练。首轮开赛前可交易及选秀，到期合同请在换季前续约。自创新秀经试训签约，从替补打起，训练和表现决定首发。OVR
                是十人基础能力的平均值，三项能力条展示初始先发的特点。球探只能估计潜力。
              </p>
              <h3>02　备战与比赛</h3>
              <p>
                在球队阵容中点选两名球员交换轮换位置。尽量避免错位，根据对手选择攻防和节奏。每节 10
                分钟，打平加时 3
                分钟。点击临场指挥暂停调整，换人会固定五人至节末。球员可每节选择一次进攻方式，待本人在场时执行。主场吉祥物增益仅在幻想规则生效。
              </p>
              <h3>03　争夺总冠军</h3>
              <p>
                常规赛主客场双循环，奇数队有轮空。两种生涯都能选「模拟至常规赛结束」，跳过逐轮训练和临场选择，查看战绩与首轮对阵。NBA
                模拟赛季每队 58 场，东西区各取前八。原创和扩军档全联盟取 4、8 或 16
                队。每轮高排名对低排名 单场淘汰，总决赛三局两胜。出局后仍可观战至冠军产生。
              </p>
              <h3>04　保存进度</h3>
              <p>
                调整阵容、战术及每轮结束后自动保存在当前浏览器。直播中途刷新会回到赛前，重新进入时从「读取存档」继续。清除网站数据会删除进度。V0.1
                及 V0.2
                存档自动兼容，下一次保存升级。跨季保留冠军、战绩及个人荣誉，逐场回放只保留当前赛季。
              </p>
            </div>
          ) : (
            <>
              <p>
                {dialog === 'replace'
                  ? '没有空余存档，请选择要替换的生涯。'
                  : '存档仅保存在本机当前浏览器中。'}
              </p>
              {[0, 1, 2].map((i) => {
                const c = load(i)
                const replace = dialog === 'replace'
                const label =
                  c === 'error'
                    ? '无法读取'
                    : !c
                      ? '空存档'
                      : c.manager +
                        ' · ' +
                        (finals(c).champion >= 0
                          ? '赛季结束'
                          : 'S' + c.season + ' ' + stage(c.rounds.length, seasonLength(c), c.field))
                return (
                  <button
                    key={i}
                    className="slot"
                    disabled={!replace && (!c || c === 'error')}
                    onClick={() => {
                      if (replace && pending) {
                        if (confirm('确定使用新生涯替换存档 ' + (i + 1) + '？旧进度将无法恢复。')) {
                          save(pending, i)
                          show(null)
                          prepare(null)
                          top()
                        }
                      } else if (
                        c &&
                        c !== 'error' &&
                        (!error || confirm('当前进度未保存，确定读取？'))
                      )
                        enter(c, i)
                    }}
                  >
                    <small>0{i + 1}</small>
                    <div>
                      {c && c !== 'error' && (
                        <LeagueContext.Provider value={c.league}>
                          <TeamName id={c.team} />
                        </LeagueContext.Provider>
                      )}
                      {label}
                    </div>
                    {replace ? '替换' : c && c !== 'error' ? '读取' : ''}
                  </button>
                )
              })}
              {career && (
                <button
                  className="secondary backup"
                  onClick={() => {
                    const a = document.createElement('a')
                    const url = URL.createObjectURL(
                      new Blob([JSON.stringify(career)], { type: 'application/json' }),
                    )
                    a.download = 'YBA-S' + career.season + '-slot' + (slot + 1) + '.json'
                    a.href = url
                    a.click()
                    setTimeout(() => URL.revokeObjectURL(url), 1000)
                  }}
                >
                  导出当前生涯备份
                </button>
              )}
              <label className="secondary backup">
                从备份创建存档
                <input
                  type="file"
                  hidden
                  accept=".json"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    e.target.value = ''
                    try {
                      if (file.size > 4000000) throw Error()
                      const imported = readCareer(await file.text())
                      if (error && !confirm('当前进度未保存，确定离开？')) return
                      enter(null, 0)
                      start(imported)
                    } catch {
                      alert('无法导入，请选择完整的 YBA 生涯存档（不超过 4 MB）')
                    }
                  }}
                />
              </label>
              {career && (
                <button className="primary" onClick={reset}>
                  <Plus size={17} />
                  新建生涯
                </button>
              )}
            </>
          )}
        </Modal>
      )}
    </LeagueContext.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
