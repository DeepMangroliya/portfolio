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

/** The home page's one figure, told as a sentence so it needs no other context. Answer times live on Work. */
export const headlineImpact = {
  value: '~$440K',
  unit: 'saved a year at Charger Logistics',
  text: 'Dispatch, operations and finance ask questions in any language and get answers from live company data in seconds, instead of waiting on an analyst.',
  href: '/work/#nl2sql',
};

export const roles: Role[] = [
  {
    company: 'Charger Logistics',
    role: 'AI Engineer',
    start: 'May 2026',
    end: 'Present',
    current: true,
    summary:
      'AI systems used daily by dispatch, operations and finance: ask-your-data in any language, shared agent building blocks, and ML for credit decisions.',
    workstreams: [
      {
        id: 'nl2sql',
        title: 'Ask-your-data assistant (NL2SQL)',
        tagline: 'Staff ask in any language; answers come from live company data.',
        summary:
          'Dispatch, operations and finance ask questions in English or other languages and get answers from live data, with no analyst queue and no SQL.',
        built: [
          'Multilingual NL2SQL agent grounded in a knowledge graph of the business, so it picks the right data instead of guessing.',
          'Guardrails on every query: read-only, and only data the user may see.',
          'Business context added to each question (RAG); the system improves from use.',
          'Agent harness tuned for reliability and speed: a slow right answer still loses to a spreadsheet.',
        ],
        stack: ['Python', 'LangGraph', 'Knowledge graph', 'RAG', 'Guardrails', 'Harness engineering'],
        metrics: [
          { value: '~$440K', label: 'saved per year' },
          { value: '4.8s', label: 'p50 answer time' },
          { value: '11.3s', label: 'p95 answer time' },
        ],
      },
      {
        id: 'agent-infra',
        title: 'Agentic AI infrastructure',
        tagline: 'Reusable, tested building blocks for new AI projects.',
        summary:
          'Shared, tested building blocks so each new AI project starts ahead.',
        built: [
          'LangGraph packages for agents, guardrails, evals, OCR and shared infrastructure.',
          'An orchestrator that plans a request and routes each step to the right specialist agent.',
          'Multi-agent email drafting on the same orchestrator.',
        ],
        stack: ['LangGraph', 'Multi-agent systems', 'Guardrails', 'OCR', 'Eval sets'],
      },
      {
        id: 'credit-ml',
        title: 'Machine learning for credit decisions',
        tagline: 'Models that inform credit risk assessment.',
        summary:
          'ML that helps the business judge credit risk.',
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
    summary: 'Voice and chat AI for sales, and ML that ranks which leads to call first.',
    workstreams: [
      {
        id: 'voice',
        title: 'Voice AI agents',
        summary:
          'Phone agents that answer sales questions, adapt their tone, and stay reliable on live calls.',
        built: [
          'Answers from a custom sales FAQ (RAG), matched to the caller’s tone.',
          'Distributed call queue so no call drops (Redis/Valkey, Azure Queue).',
          'Live compliance checks, health monitoring and automatic failover.',
        ],
        stack: ['RAG', 'Redis / Valkey', 'Azure Queue', 'Monitoring', 'Failover'],
      },
      {
        id: 'memory',
        title: 'Conversation memory layer',
        summary: 'Long-term conversation memory for 100K+ leads a month.',
        built: [
          'PostgreSQL storage, Redis cache, trimmed to the model’s context window.',
          'Monitoring and alerts with Arize Phoenix.',
        ],
        stack: ['PostgreSQL', 'Redis', 'Arize Phoenix'],
        metrics: [
          { value: '<1ms', label: 'memory recall' },
          { value: '100K+', label: 'leads per month' },
        ],
      },
      {
        id: 'lead-scoring',
        title: 'ML lead scoring',
        summary: 'Real-time lead scoring that stays accurate as behaviour shifts.',
        built: [
          'Gradient-boosting models served through FastAPI.',
          'Drift alerts, automatic retraining and MLflow versioning.',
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
    summary: 'ML pipelines and automated model releases.',
    highlights: [
      'End-to-end ML pipeline with data validation and MLflow tracking: 23% more efficient processing.',
      'Automated model releases with Airflow on Kubernetes and GitHub Actions, autoscaling and rollback: 13% fewer release delays.',
    ],
  },
  {
    company: 'PatchIT',
    role: 'Data Science Intern',
    start: 'Jul 2024',
    end: 'Feb 2025',
    summary: 'NLP and risk scoring.',
    highlights: [
      'spaCy text classifier plus a risk score from location, topic and sentiment: 94% accuracy.',
      'Shared data-prep toolkit adopted by other teams: 30% less prep time.',
    ],
  },
  {
    company: 'Logilite Technologies',
    role: 'Software Engineer → Technical Lead',
    start: 'May 2022',
    end: 'Dec 2023',
    summary: 'Forecasting and backend services.',
    highlights: [
      'Real-time forecasting on AWS Lambda at 92% accuracy; Docker, Kubernetes, Jenkins, Prometheus and Grafana.',
      'Promoted to tech lead; mentored two developers; added OAuth 2.0 and 85%+ test coverage.',
    ],
  },
  {
    company: 'SAP India',
    role: 'Apprenticeship',
    start: 'Jul 2022',
    end: 'Mar 2023',
    summary: 'Demand forecasting.',
    highlights: [
      'Led a finalist team’s ML demand-forecasting tool: +15% forecast accuracy.',
    ],
  },
];
