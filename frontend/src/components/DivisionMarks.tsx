export function TatvaLotus() {
  return (
    <svg className="tatva-lotus" viewBox="0 0 160 112" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id="tatvaGold"
          x1="80"
          y1="6"
          x2="80"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff2c6" />
          <stop offset="48%" stopColor="#f0b652" />
          <stop offset="100%" stopColor="#a85e16" />
        </linearGradient>
        <linearGradient
          id="tatvaHighlight"
          x1="80"
          y1="10"
          x2="80"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff8df" />
          <stop offset="100%" stopColor="#c97e2a" />
        </linearGradient>
      </defs>
      {/* Outer left & right sweeping petals */}
      <path
        d="M78 104C58 95 27 83 18 58C35 55 56 64 70 86C61 68 46 57 28 60C38 78 59 90 78 100Z"
        fill="url(#tatvaGold)"
      />
      <path
        d="M82 104C102 95 133 83 142 58C125 55 104 64 90 86C99 68 114 57 132 60C122 78 101 90 82 100Z"
        fill="url(#tatvaGold)"
      />
      {/* Mid left & right flame petals */}
      <path
        d="M75 94C58 77 45 56 49 27C64 36 74 56 76 80C68 58 61 42 53 33C52 54 61 73 75 90Z"
        fill="url(#tatvaGold)"
      />
      <path
        d="M85 94C102 77 115 56 111 27C96 36 86 56 84 80C92 58 99 42 107 33C108 54 99 73 85 90Z"
        fill="url(#tatvaGold)"
      />
      {/* Outer strokes defining crisp bevelled rims */}
      <path
        d="M78 104C58 95 27 83 18 58C35 55 56 64 70 86"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M82 104C102 95 133 83 142 58C125 55 104 64 90 86"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M75 94C58 77 45 56 49 27C64 36 74 56 76 80"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M85 94C102 77 115 56 111 27C96 36 86 56 84 80"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Central tall flame petal */}
      <path
        d="M80 7C62 29 56 58 80 94C104 58 98 29 80 7ZM80 28C89 44 90 61 80 80C70 61 71 44 80 28Z"
        fill="url(#tatvaGold)"
        fillRule="evenodd"
        stroke="url(#tatvaHighlight)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner core flame */}
      <path d="M80 41C74 53 74 65 80 77C86 65 86 53 80 41Z" fill="url(#tatvaHighlight)" />
      {/* Base diamond point */}
      <path d="M80 108L74 96L80 100L86 96L80 108Z" fill="url(#tatvaHighlight)" />
    </svg>
  );
}

export function AstraEmblem() {
  return (
    <svg className="astra-emblem" viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id="astraGold"
          x1="70"
          y1="6"
          x2="70"
          y2="112"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff4cb" />
          <stop offset="46%" stopColor="#f0b652" />
          <stop offset="100%" stopColor="#a35814" />
        </linearGradient>
        <linearGradient
          id="astraShade"
          x1="30"
          y1="20"
          x2="116"
          y2="110"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e8a641" />
          <stop offset="55%" stopColor="#b5661b" />
          <stop offset="100%" stopColor="#6e3608" />
        </linearGradient>
        <linearGradient
          id="astraHighlight"
          x1="70"
          y1="6"
          x2="70"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff9e3" />
          <stop offset="100%" stopColor="#d98d30" />
        </linearGradient>
      </defs>
      {/* Left upper chevron blade — sunlit outer face & shaded inner bevel */}
      <path d="M70 6L22 86L31 80L70 17Z" fill="url(#astraGold)" />
      <path d="M70 17L31 80L40 75L70 28Z" fill="url(#astraShade)" />
      {/* Right main leg — sunlit outer ridge & shaded inner bevel */}
      <path d="M70 6L118 106L108 102L70 19Z" fill="url(#astraGold)" />
      <path d="M70 19L108 102L97 96L70 32Z" fill="url(#astraShade)" />
      {/* Lower-right returning blade */}
      <path d="M113 98L81 64L78 68L108 101Z" fill="url(#astraGold)" />
      <path d="M118 106L108 101L78 68L75 72Z" fill="url(#astraShade)" />
      {/* Lower-left sweeping bar crossing inward */}
      <path d="M16 111L68 56L68 63L28 104Z" fill="url(#astraGold)" />
      <path d="M16 111L28 104L68 63L68 72Z" fill="url(#astraShade)" />
      {/* Central vertical spear notch */}
      <path d="M69 39L71.5 55L69 59L66.5 55Z" fill="url(#astraHighlight)" />
      {/* Crisp bevel rim highlights */}
      <path
        d="M70 6L22 86M70 6L118 106M16 111L68 56"
        stroke="url(#astraHighlight)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
