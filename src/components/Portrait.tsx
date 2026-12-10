import { memo, useId } from 'react'
import type { Character } from '../types'

function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const HAIR = ['#1f1712', '#3b2a1c', '#5a3d24', '#2a2420', '#6e5333', '#4b3a2e']
const COAT = ['#1d2a26', '#2b2320', '#22252e', '#2e2a1f', '#3a1f22', '#1f2430']
const DRESS = ['#4a1f2a', '#1f3340', '#3b2f4a', '#2d3a2a', '#5a3a22']

/** Gravür tadında, veri odaklı stilize portre. `character.image` verilirse onu kullanır. */
export const Portrait = memo(function Portrait({ character: c }: { character: Character }) {
  const uid = useId().replace(/:/g, '')
  if (c.image) return <img className="portrait-img" src={c.image} alt="" draggable={false} />

  const h = hash(c.id)
  const old = c.age === 'old'
  const child = c.age === 'child'
  const female = c.gender === 'f'
  const clergy = c.look === 'clergy'
  const officer = c.look === 'officer'
  const hair = old ? (h % 2 ? '#9c968c' : '#c2bcb0') : HAIR[h % HAIR.length]
  const coat = clergy ? '#141414' : female ? DRESS[(h >> 3) % DRESS.length] : COAT[(h >> 3) % COAT.length]
  const skin = '#e6d2b0'
  const shade = '#c9ae86'
  const ink = '#2a1f17'
  const beardStyle = female || child ? 0 : clergy ? 3 : old ? 2 : (h >> 5) % 3 // 0 yok, 1 bıyık, 2 sakal, 3 uzun sakal
  const scale = child ? 0.84 : 1

  return (
    <svg className="portrait-svg" viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <radialGradient id={`bg${uid}`} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#5d6b63" />
          <stop offset="60%" stopColor="#2c3631" />
          <stop offset="100%" stopColor="#141a17" />
        </radialGradient>
        <pattern id={`hatch${uid}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="3" stroke="#000" strokeWidth="0.8" />
        </pattern>
        <radialGradient id={`vig${uid}`} cx="50%" cy="45%" r="65%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>

      <rect width="100" height="120" fill={`url(#bg${uid})`} />

      <g transform={`translate(50 120) scale(${scale}) translate(-50 -120)`}>
        {/* kadın: arka saç */}
        {female && <path d="M28 52 C26 28 74 28 72 52 C74 70 70 84 64 90 L36 90 C30 84 26 70 28 52 Z" fill={hair} />}

        {/* gövde */}
        <path d="M6 120 C8 96 28 86 50 86 C72 86 92 96 94 120 Z" fill={coat} />
        {female ? (
          <path d="M36 88 Q50 104 64 88 Z" fill={shade} />
        ) : clergy ? null : (
          <>
            <path d="M43 86 L50 102 L57 86 Z" fill="#ece4d4" />
            <path d="M47 90 L50 97 L53 90 Z" fill={ink} />
          </>
        )}
        {officer && (
          <>
            <ellipse cx="20" cy="96" rx="10" ry="3.5" fill="#c9a65a" transform="rotate(-18 20 96)" />
            <ellipse cx="80" cy="96" rx="10" ry="3.5" fill="#c9a65a" transform="rotate(18 80 96)" />
            <circle cx="50" cy="108" r="1.6" fill="#c9a65a" />
            <circle cx="50" cy="115" r="1.6" fill="#c9a65a" />
          </>
        )}

        {/* boyun ve baş */}
        <rect x="44" y="68" width="12" height="20" rx="4" fill={shade} />
        <ellipse cx="50" cy="52" rx="15.5" ry="19.5" fill={skin} />
        <ellipse cx="35" cy="54" rx="2.4" ry="4" fill={shade} />
        <ellipse cx="65" cy="54" rx="2.4" ry="4" fill={shade} />

        {/* yüz */}
        <path d={`M40 ${old ? 46 : 45} q4 -2 7 0 M53 ${old ? 46 : 45} q4 -2 7 0`} stroke={ink} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <ellipse cx="43.5" cy="49.5" rx="1.6" ry="1.2" fill={ink} />
        <ellipse cx="56.5" cy="49.5" rx="1.6" ry="1.2" fill={ink} />
        <path d="M50 51 L48.3 58.5 L51 59" stroke={shade} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M45.5 64 Q50 66 54.5 64" stroke="#8a5a48" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        {old && <path d="M38 41 q3 -1 6 0 M56 41 q3 -1 6 0" stroke={shade} strokeWidth="0.8" fill="none" />}

        {/* saç */}
        {clergy ? (
          <>
            <path d="M31 46 C31 26 69 26 69 46 L69 36 C69 22 31 22 31 36 Z" fill="#141414" />
            <rect x="31" y="14" width="38" height="22" rx="3" fill="#141414" />
            <path d="M31 30 L22 92 L34 90 Z M69 30 L78 92 L66 90 Z" fill="#141414" />
          </>
        ) : female ? (
          <>
            <path d="M34 50 C32 28 68 28 66 50 C63 40 56 36 50 35 C44 36 37 40 34 50 Z" fill={hair} />
            <path d="M50 34 L50 40" stroke="#000" strokeOpacity="0.25" strokeWidth="1" />
            {(h >> 7) % 2 === 0 && <circle cx="50" cy="28" r="7" fill={hair} />}
          </>
        ) : old && h % 3 === 0 ? (
          <path d="M34 54 C32 44 34 38 38 36 L38 50 Z M66 54 C68 44 66 38 62 36 L62 50 Z" fill={hair} />
        ) : (
          <path
            d={
              h % 2
                ? 'M34 52 C31 30 69 28 66 52 C65 42 60 37 50 37 C42 37 36 42 34 52 Z'
                : 'M34 50 C32 30 64 26 67 48 C62 40 52 36 44 40 C39 42 36 46 34 50 Z'
            }
            fill={hair}
          />
        )}

        {/* sakal / bıyık */}
        {beardStyle === 1 && <path d="M43 62 Q50 58 57 62 Q50 61 43 62 Z" fill={hair} stroke={hair} strokeWidth="1.5" />}
        {beardStyle === 2 && (
          <path d="M35 55 C35 80 65 80 65 55 C62 66 58 62 50 62 C42 62 38 66 35 55 Z" fill={hair} />
        )}
        {beardStyle === 3 && (
          <path d="M35 55 C33 90 45 104 50 106 C55 104 67 90 65 55 C62 66 58 62 50 62 C42 62 38 66 35 55 Z" fill={hair} />
        )}
      </g>

      <rect width="100" height="120" fill={`url(#hatch${uid})`} opacity="0.12" />
      <rect width="100" height="120" fill={`url(#vig${uid})`} />
    </svg>
  )
})
