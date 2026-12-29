import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, FolderOpen, CloudCheck, TriangleAlert, Plus } from 'lucide-react'
import { teams } from './game/league.ts'
import { createCareer, readCareer, playRound, stage, finals, type Career } from './game/season.ts'
import { simulate, type Match, type Pair } from './game/match.ts'
import { Create } from './ui/Create.tsx'
import { Office } from './ui/Office.tsx'
import { Modal, TeamName } from './ui/Common.tsx'
import { MatchView } from './ui/MatchView.tsx'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
const key = (slot: number) => 'yba:alpha:slot:' + slot
function load(slot: number) {
  try {
    const data = localStorage.getItem(key(slot))
    return data === null ? null : readCareer(data)
  } catch {
    return 'error'
  }
}
type Screen = { match: Match; clubs: Pair; next?: Career }
function App() {
  const [career, setCareer] = useState<Career | null>(null)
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
      localStorage.setItem(key(index), JSON.stringify(c))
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
  function start(name: string, team: number) {
    const c = createCareer(name, team, crypto.getRandomValues(new Uint32Array(1))[0])
    const free = [0, 1, 2].find((i) => load(i) === null)
    if (free === undefined) {
      prepare(c)
      show('replace')
      return
    }
    save(c, free)
    top()
  }
  function play(live: boolean) {
    const { match, career: next, result } = playRound(career!)
    if (!live) save(next)
    setScreen({ match, clubs: result.clubs, next: live ? next : undefined })
    top()
  }
  return (
    <>
      <header>
        <div className="wrap between">
          <div className="row brand">
            <span className="logo" role="img" aria-label="YBA 标志" />
            <strong>
              YBA <em>MANAGER</em>
            </strong>
            <span className="alpha">V0.1 ALPHA</span>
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
              setScreen({ clubs: r.clubs, match: simulate(r) })
              top()
            }}
            reset={reset}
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
              <h3>01　接管球队</h3>
              <p>
                选择一支球队并开启生涯。OVR
                是十人基础能力的平均值，三项能力条展示初始先发的特点。球探只能估计潜力。
              </p>
              <h3>02　备战与比赛</h3>
              <p>
                在球队阵容中点选两名球员交换轮换位置。尽量避免错位，根据对手选择攻防和节奏。每节 10
                分钟，打平加时 3 分钟。绿色标记指向回合主攻球员，动画演示当前文字记录。
              </p>
              <h3>03　争夺总冠军</h3>
              <p>
                常规赛主客场双循环 14 轮。前四名按 1 对 4、2 对 3
                单场淘汰，总决赛三局两胜。出局后仍可观战至冠军产生。
              </p>
              <h3>04　保存进度</h3>
              <p>
                调整阵容、战术及每轮结束后自动保存在当前浏览器。直播中途刷新会回到赛前，重新进入时从「读取存档」继续。清除网站数据会删除进度。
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
                        (finals(c).champion >= 0 ? '赛季结束' : stage(c.rounds.length))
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
                      } else if (c && c !== 'error' && (!error || confirm('当前进度未保存，确定读取？')))
                        enter(c, i)
                    }}
                  >
                    <small>0{i + 1}</small>
                    <div>
                      {c && c !== 'error' && <TeamName id={teams[c.team].id} />}
                      {label}
                    </div>
                    {replace ? '替换' : c && c !== 'error' ? '读取' : ''}
                  </button>
                )
              })}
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
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
