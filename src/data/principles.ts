// Engineering principles shown on the About page.

export const principles = [
  {
    title: 'Real-world use is the test',
    body: 'A demo proves it’s possible. I care whether it works on the thousandth messy question, and whether anyone can tell when it fails.',
  },
  {
    title: 'Give AI the facts',
    body: 'Models sound confident when wrong. The right context turns a plausible answer into a correct one.',
  },
  {
    title: 'Safety checks are features',
    body: 'Guardrails aren’t red tape. They’re why a dispatcher can trust an answer enough to act on it.',
  },
  {
    title: 'Measure, then optimise',
    body: 'Tests, traces and timing first. You can’t improve what you haven’t measured.',
  },
] as const;
