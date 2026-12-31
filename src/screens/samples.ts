import { gedPlan, hasFile, questions, rlaPlan, speakingLesson, translation, type WorkId, type WorkItem } from '../content';
import { tick } from '../lib/fx';
import { workIcons } from '../lib/icons';
import { $, $$, el, esc, my } from '../lib/util';
import { sound } from '../audio';

/** The page that opens inside a Work panel: facts on the left, the real sample on the right. */
export function sampleHtml(w: WorkItem, i: number): string {
  const two = w.second && hasFile(w.second.file) ? w.second : undefined;
  const figure = (p: { label: string; file: string; preview?: string }) => p.preview
    ? `<figure class="page li"><a href="${p.file}" target="_blank" rel="noopener"><img src="${p.preview}" alt="First page of the PDF: ${esc(p.label)}" loading="lazy"></a><figcaption class="cap">${esc(p.label)}</figcaption></figure>`
    : '';
  const side = `<p class="cap num">${String(i + 1).padStart(2, '0')}</p>
    <h1 class="ttl mid" tabindex="-1">${w.title.map((t) => `<span>${esc(t)}</span>`).join('')}</h1>
    <div class="note li"><h2>The goal</h2><p>${esc(w.goal)}</p></div>
    <div class="note li"><h2>What’s inside</h2><ul>${w.contains.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
    ${w.tools.length ? `<div class="note li"><h2>Tools used</h2><p>${esc(w.tools.join(' · '))}</p></div>` : ''}
    ${w.file.endsWith('.pdf') ? `<a class="btn gold li" href="${w.file}" target="_blank" rel="noopener">${two ? 'Open Maths PDF' : 'Open PDF'}</a>` : ''}
    ${two ? `<a class="btn gold li" href="${two.file}" target="_blank" rel="noopener">Open Language Arts PDF</a>` : ''}
    <div class="ic">${workIcons[w.id]}</div>`;
  const page = two ? `<div class="pages">${figure(w)}${figure(two)}</div>` : figure(w);
  return `<div class="side">${side}</div><div class="read" tabindex="0" role="region" aria-label="${esc(two ? 'Two 16-week programs' : w.label)}"><p class="cap tag">${esc(two ? 'Two 16-week programs' : w.label)}</p>${body[w.id](w)}${page}</div>`;
}

const head = (t: string, m: string) => `<h2 class="h2">${esc(t)}</h2><p class="meta">${esc(m)}</p>`;

export const body: Record<WorkId, (w: WorkItem) => string> = {
  speaking: () => {
    const s = speakingLesson;
    return `${head(s.title, s.meta)}<p class="aim li">${esc(s.aim)}</p>
    <h3 class="h3">The dialogue</h3><div class="talk">${s.dialogue.map(([who, t]) => `<p class="say ${who === 'Tom' ? 'r' : ''} li"><b>${esc(who)}</b> ${esc(t)}</p>`).join('')}</div>
    <h3 class="h3">Language box</h3><dl class="lang">${s.language.map(([a, b, c]) => `<div class="li"><dt>${esc(a)}</dt><dd><b>${esc(b)}</b>${c ? ` <i>${esc(c)}</i>` : ''}</dd></div>`).join('')}</dl>
    <p class="fix li"><s>${esc(s.mistake.wrong)}</s> <b>${esc(s.mistake.right)}</b> <span>${esc(s.mistake.why)}</span></p>
    <h3 class="h3">Lesson plan</h3><ol class="plan">${s.plan.map(([m, t, d]) => `<li class="li"><span class="min">${esc(m)}<small> min</small></span><span><b>${esc(t)}</b> ${esc(d)}</span></li>`).join('')}</ol>`;
  },
  questions: () => `${head('Try all three', 'Answer first, then see the explanation.')}${quiz()}`,
  ged: (w) => {
    const g = gedPlan;
    const plan = (g: typeof rlaPlan) => `${head(g.title, g.meta)}<ol class="phases">${g.phases.map((p, i) => `<li class="li p${i + 1}"><span class="cap">${esc(p.weeks)}</span><b>${esc(p.name)}</b><span>${esc(p.topics)}</span><em>${esc(p.end)}</em></li>`).join('')}</ol>`;
    return `${plan(g)}${w.second && hasFile(w.second.file) ? `<div class="plan2">${plan(rlaPlan)}</div>` : ''}
    <blockquote class="say big li">${esc(g.quote)}</blockquote>
    <h3 class="h3">How every lesson runs</h3><ol class="cycle">${g.cycle.map((c) => `<li class="li">${esc(c)}</li>`).join('')}</ol>`;
  },
  burmese: () => {
    const t = translation;
    return `${head(t.title, t.meta)}<div class="pairs"><p class="lab" aria-hidden="true"><b>English</b><b>Burmese</b></p>${t.pairs.map(([a, b]) => `<div class="pair li"><p>${esc(a)}</p><p lang="my">${esc(b)}</p></div>`).join('')}</div>
    <h3 class="h3">Why I chose these words</h3><div class="notes">${t.notes.map(([a, b]) => `<p class="li"><b>${esc(a)}</b> ${my(b)}</p>`).join('')}</div>`;
  },
  video: (w) => `${head('Polite requests', 'Made in CapCut and After Effects')}<video class="li" controls playsinline preload="none" src="${w.file}" aria-label="Polite requests: short teaching video"></video>`,
};

/* --------------------------------------------------- playable questions */

const verdict = (q: { answer: string; why: string; note: string }) => `<p><b>${esc(q.answer)}</b></p><p>${esc(q.why)}</p><p class="tn"><b>Note:</b> ${esc(q.note)}</p>`;
export const answers = { verdict };

function quiz() {
  const { select, complete, respond } = questions;
  const box = (id: string, n: number, q: { type: string; meta: string; prompt: string }, inner: string) =>
    `<form class="quiz li" data-q="${id}" novalidate><p class="qn">${n}</p><h3 class="h3">${esc(q.type)}</h3><p class="meta">${esc(q.meta)}</p><p class="prompt">${esc(q.prompt)}</p>${inner}
      <button class="btn red" type="submit">Check my answer</button><div class="why" role="status"></div></form>`;
  const gaps = esc(complete.text).replace(/\[(\w+)\|(\w+)\]/g, (_, a: string, b: string) =>
    `<span class="gap">${a}<input type="text" maxlength="${b.length}" size="${b.length}" data-a="${b}" placeholder="${'_'.repeat(b.length)}" style="--n:${b.length}" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="${a}, then ${b.length} missing letters"></span>`);
  return (
    box('select', 1, select, `<div class="opts words" role="group" aria-label="Words">${select.words.map((w, i) => `<label class="opt"><input type="checkbox" value="${i}"><span>${esc(w.word)}</span></label>`).join('')}</div>`) +
    box('complete', 2, complete, `<p class="gaps">${gaps}</p>`) +
    box('respond', 3, respond, `<div class="opts" role="radiogroup" aria-label="Responses">${respond.options.map((o, i) => `<label class="opt"><input type="radio" name="respond" value="${i}"><span><b>${'ABCD'[i]}</b> ${esc(o)}</span></label>`).join('')}</div>`)
  );
}

export function sampleReady(id: WorkId, root: HTMLElement) {
  if (id === 'video') {
    const v = $<HTMLVideoElement>(root, 'video');
    v.addEventListener('play', () => sound.duck(true));
    v.addEventListener('pause', () => sound.duck(false));
    return;
  }
  if (id !== 'questions') return;
  $$<HTMLFormElement>(root, '.quiz').forEach((f) =>
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const kind = f.dataset.q as keyof typeof questions;
      const why = $(f, '.why');
      let right = true, tried = false;
      if (kind === 'select') {
        $$<HTMLInputElement>(f, 'input').forEach((n, i) => {
          const real = questions.select.words[i].real;
          tried ||= n.checked;
          if (n.checked !== real) right = false;
        });
      } else if (kind === 'complete') {
        $$<HTMLInputElement>(f, 'input').forEach((n) => {
          tried ||= !!n.value.trim();
          if (n.value.trim().toLowerCase() !== n.dataset.a) right = false;
        });
      } else {
        const picked = f.querySelector<HTMLInputElement>('input:checked');
        tried = !!picked;
        right = Number(picked?.value) === questions.respond.correct;
      }
      if (!tried) { why.innerHTML = '<p>Pick or type an answer first.</p>'; return; }
      f.classList.add('done');
      $$<HTMLInputElement>(f, 'input').forEach((n, i) => {
        const ok = kind === 'select' ? questions.select.words[i].real : kind === 'respond' ? i === questions.respond.correct : n.value.trim().toLowerCase() === n.dataset.a;
        n.closest('.opt, .gap')!.classList.add(ok ? 'yes' : 'no');
      });
      why.innerHTML = `<p class="res">${right ? 'That’s right!' : 'Not quite.'}</p>${verdict(questions[kind])}`;
      if (right) why.prepend(el(tick));
      sound.brush();
    }),
  );
}
