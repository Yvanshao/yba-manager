import { useId } from 'react'

type Scene =
  | 'hero'
  | 'coach'
  | 'rival'
  | 'agent'
  | 'mascot'
  | 'street'
  | 'system'
  | 'game'
  | 'night'
  | 'team'

// Ink, paper, jersey, spotlight, ochre and burnt umber, like six screen-print plates.
const inks = [
  ['#221f20', '#f2e4bc', '#827464', '#bf4836', '#ddcba1', '#a28c6f'],
  ['#271b37', '#ffe7b3', '#ee6241', '#ffbb36', '#fbac70', '#ae4834'],
  ['#0d1c30', '#fff2ce', '#46cfbb', '#ff5941', '#f3a970', '#b44d39'],
  ['#10102f', '#f1ebff', '#54e9ed', '#ac76ff', '#f59d91', '#98468a'],
]

export function Art({ scene, era }: { scene: Scene; era: number }) {
  const key = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [ink, paper, jersey, hot, skin, shade] = inks[era] ?? inks[2]
  const dots = 'url(#dots' + key + ')'
  const hatch = 'url(#hatch' + key + ')'
  const night = scene === 'night'
  const tech = scene === 'system'
  const empty = night || scene === 'street'
  const game = scene === 'game'
  const rim = game || empty

  function ball(x: number, y: number, r: number) {
    return (
      <g transform={`translate(${x} ${y}) scale(${r / 60}) rotate(-26)`} stroke="none">
        <circle r="60" fill={hot} stroke={ink} strokeWidth="5" />
        <path fill={ink} opacity=".34" d="M-54 25Q30 62 50-32A60 60 0 0 1-54 25" />
        <path fill={dots} d="M-51 32Q23 68 54-21A60 60 0 0 1-51 32" />
        <path
          d="M-59 3Q-11-34 59 6M-37-47Q19-36 27 53M32-49Q-6-35 53 25M-59-9Q-1-6-17 56"
          stroke={ink}
          strokeWidth="4.4"
          fill="none"
        />
        <path fill={paper} d="M-53-17Q-49-36-34-42L-25-38Q-39-34-53-17M-20-49L-9-54 2-53-10-46Z" />
      </g>
    )
  }

  function basket() {
    return (
      <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
        <path d="M19 197V60L63 48V63L31 73V197Z" fill={ink} />
        <path d="M21 184V91" stroke={jersey} strokeWidth="2" />
        <path d="M45 21L117 35 114 99 43 76Z" fill={paper} />
        <path d="M51 28L111 40 109 91 49 72Z" fill={jersey} strokeWidth="2" />
        <path
          d="M56 30L68 33 50 68 50 50M82 35L88 36 65 78 60 76"
          fill={paper}
          opacity=".45"
          stroke="none"
        />
        <path d="M74 77V55L98 61V84" stroke={ink} fill="none" strokeWidth="3" />
        <path d="M80 79L93 85" strokeWidth="7" />
        <g fill="none" stroke={paper} strokeWidth="1.8">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M${90 + i * 8} 85l${6 - i * 2} 30 M${90 + i * 8} 85l${32 - i * 12} 30`}
            />
          ))}
          <path d="M93 98Q110 102 126 98M95 108Q110 111 124 108" />
        </g>
        <ellipse cx="110" cy="85" rx="23" ry="4" fill="none" strokeWidth="7" />
        <ellipse cx="110" cy="85" rx="23" ry="4" fill="none" stroke={hot} strokeWidth="3" />
      </g>
    )
  }

  function portrait(
    kind: 'ace' | 'coach' | 'agent' | 'rival',
    x: number,
    y: number,
    k: number,
    flip = false,
  ) {
    const coach = kind === 'coach',
      agent = kind === 'agent',
      rival = kind === 'rival'
    const cloth = rival ? hot : jersey
    const light = rival ? shade : skin
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`} strokeLinejoin="round">
        {agent && (
          <path
            d="M-6 30Q12-22 75 0Q118 7 118 84L141 174 83 199 2 178-14 188-1 114-17 143Z"
            fill={ink}
          />
        )}
        {/* Neck, trapezius and shoulder silhouette. */}
        <path
          d="M21 89L103 60 107 118 173 142Q206 150 229 252H-84Q-78 161-46 145L18 119Z"
          fill={light}
          stroke={ink}
          strokeWidth="6"
        />
        <path d="M22 93L93 83 50 157 13 127Z" fill={ink} />
        <path d="M61 142L97 85 88 121 127 140 90 132 67 147 54 172Z" fill={rival ? ink : shade} />
        <path d="M106 114L166 142 124 132 109 125Z" fill={paper} />
        <path d="M151 155L190 159 205 174 215 208 198 182 171 172 155 184Z" fill={paper} />
        {agent || coach ? (
          <g>
            <path
              d="M-90 260L-75 182Q-70 142 17 116L45 162 108 110 182 141Q209 153 234 260Z"
              fill={ink}
              stroke={ink}
              strokeWidth="7"
            />
            <path d="M13 119L43 154 109 114 50 236 9 147Z" fill={paper} />
            <path
              d="M12 112L16 216-30 147 2 142-12 132M108 108L148 131 117 143 135 153 52 232Z"
              fill={agent ? hot : jersey}
            />
            <path d="M120 134L54 220 133 154 114 142Z" fill={dots} />
            <path d="M154 138L191 153 215 200 189 168" fill={jersey} />
            <path d="M-72 171L-48 153-60 165-80 225" fill={paper} />
            {coach && (
              <g stroke={ink} strokeWidth="4">
                <path fill="none" d="M20 129L38 196 83 134" />
                <path fill={hot} d="M34 194H72V202H52A11 11 0 1 1 34 194" />
              </g>
            )}
          </g>
        ) : (
          <g>
            <path
              d="M-55 151L-8 127Q8 189 58 165Q91 149 110 122L166 142Q133 187 164 251H-61Q-24 174-55 151"
              fill={cloth}
              stroke={ink}
              strokeWidth="6"
            />
            <path
              d="M-9 131Q5 218 116 126M-49 149Q-22 176-53 247M161 142Q130 180 159 246"
              stroke={paper}
              strokeWidth="5"
              fill="none"
            />
            <path
              d="M-29 157L12 197-32 176M117 155L74 199 103 181 57 241H144L124 197Z"
              fill={dots}
            />
            <path d="M-24 198L107 164-15 220" fill={ink} />
            <path d="M-16 210L90 182 70 196-20 224Z" fill={paper} />
            <path d="M114 149L105 162 117 155 122 161 129 140Z" fill={ink} />
          </g>
        )}
        {/* Asymmetric three-quarter face. */}
        <path
          d="M-2 37L26 9 85 10 106 44 91 90 74 110 32 135 12 129 5 110 1 94-4 76 1 65Z"
          fill={light}
          stroke={ink}
          strokeWidth="5"
        />
        <path
          d="M-1 37L43 29 12 53 7 67 4 54M6 93L15 82 17 94M11 104L25 105 15 108M17 122L37 124 23 127Z"
          fill={paper}
        />
        <path
          d="M48 28L80 32 70 55 46 66 34 81 63 75 55 93 31 110 42 113 25 132 77 108 94 79 90 44Z"
          fill={rival ? ink : shade}
          opacity={rival ? 0.56 : 1}
        />
        <path d="M44 123L57 98 78 79 74 103Z" fill={dots} />
        <path d="M81 70Q103 52 98 76L90 91 81 92" fill={light} stroke={ink} strokeWidth="4" />
        <path d="M86 76L94 69 87 87 84 82Z" fill={ink} />
        <path d="M5 57L17 63 12 74 4 69M32 66L65 57 51 72 37 74Z" fill={paper} />
        <path d="M2 54L19 60 18 66 1 60M29 62L60 51 71 55 55 56 29 69Z" fill={ink} />
        <path
          d="M5 59L11 63 10 71 5 69M36 65L45 63 45 69 41 73 36 71M23 65L18 85 28 89 12 89 11 85Z"
          fill={ink}
        />
        <path d="M31 84L35 86 30 90M44 75L60 69 54 74M20 113L36 111 26 115" fill={ink} />
        {rival ? (
          <path d="M14 101L34 99 54 90 38 106 22 106Z" fill={paper} stroke={ink} strokeWidth="3" />
        ) : (
          <path d="M13 104L21 99 43 98 50 102 31 101Z" fill={ink} />
        )}
        {coach && (
          <path
            d="M12 98L43 88 51 106 32 98 11 107M12 116L30 123 65 98 80 79 73 110 30 139 13 133Z"
            fill={ink}
          />
        )}
        {coach ? (
          <g>
            <path
              d="M-7 53L-11 15 6 20 5-2 50 9 92 2 116 29 101 65 80 77 74 48 36 34Z"
              fill={paper}
              stroke={ink}
              strokeWidth="5"
            />
            <path d="M19 23L70 36 95 28 82 45 108 36 100 58 80 70 69 44" fill={ink} />
            <path
              d="M15 49L45 41 59 43 19 52M16 55L52 48 28 55M55 79L64 76 62 86M36 89L52 94 43 86"
              fill={ink}
            />
          </g>
        ) : agent ? (
          <g>
            <path
              d="M-9 53Q1-19 56-9Q119-8 106 59L88 68 85 148 74 129 75 76 55 29Q16 63-9 53"
              fill={ink}
            />
            <path d="M5 37L27 13 60 5 34 16 25 30 41 20 21 37" fill={jersey} />
            <path d="M-8 55L20 61 16 79 0 76ZM27 61L70 51 59 76 34 79Z" fill={ink} />
            <path d="M17 64L29 64M64 57L94 58" stroke={ink} strokeWidth="4" />
            <path d="M34 64L60 58 39 67M2 61L13 65 5 65" fill={paper} />
            <path d="M83 93L90 97 84 115 78 97Z" fill={paper} stroke={ink} strokeWidth="2" />
            <path d="M12 102L27 98 41 101 25 107Z" fill={hot} />
            <path d="M65 115L86 86 78 118Z" fill={hot} />
          </g>
        ) : (
          <g>
            <path
              d="M-2 51L-14 28 0 30-14 11 10 15 14-1 29 4 45-14 47-4 79-17 71-5 106-3 98 7 129 20 111 25 119 44 101 62 86 66 76 79 71 41 60 34 35 44 40 33 14 46 16 37Z"
              fill={ink}
            />
            <path
              d="M-4 16L15 21 17 9 30 15 44 2 42 13 76-8 59 13 87 1 67 21 75 12 49 21 53 14 15 32 22 23Z"
              fill={rival ? jersey : hot}
            />
            <path d="M77 48L106 36 90 47 104 43 82 57Z" fill={shade} />
            {rival && (
              <path
                d="M-7 31L104 21 103 41 67 33 1 46Z"
                fill={paper}
                stroke={ink}
                strokeWidth="3"
              />
            )}
          </g>
        )}
      </g>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 480 270"
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      <defs>
        <pattern
          width="5"
          height="5"
          id={'dots' + key}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <circle cx="2.5" cy="2.5" r="1.2" fill={ink} />
        </pattern>
        <pattern
          width="6"
          height="6"
          id={'hatch' + key}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <path stroke={ink} strokeWidth="1.2" d="M2 0V6" />
        </pattern>
      </defs>
      <rect width="480" height="270" fill={night || tech ? ink : jersey} />
      <path d="M0 0H480V112L0 190Z" fill={dots} opacity=".42" />
      <path
        d="M0 0H130L0 44M480 0H204L480 44M480 72L115 102 480 59"
        fill={paper}
        opacity={night || tech ? 0.13 : 0.38}
      />
      <circle
        cx={night ? 342 : 222}
        cy="112"
        r={night ? 78 : 151}
        fill={tech ? jersey : night ? hot : paper}
      />
      <circle
        cx={night ? 342 : 222}
        cy="112"
        r={night ? 89 : 164}
        fill="none"
        stroke={paper}
        strokeWidth="1.5"
      />
      <path
        d="M0 112L153 86 37 113 197 87 0 140M480 79L329 125 480 99M0 51L60 53 0 57"
        fill={night ? hot : jersey}
      />
      <path d="M0 181L479 75V185H0Z" fill={hatch} opacity=".35" />
      {!tech && (
        <g>
          {Array.from({ length: 27 }, (_, i) => {
            const height = 25 + ((i * 17) % 9) * (era === 0 ? 5 : 9) + (i === 19 ? 52 : 0)
            return (
              <g key={i} transform={`translate(${i * 19 - 6},${186 - height})`}>
                <path d={`M0 ${height}V4L12 0 22 5V${height}Z`} fill={ink} />
                <path d={`M1 4L12 1V${height}H1Z`} fill={jersey} opacity=".4" />
                {i % 4 === 1 && <path d="M6 6V-6H8V-17H9V7Z" fill={ink} />}
                {era === 3 && i % 3 === 0 && (
                  <g stroke={jersey} fill="none">
                    <path d="M2 5L9-40 11 5" fill={ink} />
                    <ellipse cy="-18" cx="8" rx="16" ry="4" />
                    <path d={`M14 7V${height}`} strokeWidth="2" />
                  </g>
                )}
                {era === 0 && i % 4 === 0 && (
                  <g fill={ink}>
                    <path
                      d="M2 4L4-10 0-10V-22L8-26 16-22V-10H12L14 4ZM5-7V0H11V-7Z"
                      fillRule="evenodd"
                    />
                    <path d="M0-15H16M0-20H16" stroke={paper} opacity=".6" />
                  </g>
                )}
                {Array.from({ length: Math.floor(height / 9) - 1 }, (_, j) => (
                  <path
                    key={j}
                    d={`M3 ${7 + j * 9}h6v3H3Z`}
                    fill={(j * i) % 7 < 2 ? paper : ink}
                    opacity={night ? 0.85 : 0.6}
                  />
                ))}
              </g>
            )
          })}
          <path fill={ink} d="M0 127L67 177 375 158 480 121V270H0Z" />
          <path d="M0 174H480M0 167H480" stroke={jersey} strokeWidth="1.5" />
          {night && (
            <g>
              <path
                d="M0 0L263 177H309L144 0M480 3L281 177H246L405 0"
                fill={jersey}
                opacity=".18"
              />
              {Array.from({ length: 26 }, (_, i) => (
                <circle
                  key={i}
                  cx={(i * 23) % 475}
                  cy={(i * 41) % 87}
                  r={i % 3 ? 1 : 2}
                  fill={paper}
                />
              ))}
            </g>
          )}
          <path d="M0 185L480 173V270H0Z" fill={night ? ink : hot} />
          <path fill={dots} opacity=".35" d="M0 185H480V190L0 211Z" />
          <path
            fill={ink}
            opacity=".24"
            d="M0 270L289 189 20 270H85L295 189 202 270H365L305 188 432 270"
          />
          <path
            d="M-15 203L480 182M-6 256L480 214M112 183L6 270M411 175L525 229"
            fill="none"
            stroke={paper}
            strokeWidth="2"
          />
          <ellipse
            cx="279"
            cy="211"
            rx="149"
            ry="18"
            stroke={paper}
            strokeWidth="2"
            fill="none"
            transform="rotate(-4 279 211)"
          />
          {night && (
            <path d="M0 223L198 208 68 222 132 219 0 234M468 270L343 195 382 210Z" fill={hot} />
          )}
          <g transform={rim ? 'translate(0 -8)' : 'translate(-7 7) scale(.85)'}>{basket()}</g>
        </g>
      )}
      {empty && (
        <>
          <ellipse cx="295" cy="246" rx="98" ry="8" fill={ink} />
          {ball(295, 206, 42)}
          <path d="M0 271V217L62 202 149 273M359 270L480 221V270" fill={ink} />
          <path d="M0 245L46 226 86 242 21 239M420 263L470 245 480 246Z" fill={hatch} />
          {night && (
            <g transform="translate(142 57)">
              <path d="M0 0L104-12 99 30 0 39Z" fill={ink} stroke={paper} strokeWidth="2" />
              <path
                d="M8 23L15 22 19 6 25 31 31 13 37 19 41 9 47 22 54 7 60 24 65 0 72 12 77 6 81 16 94 12"
                fill="none"
                stroke={hot}
                strokeWidth="3"
              />
              <path d="M48 36V130" stroke={ink} strokeWidth="4" />
            </g>
          )}
        </>
      )}
      {!empty && !tech && (
        <g>
          <path d="M0 165L240 112 0 211M480 0L250 150 480 47M480 168L247 181 480 189" fill={ink} />
          <path
            d="M0 165L207 122 0 183M0 144L144 121 0 151M480 61L314 132 480 82M480 184L338 184 480 192"
            fill={paper}
          />
          <path d="M0 255L283 148 0 270M480 0H391L305 95 413 19Z" fill={hatch} />
        </g>
      )}
      {scene === 'hero' && (
        <>
          <path d="M-1 221L243 125 96 215 190 182 130 270H0" fill={ink} />
          <path d="M1 256L205 159 6 241M480 98L372 136 480 118Z" fill={hot} />
          {portrait('ace', 234, 35, 1.26)}
          {ball(416, 219, 81)}
          <path
            d="M369 273L351 244 348 212Q350 203 356 211L370 239 377 243 367 205Q370 196 376 203L390 235 398 240 395 207Q398 198 405 206L422 247 433 228Q441 221 441 234L436 271"
            fill={skin}
            stroke={ink}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M355 232L367 247 387 262 370 261M378 230L391 246 400 266 388 251M403 225L421 252 419 266Z"
            fill={shade}
          />
          <path d="M18 266L160 220 104 251 134 244 97 270Z" fill={jersey} />
        </>
      )}
      {scene === 'agent' && (
        <>
          {portrait('agent', 264, 36, 1.15, true)}
          <g transform="translate(322 102) rotate(12)">
            <path d="M0 0H121V178H0Z" fill={paper} stroke={ink} strokeWidth="6" />
            <path d="M0 0H121V24H0Z" fill={ink} />
            <path
              d="M16 38H64M16 51H102M16 62H99M16 73H62M16 104H100"
              stroke={ink}
              strokeWidth="4"
            />
            <path
              d="M27 107Q41 75 35 111L52 92 43 109 65 100"
              fill="none"
              stroke={hot}
              strokeWidth="4"
            />
            <path d="M116 69L73 139 87 131 126 74Z" fill={jersey} stroke={ink} strokeWidth="3" />
          </g>
        </>
      )}
      {scene === 'rival' && (
        <>
          <path d="M109 0H480V126L0 270Z" fill={hot} />
          <path d="M0 270L390 0H480V69Z" fill={dots} opacity=".6" />
          {portrait('rival', 277, 18, 1.55, true)}
          <path d="M0 269L262 205 89 258 177 244 97 270M480 184L330 231 480 207" fill={paper} />
        </>
      )}
      {scene === 'coach' && (
        <>
          {portrait('coach', 220, 19, 1.25)}
          <g transform="translate(38 123) rotate(-7)">
            <rect width="131" height="173" fill={ink} stroke={paper} strokeWidth="5" />
            <path
              d="M35 1V50H92V1M12 2A54 54 0 0 0 119 2M1 106H129"
              stroke={paper}
              strokeWidth="2"
              fill="none"
            />
            <circle cx="64" cy="51" r="18" stroke={paper} strokeWidth="2" fill="none" />
            <path
              stroke={hot}
              strokeWidth="5"
              d="M18 66L32 82M32 66L18 82M92 69L106 83M106 69L92 83"
            />
            <path
              d="M61 102Q18 69 55 31M43 33L56 30 55 45"
              fill="none"
              stroke={jersey}
              strokeWidth="4"
            />
          </g>
        </>
      )}
      {scene === 'team' && (
        <>
          {portrait('rival', 146, 82, 0.94, true)}
          {portrait('coach', 354, 64, 0.9)}
          {portrait('ace', 198, 40, 1.15)}
          {ball(312, 274, 64)}
        </>
      )}

      {scene === 'mascot' && (
        <g
          transform="translate(245 121) rotate(-8)"
          stroke={ink}
          strokeWidth="6"
          strokeLinejoin="round"
        >
          <path d="M-145 181L-130 96-71 54H76L145 89 163 181Z" fill={jersey} />
          <path d="M-84 61Q3 164 92 61" stroke={paper} fill="none" />
          <path
            d="M-98 0L-105-104-27-69Q0-78 33-70L108-108 99-12 119 33 102 28 110 52Q0 151-109 50L-98 36-120 39Z"
            fill={hot}
          />
          <path d="M-88-80L-51-64-79-40M54-61L90-83 80-39" fill={ink} />
          <path
            d="M-73-15L-21 0-51 27-80 11M73-15L21 0 51 27 80 11M-25-65L-16-32-7-68M6-68L14-32 21-65"
            fill={ink}
          />
          <path d="M-64-6L-31 2-54 6M63-6L31 2 54 6" fill={paper} stroke="none" />
          <path d="M-68 39Q-51 7-1 23 42 7 69 36 8 126-68 39Z" fill={paper} stroke="none" />
          <path d="M-15 21H17L2 35Z" fill={ink} />
          <path d="M-37 40Q-14 55 2 33 25 52 39 34L26 61 6 71-21 63Z" fill={ink} />
          <path d="M-11 55Q4 49 19 56L6 65Z" fill={hot} stroke="none" />
          <path d="M-55 32L-122 13M-56 44L-136 46M55 32L132 16M53 43L123 47" strokeWidth="4" />
          <path d="M-68-18L-82-39Q-4-59 85-37L76-15Q5-34-68-18" fill={paper} />
          <path d="M-8-40L1-45 7-32 3-31Z" fill={jersey} strokeWidth="2" />
          {ball(-142, 112, 54)}
        </g>
      )}
      {game && (
        <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
          {/* Fast break from the right wing, arm extended toward the glass. */}
          <ellipse cx="293" cy="242" rx="86" ry="6" fill={ink} stroke="none" opacity=".6" />
          <path d="M272 136L309 172 361 187 368 205 304 198 255 166" fill={shade} />
          <path d="M351 182L368 185 383 213 376 232 368 228 356 207 342 204Z" fill={paper} />
          <path d="M364 196L378 218M345 192L354 194" stroke={hot} />
          <path d="M246 123L201 135 188 155 221 203 235 198 221 158 263 157" fill={skin} />
          <path d="M193 153L220 169 228 193 207 176" fill={shade} stroke="none" />
          <path d="M210 193L231 187 242 203 222 226 197 229 195 219 215 206Z" fill={paper} />
          <path d="M198 222L215 219 235 201" fill="none" stroke={hot} />
          <path d="M246 114L281 116 315 166 278 183 255 154 234 174 211 132Z" fill={jersey} />
          <path
            d="M213 143L234 168 250 153M272 173L306 159"
            stroke={paper}
            fill="none"
            strokeWidth="5"
          />
          <path
            d="M244 77L209 48 186 40 147 30 134 13 114 10 109 21 128 43 184 62 216 94M257 78L299 86 311 101 339 79 340 68 344 66 347 72 355 54 359 54 358 64 366 59 365 66 354 85 317 126 264 115Z"
            fill={skin}
          />
          <path
            d="M138 39L193 48 211 59 209 69 187 62M275 92L312 112 348 88 317 125 282 108"
            fill={shade}
            stroke="none"
          />
          <path d="M264 56L223 66 207 87 237 137 291 124 279 75Z" fill={jersey} />
          <path
            d="M221 74L241 115 269 109 248 121 250 130 277 118 257 98 234 90"
            fill={ink}
            stroke="none"
          />
          <path d="M230 90L253 80 251 106" fill="none" stroke={paper} strokeWidth="6" />
          <path d="M269 68L273 96 284 106M216 72L210 80" fill="none" stroke={paper} />
          <g transform="translate(181 28) rotate(-20)">
            <path d="M1 8L34 6 40 29 35 36 40 53 25 59 19 44 5 43-2 24" fill={skin} />
            <path
              d="M-1 15L-10 4 3 4 0-6 16-4 34-12 30-6 46 0 40 3 47 12 34 30 27 16 22 10Z"
              fill={ink}
            />
            <path d="M-3 8L42 5" stroke={hot} strokeWidth="4" />
            <path d="M0 21L10 24M13 24L23 20M7 35L17 34" strokeWidth="3" />
          </g>
          <path d="M134 32L151 24 158 34 138 43Z" fill={jersey} />
          {ball(109, 41, 23)}
          <path
            d="M140 29L131 14 114 10 101 16Q98 20 103 20L114 18 104 24Q102 28 109 27L121 23 128 27 126 36 136 38"
            strokeWidth="2.8"
            fill={skin}
          />
          <path
            d="M130 27L147 20M95 27L81 17M93 37L55 37M99 54L83 67"
            stroke={paper}
            strokeWidth="3"
          />
        </g>
      )}
      {tech && (
        <>
          <path fill={ink} d="M0 0H480V270H0Z" opacity=".85" />
          <path
            d="M0 27H101L117 43H160M480 246H376L359 229H320M0 214H103L140 177M480 72H384L354 102"
            stroke={jersey}
            strokeWidth="1.4"
            fill="none"
          />
          <g transform="translate(240 135)">
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`rotate(${i * 90})`}>
                <path
                  d="M-89-92V-115H-50M-65-85L-37-107H-12M-94-46V-65"
                  stroke={paper}
                  strokeWidth="2"
                  fill="none"
                />
                <path d="M-111-95H-103V-62H-111Z" fill={hot} />
                <path d="M0-116L5-91 0-85-5-91Z" fill={jersey} />
              </g>
            ))}
            <circle r="87" fill={jersey} stroke={jersey} strokeDasharray="5 8" strokeWidth="11" />
            <circle r="82" fill={ink} />
            <circle r="76" stroke={paper} strokeDasharray="2 4" fill="none" />
            {ball(0, 0, 68)}
            <path d="M-27-6L0-37 30-6 1 27Z" fill={ink} />
            <path d="M-25-6Q0-26 28-6 0 15-25-6" fill={paper} />
            <circle cy="-6" r="9" fill={ink} />
            <circle cy="-8" cx="4" r="3" fill={jersey} />
            <path
              d="M-159 36Q-168 2-20-23M20-32Q155-46 161-21Q168 14 32 36T-159 36"
              fill="none"
              stroke={paper}
              strokeWidth="2"
            />
            <circle cx="-120" cy="6" r="5" fill={hot} />
            <circle cx="148" cy="-1" r="9" fill={jersey} />
          </g>
        </>
      )}
      <g fill={paper} opacity=".38">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${i * 3} ${253 + i * 2}h${60 - i * 6}v1H0Z`} />
        ))}
      </g>
    </svg>
  )
}
