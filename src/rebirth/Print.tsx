import { useId } from 'react'
import type { Life } from './engine.ts'
import { labels, type Plate } from './stills.ts'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const navy = '#0b1626',
  cream = '#fff0cb'
const palettes = [
  ['#ffb85e', '#af4231', '#573738'],
  ['#ffad56', '#f8594d', '#48224a'],
  ['#6fe9d9', '#ff693e', '#11405a'],
  ['#81f8ff', '#a482ff', '#332368'],
]

function CourtBall({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${r / 60}) rotate(-24)`}
      stroke={navy}
      strokeWidth="3.6"
      fill="none"
    >
      <circle r="60" fill={fill} />
      <path d="M-58 -13Q-4 -23 58 14M-10 59Q14 10 5 -60M-49 -35Q-21 -22 -35 48M30 -53Q22 -8 55 23" />
      <path d="M-51 -20Q-38 -51 1 -55" stroke={cream} strokeWidth="3" />
    </g>
  )
}

function GoldCup({ gold, ball }: { gold: string; ball: string }) {
  return (
    <g transform="translate(240 125) rotate(-8)">
      <path
        d="M-54 126L-55 89L-36 77L-20 22H20L36 77L55 89L54 126Z"
        fill={navy}
        stroke="#ffcf68"
        strokeWidth="4"
      />
      <path d="M-39 78L-18 24H18L39 78Z" fill={gold} />
      <path d="M-56 85H56V98H-56ZM-60 120H60V130H-60Z" fill={gold} />
      <path
        d="M-69 -70H69L54 -9Q43 29 0 48Q-43 29 -54 -9Z"
        fill={gold}
        stroke={navy}
        strokeWidth="3"
      />
      <CourtBall x={0} y={-57} r={49} fill={ball} />
      {[-1, 1].map((sign) => (
        <g transform={`scale(${sign} 1)`} key={sign}>
          <path d="M60 -47Q121 -66 83 -8L39 23" stroke={navy} strokeWidth="18" fill="none" />
          <path d="M60 -47Q121 -66 83 -8L39 23" stroke={gold} strokeWidth="12" fill="none" />
          <path
            d="M-170 155L-122 95L-69 87L-45 65Q-31 63 -37 77L-46 89L-17 87Q-4 89 -11 98L-27 101Q-12 105 -21 113L-30 115Q-25 123 -48 130L-78 133L-96 155"
            fill="#bb5d35"
            stroke={navy}
            strokeWidth="3"
          />
          <path d="M-151 132L-119 96L-68 89L-45 68L-55 98L-113 107Z" fill="#ffbd78" />
          <path d="M-120 98L-84 137L-99 151L-136 114Z" fill={cream} />
        </g>
      ))}
      <path d="M-64 -51Q-24 26 66 -52L47 1L3 44L-39 16Z" fill={gold} />
      <text y="19" textAnchor="middle" fontWeight="1000" fontSize="18" fill={navy}>
        YBA
      </text>
    </g>
  )
}

function Tunnel({ accent, hot, ball }: { accent: string; hot: string; ball: string }) {
  return (
    <>
      <rect y="191" width="480" height="80" fill={navy} />
      {[-1, 1].map((sign) => (
        <g key={sign} transform={`translate(240) scale(${sign} 1)`}>
          <path d="M-240 0H-109V193L-235 270H-240" fill={navy} />
          <path d="M-236 9L-121 65V181L-236 235Z" fill={accent} opacity=".18" />
          <path d="M-240 121L-119 132V146L-240 156ZM-240 214L-110 176V180L-240 230Z" fill={hot} />
          <path d="M-240 54L-126 91V96L-240 64Z" fill={accent} />
          <path d="M-217 17L-127 60" stroke={cream} strokeWidth="5" />
          {range(5).map((i) => (
            <path key={i} d={`M${-120 - 6 * 1.95 ** i} 0v251`} stroke={navy} strokeWidth="3" />
          ))}
          <path d="M-235 270L-108 192H0V270" fill={accent} opacity=".55" />
          <path d="M-194 270L-95 192H-81L-155 270Z" fill={cream} opacity=".5" />
        </g>
      ))}
      <path d="M0 0H480L349 54H131Z" fill={navy} />
      <path d="M113 9H367L345 18H135ZM155 28H325L315 33H165Z" fill={cream} />
      <path d="M241 190L167 270H321Z" fill={navy} opacity=".5" />
      <g transform="translate(238 81)">
        <path
          d="M-17 24L-29 26L-48 36L-54 71L-48 115L-38 122L-29 114L-37 81L-33 62L-25 96L-31 125L-22 194H-3L0 145L9 194H25L34 113L27 95L34 61L39 85L45 111L57 105L54 65L45 35L20 24L13 23L11 10H-12Z"
          fill={navy}
          stroke={accent}
          strokeWidth="2"
        />
        <path
          d="M-16 2L-12 -10L-6 -13L6 -13L16 -8L17 4L14 17L8 23H-7L-14 17Z"
          fill={navy}
          stroke={cream}
          strokeWidth="1.3"
        />
        <path
          d="M-32 30L-18 23Q0 37 18 23L33 30Q25 47 34 62L29 102L-30 102L-33 61Q-22 46 -32 30"
          fill={hot}
        />
        <path
          d="M-28 32L-16 25Q0 40 16 25L28 32M-30 96H29"
          fill="none"
          stroke={cream}
          strokeWidth="3"
        />
        <path d="M-51 68L-44 39L-35 35L-41 62L-38 86Z" fill={hot} />
        <path
          d="M-25 106L-28 134L-4 131L1 121L4 131L28 134L26 106Z"
          stroke={hot}
          fill={navy}
          strokeWidth="3"
        />
        <text textAnchor="middle" y="50" fill={navy} fontSize="10" fontWeight="900">
          Y B A
        </text>
        <text textAnchor="middle" y="86" fontSize="39" fontWeight="1000" fill={cream}>
          1
        </text>
        <CourtBall x={54} y={114} r={21} fill={ball} />
      </g>
    </>
  )
}

function Hoop({ hit, ball }: { hit: boolean; ball: string }) {
  return (
    <g transform="translate(232 78) rotate(-9)">
      <path
        d="M-260 -79L132 -21L130 52L-257 72Z"
        fill="#d3fff7"
        fillOpacity=".16"
        stroke={cream}
        strokeWidth="6"
      />
      <path d="M-106 -14L19 -8L19 49L-106 56Z" stroke={cream} strokeWidth="4" fill="none" />
      <path d="M-61 33H-23V53H-61Z" fill="#f34a24" />
      <ellipse cy="54" rx="83" ry="13" fill="none" stroke="#e34121" strokeWidth="9" />
      {hit && <CourtBall x={1} y={101} r={47} fill={ball} />}
      {range(10).map((i) => (
        <path
          key={i}
          d={`M${-81 + 16 * i} 58l${19 - i * 2} 37 19 26 -10 31 M${-65 + 16 * i} 61l${-1 - i * 2} 32 -13 28 10 32`}
          stroke={cream}
          strokeWidth="2"
          fill="none"
        />
      ))}
      <path d="M-82 52Q-75 80 83 52" stroke="#ff7341" strokeWidth="8" fill="none" />
      {!hit && (
        <>
          <path d="M53 39L96 2L91 19L143 16L66 50Z" fill={cream} />
          <CourtBall x={150} y={11} r={52} fill={ball} />
        </>
      )}
    </g>
  )
}

function Bus({ accent, hot }: { accent: string; hot: string }) {
  return (
    <>
      <path d="M0 0H480V270H0Z" fill={navy} opacity=".46" />
      {range(24).map((i) => (
        <g key={i} transform={`translate(${i * 23} ${68 + Math.sin(i * 2) * 32})`}>
          <rect width={28} height="170" fill={i % 2 ? navy : '#19324b'} />
          {range(13).map((j) => (
            <rect
              key={j}
              width={5}
              height={4}
              fill={j % 3 ? accent : cream}
              opacity={0.3 + ((j * i) % 5) * 0.13}
              x={(j % 2) * 10 + 3}
              y={Math.floor(j / 2) * 14 + 8}
            />
          ))}
        </g>
      ))}
      <path d="M0 159L480 133M0 131L480 119" stroke={hot} strokeWidth="5" />
      <path d="M0 176L480 140" stroke={navy} strokeWidth="25" />
      {range(72).map((i) => (
        <path
          key={i}
          d={`M${(127 * i + 17) % 471} ${(i * 73) % 165}l-8 20`}
          stroke={cream}
          opacity=".32"
        />
      ))}
      <path d="M0 8H480V24H0ZM294 0H320L298 270H271Z" fill={navy} />
      <g transform="translate(370 102) rotate(-12)">
        <path
          d="M5 117L-9 81L-29 66L-68 51Q-77 42 -66 38L-39 43L-69 -13Q-72 -25 -60 -22L-29 19L-49 -41Q-46 -56 -36 -47L-11 8L-20 -50Q-16 -62 -6 -54L10 13L14 -28Q22 -35 26 -24L31 24L32 69L52 105Z"
          fill="#cb704a"
          stroke={navy}
          strokeWidth="4"
        />
        <path d="M-6 89L35 74L90 197H31Z" fill={navy} />
        <path d="M-3 94L38 78L44 92L5 109Z" fill={hot} />
        <path d="M-88 -8l-22 -13M-81 -27l-12 -16M-60 -39l-4 -16" stroke={cream} strokeWidth="4" />
      </g>
      {[-42, 92].map((x, i) => (
        <g key={i} transform={'translate(' + x + ' ' + (104 + i * 43) + ') rotate(-5)'}>
          <rect width="144" height="190" rx="20" fill={navy} stroke={accent} strokeWidth="3" />
          <rect x="12" y="11" width="119" height="140" rx="12" fill="#294d60" />
          <path d="M15 32H130M15 41H130" stroke={hot} strokeWidth="4" />
          <path d="M8 58H136V134H8Z" fill={navy} />
        </g>
      ))}
    </>
  )
}

function Paper({ s, hot, accent }: { s: Life; hot: string; accent: string }) {
  return (
    <g transform="translate(240 131) rotate(-10)">
      <rect x="-180" y="-61" width="370" height="154" fill={navy} opacity=".7" />
      <path d="M-185 -76H185V-14a14 14 0 0 0 0 28V76H-185V14a14 14 0 0 0 0 -28Z" fill={cream} />
      <path d="M-185 -76H109V-39H-185Z" fill={hot} />
      <path d="M106 -76V76" stroke={navy} strokeWidth="2" strokeDasharray="5 3" />
      <g fill={navy} fontWeight="900">
        <text x="-168" y="-50" fontSize="21" letterSpacing="3">
          YBA　/　ADMIT ONE
        </text>
        <text x="-163" y="5" fontSize={Math.min(28, 187 / Array.from(s.start.name).length)}>
          {s.start.name}
        </text>
        <text x="-163" y="31" fontSize="15">
          {[1968, 1990, 2020, 2052][s.era]}　·　最后一季
        </text>
        <path d="M-166 43H69M-166 49H69" stroke={navy} strokeWidth="2" />
        <text x="124" y="-43" fontSize="18">
          YBA
        </text>
        {range(20).map((i) => (
          <rect key={i} x="124" y={-32 + i * 4} height={i % 4 === 0 ? 3 : 1} width="41" />
        ))}
      </g>
      <g transform="translate(63 19) rotate(-18)" fill={hot}>
        <circle r="39" fill={accent} stroke={navy} strokeWidth="2" />
        <circle r="32" fill="none" stroke={navy} strokeDasharray="3 2" />
        <path d="M-22 13Q0 -21 22 13Q24 24 0 20Q-25 25 -22 13Z" stroke={navy} strokeWidth="2" />
        {[-19, -7, 7, 19].map((x) => (
          <ellipse
            key={x}
            cx={x}
            cy={Math.abs(x) > 10 ? -6 : -15}
            rx="5"
            ry="7"
            stroke={navy}
            strokeWidth="1.6"
          />
        ))}
      </g>
    </g>
  )
}

function Board({ accent, hot, shop }: { accent: string; hot: string; shop: boolean }) {
  return (
    <>
      <g transform="translate(240 144) rotate(-10)">
        <rect
          x="-209"
          y="-123"
          width="412"
          height="251"
          fill={navy}
          stroke={cream}
          strokeWidth="6"
        />
        <g stroke={cream} strokeWidth="2" opacity=".74" fill="none">
          <rect x="-193" y="-107" width="379" height="215" />
          <path d="M-192 -98H-118A108 108 0 1 1 -118 98H-192M-192 -38H-111V38H-192M-5 -107V108M187 -98H112A108 108 0 1 0 112 98H187M187 -38H110V38H187" />
          <circle r="30" />
          <circle cx="-110" r="38" />
          <circle cx="110" r="38" />
        </g>
        {[
          [39, -59],
          [74, 44],
          [128, -71],
          [157, 22],
          [-62, 29],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="15" fill={accent} stroke={navy} strokeWidth="3" />
            <text x={x} y={y + 6} fontSize="17" fontWeight="900" textAnchor="middle" fill={navy}>
              {i + 1}
            </text>
          </g>
        ))}
        <path
          d="M-57 6Q16 -137 116 2L110 -20M116 2L91 -5"
          fill="none"
          stroke={hot}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
      {shop && (
        <g transform="translate(94 138) rotate(9)" stroke={navy} strokeWidth="4">
          <ellipse rx="78" ry="15" cy="96" fill={navy} opacity=".56" />
          <path
            d="M-36 -1L-51 114M31 -1L49 103M-5 -30L-8 78M61 -33L75 61"
            strokeWidth="8"
            stroke={cream}
          />
          <path d="M-39 9L-60 -98Q-28 -115 25 -98L34 6Z" fill={hot} />
          <path d="M-43 13L-7 -23H68L33 13Z" fill={cream} />
          <text
            x="-19"
            y="-38"
            textAnchor="middle"
            stroke="none"
            fill={navy}
            fontSize="60"
            fontWeight="900"
          >
            6
          </text>
        </g>
      )}
    </>
  )
}

function Relic({ shoe, hot, gold }: { shoe: boolean; hot: string; gold: string }) {
  if (!shoe)
    return (
      <g transform="translate(240 136) rotate(18)">
        <circle r="76" stroke={gold} strokeWidth="43" fill="none" />
        <path
          d="M-88 -7L-96 -60L-58 -109H58L96 -60L88 -7L59 18H-59Z"
          fill={gold}
          stroke={navy}
          strokeWidth="4"
        />
        <path
          d="M-70 -54L-45 -91H45L70 -54L47 -7H-47Z"
          fill={navy}
          stroke={cream}
          strokeWidth="3"
        />
        <text y="-31" fontSize="50" fontWeight="1000" fill={cream} textAnchor="middle">
          YBA
        </text>
        {range(9).map((i) => (
          <circle key={i} cx={-48 + i * 12} cy="-100" r="4" fill={cream} />
        ))}
      </g>
    )
  return (
    <g
      transform="translate(229 126) rotate(-12)"
      stroke={navy}
      strokeLinejoin="round"
      strokeWidth="5"
    >
      <path
        d="M-157 -77Q-115 -43 -67 -96L-23 -35L71 14L151 39Q189 57 164 72L59 89H-167L-175 48L-152 9Z"
        fill={cream}
      />
      <path d="M-162 -57L-146 -21L-161 28L-82 50L-51 -47L-67 -93Q-109 -45 -162 -77Z" fill={hot} />
      <path d="M-172 39L-82 45L-7 65L163 53L169 72L46 94H-163Z" fill={gold} />
      <path
        d="M-22 -32L-46 -12M-3 -21L-27 -2M18 -11L-7 7M39 -1L14 14M61 10L39 25"
        strokeWidth="9"
      />
      <path d="M-117 6Q-63 -21 -63 13L-84 24L-18 11L-53 34L35 22" fill="none" strokeWidth="3" />
    </g>
  )
}

function Countdown({ accent, hot }: { accent: string; hot: string }) {
  return (
    <g transform="translate(240 135) rotate(-12)">
      {range(22).map((i) => (
        <path
          key={i}
          d={`M${-260 + i * 25} -150L0 5L${-100 + i * 8} -150`}
          fill={i % 2 ? hot : navy}
          opacity=".23"
        />
      ))}
      <circle r="112" fill={navy} stroke={accent} strokeWidth="3" />
      {range(60).map((i) => (
        <path
          key={i}
          d={i % 5 ? 'M0 -105V-98' : 'M0 -105V-89'}
          stroke={i % 5 ? accent : hot}
          strokeWidth={i % 5 ? 2 : 6}
          transform={`rotate(${i * 6})`}
        />
      ))}
      <path d="M0 -88V0L68 27" fill="none" stroke={hot} strokeWidth="6" />
      <path
        d="M-70 -132L-24 -76L-33 -65L10 -19L-4 7L62 42L42 76L95 147"
        stroke={cream}
        fill="none"
        strokeWidth="3"
      />
      <rect x="-92" y="-28" width="184" height="62" fill={navy} />
      <text
        textAnchor="middle"
        y="22"
        fontFamily="monospace"
        fontWeight="900"
        fontSize="61"
        fill={accent}
      >
        00:47
      </text>
    </g>
  )
}

function CatCatch({ ball, accent }: { ball: string; accent: string }) {
  return (
    <g transform="translate(286 153) rotate(10)">
      <path
        d="M-124 164L-111 75L-192 14L-152 -24L-64 21Q10 9 79 34L169 84L133 139L91 113L89 180Z"
        fill="#ed8433"
        stroke={navy}
        strokeWidth="6"
      />
      <path
        d="M-90 169L-99 67L-79 20L63 25L98 78L91 176Z"
        fill={accent}
        stroke={navy}
        strokeWidth="6"
      />
      <path d="M-76 32Q-56 98 29 85L58 49" stroke={cream} strokeWidth="10" fill="none" />
      <g
        transform="translate(-1 -24) rotate(-15)"
        stroke={navy}
        strokeWidth="5"
        strokeLinejoin="round"
      >
        <path
          d="M-90 2L-91 -95L-38 -62Q0 -75 38 -62L96 -99L87 -4L106 24L88 20L99 43Q0 138 -99 43L-87 20L-109 24Z"
          fill="#f4872f"
        />
        <path d="M-84 -75L-56 -58L-79 -37ZM79 -74L54 -55L74 -36Z" fill="#b63b27" />
        <path d="M-13 -54L0 -9L11 -54M-50 -53L-23 -16L-27 -53M24 -53L22 -17L54 -56" fill={navy} />
        <path d="M-87 -41Q-8 -59 87 -39L88 -19Q4 -40 -88 -19Z" fill={cream} />
        <path d="M-80 -9L-15 10Q-64 48 -80 -9ZM73 -9L15 10Q59 48 73 -9Z" fill={cream} />
        <path d="M-68 0L-56 3L-58 13L-64 11ZM31 7L43 3L38 18Z" fill={navy} />
        <path d="M-62 45Q-54 18 0 26Q51 18 61 45Q2 105 -62 45Z" fill={cream} stroke="none" />
        <path d="M-16 22H13L0 35ZM-31 43Q-5 50 0 34Q7 46 33 41Q1 84 -31 43Z" fill={navy} />
        <path
          d="M-45 37L-116 28M-47 46L-122 58M43 34L121 23M52 44L119 59"
          fill="none"
          strokeWidth="3"
        />
      </g>
      <CourtBall x={-148} y={-7} r={76} fill={ball} />
      <path
        d="M-112 79Q-157 90 -187 55Q-200 37 -184 33L-159 47L-175 25Q-170 14 -157 21L-134 41L-145 19Q-138 9 -125 18L-98 53Z"
        fill="#ffad53"
        stroke={navy}
        strokeWidth="5"
      />
    </g>
  )
}
export function Print({ plate, s }: { plate: Plate; s: Life }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [accent, hot, dark] = palettes[s.era]
  const gold = 'url(#g' + id + ')',
    ball = 'url(#b' + id + ')'
  const arena = ['crown', 'swish', 'miss', 'tunnel', 'cat'].includes(plate)
  return (
    <svg
      viewBox="0 0 480 270"
      role="img"
      aria-label={labels[plate]}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={'g' + id}>
          <stop stopColor="#954420" />
          <stop offset=".16" stopColor="#ffe490" />
          <stop offset=".26" stopColor="#fff4be" />
          <stop offset=".47" stopColor="#d98027" />
          <stop offset=".69" stopColor="#ffce52" />
          <stop offset=".83" stopColor="#fffbd1" />
          <stop offset="1" stopColor="#ce611f" />
        </linearGradient>
        <radialGradient id={'b' + id} cx=".28" cy=".26" r=".85">
          <stop stopColor="#ffb35d" />
          <stop offset=".52" stopColor="#ed5829" />
          <stop offset=".85" stopColor="#a42b19" />
          <stop offset="1" stopColor="#ff9657" />
        </radialGradient>
        <radialGradient id={'l' + id} cy=".42" r=".7">
          <stop stopColor={accent} />
          <stop offset=".65" stopColor={dark} />
          <stop offset="1" stopColor={navy} />
        </radialGradient>
        <pattern id={'dots' + id} width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill={navy} />
        </pattern>
        <pattern id={'bleachers' + id} width="56" height="19" patternUnits="userSpaceOnUse">
          <rect width="56" height="19" fill={navy} />
          {range(18).map((i) => (
            <path
              key={i}
              d={`M${(i * 19) % 56} ${4 + ((i * 11) % 14)}v-3h3v3`}
              fill={[hot, cream, dark, accent, '#734358'][i % 5]}
            />
          ))}
        </pattern>
      </defs>
      <rect width="480" height="270" fill={'url(#l' + id + ')'} />
      {arena && (
        <>
          <path d="M0 88Q240 138 480 88V270H0Z" fill={'url(#bleachers' + id + ')'} />
          <path d="M0 137Q240 183 480 137" stroke={navy} strokeWidth="20" fill="none" />
          <path d="M0 137Q240 183 480 137" stroke={hot} strokeWidth="6" fill="none" />
          {[-1, 1].map((sign) => (
            <g key={sign} transform={`translate(240) scale(${sign} 1)`}>
              <path d="M51 77L118 70L239 249H-87Z" fill={cream} opacity=".13" />
              {range(13).map((i) => (
                <rect key={i} x={42 + i * 14} y={83 - i * 1.7} width="11" height="7" fill={cream} />
              ))}
            </g>
          ))}
        </>
      )}
      {plate === 'cat' && <CatCatch ball={ball} accent={accent} />}
      {plate === 'tunnel' && <Tunnel accent={accent} hot={hot} ball={ball} />}
      {plate === 'bus' && <Bus accent={accent} hot={hot} />}
      {plate === 'ticket' && <Paper s={s} hot={hot} accent={accent} />}
      {plate === 'crown' && (
        <>
          <GoldCup gold={gold} ball={ball} />
          {range(64).map((i) => (
            <rect
              key={i}
              x={12 + ((i * 13) % 456)}
              y={7 + ((i * 79) % 252)}
              width="4"
              height="10"
              fill={[accent, hot, cream, '#ffbf26'][i % 4]}
              transform={`rotate(${(i * 17) % 160} ${12 + ((i * 13) % 456)} ${7 + ((i * 79) % 252)})`}
            />
          ))}
        </>
      )}
      {(plate === 'swish' || plate === 'miss') && <Hoop hit={plate === 'swish'} ball={ball} />}
      {(plate === 'chalk' || plate === 'shop') && (
        <Board accent={accent} hot={hot} shop={plate === 'shop'} />
      )}
      {(plate === 'ring' || plate === 'shoes') && (
        <Relic shoe={plate === 'shoes'} hot={hot} gold={gold} />
      )}
      {plate === 'clock' && <Countdown hot={hot} accent={accent} />}
      <rect width="480" height="270" opacity=".19" fill={'url(#dots' + id + ')'} />
    </svg>
  )
}
