// About-page content: journey, focus, teaching, certifications and photos.
//
// Photos: drop image files into src/assets/photos/ and reference them here by
// file name. Missing files are skipped at build time with a warning, so the page
// never shows an empty frame. Astro converts them to responsive WebP.

export interface Photo { file: string; alt: string }
export interface TeachingEntry {
  when: string;
  title: string;
  detail: string;
  photos?: (Photo & { caption: string })[];
  link?: { label: string; href: string };
}
export interface Certification {
  name: string;
  code: string;
  issuer: string;
  verifyUrl?: string;
}

/** Portrait for the About page. Add src/assets/photos/portrait.jpg to show it. */
export const portrait: Photo | undefined = {
  file: 'portrait.jpg',
  alt: 'Deep Mangroliya',
};

export const journey = [
  'At Charger Logistics I build a system that answers staff questions from company data in their own language, along with shared AI building blocks that other projects use.',
  'I came to AI through software engineering. I built forecasting services and backend systems, then became technical lead and mentored two developers. That’s where I learned that a model is only as useful as the system around it: the pipelines, the monitoring, the deployment and the tests.',
  'A Master’s in Computer Engineering (AI) at the University of Guelph took me into language models: text analysis, AI memory and voice agents. Before software, I trained students for the JEE.',
];

export const focus = [
  { area: 'AI agents', detail: 'AI agents that plan, use tools and hand work to each other, built with LangGraph and PydanticAI.' },
  { area: 'Finding the right information', detail: 'Search that combines keywords and meaning (RAG, hybrid search), knowledge graphs, and everyday-language questions over databases (NL2SQL).' },
  { area: 'Testing and monitoring', detail: 'Quality tests for AI, and tools that show what a system is doing and how fast it responds (OpenTelemetry, Langfuse, Arize Phoenix).' },
  { area: 'Choosing the right model', detail: 'Using the smallest AI model that does the job well, and compressing it when speed matters.' },
  { area: 'Backend and data engineering', detail: 'Python, FastAPI, PostgreSQL, Redis, Airflow, Kafka and machine learning pipelines.' },
  { area: 'Cloud and deployment', detail: 'AWS, Azure, GCP, Docker, Kubernetes, Terraform and automated release pipelines (CI/CD).' },
];

/** Teaching and mentoring. Add entries (and optional photos) as you go. */
export const teaching: TeachingEntry[] = [
  {
    when: '2020',
    title: 'JEE trainer, Revolution Beyond Education',
    detail: 'Trained students for the JEE. One of my recorded lectures, on chemical bonding, is from the free JEE Mains 2020 micro course.',
    photos: [
      { file: 'teaching-lattice-energy.png', alt: 'Deep at a whiteboard explaining lattice energies of potassium halides', caption: 'Lattice energy of KF, KCl, KBr and KI' },
      { file: 'teaching-bond-order.png', alt: 'Deep working through the bond order of the cyanide ion on a whiteboard', caption: 'Bond order and magnetic nature of CN⁻' },
      { file: 'teaching-vsepr.png', alt: 'Deep writing on a whiteboard next to a table of VSEPR molecular shapes', caption: 'Predicting the shape of ClF₃ with VSEPR' },
    ],
    link: { label: 'Watch the lecture on YouTube', href: 'https://www.youtube.com/watch?v=SThcBjkUZOY' },
  },
  {
    when: '2022–2023',
    title: 'Technical lead, Logilite Technologies',
    detail: 'After being promoted to technical lead, mentored two developers through code reviews, testing and team coding practices.',
  },
];

/** Short excerpts from LinkedIn recommendations, quoted word for word. */
export const recommendationsUrl = 'https://www.linkedin.com/in/deepmangroliya/details/recommendations/';
export const recommendations = [
  {
    quote: 'His strong communication skills also allow him to explain complex concepts clearly to both technical and non-technical audiences.',
    name: 'Mitull Patel, MSc',
    context: 'Mentored Deep during his data science internship at Data to Production',
  },
  {
    quote: 'What truly sets him apart is his ability to connect the dots between raw data, real-world impact, and user experience.',
    name: 'Yash Vora',
    context: 'Worked with Deep on a data science project',
  },
];

/** Conferences and community events. */
export const community = [
  {
    when: '2025',
    title: 'Toronto Machine Learning Summit (TMLS 2025)',
    detail: 'Attended and shared my takeaways on reliable AI agents, the cost of AI reasoning, running AI in production, and forecasting.',
    href: 'https://www.linkedin.com/posts/deepmangroliya_ai-machinelearning-genai-ugcPost-7341557865087647744-rxhg/',
  },
  {
    when: '2025',
    title: 'DevFest Toronto 2025, GDG Cloud Toronto',
    detail: 'Workshops and talks on building AI systems that are simple, reliable and trustworthy.',
    href: 'https://www.linkedin.com/posts/deepmangroliya_learning-feels-different-when-youre-surrounded-ugcPost-7395916237022818304-DVJq/',
  },
];

export const certifications: Certification[] = [
  {
    name: 'AWS Certified AI Practitioner',
    code: 'AIF-C01',
    issuer: 'Amazon Web Services',
    verifyUrl: 'https://www.credly.com/badges/1fc40482-4226-4ffa-b1dd-ad5866b7bd9c',
  },
  {
    name: 'AWS Certified Cloud Practitioner',
    code: 'CLF-C02',
    issuer: 'Amazon Web Services',
    verifyUrl: 'https://www.credly.com/badges/d5ca177a-096a-4ce7-9fad-34c8495b5459',
  },
];
