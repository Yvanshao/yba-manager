import { gameContext, type Life } from './engine.ts'

function Guard({
  x,
  y,
  red = false,
  ball = false,
}: {
  x: number
  y: number
  red?: boolean
  ball?: boolean
}) {
  const jersey = red ? '#ff7555' : '#62efd5'
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="16" rx="19" ry="4" fill="#10131c" opacity=".5" />
      <g stroke="#0a1220" strokeWidth="2.4" strokeLinejoin="round">
        <path fill="#b77755" d="M-9 -1L-17 12L-10 13L0 4L7 15H14L9 -3Z" />
        <path fill={jersey} d="M-10 -20L-5 -23H6L10 -19L9 -8L13 2L3 4L0 0L-3 4L-13 1L-9 -9Z" />
        <path
          fill="#d09465"
          d={
            red
              ? 'M-9 -20L-22 -17L-31 -22L-33 -18L-22 -10L-9 -13M10 -20L24 -16L30 -25L34 -22L27 -10L10 -13'
              : 'M-9 -20L-17 -14L-14 -4L-10 -6L-11 -12L-8 -14M9 -20L17 -11L19 -2L15 -1L12 -9L8 -11'
          }
        />
        <path fill="#d89c6a" d="M-6 -29L-4 -35H5L7 -29L5 -22L1 -19L-6 -23Z" />
        <path fill="#091725" d="M-7 -28V-35L-2 -38L5 -37L7 -30L3 -31L-2 -30Z" />
        <path fill="#fff1d4" d="M-18 11L-9 12L-8 17H-20ZM8 12L15 11L20 16H7Z" />
        {ball && (
          <g fill="#ff8a34">
            <circle cx="21" cy="-3" r="8" />
            <path d="M14 -5L28 -1M22 -10L20 4" strokeWidth="1.5" />
          </g>
        )}
      </g>
    </g>
  )
}
export function ReadPlay({ s, direction }: { s: Life; direction?: 'left' | 'right' | 'special' }) {
  const { defense, open, teammate } = gameContext(s)
  const double = defense === '包夹持球人',
    inside = defense === '收缩禁区',
    rush = defense === '扑防外线'
  const ink = '#f4e2bc'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 480 270"
      role="img"
      aria-label={'关键球站位示意，' + defense + '，' + teammate + (open ? '空位' : '被紧逼')}
    >
      <rect width="480" height="270" fill="#0e1c2c" />
      <path d="M-2 19H354V251H-2" fill="#79513e" />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M0 ${25 + i * 18}H354`} stroke="#af7e51" strokeWidth="8" opacity=".27" />
      ))}
      <g stroke={ink} strokeWidth="2" fill="none">
        <path d="M0 20H354V251H0M354 39H263A106 106 0 0 0 263 232H354" />
        <path d="M354 91H269V179H354" fill="#9c3e29" />
        <circle cx="269" cy="135" r="44" />
        <path d="M337 112V158" strokeWidth="6" />
        <circle cx="325" cy="135" r="10" stroke="#ff7842" strokeWidth="5" />
      </g>
      <g fill="none" strokeLinecap="round" strokeWidth="4" strokeDasharray="7 8">
        {(!direction || direction === 'special') && (
          <path d="M120 151Q200 32 320 56" stroke="#65f6df" />
        )}
        {direction === 'right' && <path d="M110 128Q215 -5 325 135" stroke="#ffcc58" />}
        {direction === 'left' && <path d="M112 161Q199 227 321 140" stroke="#ffcc58" />}
      </g>
      <Guard x={inside ? 245 : rush ? 143 : 177} y={inside ? 154 : 143} red />
      <Guard x={open ? (double ? 140 : 234) : 282} y={open ? (double ? 190 : 201) : 78} red />
      <Guard x={314} y={59} />
      <Guard x={94} y={167} ball />
      <g fontWeight="800" fontSize="14" textAnchor="middle">
        <text x="414" y="43" fill="#65f6df" fontSize={teammate.length > 7 ? 11 : 14}>
          {teammate}
        </text>
        <text x="414" y="64" fill={ink}>
          {open ? '空位' : '被紧逼'}
        </text>
        <text x="94" y="205" fill={ink}>
          你
        </text>
        <text x="413" y="137" fill="#ff8b62">
          防守
        </text>
        <text x="413" y="157" fontSize="13" fill={ink}>
          {defense}
        </text>
      </g>
      <text x="12" y="244" fontSize="12" fontWeight="700" fill={ink}>
        局部站位示意
      </text>
    </svg>
  )
}
