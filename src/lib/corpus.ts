// Builds the searchable corpus for "Ask the portfolio" from the same data files
// the pages render, so answers can never drift from what the site says.
// Runs at build time: the home page embeds it for offline answers, and /ask-corpus.json
// is the source of the Ask API's copy (api/scripts/sync_corpus.sh).

import { site, education } from '../data/site';
import { roles } from '../data/experience';
import { projects } from '../data/projects';
import { principles } from '../data/principles';
import { journey, focus, teaching, community, certifications, recommendations } from '../data/about';

export interface Passage {
  /** Text shown in the answer. */
  text: string;
  /** Extra words that help retrieval but aren't shown (titles, stack). */
  keys: string;
  /** Breadcrumb shown as the citation. */
  source: string;
  href: string;
  /** Ranking prior: summaries and results outrank individual bullet points. */
  weight?: number;
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function buildCorpus(): Passage[] {
  const out: Passage[] = [];
  const add = (text: string, source: string, href: string, keys = '', weight = 1) => out.push({ text, source, href, keys, weight });

  add(
    `I’m ${site.name}, an ${site.role} at ${site.company} in ${site.location}. I build the systems around AI models that make them useful and safe at work.`,
    'Home', '/', 'who are you introduction about deep role job title current position',
  );
  add(
    `You can reach me at ${site.email}, or on LinkedIn and GitHub.`,
    'Contact', '/#contact', 'contact email reach hire linkedin github get in touch',
  );

  for (const r of roles) {
    const base = `Work › ${r.company}`;
    const roleHref = `/work/#${slug(r.company)}`;
    add(`${r.role} at ${r.company}, ${r.start} to ${r.end}. ${r.summary}`, base, roleHref, `${r.role} ${r.company} dates when`);
    for (const [wi, w] of (r.workstreams ?? []).entries()) {
      const src = `${base} › ${w.title}`;
      const href = `/work/#${w.id}`;
      const keys = `${w.title} ${r.company} ${(w.stack ?? []).join(' ')}`;
      // Listed order is editorial priority: the flagship workstream ranks first.
      add(w.summary, src, href, keys, 1.9 - wi * 0.25);
      for (const b of w.built) add(b, src, href, keys);
      if (w.metrics?.length) add(`${w.title} results: ${w.metrics.map((m) => `${m.value} ${m.label}`).join(', ')}.`, `${src} › Results`, href, `${keys} results impact metrics numbers delivered savings`, r.current ? 2 : 1.5);
    }
    for (const h of r.highlights ?? []) add(h, base, roleHref, `${r.role} ${r.company}`);
  }

  for (const p of projects) {
    const base = `Projects › ${p.name}`;
    const href = `/projects/${p.slug}/`;
    const keys = `${p.name} ${p.kicker} ${p.stack.join(' ')} project`;
    add(`${p.name}${p.status ? ` (${p.status.toLowerCase()})` : ''}: ${p.summary}`, base, href, keys, 1.5);
    add(`${p.name} uses ${p.stack.join(', ')}.`, `${base} › Stack`, href, `${keys} technologies stack tools`);
    p.problem.forEach((t) => add(t, `${base} › Problem`, `${href}#problem`, keys));
    p.approach.forEach((t) => add(t, `${base} › Approach`, `${href}#approach`, keys));
    p.decisions.forEach((d) => add(`${d.title}: ${d.body}`, `${base} › Decisions`, `${href}#decisions`, keys));
    if (p.results.length) {
      add(`${p.name} results: ${p.results.map((m) => `${m.value} ${m.label}`).join(', ')}.${p.resultsNote ? ` ${p.resultsNote}` : ''}`, `${base} › Results`, href, `${keys} results impact metrics numbers`, 1.3);
    }
  }

  journey.forEach((t) => add(t, 'About › Journey', '/about/#journey', 'background story career history'));
  for (const t of teaching) {
    add(`${t.title} (${t.when}). ${t.detail}`, `About › Teaching › ${t.title.split(', ').slice(-1)[0]}`, '/about/#teaching', 'teaching taught teacher trainer trained training students mentoring mentor lectures jee');
  }
  for (const r of recommendations) {
    add(`${r.name} (${r.context}): “${r.quote}”`, `Home › What colleagues say › ${r.name.split(',')[0]}`, '/#recommendations', 'recommendation recommendations colleagues say reference references testimonial feedback people think teamwork communication');
  }
  for (const c of community) {
    add(`${c.title}. ${c.detail}`, `About › Community › ${c.title.split(' (')[0].split(',')[0]}`, '/about/#community', 'conference event community attended summit devfest meetup');
  }
  add(
    `${education.degree} from the ${education.school}, ${education.year}, with a ${education.gpa}.`,
    'About › Education', '/about/#education', 'education degree university masters study studied school graduate',
  );
  add(
    `Certifications: ${certifications.map((c) => `${c.name} (${c.code})`).join(' and ')}.`,
    'About › Certifications', '/about/#certifications', 'certification certified certificate credential aws',
  );
  focus.forEach((f) => add(`${f.area}: ${f.detail}`, 'About › Focus', '/about/#focus', 'skills expertise focus'));
  principles.forEach((p) => add(`${p.title}. ${p.body}`, 'About › How I work', '/about/#approach', 'philosophy principles approach values how'));

  return out;
}
