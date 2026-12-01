import React from 'react';
import { FinishId, Product } from '../types/store';

interface ProductIllustrationProps {
  illustrationKey: Product['illustrationKey'];
  finish?: FinishId;
  className?: string;
}

const PALETTES: Record<
  FinishId,
  {
    bodyPrimary: string;
    bodySecondary: string;
    bodyDark: string;
    highlight: string;
    keycap: string;
    keycapAlt: string;
    accent: string;
    stroke: string;
  }
> = {
  obsidian: {
    bodyPrimary: '#1E2128',
    bodySecondary: '#2B303A',
    bodyDark: '#121419',
    highlight: '#3D4350',
    keycap: '#252932',
    keycapAlt: '#15181E',
    accent: '#2CF6DC',
    stroke: '#363C48',
  },
  silver: {
    bodyPrimary: '#E2E8F0',
    bodySecondary: '#CBD5E1',
    bodyDark: '#94A3B8',
    highlight: '#F8FAFC',
    keycap: '#F1F5F9',
    keycapAlt: '#CBD5E1',
    accent: '#0D9488',
    stroke: '#94A3B8',
  },
  teal: {
    bodyPrimary: '#134E4A',
    bodySecondary: '#0F766E',
    bodyDark: '#0B3532',
    highlight: '#2DD4BF',
    keycap: '#1B2028',
    keycapAlt: '#14B8A6',
    accent: '#2CF6DC',
    stroke: '#2DD4BF',
  },
};

export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  illustrationKey,
  finish = 'obsidian',
  className = 'w-full h-full',
}) => {
  const p = PALETTES[finish];

  switch (illustrationKey) {
    case 'laptop-pro':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="242" rx="154" ry="12" fill="#0B0D11" fillOpacity="0.1" />
          {/* Display lid */}
          <rect
            x="82"
            y="46"
            width="236"
            height="152"
            rx="10"
            fill={p.bodyPrimary}
            stroke={p.stroke}
            strokeWidth="1.5"
          />
          {/* OLED bezel screen */}
          <rect x="90" y="54" width="220" height="136" rx="5" fill="#0B0D11" />
          {/* Camera notch */}
          <rect x="184" y="54" width="32" height="5" rx="2.5" fill={p.bodyDark} />
          {/* Minimal geometric screen UI */}
          <circle cx="200" cy="122" r="32" stroke={p.accent} strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="150" y1="122" x2="250" y2="122" stroke="#F8FAFC" strokeOpacity="0.15" strokeWidth="1" />
          <rect x="114" y="164" width="172" height="14" rx="4" fill="#FFFFFF" fillOpacity="0.06" />
          {/* Hinge */}
          <rect x="110" y="196" width="180" height="6" rx="2" fill={p.bodyDark} />
          {/* Lower deck base */}
          <path
            d="M54 202H346L362 230C364 234 361 238 356 238H44C39 238 36 234 38 230L54 202Z"
            fill={p.bodyPrimary}
            stroke={p.stroke}
            strokeWidth="1.5"
          />
          {/* Keyboard recess & trackpad */}
          <rect x="96" y="207" width="208" height="14" rx="2" fill={p.bodyDark} />
          <rect x="164" y="224" width="72" height="10" rx="2" fill={p.bodySecondary} stroke={p.stroke} strokeWidth="0.8" />
          {/* Front thumb lip */}
          <rect x="176" y="236" width="48" height="2" rx="1" fill={p.accent} />
        </svg>
      );

    case 'phone-flagship':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="256" rx="76" ry="10" fill="#0B0D11" fillOpacity="0.1" />
          {/* Back titanium shell (offset left) */}
          <rect
            x="118"
            y="54"
            width="102"
            height="196"
            rx="18"
            fill={p.bodyPrimary}
            stroke={p.stroke}
            strokeWidth="1.5"
          />
          {/* Camera island */}
          <rect x="128" y="64" width="46" height="46" rx="10" fill={p.bodyDark} stroke={p.stroke} strokeWidth="1" />
          <circle cx="141" cy="77" r="7" fill="#0B0D11" stroke={p.highlight} strokeWidth="1.2" />
          <circle cx="161" cy="77" r="7" fill="#0B0D11" stroke={p.highlight} strokeWidth="1.2" />
          <circle cx="141" cy="97" r="7" fill="#0B0D11" stroke={p.accent} strokeWidth="1.2" />
          <circle cx="161" cy="97" r="3" fill="#F8FAFC" fillOpacity="0.7" />
          {/* Front OLED screen (overlapping slightly right) */}
          <rect
            x="176"
            y="44"
            width="106"
            height="206"
            rx="19"
            fill={p.bodySecondary}
            stroke={p.stroke}
            strokeWidth="1.75"
          />
          <rect x="182" y="50" width="94" height="194" rx="14" fill="#0B0D11" />
          {/* Dynamic pill cutout */}
          <rect x="215" y="57" width="28" height="6" rx="3" fill="#1E2128" />
          {/* Screen geometric motif */}
          <circle cx="229" cy="134" r="24" stroke={p.accent} strokeWidth="1.5" strokeOpacity="0.8" />
          <circle cx="229" cy="134" r="10" fill={p.accent} fillOpacity="0.2" />
          {/* Bottom dock */}
          <rect x="194" y="218" width="70" height="14" rx="6" fill="#FFFFFF" fillOpacity="0.08" />
          <rect x="213" y="238" width="32" height="2.5" rx="1.25" fill="#FFFFFF" fillOpacity="0.35" />
        </svg>
      );

    case 'keyboard-75':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="238" rx="145" ry="14" fill="#0B0D11" fillOpacity="0.1" />
          <rect
            x="48"
            y="84"
            width="304"
            height="140"
            rx="10"
            fill={p.bodyPrimary}
            stroke={p.stroke}
            strokeWidth="1.5"
          />
          <rect x="58" y="94" width="284" height="120" rx="6" fill={p.bodyDark} />
          <rect x="62" y="88" width="44" height="2.5" rx="1.25" fill={p.accent} />
          {[0, 1, 2, 3, 4].map((row) =>
            Array.from({ length: 13 }).map((_, col) => {
              const isSpace = row === 4 && col >= 3 && col <= 7;
              if (row === 4 && col > 3 && col <= 7) return null;
              const width = isSpace ? 98 : 17;
              const x = 66 + col * 20.5;
              const y = 104 + row * 21;
              const isAccentKey = (row === 0 && col === 0) || (row === 2 && col === 12);
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={x}
                    y={y}
                    width={width}
                    height="17"
                    rx="3"
                    fill={isAccentKey ? p.accent : col === 0 || col === 12 ? p.keycapAlt : p.keycap}
                  />
                  <rect
                    x={x + 1.5}
                    y={y + 1}
                    width={width - 3}
                    height="12"
                    rx="2"
                    fill={isAccentKey ? p.accent : p.highlight}
                    fillOpacity={isAccentKey ? 0.35 : 0.14}
                  />
                </g>
              );
            })
          )}
          <circle cx="326" cy="112" r="10" fill={p.bodySecondary} stroke={p.stroke} strokeWidth="1.5" />
          <circle cx="326" cy="112" r="6" fill={p.bodyPrimary} />
          <line x1="326" y1="106" x2="326" y2="110" stroke={p.accent} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'mouse-magnesium':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="245" rx="68" ry="12" fill="#0B0D11" fillOpacity="0.1" />
          <path
            d="M142 126C142 80 168 58 200 58C232 58 258 80 258 126V184C258 218 234 238 200 238C166 238 142 218 142 184V126Z"
            fill={p.bodyPrimary}
            stroke={p.stroke}
            strokeWidth="1.75"
          />
          <path
            d="M144 128C144 84 168 62 198 60V128H144Z"
            fill={p.bodySecondary}
            stroke={p.stroke}
            strokeWidth="1"
          />
          <path
            d="M202 60C232 62 256 84 256 128H202V60Z"
            fill={p.bodySecondary}
            stroke={p.stroke}
            strokeWidth="1"
          />
          <rect x="194" y="82" width="12" height="30" rx="6" fill={p.bodyDark} stroke={p.accent} strokeWidth="1.5" />
          {[
            [176, 154],
            [200, 154],
            [224, 154],
            [164, 174],
            [188, 174],
            [212, 174],
            [236, 174],
            [176, 194],
            [200, 194],
            [224, 194],
            [188, 214],
            [212, 214],
          ].map(([cx, cy], idx) => (
            <polygon
              key={idx}
              points={`${cx},${cy - 7} ${cx + 6},${cy - 3.5} ${cx + 6},${cy + 3.5} ${cx},${cy + 7} ${cx - 6},${cy + 3.5} ${cx - 6},${cy - 3.5}`}
              fill={p.bodyDark}
              stroke={p.highlight}
              strokeOpacity="0.3"
              strokeWidth="0.8"
            />
          ))}
          <circle cx="200" cy="136" r="2.5" fill={p.accent} />
        </svg>
      );

    case 'headset-planar':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="246" rx="92" ry="12" fill="#0B0D11" fillOpacity="0.1" />
          <path
            d="M116 164V138C116 86 154 52 200 52C246 52 284 86 284 138V164"
            stroke={p.bodyPrimary}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M126 146C126 94 158 64 200 64C242 64 274 94 274 146"
            stroke={p.bodySecondary}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="96" y="144" width="38" height="78" rx="16" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="126" y="150" width="16" height="66" rx="8" fill={p.bodyDark} />
          <rect x="103" y="160" width="18" height="46" rx="9" fill={p.bodySecondary} />
          <line x1="112" y1="168" x2="112" y2="198" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="266" y="144" width="38" height="78" rx="16" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="258" y="150" width="16" height="66" rx="8" fill={p.bodyDark} />
          <rect x="279" y="160" width="18" height="46" rx="9" fill={p.bodySecondary} />
          <line x1="288" y1="168" x2="288" y2="198" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M112 214C116 232 142 238 172 232" stroke={p.bodySecondary} strokeWidth="4" strokeLinecap="round" />
          <rect x="170" y="227" width="18" height="9" rx="4.5" fill={p.bodyDark} stroke={p.accent} strokeWidth="1" />
        </svg>
      );

    case 'monitor-oled':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="252" rx="100" ry="10" fill="#0B0D11" fillOpacity="0.1" />
          <path d="M188 202H212L218 242H182L188 202Z" fill={p.bodySecondary} />
          <rect x="142" y="240" width="116" height="8" rx="3" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1" />
          <rect x="64" y="54" width="272" height="154" rx="8" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="70" y="60" width="260" height="142" rx="4" fill="#0B0D11" />
          <rect x="70" y="60" width="260" height="142" rx="4" fill="url(#oledGlow)" />
          <circle cx="200" cy="131" r="36" stroke={p.accent} strokeOpacity="0.65" strokeWidth="1.5" />
          <circle cx="200" cy="131" r="20" stroke="#F8FAFC" strokeOpacity="0.25" strokeWidth="1" />
          <line x1="140" y1="131" x2="260" y2="131" stroke="#F8FAFC" strokeOpacity="0.15" strokeWidth="1" />
          <line x1="200" y1="84" x2="200" y2="178" stroke="#F8FAFC" strokeOpacity="0.15" strokeWidth="1" />
          <defs>
            <linearGradient id="oledGlow" x1="70" y1="60" x2="330" y2="202" gradientUnits="userSpaceOnUse">
              <stop stopColor="#134E4A" stopOpacity="0.35" />
              <stop offset="0.5" stopColor="#0B0D11" stopOpacity="0.9" />
              <stop offset="1" stopColor="#1E293B" stopOpacity="0.4" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'dac-amp':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="224" rx="122" ry="12" fill="#0B0D11" fillOpacity="0.1" />
          <rect x="76" y="102" width="248" height="106" rx="10" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="88" y="114" width="224" height="82" rx="6" fill={p.bodyDark} />
          <circle cx="120" cy="155" r="11" fill={p.bodySecondary} stroke={p.stroke} strokeWidth="1.5" />
          <circle cx="120" cy="155" r="5" fill="#0B0D11" />
          <circle cx="154" cy="155" r="8" fill={p.bodySecondary} stroke={p.accent} strokeWidth="1.2" />
          <circle cx="154" cy="155" r="3.5" fill="#0B0D11" />
          <rect x="180" y="138" width="54" height="34" rx="4" fill="#0B0D11" stroke={p.stroke} strokeWidth="1" />
          <text
            x="207"
            y="160"
            textAnchor="middle"
            fill={p.accent}
            fontSize="12"
            fontFamily="IBM Plex Mono, monospace"
          >
            -14dB
          </text>
          <circle cx="272" cy="155" r="24" fill={p.bodySecondary} stroke={p.stroke} strokeWidth="1.5" />
          <circle cx="272" cy="155" r="18" fill={p.bodyPrimary} />
          <line x1="272" y1="138" x2="272" y2="147" stroke={p.accent} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'dock-tb5':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="212" rx="146" ry="11" fill="#0B0D11" fillOpacity="0.1" />
          <rect x="46" y="122" width="308" height="72" rx="12" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="54" y="130" width="292" height="56" rx="8" fill={p.bodyDark} />
          <line x1="64" y1="126" x2="336" y2="126" stroke={p.highlight} strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="76" cy="158" r="3" fill={p.accent} />
          <rect x="94" y="151" width="36" height="14" rx="2" fill="#0B0D11" stroke={p.stroke} strokeWidth="1" />
          {[148, 178, 208].map((x) => (
            <rect
              key={x}
              x={x}
              y="153"
              width="18"
              height="9"
              rx="4.5"
              fill="#0B0D11"
              stroke={p.highlight}
              strokeOpacity="0.5"
              strokeWidth="1.2"
            />
          ))}
          <rect x="242" y="150" width="24" height="15" rx="2" fill="#0B0D11" stroke={p.stroke} strokeWidth="1.2" />
          <rect x="246" y="154" width="16" height="4" rx="1" fill={p.accent} />
          <circle cx="288" cy="158" r="6" fill="#0B0D11" stroke={p.stroke} strokeWidth="1.2" />
          <rect x="308" y="148" width="20" height="20" rx="5" fill={p.bodySecondary} stroke={p.stroke} strokeWidth="1" />
        </svg>
      );

    case 'keyboard-65':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="230" rx="134" ry="12" fill="#0B0D11" fillOpacity="0.1" />
          <rect x="62" y="98" width="276" height="118" rx="9" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="72" y="108" width="256" height="98" rx="5" fill={p.bodyDark} />
          {[0, 1, 2, 3].map((row) =>
            Array.from({ length: 12 }).map((_, col) => {
              const isSpace = row === 3 && col >= 3 && col <= 6;
              if (row === 3 && col > 3 && col <= 6) return null;
              const width = isSpace ? 78 : 17;
              const x = 79 + col * 20;
              const y = 116 + row * 21;
              const isHighlight = row === 0 && col === 11;
              return (
                <rect
                  key={`${row}-${col}`}
                  x={x}
                  y={y}
                  width={width}
                  height="16"
                  rx="3"
                  fill={isHighlight ? p.accent : p.keycap}
                />
              );
            })
          )}
        </svg>
      );

    case 'mic-studio':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="252" rx="68" ry="10" fill="#0B0D11" fillOpacity="0.1" />
          <rect x="148" y="236" width="104" height="10" rx="5" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.2" />
          <path
            d="M150 156V182C150 208 172 224 200 224C228 224 250 208 250 182V156"
            stroke={p.bodySecondary}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect x="195" y="224" width="10" height="14" fill={p.bodySecondary} />
          <rect x="166" y="64" width="68" height="136" rx="34" fill={p.bodyPrimary} stroke={p.stroke} strokeWidth="1.5" />
          <rect x="172" y="70" width="56" height="68" rx="28" fill={p.bodyDark} />
          {[82, 94, 106, 118].map((y) => (
            <line key={y} x1="178" y1={y} x2="222" y2={y} stroke={p.highlight} strokeOpacity="0.35" strokeWidth="1.5" />
          ))}
          <line x1="168" y1="144" x2="232" y2="144" stroke={p.accent} strokeWidth="2.5" />
          <circle cx="200" cy="172" r="9" fill={p.bodySecondary} stroke={p.stroke} strokeWidth="1.2" />
        </svg>
      );

    case 'deskmat-alu':
      return (
        <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
          <ellipse cx="200" cy="236" rx="146" ry="12" fill="#0B0D11" fillOpacity="0.1" />
          <path
            d="M66 110C66 102 72 96 80 96H320C328 96 334 102 334 110V208C334 216 328 222 320 222H80C72 222 66 216 66 208V110Z"
            fill={p.bodyPrimary}
            stroke={p.stroke}
            strokeWidth="1.5"
          />
          <rect x="74" y="104" width="252" height="110" rx="10" fill={p.bodyDark} />
          <path d="M84 206L180 110H226L130 206H84Z" fill={p.highlight} fillOpacity="0.08" />
          <path d="M294 190L302 204L310 190" stroke={p.accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
