import type { SkillId, WorkId } from '../content';
const svg = (vb: string, body: string) =>
  `<svg class="icon" viewBox="${vb}" aria-hidden="true" focusable="false"><g stroke="#111114" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

export const workIcons: Record<WorkId, string> = {
  speaking: svg('0 0 260 310', `<g class="wob"><path d="M8 8H200V120H88L44 164L52 120H8Z" fill="#fff"/><path d="M40 46H166M40 80H126" stroke-width="8"/></g>
    <g class="wob two"><path d="M80 178H250V270H218L220 306L180 270H80Z" fill="#FFD23F"/><path d="M112 224H216" stroke-width="8"/></g>`),
  questions: svg('0 0 190 310', `${[0, 1, 2, 3].map((i) => `<rect x="8" y="${12 + i * 80}" width="54" height="54" fill="${i === 1 ? '#FFD23F' : '#fff'}"/><path d="M90 ${39 + i * 80}H178" stroke-width="11" stroke-linecap="butt"/>`).join('')}
    <path class="pop" d="M20 116L36 140L82 84" stroke="#E5262B" stroke-width="13" fill="none" stroke-linecap="butt" stroke-linejoin="miter"/>`),
  ged: svg('0 0 230 270', `<g class="spin"><circle cx="70" cy="70" r="62" fill="#FFD23F"/><path d="M70 8V70L124 100" fill="none"/></g>
    <path d="M30 260H220V70Z" fill="#fff"/><path d="M194 260V234H220" fill="none"/>`),
  burmese: `<div class="icon glyphs" aria-hidden="true"><b>A</b><b lang="my">က</b></div>`,
  video: svg('0 0 200 300', `<rect x="24" y="8" width="152" height="284" rx="14" fill="#111114"/><rect x="38" y="30" width="124" height="230" fill="#fff"/><path class="pop" d="M76 104L138 145L76 186Z" fill="#E5262B"/>`),
};

export const skillIcons: Record<SkillId, string> = {
  teaching: svg('0 0 236 170', `<rect x="16" y="6" width="204" height="142" fill="#1e5c49"/><path class="chalk" d="M46 52H136" stroke="#fff" stroke-width="9" stroke-linecap="butt"/><path class="chalk two" d="M46 88H176" stroke="#fff" stroke-width="9" stroke-linecap="butt"/><path d="M6 154H230" stroke-width="8"/>`),
  language: svg('0 0 200 244', `<g class="write"><path d="M20 180L140 28L176 56L56 208Z" fill="#E5262B"/><path d="M140 28L156 8L192 36L176 56Z" fill="#fff"/><path d="M20 180L6 236L56 208Z" fill="#ffe0b0"/><path d="M38 194L158 42" stroke-width="3.5"/></g>`),
  support: svg('0 0 268 256', `<path d="M36 112A98 98 0 0 1 232 112" fill="none" stroke-width="24" stroke-linecap="butt"/><rect x="8" y="104" width="54" height="88" rx="16" fill="#FFD23F"/><rect x="206" y="104" width="54" height="88" rx="16" fill="#FFD23F"/>
    <path d="M232 194C230 232 200 238 160 238" fill="none" stroke-width="11"/><circle class="pop" cx="152" cy="238" r="12" fill="#111114"/>`),
  tools: svg('0 0 312 216', `<rect x="40" y="8" width="230" height="150" fill="#fff"/><path class="pop" d="M126 44L190 82L126 122Z" fill="#E5262B"/><path d="M6 174H304L280 208H32Z" fill="#cbd3e1"/>`),
};
