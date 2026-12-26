// Project case studies. Results and stack list only what was measured or used;
// `resultsNote` marks figures that are modelled rather than measured.

import type { Metric } from './experience';

export interface Decision { title: string; body: string }
export interface Project {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  headline: Metric;
  stack: string[];
  problem: string[];
  approach: string[];
  decisions: Decision[];
  results: Metric[];
  /** Shown under the results, e.g. to mark figures as modelled rather than measured. */
  resultsNote?: string;
  /** For work that isn't finished: shown as a label beside the name. */
  status?: string;
  links: { label: string; href: string }[];
  /** A short video at /videos/<slug>.mp4 with a poster at /videos/<slug>.jpg. */
  video?: { description: string };
}

export const projects: Project[] = [
  {
    slug: 'fade',
    name: 'Fade',
    kicker: 'AI course tutor',
    status: 'Live',
    summary:
      'An AI tutor that gives college students hints, not answers. Instructors and advisors get their own tools on the same system.',
    headline: { value: '94%+', label: 'recall@5' },
    stack: ['Python', 'Pydantic AI', 'FastAPI', 'React', 'TypeScript', 'Redis', 'Firestore', 'BigQuery', 'Cloud Run', 'Arize Phoenix', 'sqlglot'],
    problem: [
      'Unlimited AI access hurts learning: students using GPT-4 freely scored 17% lower on exams. A tutor with safeguards largely removed that harm (Bastani et al., PNAS 2025).',
      'Colleges also have fewer staff, and midterm warnings arrive too late to help.',
    ],
    approach: [
      'Teaching rules live in code. A hint level is chosen before the model answers, and a leak check blocks any reply that gives the answer away.',
      'Every reply is grounded in course material and cites its source.',
      'It learns from use: mastery per concept (with forgetting), instructor-approved study cards, and instructor rankings of replies.',
      'Advisors get weekly at-risk flags, plain-English questions over the data (NL2SQL), and check-in drafts a person approves.',
    ],
    decisions: [
      { title: 'Teaching rules the AI cannot bend', body: 'How much help to give is decided in code, so the tutor behaves the same way every time and can be tested.' },
      { title: 'New courses without new code', body: 'A course is a data pack: topics, goals, answer keys and test questions.' },
      { title: 'Honest about how it learns', body: 'A reward model trained on instructor rankings. A change ships only if it passes held-out tests.' },
      { title: 'Structure checked automatically', body: 'CI blocks any import that breaks the layer rules, so the design stays clean as it grows.' },
    ],
    results: [
      { value: '60/60', label: 'answers withheld' },
      { value: '94%+', label: 'recall@5' },
      { value: '144', label: 'tests passing' },
      { value: '100%', label: 'stable after model swap' },
    ],
    resultsNote: 'Measured locally on test sets from three courses.',
    video: { description: 'A short film recorded in the live app: hints instead of answers, the teaching studio and student success.' },
    links: [
      { label: 'Try it live', href: 'https://fade.deepmangroliya.com' },
      { label: 'Source on GitHub', href: 'https://github.com/DeepMangroliya/fade' },
    ],
  },
  {
    slug: 'agentic-knowledge-platform',
    name: 'Agentic Knowledge Platform',
    kicker: 'AI research assistant, system design',
    summary:
      'An AI research assistant for 100M+ private documents and thousands of users, with every cost backed by a capacity model.',
    headline: { value: '100M+', label: 'private documents' },
    stack: ['Python', 'FastAPI', 'Kafka', 'Temporal', 'OpenSearch', 'Aurora PostgreSQL', 'S3', 'Valkey', 'Amazon Bedrock', 'EKS', 'Terraform', 'OpenTelemetry'],
    problem: [
      'Legal-style research means searching a huge private corpus, connecting facts across documents and citing each one, without ever showing a user a document they can’t access.',
      'At 100M+ documents, in-memory indexes and per-page cloud services cost far too much.',
    ],
    approach: [
      'Three planes on AWS that scale apart: ingestion (Kafka), hybrid search with reranking (FastAPI, OpenSearch), and agents that plan, research, write and verify (Temporal).',
      'One source of truth (S3, Aurora PostgreSQL), so the index can always be rebuilt.',
      'A capacity model sizes every part and backs every cost.',
    ],
    decisions: [
      { title: 'Check permissions before searching', body: 'Access filters run inside the search, so the model never sees a document it could leak. Tests with decoy accounts prove it.' },
      { title: 'Keep keyword search', body: 'Vectors miss section numbers, defined terms and party names. BM25 finds them, so both run in one engine.' },
      { title: 'Compress the search index', body: 'Binary quantization takes 1.3B vectors from about 11 TB of memory to 0.7 TB: 219 search servers down to 14.' },
      { title: 'Run models in-house where cloud pricing breaks', body: 'Managed OCR and reranking would cost about $406K a month. Open models on dedicated GPUs cost about $12K.' },
      { title: 'Control AI model costs from the start', body: 'LLM calls are about 95% of running cost, so simple questions go to cheaper models, repeated work is reused, and prompts stay short.' },
    ],
    results: [
      { value: '14', label: 'search servers (was 219)' },
      { value: '$12K', label: 'monthly OCR + reranking (was $406K)' },
      { value: '≈$41K', label: 'monthly infra at 100M docs' },
      { value: '≈$0.08', label: 'LLM cost per question' },
    ],
    resultsNote: 'Projected from the capacity model.',
    video: { description: 'A short film about the design: one clause in 100M documents, access checked before search, every claim verified. Sample document; figures projected from the capacity model.' },
    links: [{ label: 'Design on GitHub', href: 'https://github.com/DeepMangroliya/agentic-knowledge-platform' }],
  },
  {
    slug: 'vectorstream',
    name: 'VectorStream',
    kicker: 'Fast search platform',
    summary:
      'Hybrid keyword and vector search with results in under 100 ms.',
    headline: { value: '<100ms', label: 'search latency' },
    stack: ['Python', 'Elasticsearch', 'Hugging Face', 'PyTorch', 'FastAPI', 'OpenTelemetry'],
    problem: [
      'An AI answer is only as good as what search finds. Keywords miss paraphrases; vectors miss exact names and rare terms.',
      'Search must feel instant, and embedding models are slow and costly per query.',
    ],
    approach: [
      'Every query runs keyword and vector search together in Elasticsearch, with open-source models.',
      'A quantized encoder cuts memory and latency; relevance tests guard quality.',
      'OpenTelemetry times every step, so a slow or poor result traces to its cause.',
    ],
    decisions: [
      { title: 'Two kinds of search together', body: 'Keywords catch exact terms; vectors catch paraphrases. Each covers the other’s gap.' },
      { title: 'Faster, with a quality check', body: 'Quantization makes the model smaller and faster; tests confirm quality holds.' },
      { title: 'Visibility from day one', body: 'Per-step timing makes the 100 ms target something you can fix, not just measure.' },
    ],
    results: [
      { value: '<100ms', label: 'search latency' },
      { value: '+15%', label: 'relevance' },
    ],
    video: { description: 'A short film on one search inside 100 ms: keyword and vector search together, then a quantized encoder. Sample queries; step timings illustrative.' },
    links: [],
  },
  {
    slug: 'synergi-ai',
    name: 'SynergiAI',
    kicker: 'Serverless ML forecasting',
    status: 'Live',
    summary:
      'On-demand forecasting for Synergi’s mortgage-marketing platform that retrains itself as data arrives: 92% accuracy, 35% faster.',
    headline: { value: '92%', label: 'forecast accuracy' },
    stack: ['Python', 'AWS Lambda', 'DynamoDB', 'PostgreSQL', 'Docker', 'Kubernetes', 'Jenkins', 'IAM', 'Cognito'],
    problem: [
      'Synergi helps lenders, banks and credit unions reach borrowers. Its forecasts must stay accurate as the market moves, without paying for idle servers.',
    ],
    approach: [
      'ARIMA models run on AWS Lambda: they scale with demand and cost nothing idle.',
      'Automatic retraining keeps accuracy from slipping.',
      'Jenkins on Kubernetes builds, tests and deploys every change; IAM and Cognito guard access.',
    ],
    decisions: [
      { title: 'Pay only when it runs', body: 'Requests come in bursts; Lambda scales up and costs nothing between them.' },
      { title: 'Retraining built in', body: 'The market keeps moving, so models update automatically.' },
      { title: 'Security from the start', body: 'Every request is checked for identity and permission: essential for financial data.' },
    ],
    results: [
      { value: '92%', label: 'forecast accuracy' },
      { value: '−35%', label: 'response time' },
    ],
    video: { description: 'A short film on one forecast line: the market moves, the model retrains, and servers run only during bursts of requests. Illustrative series; no client data.' },
    links: [{ label: 'Live at synergi.ai', href: 'https://www.synergi.ai/' }],
  },
  {
    slug: 'bizsight',
    name: 'BizSight',
    kicker: 'Customer lifetime value analytics',
    summary:
      'Turns raw sales records into customer lifetime value predictions on live dashboards. 100K+ records in under five minutes.',
    headline: { value: '−50%', label: 'data delay' },
    stack: ['Python', 'MySQL', 'Airflow', 'AWS S3', 'GCP', 'XGBoost', 'Looker Studio'],
    problem: [
      'Customer lifetime value (CLV) is one of a business’s most useful numbers, and usually stale: pulled by hand and old by the time anyone reads it.',
    ],
    approach: [
      'Airflow extracts, cleans and loads data into MySQL on a schedule, with storage on S3 and GCP.',
      'XGBoost predicts each customer’s value from buying behaviour.',
      'Looker Studio dashboards refresh after every run.',
    ],
    decisions: [
      { title: 'Automation first', body: 'Airflow makes every step repeatable, visible and retryable: a platform, not a one-off analysis.' },
      { title: 'The right model for table data', body: 'XGBoost suits structured data and retrains fast.' },
    ],
    results: [
      { value: '+35%', label: 'pipeline speed' },
      { value: '−50%', label: 'data delay' },
      { value: '100K+', label: 'records in under 5 min' },
    ],
    video: { description: 'A short film following one nightly run: records cleaned and loaded, then every customer scored before the day begins. Sample records and customers.' },
    links: [
      { label: 'Source on GitHub', href: 'https://github.com/DeepMangroliya/BizSight' },
      { label: 'Write-up on Medium', href: 'https://medium.com/@mangroliyadeep/bizsight-my-end-to-end-customer-lifetime-value-analytics-platform-a2287610a767' },
    ],
  },
  {
    slug: 'seculensai',
    name: 'SecuLensAI',
    kicker: 'Security incident intelligence',
    summary:
      'NLP and mapping that turn 728 written incident reports into patterns on a map.',
    headline: { value: '728', label: 'incidents analysed' },
    stack: ['Python', 'NLP', 'Topic modelling', 'GeoPandas', 'Interactive visualisation'],
    problem: [
      'Incident reports are free text. One is easy to read; patterns across hundreds, what happens and where, stay hidden.',
    ],
    approach: [
      'Topic modelling sorts reports into themes with no hand labelling.',
      'GeoPandas adds location, so themes compare across places.',
      'Interactive charts go from the big picture down to single incidents.',
    ],
    decisions: [
      { title: 'Themes without labels', body: 'Incident records rarely come labelled; topic modelling doesn’t need them.' },
      { title: 'Location matters', body: 'Many security questions are “where” questions. A map answers them directly.' },
    ],
    results: [
      { value: '728', label: 'incidents analysed' },
    ],
    video: { description: 'A short film from one report to 728: words gather into themes, and themes land on a map. Sample reports and map.' },
    links: [],
  },
];
