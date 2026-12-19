import type { Clan } from '../../types/index.ts';

export function ShinobiLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="currentColor" strokeWidth="1.8" className="text-[#F47721]" />
      <path
        d="M20 8c6.6 0 12 5.4 12 12 0 5.5-4.5 10-10 10-4.4 0-8-3.6-8-8 0-3.3 2.7-6 6-6 2.2 0 4 1.8 4 4 0 1.4-1.1 2.5-2.5 2.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="text-[#F4F4F6]"
      />
      <path d="M29 10l4-4" stroke="#A91D2B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="20" r="1.8" fill="#F47721" />
    </svg>
  );
}

// Canon-inspired crisp vector clan insignias (zero broken external image dependencies)
export function ClanEmblem({
  type,
  color = '#F47721',
  className = 'w-8 h-8',
}: {
  type: Clan['emblemType'];
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#0D0F15" stroke={color} strokeWidth="1.5" strokeOpacity="0.55" />

      {/* Uchiha — Classic red & white uchiwa fan */}
      {type === 'fan' && (
        <>
          <path d="M12 22a12 12 0 1 1 24 0c0 5-4 8.5-9 9.5V39h-6v-7.5c-5-1-9-4.5-9-9.5Z" fill="#B81D24" />
          <path d="M12 22h24c0 5-4 8.5-9 9.5V39h-6v-7.5c-5-1-9-4.5-9-9.5Z" fill="#F4F4F6" />
          <path d="M12 22c3.5 2.8 7.6 4.2 12 4.2s8.5-1.4 12-4.2" stroke="#111219" strokeWidth="1.4" />
          <path d="M12 22a12 12 0 1 1 24 0" stroke="#111219" strokeWidth="1.2" />
        </>
      )}

      {/* Uzumaki — Classic crimson spiral */}
      {type === 'spiral' && (
        <path
          d="M24 10c7.7 0 14 6.3 14 14 0 6.2-5 11.2-11.2 11.2-5 0-9-4-9-9 0-4 3.2-7.2 7.2-7.2 3.1 0 5.6 2.5 5.6 5.6 0 2.3-1.9 4.2-4.2 4.2-1.7 0-3-1.3-3-3"
          stroke="#C8282B"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}

      {/* Hyuga — Classic white flame-circle crest */}
      {type === 'eye' && (
        <>
          <circle cx="24" cy="24" r="10.5" stroke="#E4E7F2" strokeWidth="2.8" />
          <path d="M24 9c2.2 2.4 2.8 3.6 0 5-2.8-1.4-2.2-2.6 0-5Z" fill="#E4E7F2" />
          <path d="M24 39c2.2-2.4 2.8-3.6 0-5-2.8 1.4-2.2 2.6 0 5Z" fill="#E4E7F2" />
          <path d="M12 24c1.2-3 2.8-4.5 5.5-4.5M36 24c-1.2 3-2.8 4.5-5.5 4.5" stroke="#8B9FD9" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="24" r="3.4" stroke="#E4E7F2" strokeWidth="1.8" />
        </>
      )}

      {/* Senju — Classic symmetrical vajra-leaf emblem */}
      {type === 'leaf' && (
        <>
          <path d="M24 9l4.2 10.5L24 39l-4.2-19.5L24 9Z" fill={color} />
          <path d="M11 24l9-3.8v7.6L11 24Zm26 0l-9-3.8v7.6L37 24Z" fill={color} />
          <circle cx="24" cy="24" r="2.6" fill="#0D0F15" stroke="#F4F4F6" strokeWidth="1.2" />
        </>
      )}

      {/* Nara — Interlocking deer-antler circle motif */}
      {type === 'shadow' && (
        <>
          <circle cx="24" cy="24" r="11" stroke={color} strokeWidth="2.4" />
          <path d="M24 13v22M13 24h22" stroke={color} strokeWidth="2.2" />
          <path d="M18 11c2 3 4 4.5 6 4.5s4-1.5 6-4.5" stroke="#F4F4F6" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="24" cy="24" r="4" fill="#0D0F15" stroke={color} strokeWidth="2" />
        </>
      )}

      {/* Akimichi — Stylized "Shoku" circular spiral seal */}
      {type === 'butterfly' && (
        <>
          <circle cx="24" cy="24" r="11.5" stroke={color} strokeWidth="2.2" />
          <path d="M24 12v24M16 20h16M16 28h16" stroke="#F4F4F6" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 17c3 2 9 2 12 0" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {/* Yamanaka — Stylized bush clover bloom */}
      {type === 'lotus' && (
        <>
          <circle cx="24" cy="17" r="5" stroke={color} strokeWidth="2.2" />
          <circle cx="17" cy="27" r="5" stroke={color} strokeWidth="2.2" />
          <circle cx="31" cy="27" r="5" stroke={color} strokeWidth="2.2" />
          <circle cx="24" cy="24" r="2.2" fill="#F4F4F6" />
        </>
      )}

      {/* Aburame — Geometric beetle emblem */}
      {type === 'beetle' && (
        <>
          <ellipse cx="24" cy="25" rx="7.5" ry="9.5" stroke={color} strokeWidth="2.4" fill={color} fillOpacity="0.16" />
          <path d="M24 15.5v19M16.5 21l-5-3M31.5 21l5-3M16.5 29l-5 3M31.5 29l5 3M21 15l-2.5-3.5M27 15l2.5-3.5" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
        </>
      )}

      {/* Inuzuka — Twin red fang motif */}
      {type === 'fang' && (
        <>
          <path d="M16 14l4 20 4-11 4 11 4-20" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="13" r="1.8" fill="#F4F4F6" />
        </>
      )}

      {/* Hatake — White fang lightning crest */}
      {type === 'bolt' && (
        <path d="M26 9L14 25h9l-1 14 12-16h-9l1-14Z" stroke="#F4F4F6" strokeWidth="2.2" fill={color} fillOpacity="0.28" strokeLinejoin="round" />
      )}

      {/* Sarutobi — Classic circular ring crest */}
      {type === 'flame' && (
        <>
          <circle cx="24" cy="24" r="11" stroke={color} strokeWidth="2.8" />
          <circle cx="24" cy="24" r="6" stroke="#F4F4F6" strokeWidth="2" />
          <path d="M24 10v6M24 32v6" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}

      {/* Otsutsuki — Celestial moon-horn & triple-diamond crest */}
      {type === 'otsutsuki' && (
        <>
          <path d="M12 18c2.2 6.8 6.8 11 12 11s9.8-4.2 12-11" stroke="#F4F4F6" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 10l4 5-4 5-4-5 4-5Z" fill="#C9D1D9" />
          <circle cx="17" cy="34" r="2.2" fill="#C9D1D9" />
          <circle cx="24" cy="36" r="2.2" fill="#F4F4F6" />
          <circle cx="31" cy="34" r="2.2" fill="#C9D1D9" />
        </>
      )}

      {/* Kazekage — Stylized desert wind-hourglass */}
      {type === 'sand' && (
        <>
          <path d="M15 13h18L24 24l9 11H15l9-11-9-11Z" stroke={color} strokeWidth="2.4" fill={color} fillOpacity="0.18" strokeLinejoin="round" />
          <line x1="15" y1="24" x2="33" y2="24" stroke="#F4F4F6" strokeWidth="1.2" strokeOpacity="0.45" />
        </>
      )}
    </svg>
  );
}
