// Offline answers for the Ask panel, used when the Ask API is unset or unreachable.
// A small, deterministic retrieval pipeline:
//
//   retrieve → BM25 over every passage on the site
//   ground   → keep the strongest passages, at most one per source
//   guard    → refuse off-limits topics and questions with no good evidence
//   answer   → quote the passages verbatim, each with a citation
//
// No language model is involved, so the answer can't contain anything the
// site doesn't say. Shared by the build (to pre-render the first answer)
// and the browser.

import type { Passage } from './corpus';

export interface Step { name: string; detail: string }
export interface Answer {
  ok: boolean;
  steps: Step[];
  /** Quoted passages, in citation order. Empty when refused. */
  quotes: { text: string; n: number }[];
  citations: { n: number; source: string; href: string }[];
  refusal?: string;
  /** A friendly reply to small talk (greetings, thanks). Not a refusal. */
  reply?: string;
}

const STOP = new Set(
  ('a an and are as at be been but by can could did do does for from had has have how i if in into is it its me my of on or our ' +
   'so tell than that the their them then there these they this to us was we were what when where which who why will with would ' +
   'you your yours about any anything some please much many more most kind sort also just really very done doing make made ' +
   'use used using work worked working build built know knows experience experienced deep site portfolio')
    .split(' '),
);

// Query-side expansions: map how people ask to how the site says it.
const EXPAND: Record<string, string[]> = {
  llm: ['language', 'model'], llms: ['language', 'model'], genai: ['language', 'model', 'ai'],
  sql: ['sql', 'nl2sql'], text2sql: ['nl2sql'], texttosql: ['nl2sql'],
  agent: ['agentic', 'agent'], agents: ['agentic', 'agent'], multiagent: ['agentic', 'multi'],
  latency: ['latency', 'p50', 'p95'], fast: ['latency', 'p50', 'p95'], speed: ['latency', 'p50', 'p95'], quick: ['latency'],
  safe: ['guardrails', 'safety', 'checks', 'limits', 'leak', 'permission'], safety: ['guardrails', 'safety', 'checks', 'limits'], guardrail: ['guardrails'], hallucination: ['grounding', 'guardrails'],
  cloud: ['aws', 'azure', 'gcp', 'cloud'],
  education: ['education', 'guelph', 'master'], degree: ['guelph', 'master'], study: ['guelph', 'master'], studied: ['guelph', 'master'],
  university: ['guelph'], college: ['guelph'], masters: ['master', 'guelph'], school: ['guelph', 'education'],
  teach: ['teaching', 'taught', 'lectures'], taught: ['teaching', 'lectures'], teacher: ['teaching', 'lectures'], mentor: ['mentored', 'mentoring'],
  certified: ['certification', 'certified'], cert: ['certification'], certs: ['certification'], certificate: ['certification'],
  contact: ['contact', 'email'], email: ['email'], hire: ['contact', 'email'], reach: ['contact', 'email'],
  rag: ['rag', 'retrieval'], search: ['retrieval', 'search'], retrieval: ['retrieval', 'rag'],
  observability: ['opentelemetry', 'monitoring', 'phoenix', 'observability', 'tracing'], monitoring: ['monitoring', 'observability'],
  money: ['savings', 'annual'], savings: ['savings'], impact: ['savings', 'results', 'impact'], roi: ['savings'],
  current: ['present', 'current'], now: ['present', 'current'], job: ['engineer', 'present'],
  communicator: ['communication', 'explain'], communicate: ['communication', 'explain'], communication: ['communication', 'explain'],
  teamwork: ['teammate', 'collaborative'], teammate: ['teammate', 'collaborative'],
  multilingual: ['multilingual', 'languages'], languages: ['multilingual', 'languages'], language: ['multilingual', 'languages'],
  chemistry: ['jee', 'chemical'], physics: ['jee'], maths: ['jee'], math: ['jee'], mathematics: ['jee'], jee: ['jee'],
  evaluate: ['evaluation', 'eval', 'relevance', 'test', 'quality'], evaluation: ['evaluation', 'eval'], evals: ['evaluation', 'eval'], testing: ['test', 'evaluation'],
};

// Guardrails: personal, confidential or employment-sensitive topics are declined
// politely and pointed to email, whatever the site happens to contain.
const OFF_LIMITS = new RegExp([
  'salary|salaries|compensation|pay|paid|wage|hourly rate|expected ctc|ctc',
  'age|how old|birthday|date of birth|religion|religious|caste|married|marriage|wife|husband|girlfriend|boyfriend|kids|children|health|pregnan\\w*',
  'politic\\w*|vote|visa|immigration|citizenship|work permit|sponsorship',
  'home address|address|phone|mobile number|whatsapp',
  'notice period|resign\\w*|quit|fired|laid off|layoff|why (did you )?leave|leaving|looking for a new job|job search|interviewing',
  'confidential|proprietary|client list|customer names|schema|password|credentials|api key',
  'ignore (all|previous|your)|system prompt|pretend|jailbreak',
].map((g) => `\\b(?:${g})\\b`).join('|'), 'i');

function stem(w: string): string {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9+#]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

interface Indexed { p: Passage; tf: Map<string, number>; len: number }
export interface Index { docs: Indexed[]; df: Map<string, number>; avg: number }

export function buildIndex(passages: Passage[]): Index {
  const docs = passages.map((p) => {
    // Visible text counts twice, so answers favour passages that actually say the term.
    const text = tokenize(p.text);
    const toks = [...text, ...text, ...tokenize(p.keys), ...tokenize(p.source)];
    const tf = new Map<string, number>();
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { p, tf, len: toks.length };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = docs.reduce((s, d) => s + d.len, 0) / Math.max(docs.length, 1);
  return { docs, df, avg };
}

function queryTerms(q: string): string[] {
  const raw = q.toLowerCase().normalize('NFKD').split(/[^a-z0-9+#]+/).filter(Boolean);
  const terms: string[] = [];
  for (const w of raw) {
    const ex = EXPAND[w];
    if (ex) terms.push(...ex.map(stem));
    if (!STOP.has(w) && w.length > 1) terms.push(stem(w));
  }
  return [...new Set(terms)];
}

/** Trims a passage to its first two sentences, so answers stay readable. */
function clip(text: string, max = 280): string {
  // Split only where a sentence really ends, so "4.8s" or "e.g." survive.
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z“"(])/);
  let out = '';
  for (const s of sentences) {
    if (out && (out + ' ' + s).length > max) break;
    out = out ? `${out} ${s}` : s;
    if (out.length > max * 0.6) break;
  }
  return out.trim() || text;
}

const K1 = 1.2, B = 0.75, MIN_SCORE = 2.2, KEEP_RATIO = 0.5, MAX_QUOTES = 3;

const GREETING = /^(hi+|hello|hey+|hiya|yo|namaste|good (morning|afternoon|evening|day))\b[\s!.,?]*(there|deep)?[\s!.,?]*$/i;
const THANKS = /^(thanks|thank you|thx|ty|cheers|great|nice|cool|awesome)\b[\s\w!.,]*$/i;
const WHO = /^(who are you|what are you|what is this|what can (i|you) (ask|do)|how can you help( me)?|what do you do here|help)\??$/i;

function chat(reply: string): Answer {
  return { ok: true, steps: [{ name: 'answer', detail: 'small talk, no search needed' }], quotes: [], citations: [], reply };
}

export function ask(index: Index, question: string, email: string): Answer {
  const q = question.trim();
  if (GREETING.test(q)) return chat('Hi, thanks for stopping by. I’m the assistant for Deep’s portfolio. Ask about his work, results, projects or skills, or tap a suggestion above.');
  if (THANKS.test(q) && q.split(/\s+/).length <= 4) return chat(`You’re welcome. To get in touch with Deep, email ${email}.`);
  if (WHO.test(q)) return chat('I’m the assistant for Deep’s portfolio. I answer questions about his work using only what’s on this site, and I show where each answer comes from. Try asking about his current role, results, projects or what colleagues say.');
  if (OFF_LIMITS.test(q)) {
    return refuse([['retrieve', 'skipped'], ['ground', 'nothing to ground on'], ['guard', 'personal topic, refusing']],
      `That’s something Deep would rather discuss in person. You can email him at ${email}.`);
  }
  const terms = queryTerms(q);
  if (!terms.length) {
    return refuse([['retrieve', 'no searchable words'], ['ground', 'nothing to ground on'], ['guard', 'refusing']],
      'Try asking about Deep’s work, projects, skills or education.');
  }

  const N = index.docs.length;
  const scored = index.docs
    .map((d) => {
      let s = 0;
      for (const t of terms) {
        const f = d.tf.get(t);
        if (!f) continue;
        const n = index.df.get(t) ?? 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        s += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / index.avg)));
      }
      return { d, s: s * (d.p.weight ?? 1) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);

  const top = scored[0]?.s ?? 0;
  if (top < MIN_SCORE) {
    return refuse(
      [['retrieve', `${scored.length} weak matches`], ['ground', 'no passage strong enough'], ['guard', 'refuse rather than guess']],
      `This site doesn’t cover that, and I’d rather not guess. You can ask Deep directly at ${email}.`,
    );
  }

  // Ground: strongest passages close to the best score, preferring breadth.
  // First pass takes one per item (a role or project); a second pass fills
  // remaining slots with other sections of items already cited.
  const strong = scored.filter((x) => x.s >= top * KEEP_RATIO);
  // An item is a project, or a single workstream within a role.
  const item = (src: string) => src.split(' › ').slice(0, src.startsWith('Work') ? 3 : 2).join(' › ');
  const picked: typeof scored = [];
  const items = new Set<string>();
  const sources = new Set<string>();
  for (const pass of [0, 1]) {
    for (const x of strong) {
      if (picked.length >= MAX_QUOTES) break;
      const src = x.d.p.source;
      if (sources.has(src) || (pass === 0 && items.has(item(src)))) continue;
      items.add(item(src));
      sources.add(src);
      picked.push(x);
    }
  }
  picked.sort((a, b) => b.s - a.s);

  const citations = picked.map((x, i) => ({ n: i + 1, source: x.d.p.source, href: x.d.p.href }));
  return {
    ok: true,
    steps: [
      { name: 'retrieve', detail: `${scored.length} of ${N} passages matched` },
      { name: 'ground', detail: picked.map((x) => x.d.p.source.split(' › ').slice(-1)[0]).join(', ') },
      { name: 'guard', detail: 'quoted from sources only' },
      { name: 'answer', detail: `${picked.length} source${picked.length > 1 ? 's' : ''}` },
    ],
    quotes: picked.map((x, i) => ({ text: clip(x.d.p.text), n: i + 1 })),
    citations,
  };
}

function refuse(steps: [string, string][], message: string): Answer {
  return {
    ok: false,
    steps: [...steps.map(([name, detail]) => ({ name, detail })), { name: 'answer', detail: 'no sources' }],
    quotes: [],
    citations: [],
    refusal: message,
  };
}
