import { useId } from 'react';

export function ArrowIcon({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d={back ? 'M21 12H3m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} />
    </svg>
  );
}

export function Sun() {
  return (
    <svg
      viewBox="-24 -24 48 48"
      className="fest-sun"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${45 * i})`}>
          <path d="M0 -23 4 -10 0 -4 -4 -10Z" fill="currentColor" fillOpacity=".17" />
          <path d="M0 -20 0 -6M5 -13 7 -17 6 -12" />
        </g>
      ))}
      <circle r="3" fill="currentColor" />
      <circle r="15.7" strokeWidth=".6" />
    </svg>
  );
}

// Repeated engraved petals and punched dots around a central medallion.
export function Mandala() {
  const id = useId();
  return (
    <svg
      className="fest-wheel"
      viewBox="-250 -250 500 500"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".86"
    >
      <defs>
        <g id={id}>
          <path d="M0 -80C-42 -120 -4 -119 0 -156C4 -119 42 -120 0 -80ZM0 -88Q-24 -112 0 -134Q24 -112 0 -88ZM0 -102l-4 -11 4 -12 4 12Z" />
          <path d="M0 -166Q-14 -182 0 -222Q14 -182 0 -166ZM0 -174Q-6 -185 0 -204Q6 -185 0 -174Z" />
          <circle cy="-229" r="2.4" fill="currentColor" />
          <g transform="rotate(11.25)">
            <path d="M0 -134Q-11 -143 0 -156Q11 -143 0 -134ZM0 -168Q-31 -186 0 -242Q31 -186 0 -168ZM0 -175Q-20 -192 0 -224Q20 -192 0 -175Z" />
            <path d="M0 -188V-214M0 -233V-248" />
            <circle cy="-182" r="2.6" />
            <circle cy="-145" r="2" />
          </g>
        </g>
      </defs>
      {[65, 70, 79, 159, 165, 231, 237].map((r) => (
        <circle key={r} r={r} />
      ))}
      <circle r="74" strokeDasharray="1 3" strokeWidth="5" />
      <circle r="162" strokeDasharray="1 4" strokeWidth="3" />
      {Array.from({ length: 16 }, (_, i) => (
        <use key={i} href={'#' + id} transform={`rotate(${i * 22.5})`} />
      ))}
    </svg>
  );
}
