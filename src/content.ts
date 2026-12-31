/**
 * ALL the words, links and photos on the site live in this file.
 * Change something here, save, and it changes on the comic pages and in Quick View.
 */

declare const __FILES__: string[];
/** True when a file is really inside /public. Missing files hide their item. */
export const hasFile = (path: string) => __FILES__.includes(path);

/** Every photo is named once. To swap one, replace the file or change the path. */
export const photos = {
  menu: { src: 'photos/owen-teaching.webp', alt: 'Owen in glasses, raising one finger to make a point' },
  hoodie: { src: 'photos/owen-hoodie.webp', alt: 'Owen in a red jacket, holding up a phone' },
  /** Optional About photo. Add the file to public/photos and it replaces the drawn classroom. */
  closeUp: { src: 'photos/owen-about.webp', alt: 'Owen in a black sweater and glasses, taking a mirror selfie' },
  childhood: { src: 'photos/owen-childhood.webp', alt: 'Childhood photo of Owen in a blue football shirt' },
  beach: { src: 'photos/beach-sunset.webp', alt: 'An orange sunset over the sea' },
};

export const identity = {
  name: 'Kyal Sin Min Khant',
  nickname: 'Owen',
  headline: 'English & GED Instructor · Native Burmese Speaker · Test-Prep Writer',
  line: 'I make difficult things clear.',
  city: 'Bangkok',
  basedIn: 'Bangkok, Thailand (UTC+7). Open to remote work.',
};

export const contact = {
  heading: 'Let’s work together',
  text: 'Available for remote teaching, Burmese language projects, content writing and support roles.',
  caption: 'Bangkok · Open to remote work',
  email: 'Kyalsinminkhant910@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kyal-sin-min-khant-6011b339b/',
  resume: 'resume.pdf',
};

/** The one Burmese sound effect: a heavy thud. */
export const soundEffect = 'ဒုန်း!';

/** Optional: paste a Spotify or YouTube link to show a player on About. */
export const favouriteSong = '';

/**
 * Background music after ENTER WITH MUSIC, in YouTube's own player. `from` and `to` are seconds.
 * Set it to null to use public/audio/theme.mp3, which also plays if YouTube is not available.
 */
export const backgroundSong: { youtube: string; title: string; artists: string; from: number; to: number } | null = {
  youtube: 'JvT0p9QoPX4', title: 'Miles Away', artists: 'XBOXIN, MAIRY, COLAN', from: 26.7, to: 106.2,
};

/* ------------------------------------------------------------------ WORK */

export type WorkId = 'speaking' | 'questions' | 'ged' | 'burmese' | 'video';
export interface WorkItem {
  id: WorkId;
  title: [string, string];
  summary: string;
  label: string;
  goal: string;
  contains: string[];
  tools: string[];
  file: string;
  preview?: string;
  /** A second PDF for the same item. Hidden if the file is missing. */
  second?: { label: string; file: string; preview: string };
}

const allWork: WorkItem[] = [
  {
    id: 'speaking',
    title: ['Speaking', 'course'],
    summary: 'A 16-session online English course for an adult beginner.',
    label: 'Sample lesson',
    goal: 'Help an adult beginner speak, read and write English for daily life and work, in 16 one-to-one online sessions.',
    contains: ['A 90-minute lesson plan', 'Dialogue and language box', 'Practice, reading and role play', 'Homework and answer key'],
    tools: ['Zoom', 'Google Meet'],
    file: 'samples/speaking-lesson.pdf',
    preview: 'samples/previews/speaking-lesson.webp',
  },
  {
    id: 'questions',
    title: ['Test-prep', 'questions'],
    summary: 'Practice questions with answer keys and short explanations.',
    label: 'Sample questions',
    goal: 'Write practice questions a student can learn from without a teacher in the room.',
    contains: ['Three question types', 'A level and skill for each', 'Answers with short explanations', 'Teaching notes'],
    tools: ['Notion'],
    file: 'samples/test-questions.pdf',
    preview: 'samples/previews/test-questions.webp',
  },
  {
    id: 'ged',
    title: ['GED', 'teaching'],
    summary: 'Two full 16-week programs: Language Arts and Maths.',
    label: '16-week GED Maths program',
    goal: 'In Maths, understand why the steps work. In Language Arts, find the line that proves the answer.',
    contains: ['A 16-week plan for each subject', 'Two 90-minute classes a week', 'Checkpoints, spaced review and an error log', 'A week-by-week curriculum'],
    tools: ['McGraw-Hill, Princeton Review, Barron’s, For Dummies and LearningExpress GED books'],
    file: 'samples/ged-math-plan.pdf',
    preview: 'samples/previews/ged-math-plan.webp',
    second: { label: '16-week GED Language Arts program', file: 'samples/ged-rla-plan.pdf', preview: 'samples/previews/ged-rla-plan.webp' },
  },
  {
    id: 'burmese',
    title: ['Burmese', 'translation'],
    summary: 'A short English–Burmese translation, with my word choices explained.',
    label: 'Translation sample',
    goal: 'Turn friendly English study advice into Burmese that sounds just as friendly.',
    contains: ['A short text in both languages', 'Notes that explain my word choices'],
    tools: [], // add any tools you used here
    file: 'samples/burmese-translation.pdf',
    preview: 'samples/previews/burmese-translation.webp',
  },
  {
    id: 'video',
    title: ['Short', 'video'],
    summary: 'Clear, fast edits made in CapCut and After Effects.',
    label: 'Video sample',
    goal: 'Teach one useful thing quickly: how to make a polite request.',
    contains: ['One short vertical video'],
    tools: ['CapCut', 'Adobe After Effects'],
    file: 'samples/polite-requests.mp4',
  },
];
export const work = allWork.filter((w) => hasFile(w.file));

export const speakingLesson = {
  title: 'Asking for help at work',
  meta: 'Elementary adult · 90 minutes · Speaking, grammar, reading, writing',
  aim: 'By the end, the student can make a polite request with “Can you…?” and “Could you…?”, and say yes or no politely.',
  plan: [
    ['0–8', 'Warm-up', '“What did you ask someone for this week?”'],
    ['8–18', 'Listen and notice', 'The dialogue, read twice, with three things to listen for.'],
    ['18–32', 'Grammar', 'Build the rule together from the dialogue, then check it.'],
    ['32–45', 'Controlled practice', 'One exercise aloud, then one in writing.'],
    ['45–57', 'Reading', 'A short message and three questions.'],
    ['57–75', 'Role play', 'Three situations. Feedback after speaking, not during.'],
    ['75–85', 'Writing', 'A 3–4 sentence message asking a co-worker for help.'],
    ['85–90', 'Exit check', 'One new polite request without looking at notes.'],
  ],
  dialogue: [
    ['Mia', 'Hi, Tom. Could you help me for a minute?'],
    ['Tom', 'Sure. What do you need?'],
    ['Mia', 'The printer isn’t working. Can you show me how to fix it?'],
    ['Tom', 'I’m sorry, I can’t right now. I have a meeting. Could you wait ten minutes?'],
    ['Mia', 'Of course. Thank you!'],
  ],
  language: [
    ['Friendly request', 'Can you + base verb…?', 'Can you open the file?'],
    ['More polite request', 'Could you + base verb…?', 'Could you send it today, please?'],
    ['Say yes', 'Sure. / Of course. / No problem.', ''],
    ['Say no politely', 'I’m sorry, I can’t right now. + a reason', ''],
  ],
  mistake: { wrong: 'Could you to help me?', right: 'Could you help me?', why: 'No “to” after can or could.' },
};

export const questions = {
  select: {
    type: 'Read and select',
    meta: 'Upper-intermediate · Vocabulary recognition',
    prompt: 'Which of these are real English words?',
    words: [
      { word: 'reluctant', real: true },
      { word: 'brindful', real: false },
      { word: 'scarcely', real: true },
      { word: 'accomplate', real: false },
    ],
    answer: 'Real words: reluctant, scarcely',
    why: 'Reluctant means not willing to do something. Scarcely means almost not. Brindful and accomplate are invented.',
    note: 'Accomplate looks right because it mixes accomplish and complete. A familiar beginning or ending is not enough; check the whole word.',
  },
  complete: {
    type: 'Complete the words',
    meta: 'Intermediate · Reading, spelling and grammar in context',
    prompt: 'Complete each word. Type only the missing letters.',
    /** [start of the word|missing letters] marks a gap. */
    text: 'Many cities are planting trees along busy streets. The trees provide [sh|ade] in summer and help to [red|uce] noise. They can also make people feel [cal|mer]. However, young trees need [reg|ular] water, so [resi|dents] are often asked to look after them.',
    answer: 'Answers: shade, reduce, calmer, regular, residents',
    why: 'Reduce is a base verb after help to. Calmer compares how people feel with and without trees. Residents is plural because the verb is are.',
    note: 'Read the full paragraph once before filling any gap. The words after a gap often give the answer.',
  },
  respond: {
    type: 'Choose the best response',
    meta: 'Intermediate · Listening and conversation',
    prompt: 'You hear: “I was going to join the study group tonight, but my shift finishes at nine now.”',
    options: [
      'Great, so you’ll be there when it starts at seven.',
      'That’s a shame. Do you want me to send you the notes?',
      'Yes, the study group was very useful last night.',
      'You should ask your teacher to finish the shift.',
    ],
    correct: 1,
    answer: 'Answer: B',
    why: '“Was going to… but…” shows that the plan has changed: the speaker can’t come. B reacts to that and offers help.',
    note: 'A misses the change of plan. C talks about last night, not tonight. D confuses a work shift with a class.',
  },
};

export const gedPlan = {
  title: 'GED Mathematical Reasoning',
  meta: '16 weeks · 32 classes · 48 teaching hours',
  phases: [
    { name: 'Number Foundations', weeks: 'Weeks 1–4', topics: 'Whole numbers, exponents and roots, decimals, fractions', end: 'Phase 1 checkpoint' },
    { name: 'Applied Number Skills', weeks: 'Weeks 5–8', topics: 'Ratios and proportions, percents, negative numbers, probability', end: 'Phase 2 checkpoint' },
    { name: 'Algebra', weeks: 'Weeks 9–12', topics: 'Statistics and data, expressions, equations, inequalities and systems', end: 'Phase 3 checkpoint' },
    { name: 'Graphing, Functions, Geometry & Exam Readiness', weeks: 'Weeks 13–16', topics: 'Graphs, functions, geometry, final exam preparation', end: 'Posttest and readiness conference' },
  ],
  quote: 'Mistakes are data, not failures.',
  cycle: ['Diagnose', 'Explain', 'Model', 'Guided practice', 'Independent practice', 'GED application', 'Feedback', 'Review'],
};

export const rlaPlan = {
  title: 'GED Reasoning Through Language Arts',
  meta: '16 weeks · 32 classes · 48 teaching hours',
  phases: [
    { name: 'Sentence Foundations', weeks: 'Weeks 1–4', topics: 'Complete sentences, run-ons, agreement, modifiers', end: 'Phase 1 checkpoint' },
    { name: 'Reading Informational Texts', weeks: 'Weeks 5–8', topics: 'Main idea, inference, structure and purpose, editing in context', end: 'Phase 2 checkpoint' },
    { name: 'Literature and Argument', weeks: 'Weeks 9–12', topics: 'Fiction, tone, claims and evidence, comparing two texts', end: 'Phase 3 checkpoint' },
    { name: 'Extended Response & Exam Readiness', weeks: 'Weeks 13–16', topics: 'Planning, paragraphs, timed writing, final exam preparation', end: 'Posttest and readiness conference' },
  ],
};

export const translation = {
  title: 'Learn English in small steps',
  meta: 'Study advice for adult learners · Friendly and simple',
  pairs: [
    ['Learn English in small steps', 'အင်္ဂလိပ်စာကို ခြေလှမ်းသေးသေးလေးတွေနဲ့ လေ့လာကြမယ်'],
    ['Many students think they need two free hours to study English. In fact, ten minutes a day can make a real difference.', 'အင်္ဂလိပ်စာ လေ့လာဖို့ အားလပ်ချိန် နှစ်နာရီလောက် လိုတယ်လို့ ကျောင်းသားတော်တော်များများက ထင်တတ်ကြပါတယ်။ တကယ်တော့ တစ်နေ့ကို ဆယ်မိနစ် လေ့လာရုံနဲ့တင် သိသာတဲ့ တိုးတက်မှု ရနိုင်ပါတယ်။'],
    ['Choose one short conversation and listen to it twice. Then say it aloud, even if you make mistakes. Mistakes show you what to practise next.', 'စကားပြောခန်း တိုတိုလေးတစ်ခုကို ရွေးပြီး နှစ်ခေါက် နားထောင်ပါ။ ပြီးရင် မှားမှာကို မစိုးရိမ်ဘဲ အသံထွက်ပြီး ပြောကြည့်ပါ။ အမှားတွေက နောက်ထပ် ဘာကို လေ့ကျင့်သင့်သလဲဆိုတာ ပြပေးပါတယ်။'],
    ['Write down three useful sentences, not thirty new words. The next day, try to use one of those sentences with a friend or a teacher.', 'စကားလုံးအသစ် သုံးဆယ်အစား အသုံးဝင်တဲ့ ဝါကျ သုံးကြောင်းကိုပဲ ချရေးပါ။ နောက်တစ်နေ့မှာ အဲဒီဝါကျတွေထဲက တစ်ကြောင်းကို သူငယ်ချင်း ဒါမှမဟုတ် ဆရာ၊ ဆရာမ တစ်ယောက်ယောက်နဲ့ သုံးပြီး ပြောကြည့်ပါ။'],
    ['Small steps are easy to repeat, and what you repeat, you remember.', 'ခြေလှမ်းသေးသေးလေးတွေက ထပ်ခါထပ်ခါ လုပ်ဖို့ လွယ်ပါတယ်။ ထပ်ခါထပ်ခါ လုပ်တဲ့အရာကိုတော့ မှတ်မိသွားမှာပါ။'],
  ] as [string, string][],
  notes: [
    ['Tone', 'The text uses everyday spoken endings (ပါတယ်) instead of the formal written ending (သည်), because it speaks directly to the reader.'],
    ['“A teacher”', 'English uses one word. Burmese has a male and a female form, so both are given: ဆရာ၊ ဆရာမ.'],
    ['“Even if you make mistakes”', 'Translated as “without worrying about mistakes”. It keeps the encouraging meaning and reads naturally as an instruction.'],
    ['Last line', 'Split into two sentences, so the repeated phrase ထပ်ခါထပ်ခါ keeps the rhythm of “repeat”.'],
  ],
};

/* ---------------------------------------------------------------- SKILLS */

export type SkillId = 'teaching' | 'language' | 'support' | 'tools';
export interface SkillGroup {
  id: SkillId;
  title: string[];
  short: string;
  rows: [skill: string, proof: string][];
}
export const skills: SkillGroup[] = [
  {
    id: 'teaching',
    title: ['Teaching'],
    short: 'GED Language Arts and Maths, General English, Cambridge YLE, one-to-one online lessons',
    rows: [
      ['GED Language Arts and Maths', 'Two years as an instructor at One For All.'],
      ['General English', 'Part of my teaching now.'],
      ['Cambridge YLE Movers and Flyers', 'Part of my teaching now.'],
      ['One-to-one online lessons', 'Planned and taught on Zoom and Google Meet.'],
      ['Lesson planning', 'See my 16-week GED Maths and Language Arts programs on the Work page.'],
    ],
  },
  {
    id: 'language',
    title: ['Language', '& writing'],
    short: 'Native Burmese, English grammar, proofreading, test questions',
    rows: [
      ['Native Burmese', 'My first language. See the translation on the Work page.'],
      ['English grammar', 'Taught in my GED and General English lessons.'],
      ['Proofreading', 'Careful with grammar, spelling and detailed instructions.'],
      ['Test questions', 'I write practice questions with answer keys.'],
      ['Answer explanations', 'Short and clear. Try three of them on the Work page.'],
    ],
  },
  {
    id: 'support',
    title: ['Support'],
    short: 'Clear communication, careful with details, calm customer service',
    rows: [
      ['Clear communication', 'I give students clear feedback on speaking and writing.'],
      ['Following detailed guidelines', 'I write to set formats for level, difficulty and question type.'],
      ['Organising content', 'I organise content in Notion and deliver files to a project manager.'],
      ['Calm customer service', 'Served several tables at once in a busy restaurant.'],
    ],
  },
  {
    id: 'tools',
    title: ['Tools'],
    short: 'Zoom, Google Meet, Sheets, Drive, Notion, CapCut, After Effects',
    rows: [
      ['Zoom and Google Meet', 'For one-to-one online lessons.'],
      ['Notion', 'For organising test-prep content.'],
      ['Google Sheets and Google Drive', 'For everyday documents and files.'],
      ['CapCut and Adobe After Effects', 'For educational and short-form video.'],
    ],
  },
];
export const languages = [
  ['Burmese', 'native'],
  ['English', 'professional'],
  ['Japanese', 'basic to intermediate'],
];

/* ----------------------------------------------------------------- ABOUT */

export const about = {
  text: 'Hi, I’m Owen, from Myanmar, now based in Bangkok. I taught GED Language Arts and Maths for two years, and I got full marks in grammar and reading in the GED Language Arts test myself. Today I teach English online and write practice questions with clear explanations. I’m patient, careful with details, and happy to work across time zones.',
  manga: 'Favourite manga: Chainsaw Man.',
  caption: 'Where I started',
  timeline: [
    ['Now', 'English Language Instructor'],
    ['2026 – now', 'English Test-Prep Content Writer'],
    ['2024 – 2026', 'GED RLA & Mathematics Instructor, One For All'],
    ['2026', 'Server (part-time), Gioia, Kuala Lumpur'],
    ['GED', 'All four subjects passed, full marks in grammar and reading (RLA)'],
  ],
  /** GED scores are out of 200. 145 is a pass. */
  scores: [
    ['Science', 200],
    ['Maths', 196],
    ['Social Studies', 193],
    ['Language Arts', 173],
  ] as [string, number][],
};

/* ------------------------------------------------------------------ MENU */

export const menuCaptions = {
  work: `Lessons, test questions${hasFile('samples/polite-requests.mp4') ? ', translation and video' : ' and translation'}`,
  skills: 'Teaching, language, support and tools',
  about: 'From Myanmar, now in Bangkok',
  contact: 'Email, LinkedIn and resume',
};
