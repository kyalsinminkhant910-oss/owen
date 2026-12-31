import { about, contact, gedPlan, rlaPlan, hasFile, identity, languages, photos, questions, skills, speakingLesson, translation, work, type WorkId } from './content';
import { copyText, el, esc, my, $ } from './lib/util';

const details = (label: string, html: string) => `<details><summary>${esc(label)}</summary>${html}</details>`;
const list = (a: string[]) => `<ul>${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;

const extra: Record<WorkId, () => string> = {
  speaking: () => {
    const s = speakingLesson;
    return details('Read the sample lesson', `<p><b>${esc(s.title)}</b><br>${esc(s.meta)}</p><p>${esc(s.aim)}</p>${list(s.dialogue.map(([a, b]) => `<b>${esc(a)}:</b> ${esc(b)}`))}
      <p><b>Language box</b></p>${list(s.language.map(([a, b, c]) => `${esc(a)}: <b>${esc(b)}</b>${c ? ` (${esc(c)})` : ''}`))}<p>Common mistake: <s>${esc(s.mistake.wrong)}</s> <b>${esc(s.mistake.right)}</b> ${esc(s.mistake.why)}</p>
      <p><b>Lesson plan</b></p>${list(s.plan.map(([m, t, d]) => `${esc(m)} min: <b>${esc(t)}.</b> ${esc(d)}`))}`);
  },
  questions: () => {
    const { select, complete, respond } = questions;
    const why = (q: { answer: string; why: string; note: string }) => details('Show the answer', `<p><b>${esc(q.answer)}</b></p><p>${esc(q.why)}</p><p>Note: ${esc(q.note)}</p>`);
    return `<ol class="q"><li><b>${esc(select.type)}.</b> ${esc(select.prompt)} ${select.words.map((w) => `<em>${esc(w.word)}</em>`).join(' · ')}${why(select)}</li>
      <li><b>${esc(complete.type)}.</b> ${esc(complete.text).replace(/\[(\w+)\|(\w+)\]/g, (_, a: string, b: string) => a + ' _'.repeat(b.length))}${why(complete)}</li>
      <li><b>${esc(respond.type)}.</b> ${esc(respond.prompt)}<ul class="abc">${respond.options.map((o, i) => `<li>${'ABCD'[i]}. ${esc(o)}</li>`).join('')}</ul>${why(respond)}</li></ol>`;
  },
  ged: () => `${[gedPlan, rlaPlan].map((g) => `<p><b>${esc(g.title)}</b><br>${esc(g.meta)}</p>${list(g.phases.map((p) => `<b>${esc(p.weeks)}: ${esc(p.name)}.</b> ${esc(p.topics)}. ${esc(p.end)}.`))}`).join('')}<p>“${esc(gedPlan.quote)}”</p>`,
  burmese: () => details('Read both languages', translation.pairs.map(([a, b]) => `<div class="pair"><p>${esc(a)}</p><p lang="my">${esc(b)}</p></div>`).join('') + `<p><b>Why I chose these words</b></p>${list(translation.notes.map(([a, b]) => `<b>${esc(a)}:</b> ${my(b)}`))}`),
  video: () => '<p>Opens as a video file.</p>',
};

export function quickView(onLeave: () => void): HTMLElement {
  const node = el(`<div class="quickpage"><header>
      <button type="button" class="comic">See the comic version</button>
      <img src="${photos.menu.src}" alt="${esc(photos.menu.alt)}" width="1000" height="1628">
      <div><h1>${esc(identity.name)} <span>(${esc(identity.nickname)})</span></h1><p class="lead">${esc(identity.headline)}</p><p>${esc(identity.line)}</p><p>${esc(identity.basedIn)}</p>
      <p class="acts">${hasFile(contact.resume) ? `<a class="main" href="${contact.resume}" download="Kyal-Sin-Min-Khant-resume.pdf">Download resume</a>` : ''}<a href="mailto:${contact.email}">Email me</a><a href="${contact.linkedin}" target="_blank" rel="noopener">LinkedIn</a></p></div></header>
    <main>
      <section><h2>About</h2><p>${esc(about.text)}</p><p>${esc(about.manga)}</p><dl>${about.timeline.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}<div><dt>GED scores (out of 200)</dt><dd>${about.scores.map(([a, b]) => `${esc(a)} ${b}`).join(', ')}</dd></div></dl></section>
      <section><h2>Work</h2>${work.map((w) => `<article><h3>${esc(w.title.join(' '))}</h3><p>${esc(w.summary)}</p><p><b>Goal:</b> ${esc(w.goal)}</p><p><b>Inside:</b> ${esc(w.contains.join(', '))}.${w.tools.length ? ` <b>Tools:</b> ${esc(w.tools.join(', '))}.` : ''}</p>${extra[w.id]()}<p><a href="${w.file}" target="_blank" rel="noopener">Open ${w.file.endsWith('.pdf') ? 'PDF' : 'video'}: ${esc(w.label)}</a>${w.second && hasFile(w.second.file) ? `<br><a href="${w.second.file}" target="_blank" rel="noopener">Open PDF: ${esc(w.second.label)}</a>` : ''}</p></article>`).join('')}</section>
      <section><h2>Skills</h2>${skills.map((s) => `<h3>${esc(s.title.join(' '))}</h3><dl>${s.rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`).join('')}<h3>Languages</h3><p>${languages.map(([l, d]) => `${esc(l)} (${esc(d)})`).join(', ')}</p></section>
      <section><h2>${esc(contact.heading)}</h2><p>${esc(contact.text)}</p><p class="mail"><a href="mailto:${contact.email}">${esc(contact.email)}</a> <button type="button" class="copy">Copy</button></p><p><a href="${contact.linkedin}" target="_blank" rel="noopener">LinkedIn profile</a></p></section>
    </main></div>`);
  $(node, '.comic').addEventListener('click', onLeave);
  const copy = $(node, '.copy');
  copy.addEventListener('click', async () => {
    copy.textContent = (await copyText(contact.email)) ? 'Copied' : 'Select and copy';
    setTimeout(() => (copy.textContent = 'Copy'), 2000);
  });
  return node;
}
