// Professional experience: roles, workstreams and headline figures.
// No confidential architecture, schemas or client names.

export interface Metric { value: string; label: string }
export interface Workstream {
  id: string;
  title: string;
  summary: string;
  /** One line for the home page. */
  tagline?: string;
  built: string[];
  stack?: string[];
  metrics?: Metric[];
}
export interface Role {
  company: string;
  role: string;
  start: string;
  end: string;
  current?: boolean;
  url?: string;
  summary: string;
  workstreams?: Workstream[];
  highlights?: string[];
}

export const headlineMetrics: Metric[] = [
  { value: '~$440K', label: 'saved per year by automating data questions' },
  { value: '4.8s', label: 'typical time from question to answer' },
  { value: '11.3s', label: 'time for 95% of answers' },
  { value: '4.0', label: "GPA, Master's in Computer Engineering (AI)" },
];

export const roles: Role[] = [
  {
    company: 'Charger Logistics',
    role: 'AI Engineer',
    start: 'May 2026',
    end: 'Present',
    current: true,
    summary:
      'I build AI systems used every day by dispatch, operations and finance teams. They let staff ask questions about company data in their own language, share reusable AI building blocks across projects, and support financial decisions with machine learning.',
    workstreams: [
      {
        id: 'nl2sql',
        title: 'Ask-your-data assistant (NL2SQL)',
        tagline: 'Staff ask questions in their own language and get answers from live company data.',
        summary:
          'Dispatchers, operations leaders and finance teams type a question in everyday language, in English or other languages, and get an answer from live company data. They no longer wait for an analyst or write database queries (SQL) themselves.',
        built: [
          'A multilingual AI agent that turns everyday-language questions into database queries (NL2SQL). It uses a map of how the business works (a knowledge graph), so it picks the right data instead of guessing.',
          'Safety checks (guardrails) on every query, so the AI can only read data it is allowed to see and can never change it.',
          'Each question comes with the right background information about the data and the business, and the system learns from use to get better over time.',
          'Careful design of how the AI agent works step by step, tuned for reliability and speed. A correct answer that arrives too slowly still loses to a spreadsheet.',
        ],
        stack: ['Python', 'LangGraph', 'Knowledge graph', 'RAG', 'Guardrails', 'Harness engineering'],
        metrics: [
          { value: '~$440K', label: 'saved per year through dispatcher automation' },
          { value: '4.8s', label: 'typical answer time (P50)' },
          { value: '11.3s', label: '95% of answers within (P95)' },
        ],
      },
      {
        id: 'agent-infra',
        title: 'Agentic AI infrastructure',
        tagline: 'Reusable, tested building blocks for new AI projects.',
        summary:
          'Turning one-off AI features into shared building blocks, so each new AI project starts from parts that are already tested.',
        built: [
          'Ready-to-use packages for AI agents, safety checks, quality tests, reading scanned documents (OCR) and shared infrastructure, built on LangGraph.',
          'A coordinator that reads a request, works through it step by step, and hands each part to the right specialised AI agent.',
          'Teams of AI agents that draft emails, built on the same coordinator.',
        ],
        stack: ['LangGraph', 'Multi-agent systems', 'Guardrails', 'OCR', 'Eval sets'],
      },
      {
        id: 'credit-ml',
        title: 'Machine learning for credit decisions',
        tagline: 'Models that inform credit risk assessment.',
        summary:
          'Machine learning that helps the business judge credit risk and make sound credit decisions.',
        built: [],
        stack: ['Python', 'Machine learning'],
      },
    ],
  },
  {
    company: 'Outer Insights',
    role: 'Full-Stack AI & ML Engineer',
    start: 'Aug 2025',
    end: 'May 2026',
    summary: 'Voice and chat AI for sales, plus machine learning that decides which leads to call first.',
    workstreams: [
      {
        id: 'voice',
        title: 'Voice AI agents',
        summary:
          'AI voice agents that answer sales questions on the phone and adjust their tone to the conversation, built to stay reliable on live calls.',
        built: [
          'Answers drawn from a custom sales FAQ (RAG), with replies that adapt to the caller’s tone.',
          'A call queue spread across several servers, so no call is dropped (Redis/Valkey and Azure Queue).',
          'Live compliance checks, automatic health monitoring, and automatic switch-over if something fails.',
        ],
        stack: ['RAG', 'Redis / Valkey', 'Azure Queue', 'Monitoring', 'Failover'],
      },
      {
        id: 'memory',
        title: 'Conversation memory layer',
        summary: 'Long-term memory so the AI remembers past conversations, for more than 100,000 leads a month.',
        built: [
          'Stored in PostgreSQL, cached in Redis, and trimmed to fit what the AI can read at once.',
          'Monitoring and alerts through Arize Phoenix.',
        ],
        stack: ['PostgreSQL', 'Redis', 'Arize Phoenix'],
        metrics: [
          { value: '<1ms', label: 'to recall a conversation' },
          { value: '100K+', label: 'leads per month' },
        ],
      },
      {
        id: 'lead-scoring',
        title: 'ML lead scoring',
        summary: 'Scores each sales lead in real time and stays accurate as customer behaviour changes.',
        built: [
          'Machine learning models (gradient boosting) that score leads from their behaviour, served through FastAPI.',
          'Automatic alerts when accuracy drifts, automatic retraining, and version tracking with MLflow.',
        ],
        stack: ['FastAPI', 'Gradient boosting', 'MLflow'],
      },
    ],
  },
  {
    company: 'Data to Production',
    role: 'Data Scientist',
    start: 'Feb 2025',
    end: 'Dec 2025',
    url: 'https://www.datatoproduction.com/',
    summary: 'Machine learning pipelines and automated model deployment.',
    highlights: [
      'Built a complete machine learning pipeline with automatic data checks and model version tracking (MLflow). Data processing became 23% more efficient.',
      'Automated how models are released, using Airflow on Kubernetes and GitHub Actions, with automatic scaling and undo. Release delays fell 13%.',
    ],
  },
  {
    company: 'PatchIT',
    role: 'Data Science Intern',
    start: 'Jul 2024',
    end: 'Feb 2025',
    summary: 'Language processing and risk scoring.',
    highlights: [
      'Built a system that reads and sorts written text (NLP with spaCy), plus a risk score that combines location, topic and sentiment analysis. It sorted records correctly 94% of the time.',
      'Built a shared toolkit for preparing data that other teams adopted. Data preparation time fell 30%.',
    ],
  },
  {
    company: 'Logilite Technologies',
    role: 'Software Engineer → Technical Lead',
    start: 'May 2022',
    end: 'Dec 2023',
    summary: 'Forecasting systems and backend services.',
    highlights: [
      'Built a real-time forecasting system on AWS Lambda with 92% accuracy, deployed with Docker, Kubernetes and Jenkins, and monitored with Prometheus and Grafana.',
      'Promoted to technical lead and mentored two developers. Introduced secure sign-in (OAuth 2.0) and automated tests covering more than 85% of the code.',
    ],
  },
  {
    company: 'SAP India',
    role: 'Apprenticeship',
    start: 'Jul 2022',
    end: 'Mar 2023',
    summary: 'Demand forecasting.',
    highlights: [
      'Led a finalist team that built a demand-forecasting tool using machine learning, improving forecast accuracy by 15%.',
    ],
  },
];
