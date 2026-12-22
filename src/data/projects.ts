// Project case studies. Results and stack list only what was measured or used;
// `resultsNote` marks figures that are modelled rather than measured.

import type { Metric } from './experience';

export interface Stage { name: string; detail: string }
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
  architecture: { caption: string; stages: Stage[]; spans?: string };
  decisions: Decision[];
  results: Metric[];
  /** Shown under the results, e.g. to mark figures as modelled rather than measured. */
  resultsNote?: string;
  /** For work that isn't finished: shown as a label beside the name. */
  status?: string;
  links: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    slug: 'agentic-knowledge-platform',
    name: 'Agentic Knowledge Platform',
    kicker: 'AI research assistant, system design',
    status: 'Design phase',
    summary:
      'A detailed plan for an AI research assistant that searches more than 100 million private documents for thousands of users at once, with every cost backed by a capacity model.',
    headline: { value: '100M+', label: 'documents, design target' },
    stack: ['Python', 'FastAPI', 'Kafka', 'Temporal', 'OpenSearch', 'Aurora PostgreSQL', 'S3', 'Valkey', 'Amazon Bedrock', 'EKS', 'Terraform', 'OpenTelemetry'],
    problem: [
      'An AI research assistant for legal-style work has to search a huge private collection of documents, connect facts across many of them, and show where each fact came from. It must also never show anyone a document they are not allowed to see.',
      'At more than 100 million documents and thousands of users, the usual approaches become too expensive. Keeping every search index in memory, or paying a cloud service per page or per request, would cost far too much.',
    ],
    approach: [
      'Split the system into three parts on AWS that can grow separately. The first takes in new documents and prepares them (Kafka). The second answers searches by combining keyword and meaning-based search, then reorders the results for relevance (FastAPI, OpenSearch). The third runs a team of AI agents that plan, research, analyse, write and check the answer (Temporal).',
      'Keep one master copy of the data (S3 and Aurora PostgreSQL). The search index is built from it, so it can always be rebuilt if something goes wrong.',
      'Let numbers decide. A capacity and cost model sizes every part of the system, and every cost in the design comes from that model.',
    ],
    architecture: {
      caption: 'Three planes, one source of truth',
      stages: [
        { name: 'Ingestion', detail: 'Kafka · repeatable steps' },
        { name: 'Source of truth', detail: 'S3 · Aurora PostgreSQL' },
        { name: 'Index', detail: 'OpenSearch BM25 + vectors' },
        { name: 'Query', detail: 'FastAPI · hybrid + rerank' },
        { name: 'Agents', detail: 'Temporal: plan → verify' },
      ],
      spans: 'Access-control filters run inside both search legs',
    },
    decisions: [
      { title: 'Check permissions before searching', body: 'Each search only looks at documents the user is allowed to see. The AI model never receives anything else, so it cannot leak it. Automated tests and decoy accounts are planned to prove this.' },
      { title: 'Keep keyword search', body: 'Meaning-based search often misses exact items in legal text, such as section numbers, defined terms and party names. Keyword search (BM25) finds them, so the design runs both together in one engine.' },
      { title: 'Compress the search index', body: 'The documents split into about 1.3 billion pieces. Stored at full precision, their search index would need about 11 TB of memory. Compressing it (binary quantization) cuts that to about 0.7 TB, which shrinks the search cluster from roughly 219 servers to 14.' },
      { title: 'Run models in-house where cloud pricing breaks', body: 'At this volume, paid cloud services for reading scanned pages (OCR) and reordering results would cost about $243K and $163K a month. Running open-source models on dedicated cloud GPUs instead covers both for about $12K.' },
      { title: 'Plan for AI model costs early', body: 'Calls to the language model make up about 95% of running costs. So the design sends simple questions to cheaper models, reuses repeated work, and keeps prompts short from the start.' },
    ],
    results: [
      { value: '≈0.7 TB', label: 'search index memory, down from ≈11 TB' },
      { value: '≈$41K', label: 'monthly infrastructure cost at 100M documents' },
      { value: '16', label: 'design documents' },
      { value: '12', label: 'architecture decision records' },
    ],
    resultsNote: 'These figures come from the project’s capacity model, not from a running system. The plan is to build in stages and test at 100K, 1M, 10M and then 100M documents.',
    links: [{ label: 'Design on GitHub', href: 'https://github.com/DeepMangroliya/agentic-knowledge-platform' }],
  },
  {
    slug: 'fade',
    name: 'Fade',
    kicker: 'AI course tutor',
    status: 'In development',
    summary:
      'An AI tutor for college courses that helps students with hints instead of giving away answers. Instructors and student advisors each get their own tools on the same system.',
    headline: { value: '3', label: 'assistants on one backend' },
    stack: ['Python', 'Pydantic AI', 'FastAPI', 'Firestore', 'BigQuery', 'Valkey', 'Google Cloud Storage', 'Arize Phoenix', 'sqlglot'],
    problem: [
      'Unrestricted AI can hurt learning. In one study, students with open access to GPT-4 later scored 17% lower on exams. A tutor with safeguards largely removed that harm (Bastani et al., PNAS 2025).',
      'Colleges are also doing more with fewer staff. Warnings based on midterm grades often come too late to help a struggling student.',
    ],
    approach: [
      'Put the teaching rules in code, not in the AI’s instructions. A fixed set of hint levels decides how much help to give before the AI answers. A final check blocks any reply that would give away the answer.',
      'Base every reply on the course material, and show the source.',
      'Keep improving in three ways. The tutor tracks how well each student knows each concept, and allows for forgetting. It suggests new study notes that instructors approve. It also learns from instructors’ rankings of its answers.',
      'Give advisors an assistant that flags at-risk students each week from their learning activity, answers questions asked in everyday language, and drafts messages for a person to approve.',
    ],
    architecture: {
      caption: 'Layered service: each layer imports only the layers below it',
      stages: [
        { name: 'Clients', detail: 'tutor · studio · advisor' },
        { name: 'FastAPI', detail: 'presentation layer' },
        { name: 'Agent', detail: 'Pydantic AI · hint policy · leak check' },
        { name: 'Data access', detail: 'Firestore · BigQuery · Valkey · GCS' },
      ],
      spans: 'Traced with Arize Phoenix; layer rules enforced in CI with import-linter',
    },
    decisions: [
      { title: 'Teaching rules the AI cannot bend', body: 'How much help to give is a fixed rule, not a suggestion to the AI. The tutor behaves the same way every time, and that can be tested.' },
      { title: 'New courses without new code', body: 'Each course is a package of topics, learning goals, answer keys and test questions. Adding a course needs no programming.' },
      { title: 'Honest about how it learns', body: 'The tutor learns from instructors’ rankings (a reward model and DPO), and changes ship only if they pass tests. It is not described as anything bigger than that.' },
      { title: 'Structure checked automatically', body: 'Automated checks stop the code’s layers from getting tangled over time, so the design stays clean as the project grows.' },
    ],
    results: [],
    resultsNote: 'No measured results yet. The targets, such as how often the tutor finds the right material and how rarely it gives away answers, are set in the repository and will be published once measured.',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/DeepMangroliya/fade' }],
  },
  {
    slug: 'vectorstream',
    name: 'VectorStream',
    kicker: 'Fast search platform',
    summary:
      'A search system that combines keyword and meaning-based search and returns results in under 100 milliseconds.',
    headline: { value: '<100ms', label: 'search response time' },
    stack: ['Python', 'Elasticsearch', 'Hugging Face', 'PyTorch', 'FastAPI', 'OpenTelemetry'],
    problem: [
      'An AI answer can only be as good as the information it finds. Keyword search matches exact words but misses the same idea said differently. Meaning-based search understands intent but can miss exact names, codes and rare terms.',
      'Search also has to feel instant, and the AI models that understand meaning are slow and costly to run on every query.',
    ],
    approach: [
      'Use both. Each query runs keyword and meaning-based search together in Elasticsearch, using open-source language models.',
      'Make the model cheaper to run. Compressing it (quantization) cuts memory use and response time, and automated tests make sure results stay just as relevant.',
      'Make it easy to troubleshoot. Every step of every search is timed and logged (OpenTelemetry), so a slow or poor result can be traced to its cause.',
    ],
    architecture: {
      caption: 'Request path',
      stages: [
        { name: 'FastAPI', detail: 'query API' },
        { name: 'Encoder', detail: 'quantized HF model (PyTorch)' },
        { name: 'Elasticsearch', detail: 'keyword + meaning search' },
        { name: 'Ranking', detail: 'hybrid relevance' },
        { name: 'Results', detail: 'to search or RAG' },
      ],
      spans: 'OpenTelemetry spans across every stage',
    },
    decisions: [
      { title: 'Two kinds of search together', body: 'Keyword search catches exact names and rare terms. Meaning-based search catches the same idea in different words. Each covers the other’s weak spot.' },
      { title: 'Faster, with a quality check', body: 'Compressing the model makes it faster and smaller. Automated tests confirm that quality does not quietly drop.' },
      { title: 'Visibility from day one', body: 'A speed target means little if you cannot see where time goes. Step-by-step timing makes the 100-millisecond goal something you can fix, not just measure.' },
    ],
    results: [
      { value: '<100ms', label: 'search response time' },
      { value: '+15%', label: 'more relevant results' },
    ],
    links: [],
  },
  {
    slug: 'synergi-ai',
    name: 'SynergiAI',
    kicker: 'Serverless ML forecasting',
    summary:
      'A forecasting system for Synergi’s mortgage-marketing platform that runs on demand in the cloud and retrains itself as new data arrives. It reached 92% forecast accuracy and responded 35% faster.',
    headline: { value: '92%', label: 'forecast accuracy' },
    stack: ['Python', 'AWS Lambda', 'DynamoDB', 'PostgreSQL', 'Docker', 'Kubernetes', 'Jenkins', 'IAM', 'Cognito'],
    problem: [
      'Synergi helps mortgage lenders, banks and credit unions reach borrowers through data-driven marketing. The forecasts behind those decisions must stay accurate as the market changes, and they must run whenever needed without paying for servers that sit idle.',
    ],
    approach: [
      'Run forecasts only when needed. Time-series forecasting models (ARIMA) run on AWS Lambda, which scales with demand and costs nothing when idle.',
      'Keep models up to date by retraining them automatically, so accuracy does not slip as new data arrives.',
      'Release changes safely. An automated pipeline (Jenkins on Kubernetes) builds, tests and deploys every change, and AWS IAM and Cognito control who can access what.',
    ],
    architecture: {
      caption: 'Forecasting pipeline',
      stages: [
        { name: 'Data', detail: 'PostgreSQL · DynamoDB' },
        { name: 'Forecasting', detail: 'ARIMA on AWS Lambda' },
        { name: 'Retraining', detail: 'automated model refresh' },
        { name: 'Delivery', detail: 'Jenkins CI/CD on Kubernetes' },
      ],
      spans: 'IAM and Cognito secure every call',
    },
    decisions: [
      { title: 'Pay only when it runs', body: 'Forecast requests arrive in bursts. Lambda grows to meet them and costs nothing in between.' },
      { title: 'Retraining built in', body: 'The market keeps changing, so models update automatically instead of by hand.' },
      { title: 'Security from the start', body: 'Every request is checked for permission and identity, which matters for financial data.' },
    ],
    results: [
      { value: '92%', label: 'forecast accuracy' },
      { value: '−35%', label: 'response time' },
    ],
    links: [{ label: 'Synergi website', href: 'https://www.synergi.ai/' }],
  },
  {
    slug: 'bizsight',
    name: 'BizSight',
    kicker: 'Customer lifetime value analytics',
    summary:
      'A platform that turns raw sales records into predictions of each customer’s long-term value, shown on live dashboards. Its automated data pipeline processes more than 100,000 records in under five minutes.',
    headline: { value: '−50%', label: 'delay before data is ready' },
    stack: ['Python', 'MySQL', 'Airflow', 'AWS S3', 'GCP', 'XGBoost', 'Looker Studio'],
    problem: [
      'Customer lifetime value, meaning how much a customer is likely to spend over time, is one of the most useful numbers a business can have. It is also often out of date. The data is pulled by hand, and the analysis is old by the time anyone reads it.',
    ],
    approach: [
      'Automate the whole pipeline. Airflow collects, cleans and loads the data into MySQL on a schedule, with cloud storage on AWS S3 and GCP.',
      'Answer the business question directly. A machine learning model (XGBoost) predicts each customer’s value from their buying behaviour.',
      'Put results in front of people. Looker Studio dashboards update automatically whenever the pipeline runs.',
    ],
    architecture: {
      caption: 'Pipeline',
      stages: [
        { name: 'Sources', detail: 'transactional data' },
        { name: 'Airflow', detail: 'scheduled data pipeline' },
        { name: 'Storage', detail: 'AWS S3 · GCP · MySQL' },
        { name: 'XGBoost', detail: 'CLV model' },
        { name: 'Looker Studio', detail: 'dashboards' },
      ],
    },
    decisions: [
      { title: 'Automation first', body: 'Airflow makes every step repeatable, visible and able to retry on failure. That is what turns a one-off analysis into a platform.' },
      { title: 'The right model for table data', body: 'XGBoost works well on structured customer data and retrains quickly as new data arrives.' },
    ],
    results: [
      { value: '+35%', label: 'faster data pipeline' },
      { value: '−50%', label: 'delay before data is ready' },
      { value: '100K+', label: 'records processed in under 5 minutes' },
    ],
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
      'Language analysis and mapping that turn 728 written security incident reports into patterns you can see on a map.',
    headline: { value: '728', label: 'incidents analysed' },
    stack: ['Python', 'NLP', 'Topic modelling', 'GeoPandas', 'Interactive visualisation'],
    problem: [
      'Security incident reports are mostly written descriptions. Each one is easy to read, but the patterns across hundreds of them, such as what kinds of incidents happen and where, stay hidden.',
    ],
    approach: [
      'Read them all at once. Topic modelling sorts the reports into themes automatically, without anyone labelling them by hand.',
      'Put them on a map. GeoPandas adds location, so themes can be compared across places.',
      'Make it explorable. Interactive charts let a reader move from the big picture down to single incidents.',
    ],
    architecture: {
      caption: 'Analysis flow',
      stages: [
        { name: 'Incident reports', detail: '728 records' },
        { name: 'NLP', detail: 'cleaning + topic modelling' },
        { name: 'GeoPandas', detail: 'geospatial analysis' },
        { name: 'Visualisation', detail: 'interactive exploration' },
      ],
    },
    decisions: [
      { title: 'Themes without labels', body: 'Topic modelling finds structure without pre-labelled data, which incident records rarely have.' },
      { title: 'Location matters', body: 'Many security questions are really “where” questions. Mapping answers them directly.' },
    ],
    results: [
      { value: '728', label: 'incidents analysed' },
    ],
    links: [],
  },
];
