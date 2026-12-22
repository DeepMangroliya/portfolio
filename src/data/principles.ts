// Engineering principles shown on the About page.

export const principles = [
  {
    title: 'Real-world use is the test',
    body: 'A demo shows that something is possible. I care whether it still works on the thousandth messy question, on a busy day, and whether anyone can tell when it fails.',
  },
  {
    title: 'Give AI the facts',
    body: 'AI models sound confident even when they are wrong. Giving them the right information and business context turns a plausible answer into a correct one.',
  },
  {
    title: 'Safety checks are features',
    body: 'Checks and limits are not red tape. They are why a dispatcher or a finance lead can trust an answer enough to act on it.',
  },
  {
    title: 'Measure, then optimise',
    body: 'Tests, logs and timing come first. You cannot improve what you have not measured.',
  },
] as const;
