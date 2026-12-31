// Original diagrams for the miniature controls and printed ephemera.
// Only internal, bounded numeric choices enter the SVG markup.
const marks=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
const plate=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`;

export function liner(){
  return plate(400,115,`
  <circle cx="322" cy="41" r="34" fill="#db734a"/>
  <path fill="#396d72" d="M0 89Q125 75 223 85T400 86v29H0z"/>
  <path fill="#aec6b6" d="M0 96q75 -7 124 0T237 96T400 92v23H0z"/>
  <g stroke="#1e424c" stroke-width="1.6">
    <path d="M111 59L100 8M102 21h20m-18 7h-15m11-19L47 62m52-54 60 40m136 9-3-32m0 2 43 38" fill="none"/>
    <path d="M207 48l4-24q19-6 38-1l-9 25" fill="#f8efda"/>
    <path d="M82 70V56h32l3-10h13l3-8h43l3 7h85v6h25v7h30v12" fill="#fff7e4"/>
  </g>
  <path fill="#1d3844" d="M210 29l1-6q18-6 39-1l-3 7q-18-4-37 0"/>
  <path stroke="#b44a37" stroke-width="3" d="M210 32l35-1"/>
  <path stroke="#548568" stroke-width="3" d="M209 36l34-1"/>
  <path stroke="#1e424c" stroke-width="4" stroke-dasharray="4 2" d="M136 42h34m-50 7h135m-111 6h125M100 62h206"/>
  ${marks(12,i=>`<rect x="${89+i*18}" y="54" width="14" height="6" rx="3" fill="#d09042" stroke="#633f23" stroke-width=".8"/>`)}
  <path d="M28 59q142 14 329 4l-15 18-21 8H49Z" fill="#112f3d"/>
  <path d="M28 59q142 14 329 4" fill="none" stroke="#d19f50" stroke-width="2"/>
  <path stroke="#f5e4c5" stroke-width="1.5" stroke-dasharray="2 4" d="M87 74H331M100 80h215"/>
  <path d="M49 89h272" stroke="#ae4930" stroke-width="3"/>
  <path d="M14 90Q46 85 72 92T152 93M158 98Q242 89 306 96T388 95M29 105l92-2m179 6 67-3" fill="none" stroke="#f7efd7" stroke-width="2.5"/>
  `);
}

export function aperitivo(kind){
  const citrus=kind===1?'#f9cf57':'#e36333', flesh=kind===1?'#ffe282':'#fc993e';
  return plate(360,164,`
  <rect width="360" height="164" fill="#20484b"/>
  <path fill="#30595b" d="M0 88L160 0h145L99 123H0z"/>
  <path fill="#713d32" d="M0 117h360v47H0z"/><path fill="#af7a4a" d="M0 122h360v3H0z"/>
  <ellipse cx="193" cy="147" rx="79" ry="9" fill="#301720" opacity=".45"/>
  <ellipse cx="180" cy="139" rx="55" ry="12" fill="#fcf4d9"/>
  <path fill="#c5e0d7" opacity=".36" d="M144 25h72l-6 113q-27 10-60 0z"/>
  <g class="${kind==null?'':'pa-pour'}" style="opacity:${kind==null?0:1}">
    <path d="M148 52h64l-4 80q-26 8-56 0z" fill="${citrus}"/>
    <ellipse cx="180" cy="52" rx="32" ry="6" fill="${flesh}"/>
    ${marks(3,i=>`<rect x="${155+15*i}" y="${44+(i%2)*12}" width="19" height="20" rx="4" transform="rotate(${i*18-20} ${164+15*i} 51)" fill="#f3fcf5" opacity=".68"/>`)}
    ${marks(13,i=>`<circle class="pa-sparkle" cx="${158+i*17%45}" cy="${127-i*13%48}" r="${1+i%3*.5}" style="animation-delay:${i*.06}s" fill="#fff4c3"/>`)}
    <g transform="translate(215 42)"><circle r="27" fill="${citrus}"/><circle r="23" fill="${flesh}" stroke="#fff0bb" stroke-width="2"/>
    ${marks(8,i=>`<path d="M0 0V-23" stroke="#fff0bb" stroke-width="1.5" transform="rotate(${i*45})"/>`)}</g>
  </g>
  <path d="M144 25l6 113q33 10 60 0l6-113M151 29l4 91m54-55-3 61" fill="none" stroke="#e7f3e9" stroke-width="2"/>
  <ellipse cx="180" cy="25" rx="36" ry="6" fill="none" stroke="#e7f3e9" stroke-width="2"/>
  `);
}

export function espresso(milk){
  return plate(360,148,`
    <rect width="360" height="148" fill="#aad5d8"/>
    <path fill="#347582" d="M0 34h360v60H0z"/>
    <path stroke="#ebf4de" stroke-width="2.5" d="M5 49h42m-27 14h57m205-13h52m-20 16h36M80 39h54"/>
    <path stroke="#f6f2d8" stroke-width="4" d="M0 75h360M58 54v46m244-46v46"/>
    <path stroke="#815338" stroke-width="7" d="M0 55h360"/>
    <path fill="#e5ca98" d="M0 94h360v54H0z"/>
    <ellipse cx="187" cy="123" rx="93" ry="17" fill="#805239" opacity=".43"/>
    <ellipse cx="178" cy="118" rx="87" ry="16" fill="#fffae4"/>
    <ellipse cx="178" cy="118" rx="73" ry="12" fill="none" stroke="#26616a" stroke-width="2"/>
    <path d="M216 74q38-13 25 11q-6 13-32 16" fill="none" stroke="#f8efcc" stroke-width="9"/>
    <path d="M130 67Q139 124 164 118h27Q211 117 221 67" fill="#fff9e5"/>
    <path d="M130 71q46 18 90 0" fill="none" stroke="#b58753" stroke-width="2"/>
    <ellipse cx="176" cy="67" rx="46" ry="11" fill="#fffaf0"/>
    <ellipse cx="176" cy="68" rx="40" ry="8" fill="#512915" stroke="#c99553" stroke-width="3"/>
    ${milk?'<ellipse cx="176" cy="67" rx="16" ry="5" fill="#fff3cf"/>':''}
    <g stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" class="pa-steam"><path d="M168 53q-12-11-4-20t0-18m20 34q10-14 0-21t-1-20"/></g>
  `);
}

export function stateroom(step){
  if(step===0)return plate(360,134,`
    <rect width="360" height="134" fill="#6f3824"/>
    ${marks(8,i=>`<rect width="33" height="134" x="${i*48}" fill="#713421"/><path stroke="#8f4931" d="M${i*48} 0v134"/>`)}
    <rect x="23" y="30" rx="7" width="122" height="71" fill="#edcc8c" stroke="#cca366" stroke-width="4"/>
    <rect x="29" y="36" rx="4" width="110" height="59" fill="none" stroke="#70381c"/>
    <text x="84" y="80" font-family="Georgia, serif" font-size="43" text-anchor="middle" fill="#523720">353</text>
    <ellipse cx="210" cy="66" rx="30" ry="47" fill="#bc8f48" stroke="#ecc875" stroke-width="3"/>
    <path d="M204 68a11 11 0 1 1 12 0l4 23H200z" fill="#3f281b"/>
    <path d="M211 60l90 29" stroke="#9e713f" stroke-width="12"/><path d="M211 58l90 29" stroke="#ffe198" stroke-width="8"/>
    <circle cx="306" cy="89" r="26" fill="#d3a558" stroke="#f3da9a" stroke-width="4"/>
    <circle cx="312" cy="91" r="9" fill="#5f3925"/>
  `);
  return plate(360,178,`
    <rect width="360" height="178" fill="#a1c3ba"/>
    ${marks(12,i=>`<path d="M0 ${i*16}h360" stroke="#759d99" stroke-width="2"/>`)}
    <ellipse cx="185" cy="159" rx="137" ry="12" fill="#1b4446" opacity=".25"/>
    <rect x="51" y="19" width="258" height="137" rx="15" fill="#8c462b" stroke="#5b311f" stroke-width="5"/>
    ${step===1?`
      <rect x="61" y="29" width="238" height="117" rx="8" fill="#ad6944" stroke="#e8b979" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M90 17v141m180-141v141" stroke="#653420" stroke-width="18"/>
      <path d="M152 155v12h56v-12" fill="none" stroke="#673824" stroke-width="8"/>
      <g transform="translate(131 75) rotate(-13)"><rect x="-39" y="-19" width="78" height="38" fill="#20494f" stroke="#fff4d9" stroke-width="3"/><text text-anchor="middle" y="6" fill="#fff4d9" font-family="Georgia, serif" font-size="16">GENOVA</text></g>
      <g transform="translate(223 110) rotate(16)"><ellipse rx="46" ry="23" fill="#f8e7c5" stroke="#8d432b" stroke-width="2"/><text text-anchor="middle" y="5" fill="#7a301f" font-family="Georgia, serif" font-size="15">BOLOGNA</text></g>
    `:`
      <rect x="60" y="28" width="240" height="118" rx="5" fill="#e2c398"/>
      <g transform="translate(71 41) rotate(-4)">
       <rect width="119" height="99" rx="6" fill="#fff2db"/>
       <rect x="7" y="7" width="105" height="85" fill="none" stroke="#dd6645" stroke-width="2"/>
       <path d="M91 83q0-14-10-27m8 19q-11 2-16-10 13 0 16 10m0-4q14 0 12-15-12 7-12 15" fill="#47826f" stroke="#47826f"/>
       <path d="M80 62q-18-7-7-11-5-12 8-7 5-10 9 3 12 2-10 15" fill="#bd4329"/>
      </g>
      <g transform="translate(247 92) rotate(26)"><rect x="-35" y="-41" width="70" height="86" rx="4" fill="#fff8e3"/><path d="M-29-32h58m-58 12h58m-58 12h58m-58 12h58m-58 12h58m-58 12h58" stroke="#a5bbb7"/><rect x="-12" y="-52" width="13" height="83" rx="5" fill="#172c33"/><path d="M-12-14H1M-8-48v22" stroke="#dfab51" stroke-width="3"/><path d="M-11 30H0l-5 14z" fill="#ce8737"/></g>
    `}
    <path d="M90 142v18m180-18v18" stroke="#d29c52" stroke-width="17"/>
  `);
}

export function chart(plotted){
  return plate(360,165,`
   <rect width="360" height="165" fill="#ccdfd8"/>
   ${marks(12,i=>`<path d="M${i*32} 0v165M0 ${i*32}h360" fill="none" stroke="#88aba4" stroke-width=".8"/>`)}
   <path d="M0 124L360 21M42 165L327 0M0 25l350 120" stroke="#a3beb2" stroke-width=".8" fill="none"/>
   <g transform="translate(293 109)" stroke="#335a59" fill="none">
     <circle r="33"/><circle r="36"/>${marks(36,i=>`<path d="M0-33v${i%9===0?8:3}" transform="rotate(${i*10})"/>`)}
     <path d="M0-31l4 27 24 4L4 4 0 29-4 4-28 0 -4-4z" fill="#f6e7bd"/>
     <path d="M0-32L4-4 0 0-4-4z" fill="#aa402a"/>
     <text x="0" y="-39" text-anchor="middle" fill="#24484a" stroke="none" font-size="15" font-family="Georgia,serif">N</text>
   </g>
   <path d="M333 50 Q166 13 28 113" stroke="#1d4450" stroke-width="2" fill="none" stroke-dasharray="4,4"/>
   <g fill="#1d4450"><circle cx="333" cy="50" r="4"/><circle cx="28" cy="113" r="4"/></g>
   ${plotted?`<g transform="translate(166 47)" class="pa-plot">
    <path d="M0 -26v59m-29-33h58" fill="none" stroke="#ab3d22" stroke-width="2"/>
    <circle r="17" fill="#fff4d4" stroke="#ab3d22" stroke-width="3"/>
    <path d="M-13 0l10-5H11V5H-3Z" fill="#1d4450" transform="rotate(-11)"/>
   </g>`:''}
  `);
}

export function dial(order,it){
  const labels=it?['ADAGIO','MEZZA','TUTTA']:['SLOW','HALF','FULL'];
  const angle=order==null?-77:[-48,0,48][order];
  return plate(360,156,`
    <rect width="360" height="156" fill="#244c52"/>
    <g transform="translate(180 144)">
      <circle r="138" fill="#ba803e" stroke="#513823" stroke-width="2"/>
      <circle r="131" fill="#f3cf80"/><circle r="122" fill="#fff3d9" stroke="#976f3f" stroke-width="3"/>
      ${marks(35,i=>`<path d="M0-118v${i%3===0?9:4}" transform="rotate(${i*5-85})" stroke="#183644" stroke-width="2"/>`)}
      ${labels.map((v,i)=>`<g transform="rotate(${(i-1)*48})"><text x="0" y="-84" fill="${order===i?'#9d361e':'#20444a'}" text-anchor="middle" font-size="20" font-weight="bold" font-family="Georgia, serif">${v}</text></g>`).join('')}
      <path class="pa-needle" style="--pa-angle:${angle}deg" d="M0-80l8 82h-16z" fill="#a43622"/>
      <circle r="20" fill="#d5a25a" stroke="#72451b" stroke-width="2"/>
      <circle r="10" fill="#16353d"/>
    </g>
  `);
}
