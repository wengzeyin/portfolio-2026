// High-definition pure-vector studio badge & lanyard matching 1yin Studio V6 design
// Renders razor-sharp on 1x / 2x / 3x Retina displays (replaces blurry 107x165 bitmap crop)
const MARK_PATHS =
  '<g transform="translate(9 0) skewX(-13)">' +
  '<path d="M17 30Q36 24 49 12H51V78Q51 84 55 85L68 86V88H16V86L30 85Q37 84 37 78V24Q28 29 18 32Z"/>' +
  '<path d="M62 51Q69 34 81 34Q91 34 92 48L96 84Q113 61 112 48C111 43 106 42 106 38C106 32 116 31 117 39Q121 53 98 85C76 116 65 123 49 122C36 121 30 113 34 107Q36 103 42 104C48 105 48 112 46 115C52 125 75 113 85 97L79 49C78 36 72 38 64 52Z"/>' +
  '<path d="M124 48Q133 33 145 34Q153 35 149 49L140 77C137 89 147 85 154 73L156 74C148 88 138 92 131 88Q124 85 129 71L138 44C141 34 132 40 126 49Z"/>' +
  '<ellipse cx="150" cy="17" rx="6.6" ry="7.1"/>' +
  '<path d="M157 50Q165 34 176 34C186 34 184 46 181 57C188 43 198 32 209 34Q224 36 217 55L208 78C204 89 217 83 224 70L226 71Q216 91 202 89C194 88 193 83 197 72L206 49C211 29 193 39 182 60Q175 73 173 88H160L172 46C175 33 164 41 159 51Z"/>' +
  '</g>' +
  '<g transform="translate(234 19)" fill="none" stroke="currentColor" stroke-width="1.9"><circle r="10.5"/><path d="M-3.3 5.6V-5.6H.6C5-5.6 5 .4 .6 .4H-3M.3 .4L4.1 5.6"/></g>';

export function badge(short = false) {
  const y = short ? 278 : 0;
  const h = 644 - y;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${y} 110 ${h}" width="220" height="${h * 2}" shape-rendering="geometricPrecision">
<defs>
  <linearGradient id="strapBack" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#d2d1cc"/>
    <stop offset="45%" stop-color="#ecebe6"/>
    <stop offset="100%" stop-color="#c9c8c2"/>
  </linearGradient>
  <linearGradient id="strapFront" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#deddd8"/>
    <stop offset="18%" stop-color="#f7f6f2"/>
    <stop offset="56%" stop-color="#fafaf7"/>
    <stop offset="86%" stop-color="#e8e7e1"/>
    <stop offset="100%" stop-color="#cfcec8"/>
  </linearGradient>
  <pattern id="twill" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <line x1="0" y1="0" x2="0" y2="4" stroke="#000" stroke-opacity="0.035" stroke-width="1"/>
  </pattern>
  <radialGradient id="pegMetal" cx="34%" cy="28%" r="72%">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="32%" stop-color="#d5d4cf"/>
    <stop offset="66%" stop-color="#6d6b68"/>
    <stop offset="88%" stop-color="#2c2b29"/>
    <stop offset="100%" stop-color="#b8b6b0"/>
  </radialGradient>
  <linearGradient id="claspMetal" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#767a80"/>
    <stop offset="22%" stop-color="#f4f6f9"/>
    <stop offset="48%" stop-color="#b4b8bf"/>
    <stop offset="76%" stop-color="#5d6168"/>
    <stop offset="100%" stop-color="#d5d8de"/>
  </linearGradient>
  <linearGradient id="cardBase" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#f9faf7"/>
    <stop offset="52%" stop-color="#f2f3ef"/>
    <stop offset="100%" stop-color="#e7e9e4"/>
  </linearGradient>
  <linearGradient id="cardSheen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
    <stop offset="34%" stop-color="#ffffff" stop-opacity="0.14"/>
    <stop offset="68%" stop-color="#ffffff" stop-opacity="0"/>
    <stop offset="100%" stop-color="#ffffff" stop-opacity="0.28"/>
  </linearGradient>
  <filter id="auraBlur" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="13"/>
  </filter>
  <clipPath id="cardClip">
    <rect x="2" y="476" width="106" height="165" rx="7.5"/>
  </clipPath>
  <clipPath id="frontStrapClip">
    <path d="M40 410 Q35 268 25 148 Q22 24 44 10 L62 12 Q47 36 47 148 L67 410 Z"/>
  </clipPath>
  <clipPath id="backStrapClip">
    <path d="M54 12 Q78 24 76 146 L66 410 L46 410 L57 146 Q59 42 46 18 Z"/>
  </clipPath>
</defs>

<!-- Back strap side -->
<g clip-path="url(#backStrapClip)">
  <rect x="42" y="8" width="40" height="408" fill="url(#strapBack)"/>
  <rect x="42" y="8" width="40" height="408" fill="url(#twill)"/>
  <g color="#1549ce" fill="#1549ce" opacity="0.72">
    <g transform="translate(55 186) rotate(-88) scale(0.145)">${MARK_PATHS}</g>
    <g transform="translate(52 332) rotate(-88) scale(0.145)">${MARK_PATHS}</g>
  </g>
</g>
<path d="M54 12 Q78 24 76 146 L66 410 L46 410 L57 146 Q59 42 46 18 Z" fill="none" stroke="#9d9b94" stroke-opacity="0.32" stroke-width="0.7"/>

<!-- Front strap side -->
<g clip-path="url(#frontStrapClip)">
  <rect x="20" y="6" width="52" height="410" fill="url(#strapFront)"/>
  <rect x="20" y="6" width="52" height="410" fill="url(#twill)"/>
  <g color="#1549ce" fill="#1549ce" opacity="0.92">
    <g transform="translate(30 156) rotate(-93) scale(0.15)">${MARK_PATHS}</g>
    <g transform="translate(35 276) rotate(-94) scale(0.15)">${MARK_PATHS}</g>
    <g transform="translate(41 392) rotate(-94) scale(0.15)">${MARK_PATHS}</g>
  </g>
</g>
<path d="M40 410 Q35 268 25 148 Q22 24 44 10 L62 12 Q47 36 47 148 L67 410 Z" fill="none" stroke="#8e8c85" stroke-opacity="0.34" stroke-width="0.75"/>

<!-- Top stainless hanging stud -->
<circle cx="54" cy="14" r="10.2" fill="url(#pegMetal)" stroke="#5c5955" stroke-opacity="0.45" stroke-width="0.6"/>
<circle cx="51.2" cy="11" r="2.7" fill="#ffffff" fill-opacity="0.65"/>

<!-- Strap crimp + swivel metal clasp -->
<rect x="40" y="405" width="28" height="9" rx="2.5" fill="url(#claspMetal)" stroke="#5b5f66" stroke-opacity="0.45" stroke-width="0.65"/>
<path d="M43 414 Q43 428 54 428 Q65 428 65 414" fill="none" stroke="url(#claspMetal)" stroke-width="3.6" stroke-linecap="round"/>
<path d="M44 415 Q44 426.5 54 426.5 Q64 426.5 64 415" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="0.9" stroke-linecap="round"/>
<rect x="50.2" y="427" width="7.6" height="10" rx="2.4" fill="url(#claspMetal)" stroke="#585c63" stroke-opacity="0.45" stroke-width="0.6"/>
<path d="M54 437 C46 439 45.5 456 49 472 C50.5 478 58 479 59.5 472 C62.5 459 61.5 445 56 441" fill="none" stroke="url(#claspMetal)" stroke-width="3.7" stroke-linecap="round"/>
<path d="M58.5 454 L63 456.5" stroke="#80848b" stroke-width="2.2" stroke-linecap="round"/>

<!-- Frosted translucent PVC card body -->
<g clip-path="url(#cardClip)">
  <rect x="2" y="476" width="106" height="165" rx="7.5" fill="url(#cardBase)"/>
  <!-- Soft pastel studio aura (mint upper-right + warm lemon lower-left) -->
  <ellipse cx="86" cy="534" rx="34" ry="38" fill="#5ce8a4" fill-opacity="0.52" filter="url(#auraBlur)"/>
  <ellipse cx="70" cy="560" rx="28" ry="28" fill="#8ceec0" fill-opacity="0.34" filter="url(#auraBlur)"/>
  <ellipse cx="26" cy="616" rx="32" ry="30" fill="#f5e663" fill-opacity="0.56" filter="url(#auraBlur)"/>
  <!-- Frosted glass diagonal sheen -->
  <rect x="2" y="476" width="106" height="165" rx="7.5" fill="url(#cardSheen)"/>
  <!-- Subtle matte outer bezel -->
  <rect x="5.5" y="479.5" width="99" height="158" rx="5.2" fill="none" stroke="#ffffff" stroke-opacity="0.68" stroke-width="0.9"/>
</g>

<!-- Card crisp border & top lanyard slot -->
<rect x="2" y="476" width="106" height="165" rx="7.5" fill="none" stroke="#c8cac5" stroke-width="1"/>
<rect x="3" y="477" width="104" height="163" rx="6.8" fill="none" stroke="#ffffff" stroke-opacity="0.82" stroke-width="0.7"/>
<rect x="38" y="484" width="34" height="6.2" rx="3.1" fill="#d4d6d1" stroke="#b6b9b3" stroke-width="0.65"/>
<path d="M52 475 L52 487 Q52 490 54.5 490 Q57 490 57 487 L57 475" fill="none" stroke="url(#claspMetal)" stroke-width="2.6" stroke-linecap="round"/>

<!-- Razor-sharp cobalt 1yin® signature mark + DESIGNER typography -->
<g transform="translate(19 528) scale(0.24)" color="#1549ce" fill="#1549ce">${MARK_PATHS}</g>
<text x="55" y="581" text-anchor="middle" font-family="Consolas, 'JetBrains Mono', Arial, sans-serif" font-size="8.6" font-weight="600" letter-spacing="1.75" fill="#3a3f49">DESIGNER</text>
<line x1="16" y1="622" x2="94" y2="622" stroke="#1549ce" stroke-opacity="0.16" stroke-width="0.75"/>
<text x="16" y="617" font-family="Consolas, monospace" font-size="5.3" font-weight="600" letter-spacing="0.9" fill="#525864" fill-opacity="0.78">1YIN / 2026</text>
<text x="94" y="617" text-anchor="end" font-family="Consolas, monospace" font-size="5.3" font-weight="600" letter-spacing="0.6" fill="#1549ce" fill-opacity="0.78">STUDIO</text>
</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export const wallBadge = badge(true);
export const doorBadge = badge(false);
