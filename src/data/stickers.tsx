import React from 'react';

export interface StickerMeta {
  id: string;
  label: string;
  group: 'Botanical' | 'Cozy' | 'Stationery' | 'Doodles';
  defaultWidth: number;
  defaultHeight: number;
}

export const STICKER_CATALOG: StickerMeta[] = [
  // Botanical
  { id: 'daisy-cluster', label: 'Daisy Sprig', group: 'Botanical', defaultWidth: 96, defaultHeight: 96 },
  { id: 'fern-branch', label: 'Pressed Fern', group: 'Botanical', defaultWidth: 100, defaultHeight: 110 },
  { id: 'mushroom-pair', label: 'Toadstools', group: 'Botanical', defaultWidth: 92, defaultHeight: 88 },
  { id: 'strawberry', label: 'Strawberry', group: 'Botanical', defaultWidth: 80, defaultHeight: 88 },
  { id: 'sunflower', label: 'Sun Blossom', group: 'Botanical', defaultWidth: 92, defaultHeight: 92 },
  // Cozy
  { id: 'sleepy-cat', label: 'Cozy Cat', group: 'Cozy', defaultWidth: 120, defaultHeight: 104 },
  { id: 'teacup', label: 'Herbal Tea', group: 'Cozy', defaultWidth: 96, defaultHeight: 88 },
  { id: 'crescent-moon', label: 'Dream Moon', group: 'Cozy', defaultWidth: 96, defaultHeight: 96 },
  { id: 'sunny-cloud', label: 'Sunny Cloud', group: 'Cozy', defaultWidth: 108, defaultHeight: 82 },
  { id: 'rainbow-arc', label: 'Pastel Arc', group: 'Cozy', defaultWidth: 112, defaultHeight: 76 },
  // Stationery
  { id: 'washi-sage', label: 'Sage Washi', group: 'Stationery', defaultWidth: 132, defaultHeight: 34 },
  { id: 'washi-rose', label: 'Blush Washi', group: 'Stationery', defaultWidth: 132, defaultHeight: 34 },
  { id: 'washi-ochre', label: 'Honey Washi', group: 'Stationery', defaultWidth: 132, defaultHeight: 34 },
  { id: 'polaroid-frame', label: 'Polaroid', group: 'Stationery', defaultWidth: 144, defaultHeight: 168 },
  { id: 'wax-seal', label: 'Wax Seal', group: 'Stationery', defaultWidth: 74, defaultHeight: 74 },
  { id: 'paperclip', label: 'Gold Clip', group: 'Stationery', defaultWidth: 64, defaultHeight: 88 },
  { id: 'stamp-ticket', label: 'Postage Stub', group: 'Stationery', defaultWidth: 128, defaultHeight: 68 },
  { id: 'banner-ribbon', label: 'Banner', group: 'Stationery', defaultWidth: 168, defaultHeight: 60 },
  // Doodles
  { id: 'sparkle-trio', label: 'Sparkles', group: 'Doodles', defaultWidth: 88, defaultHeight: 72 },
  { id: 'heart-envelope', label: 'Love Note', group: 'Doodles', defaultWidth: 96, defaultHeight: 82 },
  { id: 'compass-doodle', label: 'Compass', group: 'Doodles', defaultWidth: 110, defaultHeight: 110 },
  { id: 'butterfly', label: 'Butterfly', group: 'Doodles', defaultWidth: 92, defaultHeight: 78 },
  { id: 'lightbulb-idea', label: 'Bright Idea', group: 'Doodles', defaultWidth: 102, defaultHeight: 112 },
  { id: 'floral-garland', label: 'Garland', group: 'Doodles', defaultWidth: 210, defaultHeight: 56 },
];

export const StickerArtwork: React.FC<{ id: string; className?: string }> = ({ id, className = 'w-full h-full' }) => {
  switch (id) {
    case 'daisy-cluster':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none">
          <path d="M50 86C50 70 46 56 38 44M50 86C52 68 58 54 66 42" stroke="#4D7561" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M47 72C36 72 30 65 29 61C38 61 45 66 47 72Z" fill="#B5CEC0" stroke="#3F6A58" strokeWidth="1.6" />
          <path d="M53 68C64 67 70 61 72 56C63 57 56 62 53 68Z" fill="#C4D8CC" stroke="#3F6A58" strokeWidth="1.6" />
          <g transform="translate(36,36)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} rx="5" ry="10" transform={`rotate(${a}) translate(0,-10)`} fill="#FFFDF7" stroke="#5A554A" strokeWidth="1.4" />
            ))}
            <circle r="6" fill="#E3B353" stroke="#5A554A" strokeWidth="1.4" />
          </g>
          <g transform="translate(66,34) scale(0.8)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} rx="5" ry="10" transform={`rotate(${a}) translate(0,-10)`} fill="#FFFDF7" stroke="#5A554A" strokeWidth="1.4" />
            ))}
            <circle r="6" fill="#E3B353" stroke="#5A554A" strokeWidth="1.4" />
          </g>
        </svg>
      );

    case 'fern-branch':
      return (
        <svg viewBox="0 0 100 110" className={className} fill="none">
          <path d="M52 100C48 72 46 44 54 14" stroke="#3F6A58" strokeWidth="2.4" strokeLinecap="round" />
          {[
            [49, 86, -24, 18],
            [48, 70, -28, 17],
            [47, 54, -24, 15],
            [48, 38, -20, 13],
            [50, 24, -14, 10],
          ].map(([x, y, dx, w], i) => (
            <g key={i}>
              <path
                d={`M${x} ${y} C${x + dx * 0.4} ${y - 6}, ${x + dx} ${y - 10}, ${x + dx} ${y - 2} C${x + dx * 0.6} ${y + 6}, ${x + dx * 0.2} ${y + 4}, ${x} ${y} Z`}
                fill="#A9C7B7"
                stroke="#3F6A58"
                strokeWidth="1.5"
              />
              <path
                d={`M${x} ${y - 4} C${x + w * 0.4} ${y - 10}, ${x + w + 8} ${y - 14}, ${x + w + 8} ${y - 6} C${x + w * 0.7} ${y + 2}, ${x + w * 0.2} ${y} , ${x} ${y - 4} Z`}
                fill="#C4DACD"
                stroke="#3F6A58"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </svg>
      );

    case 'mushroom-pair':
      return (
        <svg viewBox="0 0 100 92" className={className} fill="none">
          <ellipse cx="50" cy="80" rx="36" ry="7" fill="#E3E6DC" />
          <path d="M32 52L29 77C29 80 43 80 43 77L40 52H32Z" fill="#FAF6EC" stroke="#4D473E" strokeWidth="2" />
          <path d="M12 52C12 31 24 22 36 22C48 22 60 31 60 52H12Z" fill="#D47254" stroke="#4D473E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="25" cy="36" r="4" fill="#FCF9F2" />
          <circle cx="42" cy="32" r="3.2" fill="#FCF9F2" />
          <circle cx="36" cy="44" r="3" fill="#FCF9F2" />
          <path d="M62 60L60 77C60 79 71 79 71 77L69 60H62Z" fill="#FAF6EC" stroke="#4D473E" strokeWidth="2" />
          <path d="M48 61C48 45 57 38 66 38C75 38 84 45 84 61H48Z" fill="#C96F7B" stroke="#4D473E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="59" cy="49" r="3" fill="#FCF9F2" />
          <circle cx="72" cy="52" r="2.6" fill="#FCF9F2" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg viewBox="0 0 90 100" className={className} fill="none">
          <path d="M45 26C25 26 16 42 19 60C22 78 36 90 45 92C54 90 68 78 71 60C74 42 65 26 45 26Z" fill="#DC7B80" stroke="#4D3637" strokeWidth="2.2" />
          <path d="M45 26C38 14 26 18 22 28C32 28 38 30 45 34C52 30 58 28 68 28C64 18 52 14 45 26Z" fill="#6F9B7E" stroke="#3F6A58" strokeWidth="2" strokeLinejoin="round" />
          <path d="M45 24V12" stroke="#3F6A58" strokeWidth="2.5" strokeLinecap="round" />
          {[[32,46],[45,44],[58,48],[29,60],[42,58],[56,62],[38,72],[51,74],[45,82]].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="1.6" ry="2.4" fill="#FBEAC2" />
          ))}
        </svg>
      );

    case 'sunflower':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none">
          <g transform="translate(50,50)">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
              <ellipse key={a} rx="8" ry="18" transform={`rotate(${a}) translate(0,-25)`} fill="#E9C36B" stroke="#785B24" strokeWidth="1.6" />
            ))}
            <circle r="16" fill="#6E4E37" stroke="#4A3424" strokeWidth="1.8" />
            <circle cx="-5" cy="-4" r="1.4" fill="#C9A27E" />
            <circle cx="4" cy="-5" r="1.4" fill="#C9A27E" />
            <circle cx="0" cy="4" r="1.4" fill="#C9A27E" />
            <circle cx="-6" cy="5" r="1.4" fill="#C9A27E" />
            <circle cx="6" cy="3" r="1.4" fill="#C9A27E" />
          </g>
        </svg>
      );

    case 'sleepy-cat':
      return (
        <svg viewBox="0 0 120 104" className={className} fill="none">
          <path d="M92 66C106 64 111 49 101 44C93 40 94 52 88 55" stroke="#4A453F" strokeWidth="2.2" strokeLinecap="round" fill="#F4EDE1" />
          <ellipse cx="60" cy="68" rx="34" ry="22" fill="#F4EDE1" stroke="#4A453F" strokeWidth="2.2" />
          <path d="M31 58L24 36L44 46C49 44 55 43 60 45L76 34L77 56" fill="#F4EDE1" stroke="#4A453F" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M30 43L38 47L32 52Z" fill="#E8B7BA" />
          <path d="M72 41L65 46L71 50Z" fill="#E8B7BA" />
          <path d="M39 61C42 64 46 64 49 61" stroke="#4A453F" strokeWidth="2" strokeLinecap="round" />
          <path d="M58 60C61 63 65 63 68 60" stroke="#4A453F" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="37" cy="66" rx="4" ry="2.2" fill="#E7B3B7" opacity="0.7" />
          <ellipse cx="70" cy="65" rx="4" ry="2.2" fill="#E7B3B7" opacity="0.7" />
          <path d="M51 64L53.5 66.5L56 64" stroke="#4A453F" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 82C40 76 50 76 50 82" fill="#F4EDE1" stroke="#4A453F" strokeWidth="2" />
          <path d="M59 83C59 77 69 77 69 83" fill="#F4EDE1" stroke="#4A453F" strokeWidth="2" />
          <path d="M88 26L92 22H97L91 29H97" stroke="#7B6299" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M100 18L103 15H107L102 21H107" stroke="#7B6299" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'teacup':
      return (
        <svg viewBox="0 0 100 92" className={className} fill="none">
          <path d="M38 22C35 16 41 12 38 7M50 20C47 14 53 10 50 5M62 22C59 16 65 12 62 7" stroke="#9AA59E" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="48" cy="76" rx="34" ry="8" fill="#E6E1D6" stroke="#4A453F" strokeWidth="2" />
          <path d="M22 36H74V50C74 64 62 74 48 74C34 74 22 64 22 50V36Z" fill="#FAF7F0" stroke="#4A453F" strokeWidth="2" />
          <path d="M74 42C85 42 87 56 72 60" stroke="#4A453F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <ellipse cx="48" cy="36" rx="26" ry="6" fill="#C9945E" stroke="#4A453F" strokeWidth="2" />
          <circle cx="40" cy="54" r="3" fill="#C96F7B" opacity="0.7" />
          <circle cx="56" cy="54" r="3" fill="#C96F7B" opacity="0.7" />
          <path d="M38 56C43 52 53 52 58 56" stroke="#6D9482" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.7" />
        </svg>
      );

    case 'crescent-moon':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none">
          <path d="M63 14C44 17 30 34 32 54C34 74 51 89 71 87C77 86 83 84 88 80C76 82 63 77 56 66C46 51 50 30 63 14Z" fill="#F0D892" stroke="#5A4B2E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 49C49 52 53 52 56 49" stroke="#5A4B2E" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 24L24.2 30L30 32.2L24.2 34.4L22 40.4L19.8 34.4L14 32.2L19.8 30L22 24Z" fill="#B7A4CD" stroke="#54426B" strokeWidth="1.2" />
          <circle cx="32" cy="70" r="3" fill="#E3B353" />
          <circle cx="72" cy="28" r="2.6" fill="#B7A4CD" />
        </svg>
      );

    case 'sunny-cloud':
      return (
        <svg viewBox="0 0 120 90" className={className} fill="none">
          <circle cx="76" cy="34" r="18" fill="#F0C969" stroke="#6C521D" strokeWidth="2" />
          <path d="M26 68H86C96 68 103 61 103 52C103 43 96 36 87 36C85 25 75 18 64 18C52 18 42 26 40 37C30 37 22 44 22 54C22 62 28 68 36 68" fill="#FFFFFF" stroke="#4F5861" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="46" cy="51" r="2.2" fill="#4F5861" />
          <circle cx="72" cy="51" r="2.2" fill="#4F5861" />
          <path d="M55 54C57 57 61 57 63 54" stroke="#4F5861" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="42" cy="56" rx="3.4" ry="2" fill="#E8B7BA" opacity="0.8" />
          <ellipse cx="76" cy="56" rx="3.4" ry="2" fill="#E8B7BA" opacity="0.8" />
        </svg>
      );

    case 'rainbow-arc':
      return (
        <svg viewBox="0 0 120 80" className={className} fill="none">
          <path d="M16 68C16 38 36 16 60 16C84 16 104 38 104 68" stroke="#D98B8F" strokeWidth="9" strokeLinecap="round" />
          <path d="M27 68C27 44 42 27 60 27C78 27 93 44 93 68" stroke="#EBC979" strokeWidth="9" strokeLinecap="round" />
          <path d="M38 68C38 50 48 38 60 38C72 38 82 50 82 68" stroke="#8FB49F" strokeWidth="9" strokeLinecap="round" />
          <path d="M49 68C49 56 54 49 60 49C66 49 71 56 71 68" stroke="#9BB7D6" strokeWidth="9" strokeLinecap="round" />
        </svg>
      );

    case 'washi-sage':
      return (
        <svg viewBox="0 0 140 36" className={className} fill="none">
          <path d="M6 4L134 2L130 10L136 18L131 26L134 32L5 34L10 25L3 16L9 9L6 4Z" fill="#B7D0C2" fillOpacity="0.82" />
          <path d="M22 6L28 30M46 5L52 31M70 4L76 31M94 4L100 30M118 4L123 29" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 3" />
        </svg>
      );

    case 'washi-rose':
      return (
        <svg viewBox="0 0 140 36" className={className} fill="none">
          <path d="M5 4L133 3L137 12L131 20L135 31L7 33L2 22L8 12L5 4Z" fill="#E8C2C8" fillOpacity="0.82" />
          {[22, 42, 62, 82, 102, 120].map((cx) => (
            <circle key={cx} cx={cx} cy={cx % 40 === 22 ? 12 : 22} r="3.2" fill="#FFFDF9" fillOpacity="0.7" />
          ))}
        </svg>
      );

    case 'washi-ochre':
      return (
        <svg viewBox="0 0 140 36" className={className} fill="none">
          <path d="M4 5L135 3L131 13L136 22L132 32L6 33L10 24L3 15L4 5Z" fill="#EDD69C" fillOpacity="0.85" />
          <path d="M12 18H126" stroke="#C68B2C" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 5" />
        </svg>
      );

    case 'polaroid-frame':
      return (
        <svg viewBox="0 0 150 176" className={className} fill="none">
          <rect x="6" y="6" width="138" height="164" rx="4" fill="#FFFFFF" stroke="#D5D1C7" strokeWidth="2" />
          <rect x="16" y="16" width="118" height="114" fill="#ECEAE2" />
          <path d="M16 108L50 74L76 98L98 78L134 114V130H16V108Z" fill="#C6D5CA" />
          <circle cx="104" cy="48" r="12" fill="#F0D892" />
          <path d="M52 150H98" stroke="#A6A298" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
        </svg>
      );

    case 'wax-seal':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path d="M40 8C50 6 60 11 66 20C74 28 74 44 68 56C63 67 51 74 38 72C25 71 12 63 9 50C6 36 12 20 24 13C29 10 34 9 40 8Z" fill="#C06C74" stroke="#8C474E" strokeWidth="2" />
          <circle cx="40" cy="40" r="22" fill="#B25E66" stroke="#8C474E" strokeWidth="1.5" />
          <path d="M40 28C37 32 34 36 34 40C34 44 36.7 48 40 48C43.3 48 46 44 46 40C46 36 43 32 40 28Z" fill="#E8C2C8" />
          <path d="M40 48V53" stroke="#E8C2C8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'paperclip':
      return (
        <svg viewBox="0 0 64 96" className={className} fill="none">
          <path d="M42 24V66C42 75 35 82 26 82C17 82 10 75 10 66V20C10 11 17 4 26 4C35 4 42 11 42 20" stroke="#C69D45" strokeWidth="4.5" strokeLinecap="round" transform="translate(8,4)" />
          <path d="M34 28V64C34 69 30 73 25 73C20 73 16 69 16 64V24" stroke="#C69D45" strokeWidth="4.5" strokeLinecap="round" transform="translate(8,4)" />
        </svg>
      );

    case 'stamp-ticket':
      return (
        <svg viewBox="0 0 140 76" className={className} fill="none">
          <rect x="6" y="8" width="128" height="60" rx="5" fill="#F8F3E6" stroke="#8C7E66" strokeWidth="2" strokeDasharray="5 4" />
          <rect x="14" y="16" width="112" height="44" rx="2" stroke="#C2B59C" strokeWidth="1.2" />
          <text x="70" y="34" textAnchor="middle" fill="#6F624C" fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="2">NOTE STAMP</text>
          <text x="70" y="50" textAnchor="middle" fill="#3F6A58" fontSize="13" fontFamily="Fraunces, serif" fontStyle="italic">Keep &amp; Cherish</text>
        </svg>
      );

    case 'banner-ribbon':
      return (
        <svg viewBox="0 0 180 62" className={className} fill="none">
          <path d="M8 24H36L28 48H8L18 36L8 24Z" fill="#B5CEC0" stroke="#3F6A58" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M172 24H144L152 48H172L162 36L172 24Z" fill="#B5CEC0" stroke="#3F6A58" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="28" y="12" width="124" height="32" rx="4" fill="#E8F0EC" stroke="#3F6A58" strokeWidth="2" />
          <path d="M36 28H144" stroke="#3F6A58" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.5" />
        </svg>
      );

    case 'sparkle-trio':
      return (
        <svg viewBox="0 0 96 76" className={className} fill="none">
          <path d="M38 10L42 26L58 30L42 34L38 50L34 34L18 30L34 26L38 10Z" fill="#EBC979" stroke="#7A5D20" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M70 16L72.5 24L80 26.5L72.5 29L70 37L67.5 29L60 26.5L67.5 24L70 16Z" fill="#E8C2C8" stroke="#7E4851" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M62 46L64 52L70 54L64 56L62 62L60 56L54 54L60 52L62 46Z" fill="#B5CEC0" stroke="#3F6A58" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    case 'heart-envelope':
      return (
        <svg viewBox="0 0 100 84" className={className} fill="none">
          <rect x="10" y="18" width="80" height="54" rx="6" fill="#FAF6EE" stroke="#5A4E44" strokeWidth="2" />
          <path d="M12 20L50 50L88 20" stroke="#5A4E44" strokeWidth="2" strokeLinejoin="round" fill="#F2EBE0" />
          <path d="M50 52C50 52 39 44.5 39 38C39 34.4 41.8 32 45 32C47.3 32 49.2 33.4 50 35C50.8 33.4 52.7 32 55 32C58.2 32 61 34.4 61 38C61 44.5 50 52 50 52Z" fill="#C96F7B" stroke="#7D3A43" strokeWidth="1.4" />
        </svg>
      );

    case 'compass-doodle':
      return (
        <svg viewBox="0 0 112 112" className={className} fill="none">
          <circle cx="56" cy="56" r="42" fill="#FBF8F1" stroke="#4D6075" strokeWidth="2.2" />
          <circle cx="56" cy="56" r="35" stroke="#9EB0C2" strokeWidth="1.2" strokeDasharray="3 4" />
          <path d="M56 16V24M56 88V96M16 56H24M88 56H96" stroke="#4D6075" strokeWidth="2" strokeLinecap="round" />
          <path d="M56 28L65 56L56 50L47 56L56 28Z" fill="#D47254" stroke="#4D372E" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M56 84L65 56L56 62L47 56L56 84Z" fill="#9EB0C2" stroke="#3E5063" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="56" cy="56" r="4.5" fill="#F0D892" stroke="#4D372E" strokeWidth="1.4" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 96 80" className={className} fill="none">
          <path d="M48 36C44 20 20 10 14 26C9 39 25 46 39 44" fill="#CBD8E9" stroke="#49607A" strokeWidth="1.8" />
          <path d="M48 44C34 46 18 52 24 64C30 74 44 64 48 52" fill="#E8C2C8" stroke="#7A4C55" strokeWidth="1.8" />
          <path d="M48 36C52 20 76 10 82 26C87 39 71 46 57 44" fill="#CBD8E9" stroke="#49607A" strokeWidth="1.8" />
          <path d="M48 44C62 46 78 52 72 64C66 74 52 64 48 52" fill="#E8C2C8" stroke="#7A4C55" strokeWidth="1.8" />
          <rect x="46" y="30" width="4" height="28" rx="2" fill="#4A453F" />
          <path d="M46 30C43 22 39 18 35 16M50 30C53 22 57 18 61 16" stroke="#4A453F" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'lightbulb-idea':
      return (
        <svg viewBox="0 0 104 116" className={className} fill="none">
          <path d="M52 8V18M20 24L27 31M84 24L77 31M10 54H20M84 54H94" stroke="#D4A64A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M52 24C34 24 22 37 22 53C22 66 32 74 37 82V88H67V82C72 74 82 66 82 53C82 37 70 24 52 24Z" fill="#FDF0C4" stroke="#5A4B2E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M44 64C44 57 48 54 52 54C56 54 60 57 60 64" stroke="#C68B2C" strokeWidth="2" strokeLinecap="round" />
          <rect x="38" y="88" width="28" height="8" rx="3" fill="#D5D2C7" stroke="#5A4B2E" strokeWidth="1.8" />
          <rect x="42" y="96" width="20" height="7" rx="3" fill="#BEBBAE" stroke="#5A4B2E" strokeWidth="1.8" />
        </svg>
      );

    case 'floral-garland':
    default:
      return (
        <svg viewBox="0 0 220 58" className={className} fill="none">
          <path d="M8 22C42 46 80 48 110 34C140 20 178 22 212 40" stroke="#4F7965" strokeWidth="2" strokeLinecap="round" />
          {[32, 68, 108, 148, 184].map((x, idx) => (
            <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 34 : 28})`}>
              <circle r="7" fill={idx % 3 === 0 ? '#E8B7BA' : idx % 3 === 1 ? '#F0D892' : '#CBD8E9'} stroke="#4D473E" strokeWidth="1.4" />
              <circle r="2.5" fill="#FFFDF7" />
            </g>
          ))}
          {[50, 88, 128, 166].map((x, idx) => (
            <ellipse key={x} cx={x} cy={idx % 2 === 0 ? 40 : 28} rx="7" ry="3.5" transform={`rotate(${idx % 2 === 0 ? -25 : 22} ${x} ${idx % 2 === 0 ? 40 : 28})`} fill="#B5CEC0" stroke="#3F6A58" strokeWidth="1.2" />
          ))}
        </svg>
      );
  }
};
