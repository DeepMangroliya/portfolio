// Architecture diagrams for each project: a system view and an AI design view.
// Every box and arrow comes from the project's own design documents or case study.
// Coordinates are in SVG units on a canvas 880 wide; nodes sit on a five-column grid.

export type NodeKind = 'service' | 'store' | 'model' | 'actor' | 'external';
export type Side = 'l' | 'r' | 't' | 'b';

export interface BlueprintNode {
  id: string;
  label: string;
  detail?: string;
  /** Grid column 0–4. Ignored when `x` is set. */
  col?: number;
  /** Top edge in SVG units. */
  y: number;
  x?: number;
  w?: number;
  kind?: NodeKind;
}

export interface BlueprintEdge {
  from: string;
  to: string;
  label?: string;
  /** Dashed: asynchronous, optional or read/write to shared state. */
  dashed?: boolean;
  /** Arrowheads at both ends. */
  both?: boolean;
  exit?: Side;
  enter?: Side;
  /** Where the middle segment runs (y for vertical exits, x for horizontal), to steer around boxes. */
  via?: number;
}

export interface BlueprintGroup {
  label: string; x: number; y: number; w: number; h: number;
  /** Put the label along the bottom edge when arrows enter from the top. */
  labelAt?: 'top' | 'bottom';
}

/** One stop of the sample input: where it is, what happens there and what the data looks like now. */
export interface TourStep {
  node: string;
  /** Other boxes that take part in this step. */
  with?: string[];
  title: string;
  data: string;
}

export interface BlueprintView {
  title: string;
  /** One-sentence summary, read by screen readers before the text version. */
  summary: string;
  height: number;
  groups: BlueprintGroup[];
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
  /** A sample input that the walkthrough follows through the diagram. */
  sample: string;
  tour: TourStep[];
  note?: string;
}

export interface Blueprint { system: BlueprintView; ai: BlueprintView }

// Five-column grid: x = 20, 192, 364, 536, 708; node width 152.
const SIX = (i: number) => 20 + i * 142;

export const blueprints: Record<string, Blueprint> = {
  'agentic-knowledge-platform': {
    system: {
      title: 'System architecture',
      summary:
        'Three planes on AWS. A query and agent plane serves users, an ingestion plane prepares documents through Kafka-linked stages, and a data plane keeps one source of truth.',
      height: 512,
      groups: [
        { label: 'Query & agent plane · latency-bound', x: 182, y: 22, w: 516, h: 200 },
        { label: 'Data plane', x: 10, y: 258, w: 860, h: 100 },
        { label: 'Ingestion plane · stages linked by Kafka topics', x: 10, y: 394, w: 860, h: 108, labelAt: 'bottom' },
      ],
      nodes: [
        { id: 'users', label: 'Users', detail: 'web · Word · API', col: 0, y: 56, kind: 'actor' },
        { id: 'gateway', label: 'gateway-api', detail: 'FastAPI · authz · SSE', col: 1, y: 56 },
        { id: 'temporal', label: 'Temporal', detail: 'durable workflows', col: 2, y: 56 },
        { id: 'agents', label: 'agent-workers', detail: 'agents + tools', col: 3, y: 56, kind: 'model' },
        { id: 'bedrock', label: 'Amazon Bedrock', detail: 'Claude · Titan Embed', col: 4, y: 56, kind: 'external' },
        { id: 'retrieval', label: 'Retrieval', detail: 'hybrid · fusion · ACL', col: 2, y: 146 },
        { id: 'rerank', label: 'Reranker', detail: 'cross-encoder · GPU', col: 3, y: 146, kind: 'model' },
        { id: 's3', label: 'S3', detail: 'source of truth', col: 0, y: 288, kind: 'store' },
        { id: 'pg', label: 'Aurora PostgreSQL', detail: 'catalog · ACLs', col: 1, y: 288, kind: 'store' },
        { id: 'kafka', label: 'Kafka (MSK)', detail: 'stage topics', col: 2, y: 288, kind: 'store' },
        { id: 'valkey', label: 'Valkey', detail: 'ACL-scoped cache', col: 3, y: 288, kind: 'store' },
        { id: 'os', label: 'OpenSearch', detail: 'BM25 + vectors', col: 4, y: 288, kind: 'store' },
        { id: 'intake', label: 'Intake', x: SIX(0), w: 128, y: 410 },
        { id: 'normalize', label: 'Normalize', x: SIX(1), w: 128, y: 410 },
        { id: 'parse', label: 'Parse', detail: 'doc-AI · GPU', x: SIX(2), w: 128, y: 410, kind: 'model' },
        { id: 'chunk', label: 'Chunk + enrich', x: SIX(3), w: 128, y: 410 },
        { id: 'embed', label: 'Embed', detail: 'via Bedrock', x: SIX(4), w: 128, y: 410, kind: 'model' },
        { id: 'index', label: 'Index', x: SIX(5), w: 128, y: 410 },
      ],
      edges: [
        { from: 'users', to: 'gateway' },
        { from: 'gateway', to: 'temporal', both: true },
        { from: 'temporal', to: 'agents', both: true },
        { from: 'agents', to: 'bedrock' },
        { from: 'gateway', to: 'retrieval', exit: 'b', enter: 'l' },
        { from: 'agents', to: 'retrieval', label: 'tool calls' },
        { from: 'retrieval', to: 'rerank' },
        { from: 'retrieval', to: 'valkey' },
        { from: 'retrieval', to: 'os' },
        { from: 'gateway', to: 'pg' },
        { from: 'intake', to: 's3', label: 'artefacts' },
        { from: 'normalize', to: 'pg', label: 'status' },
        { from: 'kafka', to: 'parse', both: true, dashed: true },
        { from: 'intake', to: 'normalize' },
        { from: 'normalize', to: 'parse' },
        { from: 'parse', to: 'chunk' },
        { from: 'chunk', to: 'embed' },
        { from: 'embed', to: 'index' },
        { from: 'index', to: 'os' },
      ],
      sample: 'Notice period to end the Acme supply contract?',
      tour: [
        { node: 'users', title: 'A lawyer asks from the Word add-in', data: '"What notice do we owe to end the Acme supply contract?"' },
        { node: 'gateway', title: 'Signs them in and attaches what they may see', data: 'user: legal team · access list attached' },
        { node: 'retrieval', with: ['valkey'], title: 'Checks the cache, scoped to that access', data: 'cache: miss → search' },
        { node: 'os', with: ['retrieval'], title: 'Keyword + meaning search, only allowed documents', data: 'candidates: Acme MSA, renewal letter, 2 amendments' },
        { node: 'rerank', with: ['retrieval'], title: 'A reranker keeps the best passages', data: 'top passage: Acme MSA §14.2 "90 days’ written notice"' },
        { node: 'users', with: ['gateway'], title: 'The answer streams back with its source', data: '"90 days’ written notice" · source: Acme MSA §14.2' },
      ],
      note: 'Each plane scales on its own signal. The index rebuilds from S3 and PostgreSQL.',
    },
    ai: {
      title: 'AI design',
      summary:
        'A planner agent turns a question into a plan, and a Temporal workflow runs it. Research and document-analysis agents work in parallel, a synthesis agent writes the answer, and a verification agent checks every claim.',
      height: 340,
      groups: [{ label: 'Temporal ResearchWorkflow · runs the plan, retries, budgets', x: 182, y: 22, w: 688, h: 300 }],
      nodes: [
        { id: 'client', label: 'Client', detail: 'question · progress', col: 0, y: 56, kind: 'actor' },
        { id: 'planner', label: 'Planner', detail: 'plan as a task graph', col: 1, y: 56, kind: 'model' },
        { id: 'research', label: 'Research agents', detail: 'parallel · ≤6 loops', col: 2, y: 56, kind: 'model' },
        { id: 'synthesis', label: 'Synthesis', detail: 'claims → evidence ids', col: 3, y: 56, kind: 'model' },
        { id: 'verify', label: 'Verification', detail: 'checks every claim', col: 4, y: 56, kind: 'model' },
        { id: 'approve', label: 'Human approval', detail: 'if cost > threshold', col: 0, y: 160, kind: 'actor' },
        { id: 'analysis', label: 'Document analysis', detail: 'map-reduce per doc', col: 2, y: 160, kind: 'model' },
        { id: 'ledger', label: 'Evidence ledger', detail: 'shared task state · E# refs · cost ledger', x: 364, w: 496, y: 252, kind: 'store' },
      ],
      edges: [
        { from: 'client', to: 'planner' },
        { from: 'planner', to: 'research' },
        { from: 'planner', to: 'analysis', exit: 'b', enter: 'l' },
        { from: 'planner', to: 'approve', dashed: true },
        { from: 'research', to: 'synthesis' },
        { from: 'synthesis', to: 'verify' },
        { from: 'verify', to: 'client', exit: 't', enter: 't', label: 'answer + citations' },
        { from: 'analysis', to: 'ledger', dashed: true, both: true },
        { from: 'synthesis', to: 'ledger', dashed: true, both: true, exit: 'b', enter: 't' },
        { from: 'verify', to: 'ledger', dashed: true, both: true },
      ],
      sample: 'Which supplier contracts auto-renew next quarter, and what do they cost?',
      tour: [
        { node: 'client', title: 'A broad research question arrives', data: '"Which supplier contracts auto-renew next quarter, and what do they cost?"' },
        { node: 'planner', title: 'Plans it as a task graph', data: '1 find contracts → 2 read each → 3 total the cost' },
        { node: 'approve', with: ['planner'], title: 'Big job, so a person approves first', data: 'estimated cost above threshold → approved' },
        { node: 'research', with: ['planner'], title: 'Research agents search in parallel', data: 'found 37 supplier contracts' },
        { node: 'analysis', with: ['planner'], title: 'Each contract is read in full', data: 'per contract: renewal date · auto-renew? · annual cost' },
        { node: 'ledger', with: ['analysis'], title: 'Every finding is saved as evidence', data: 'E1–E37: clause + page behind each fact' },
        { node: 'synthesis', with: ['ledger'], title: 'Writes claims, each tied to evidence', data: '"12 contracts auto-renew in Q3 [E3, E8, …]"' },
        { node: 'verify', with: ['ledger'], title: 'Checks every claim against its evidence', data: '12 of 12 claims supported' },
        { node: 'client', with: ['verify'], title: 'The answer returns with citations', data: '12 contracts · total annual cost · clause for each' },
      ],
      note: 'Agents share an evidence ledger instead of messaging. Search, permissions and citations are code, called as tools.',
    },
  },

  fade: {
    system: {
      title: 'System architecture',
      summary:
        'One container on Cloud Run holds the web app, the FastAPI backend, the agent layer, the search index and the embedding model. Replies come from hosted models with fallback, and student records, learning events and traces live outside the container.',
      height: 410,
      groups: [
        { label: 'One Cloud Run container', x: 10, y: 80, w: 516, h: 194, labelAt: 'bottom' },
        { label: 'data_access · every external call lives here', x: 182, y: 292, w: 516, h: 104, labelAt: 'bottom' },
      ],
      nodes: [
        { id: 'users', label: 'Users', detail: 'students · staff', col: 0, y: 14, kind: 'actor' },
        { id: 'web', label: 'Web app', detail: 'React · TypeScript', col: 0, y: 110 },
        { id: 'api', label: 'FastAPI', detail: 'auth · AG-UI over SSE', col: 1, y: 110 },
        { id: 'agent', label: 'Agent layer', detail: 'three assistants', col: 2, y: 110, kind: 'model' },
        { id: 'models', label: 'Hosted models', detail: 'Gemini · Groq fallback', col: 3, y: 110, kind: 'external' },
        { id: 'embed', label: 'Embedding model', detail: 'runs inside the app', col: 0, y: 200, kind: 'model' },
        { id: 'redis', label: 'Search index', detail: 'Redis · vectors + BM25', col: 1, y: 200, kind: 'store' },
        { id: 'firestore', label: 'Firestore', detail: 'students · cards', col: 1, y: 320, kind: 'store' },
        { id: 'bigquery', label: 'BigQuery', detail: 'learning events', col: 2, y: 320, kind: 'store' },
        { id: 'phoenix', label: 'Arize Phoenix', detail: 'a trace for every step', col: 3, y: 320, kind: 'store' },
      ],
      edges: [
        { from: 'users', to: 'web' },
        { from: 'web', to: 'api', both: true },
        { from: 'api', to: 'agent' },
        { from: 'agent', to: 'models' },
        { from: 'agent', to: 'redis' },
        { from: 'agent', to: 'embed' },
        { from: 'agent', to: 'firestore', via: 283 },
        { from: 'agent', to: 'bigquery' },
        { from: 'agent', to: 'phoenix', dashed: true, via: 283 },
      ],
      sample: 'Why does range(5) stop at 4?',
      tour: [
        { node: 'users', title: 'A student asks in the web app', data: '"Why does range(5) stop at 4?"' },
        { node: 'web', title: 'The app sends it to the API', data: 'course: Intro to Python · student: Sam' },
        { node: 'api', title: 'Signs them in and opens a live stream', data: 'auth ok · reply will stream over AG-UI' },
        { node: 'agent', title: 'The tutor assistant takes the turn', data: 'assistant: tutor · help level set in code' },
        { node: 'embed', with: ['agent'], title: 'The question becomes a vector, inside the app', data: 'no external call for search' },
        { node: 'redis', with: ['agent'], title: 'Search finds the matching course page', data: 'Lecture 2: Branching and Iteration · p. 22' },
        { node: 'models', with: ['agent'], title: 'Gemini writes the reply; Groq if it fails', data: 'reply grounded in p. 22, with a citation' },
        { node: 'bigquery', with: ['agent', 'firestore', 'phoenix'], title: 'The turn is saved, logged and traced', data: 'mastery updated · learning event · full trace' },
        { node: 'users', with: ['web'], title: 'The reply streams back with its source', data: '"range() stops before the end value [Lecture 2, p. 22]"' },
      ],
      note: 'Four layers, imports only point down, enforced in CI. If a model provider fails, replies move to the next.',
    },
    ai: {
      title: 'AI design',
      summary:
        'One tutor turn: the input is screened, context and course material are loaded, code chooses the hint level, a model writes the reply, and a leak check holds back the answer until the student earns it. Every turn feeds a memory loop and an instructor-approved knowledge loop.',
      height: 380,
      groups: [
        { label: 'agent · one tutor turn', x: 182, y: 28, w: 688, h: 190 },
        { label: 'Learning loops', x: 182, y: 242, w: 688, h: 128 },
      ],
      nodes: [
        { id: 'screen', label: 'Screen input', detail: 'injection · PII', col: 1, y: 56 },
        { id: 'context', label: 'Load context', detail: 'mastery · cards', col: 2, y: 56 },
        { id: 'search', label: 'Hybrid search', detail: 'vectors + BM25 · gate', col: 3, y: 56 },
        { id: 'grade', label: 'Grade in code', detail: 'hint level 0–4', col: 4, y: 56 },
        { id: 'student', label: 'Student', detail: 'asks · answers', col: 0, y: 156, kind: 'actor' },
        { id: 'ground', label: 'Ground the reply', detail: 'cites course pages', col: 2, y: 156 },
        { id: 'leak', label: 'Leak check', detail: 'holds back answers', col: 3, y: 156 },
        { id: 'reply', label: 'Model writes reply', detail: 'Pydantic AI', col: 4, y: 156, kind: 'model' },
        { id: 'memory', label: 'Memory + cards', detail: 'feeds the next turn', col: 1, y: 270, kind: 'store' },
        { id: 'save', label: 'Save the turn', detail: 'mastery · events', col: 2, y: 270 },
        { id: 'draft', label: 'Card draft', detail: 'from stuck points', col: 3, y: 270, kind: 'model' },
        { id: 'approve', label: 'Instructor', detail: 'approves or rejects', col: 4, y: 270, kind: 'actor' },
      ],
      edges: [
        { from: 'student', to: 'screen', exit: 't', enter: 'l' },
        { from: 'screen', to: 'context' },
        { from: 'context', to: 'search' },
        { from: 'search', to: 'grade' },
        { from: 'grade', to: 'reply' },
        { from: 'reply', to: 'leak' },
        { from: 'leak', to: 'ground' },
        { from: 'ground', to: 'student', label: 'streamed reply' },
        { from: 'ground', to: 'save' },
        { from: 'save', to: 'memory' },
        { from: 'save', to: 'draft' },
        { from: 'draft', to: 'approve' },
        { from: 'approve', to: 'memory', exit: 'b', enter: 'b', via: 344, label: 'approved cards' },
      ],
      sample: 'Just tell me the answer to Lab 2, Q3.',
      tour: [
        { node: 'student', title: 'A student asks for the answer outright', data: '"Just tell me the answer to Lab 2, Q3."' },
        { node: 'screen', title: 'Screened for injection and personal data', data: 'injection: none · personal data: none' },
        { node: 'context', title: 'Loads what this student already knows', data: 'loops: shaky · 2 approved cards on range()' },
        { node: 'search', title: 'Finds course pages; weak matches are refused', data: 'Lab 2, Q3 + Lecture 2, p. 22 · passes the gate' },
        { node: 'grade', title: 'Code decides how much help to give', data: 'asked for the answer → hint level 1 of 4' },
        { node: 'reply', title: 'The model drafts a reply', data: 'draft contains the full solution' },
        { node: 'leak', title: 'The leak check catches it', data: 'answer detected → blocked, rewritten as a hint' },
        { node: 'ground', title: 'The hint cites its source', data: 'cites Lecture 2, p. 22' },
        { node: 'student', with: ['ground'], title: 'The student gets a hint, not the answer', data: '"What values does range(5) produce? See Lecture 2, p. 22."' },
        { node: 'save', with: ['ground'], title: 'The turn is saved as a stuck point', data: 'loops: asked for answer → stuck point' },
        { node: 'draft', with: ['save'], title: 'Stuck points become a card draft', data: 'draft card: "Why range(n) stops at n − 1"' },
        { node: 'approve', with: ['draft'], title: 'The instructor approves it', data: 'approved → nothing reaches students unapproved' },
        { node: 'memory', with: ['approve'], title: 'Future replies use the approved card', data: 'card live for every student in the course' },
      ],
      note: 'Code decides the teaching; the model writes the words. Instructors approve every card. Advisor SQL is checked read-only and scoped before it runs.',
    },
  },
  vectorstream: {
    system: {
      title: 'System architecture',
      summary:
        'A FastAPI service encodes each query with a quantized model, searches Elasticsearch with keywords and vectors together, ranks the results, and traces every step with OpenTelemetry.',
      height: 280,
      groups: [],
      nodes: [
        { id: 'client', label: 'Client', detail: 'search or RAG app', col: 0, y: 70, kind: 'actor' },
        { id: 'api', label: 'FastAPI', detail: 'query API', col: 1, y: 70 },
        { id: 'encoder', label: 'Encoder', detail: 'quantized HF model', col: 2, y: 70, kind: 'model' },
        { id: 'es', label: 'Elasticsearch', detail: 'keyword + vector', col: 3, y: 70, kind: 'store' },
        { id: 'rank', label: 'Hybrid ranking', detail: 'one relevance score', col: 4, y: 70 },
        { id: 'otel', label: 'OpenTelemetry', detail: 'a timed span for every step', x: 192, w: 668, y: 200 },
      ],
      edges: [
        { from: 'client', to: 'api' },
        { from: 'api', to: 'encoder' },
        { from: 'encoder', to: 'es' },
        { from: 'es', to: 'rank' },
        { from: 'rank', to: 'client', exit: 't', enter: 't', via: 30, label: 'results in under 100 ms' },
        { from: 'api', to: 'otel', dashed: true },
        { from: 'encoder', to: 'otel', dashed: true },
        { from: 'es', to: 'otel', dashed: true },
        { from: 'rank', to: 'otel', dashed: true },
      ],
      sample: 'how do I reset my SSO password',
      tour: [
        { node: 'client', title: 'A search request arrives', data: '"how do I reset my SSO password"' },
        { node: 'api', with: ['otel'], title: 'The API takes it and starts a timer', data: 'GET /search · trace started' },
        { node: 'encoder', with: ['otel'], title: 'A quantized model turns it into a vector', data: 'query → embedding, on the smaller model' },
        { node: 'es', with: ['otel'], title: 'Keyword and vector search run together', data: 'exact: "SSO", "password" · similar: "account recovery"' },
        { node: 'rank', with: ['otel'], title: 'One relevance score ranks both lists', data: '1. SSO password reset · 2. Account recovery' },
        { node: 'client', with: ['rank'], title: 'Results return in under 100 ms', data: 'top results · every step timed' },
      ],
      note: 'Every step is timed, so a slow search points to its cause.',
    },
    ai: {
      title: 'AI design',
      summary:
        'Each query runs two searches at once: meaning-based search on vectors from a quantized encoder, and keyword search on the raw text. A hybrid ranking merges them. The encoder ships only after relevance tests confirm quantization did not lower quality.',
      height: 320,
      groups: [
        { label: 'Release check · offline', x: 10, y: 12, w: 344, h: 92 },
        { label: 'Elasticsearch', x: 354, y: 122, w: 172, h: 182 },
      ],
      nodes: [
        { id: 'hf', label: 'Hugging Face model', detail: 'open source', col: 0, y: 40, kind: 'model' },
        { id: 'quant', label: 'Quantize + test', detail: 'PyTorch · relevance', col: 1, y: 40 },
        { id: 'query', label: 'Query', detail: 'user question', col: 0, y: 150, kind: 'actor' },
        { id: 'encoder', label: 'Encoder', detail: 'quantized model', col: 1, y: 150, kind: 'model' },
        { id: 'vector', label: 'Vector search', detail: 'meaning', col: 2, y: 150 },
        { id: 'keyword', label: 'Keyword search', detail: 'BM25 · exact terms', col: 2, y: 240 },
        { id: 'rank', label: 'Hybrid ranking', detail: 'merges both lists', col: 3, y: 150 },
        { id: 'results', label: 'Top results', detail: 'to search or RAG', col: 4, y: 150 },
      ],
      edges: [
        { from: 'hf', to: 'quant' },
        { from: 'quant', to: 'encoder', label: 'ships if quality holds' },
        { from: 'query', to: 'encoder' },
        { from: 'encoder', to: 'vector' },
        { from: 'query', to: 'keyword', exit: 'b', enter: 'l' },
        { from: 'vector', to: 'rank' },
        { from: 'keyword', to: 'rank', exit: 'r', enter: 'b' },
        { from: 'rank', to: 'results' },
      ],
      sample: 'how do I reset my SSO password',
      tour: [
        { node: 'query', title: 'The question comes in', data: '"how do I reset my SSO password"' },
        { node: 'encoder', title: 'Encoded by the quantized model', data: 'text → vector' },
        { node: 'vector', title: 'Meaning search finds related pages', data: 'match: "Account recovery" (no shared words)' },
        { node: 'keyword', with: ['query'], title: 'Keyword search finds exact terms', data: 'match: "SSO password reset"' },
        { node: 'rank', with: ['vector', 'keyword'], title: 'Hybrid ranking merges both lists', data: 'pages found by both rise to the top' },
        { node: 'results', title: 'Best results go to search or a RAG prompt', data: '1. SSO password reset · 2. Account recovery' },
        { node: 'hf', with: ['quant', 'encoder'], title: 'Behind it: the model passed tests before release', data: 'quantized · ships only if relevance holds' },
      ],
      note: 'Keywords plus vectors: 15% more relevant results.',
    },
  },
  'synergi-ai': {
    system: {
      title: 'System architecture',
      summary:
        'The Synergi platform requests forecasts through Cognito and IAM. AWS Lambda runs the forecasting models on demand against PostgreSQL and DynamoDB, a retraining job keeps the models current, and Jenkins on Kubernetes builds, tests and deploys every change.',
      height: 380,
      groups: [
        { label: 'Data', x: 354, y: 150, w: 344, h: 100 },
        { label: 'Delivery · every change built, tested and deployed', x: 10, y: 272, w: 516, h: 96 },
      ],
      nodes: [
        { id: 'platform', label: 'Synergi platform', detail: 'requests forecasts', col: 0, y: 56, kind: 'actor' },
        { id: 'auth', label: 'Cognito + IAM', detail: 'identity · permissions', col: 1, y: 56 },
        { id: 'lambda', label: 'AWS Lambda', detail: 'ARIMA forecasts', col: 2, y: 56, kind: 'model' },
        { id: 'retrain', label: 'Retraining', detail: 'automated refresh', col: 4, y: 56, kind: 'model' },
        { id: 'pg', label: 'PostgreSQL', col: 2, y: 180, kind: 'store' },
        { id: 'dynamo', label: 'DynamoDB', col: 3, y: 180, kind: 'store' },
        { id: 'change', label: 'Code change', col: 0, y: 300, kind: 'actor' },
        { id: 'jenkins', label: 'Jenkins', detail: 'on Kubernetes · Docker', col: 1, y: 300 },
        { id: 'deploy', label: 'Deploy to AWS', col: 2, y: 300 },
      ],
      edges: [
        { from: 'platform', to: 'auth' },
        { from: 'auth', to: 'lambda' },
        { from: 'lambda', to: 'pg' },
        { from: 'lambda', to: 'dynamo' },
        { from: 'retrain', to: 'lambda', label: 'updated model' },
        { from: 'dynamo', to: 'retrain', exit: 'r', enter: 'b', label: 'new data' },
        { from: 'change', to: 'jenkins' },
        { from: 'jenkins', to: 'deploy' },
      ],
      sample: 'Forecast mortgage leads for the next 90 days',
      tour: [
        { node: 'platform', title: 'The platform asks for a forecast', data: 'mortgage leads · next 90 days' },
        { node: 'auth', title: 'Identity and permissions are checked', data: 'Cognito token valid · IAM role may read forecasts' },
        { node: 'lambda', title: 'Lambda runs the ARIMA forecast on demand', data: 'no server waiting idle' },
        { node: 'dynamo', with: ['lambda', 'pg'], title: 'It reads the history it needs', data: 'weekly lead history for this lender' },
        { node: 'lambda', with: ['dynamo'], title: 'The forecast is computed', data: 'weekly values + a confidence range' },
        { node: 'platform', with: ['auth'], title: 'The forecast goes back to the platform', data: 'used to plan marketing spend' },
        { node: 'retrain', with: ['dynamo'], title: 'New data arrives and retrains the model', data: 'fresh weeks → model refreshed' },
        { node: 'lambda', with: ['retrain'], title: 'Lambda serves the updated model', data: 'next forecast uses the new model' },
      ],
      note: 'Runs only on request, so idle time costs nothing. Every call is authenticated.',
    },
    ai: {
      title: 'AI design',
      summary:
        'ARIMA time-series models learn from historical data and serve forecasts on demand. As new data arrives, an automatic retraining step refreshes the model so accuracy does not slip.',
      height: 260,
      groups: [{ label: 'Retraining loop', x: 10, y: 142, w: 344, h: 100 }],
      nodes: [
        { id: 'history', label: 'Historical data', detail: 'PostgreSQL · DynamoDB', col: 0, y: 56, kind: 'store' },
        { id: 'arima', label: 'ARIMA model', detail: '92% accuracy', col: 1, y: 56, kind: 'model' },
        { id: 'serve', label: 'Forecast on demand', detail: 'Lambda · 35% faster', col: 2, y: 56 },
        { id: 'decide', label: 'Marketing decisions', detail: 'lenders · banks', col: 3, y: 56, kind: 'actor' },
        { id: 'fresh', label: 'New data', detail: 'market changes', col: 0, y: 172, kind: 'store' },
        { id: 'retrain', label: 'Automatic retraining', col: 1, y: 172, kind: 'model' },
      ],
      edges: [
        { from: 'history', to: 'arima' },
        { from: 'arima', to: 'serve' },
        { from: 'serve', to: 'decide' },
        { from: 'fresh', to: 'retrain' },
        { from: 'retrain', to: 'arima', label: 'refreshed model' },
      ],
      sample: 'Forecast mortgage leads for the next 90 days',
      tour: [
        { node: 'history', title: 'Start from historical data', data: 'weekly mortgage leads, past years' },
        { node: 'arima', title: 'ARIMA learns the trend and seasons', data: 'trend + seasonality fitted · 92% accuracy' },
        { node: 'serve', title: 'Forecasts are served on request', data: 'next 90 days, in seconds' },
        { node: 'decide', title: 'Marketing acts on it', data: '"raise spend before the spring peak"' },
        { node: 'fresh', title: 'New market data arrives', data: 'this week’s leads' },
        { node: 'retrain', title: 'The model retrains automatically', data: 'no manual refit' },
        { node: 'arima', with: ['retrain'], title: 'Forecasts stay current', data: 'refreshed model in service' },
      ],
      note: 'Lenders spend on marketing by these forecasts, so they must keep up with the market.',
    },
  },
  bizsight: {
    system: {
      title: 'System architecture',
      summary:
        'An Airflow pipeline loads raw transactions into MySQL, cleans and refines them, trains XGBoost models, and publishes the results to AWS S3 and Google Sheets, which feed Looker Studio dashboards.',
      height: 250,
      groups: [{ label: 'Airflow DAG · runs on a schedule, retries failed steps', x: 10, y: 28, w: 860, h: 92 }],
      nodes: [
        { id: 'raw', label: 'Raw data', detail: 'CSV transactions', col: 0, y: 56, kind: 'store' },
        { id: 'rawdb', label: 'MySQL', detail: 'raw database', col: 1, y: 56, kind: 'store' },
        { id: 'etl', label: 'ETL', detail: 'clean · features', col: 2, y: 56 },
        { id: 'refined', label: 'MySQL', detail: 'refined database', col: 3, y: 56, kind: 'store' },
        { id: 'model', label: 'XGBoost', detail: 'CLV models', col: 4, y: 56, kind: 'model' },
        { id: 's3', label: 'AWS S3', detail: 'outputs · backups', col: 4, y: 176, kind: 'store' },
        { id: 'sheets', label: 'Google Sheets', detail: 'auto-updated reports', col: 3, y: 176, kind: 'store' },
        { id: 'looker', label: 'Looker Studio', detail: 'dashboards', col: 2, y: 176 },
        { id: 'people', label: 'Business teams', col: 1, y: 176, kind: 'actor' },
      ],
      edges: [
        { from: 'raw', to: 'rawdb' },
        { from: 'rawdb', to: 'etl' },
        { from: 'etl', to: 'refined' },
        { from: 'refined', to: 'model' },
        { from: 'model', to: 's3' },
        { from: 'model', to: 'sheets', via: 148 },
        { from: 'sheets', to: 'looker' },
        { from: 'looker', to: 'people' },
      ],
      sample: 'Customer C-1042: 14 purchases',
      tour: [
        { node: 'raw', title: 'A CSV of transactions lands', data: 'C-1042 · 14 purchases' },
        { node: 'rawdb', title: 'Airflow loads it as-is', data: 'raw rows, untouched' },
        { node: 'etl', title: 'Cleaned and turned into features', data: 'last order 12 days ago · 14 orders · avg $38' },
        { node: 'refined', title: 'One clean row per customer', data: 'C-1042 ready for scoring' },
        { node: 'model', title: 'XGBoost scores the customer', data: '60-day spend $96 · 71% will buy again' },
        { node: 's3', with: ['model'], title: 'Results saved and backed up', data: 'scores stored in S3' },
        { node: 'sheets', with: ['model'], title: 'The report updates itself', data: 'C-1042 row refreshed' },
        { node: 'looker', title: 'Dashboards refresh', data: 'C-1042 in the high-value segment' },
        { node: 'people', title: 'The business acts', data: '"send C-1042 a loyalty offer"' },
      ],
      note: 'No manual steps: 100K+ records in under five minutes.',
    },
    ai: {
      title: 'AI design',
      summary:
        'Features describing each customer’s buying behaviour feed two XGBoost models: one predicts spend over the next 60 days, the other the chance of another purchase. Their outputs give each customer a lifetime value shown on the dashboards.',
      height: 230,
      groups: [],
      nodes: [
        { id: 'tx', label: 'Transactions', detail: 'customer purchases', col: 0, y: 40, kind: 'store' },
        { id: 'features', label: 'Features', detail: 'buying behaviour', col: 1, y: 40 },
        { id: 'spend', label: 'XGBoost regressor', detail: '60-day spend', col: 2, y: 40, kind: 'model' },
        { id: 'prob', label: 'XGBoost classifier', detail: 'chance of buying again', col: 2, y: 150, kind: 'model' },
        { id: 'clv', label: 'Lifetime value', detail: 'per customer', col: 3, y: 40, kind: 'store' },
        { id: 'dash', label: 'Dashboards', detail: 'Looker Studio', col: 4, y: 40 },
      ],
      edges: [
        { from: 'tx', to: 'features' },
        { from: 'features', to: 'spend' },
        { from: 'features', to: 'prob', exit: 'b', enter: 'l' },
        { from: 'spend', to: 'clv' },
        { from: 'prob', to: 'clv', exit: 'r', enter: 'b' },
        { from: 'clv', to: 'dash' },
      ],
      sample: 'Customer C-1042: 14 purchases',
      tour: [
        { node: 'tx', title: 'Start from one customer’s purchases', data: 'C-1042 · 14 purchases over 8 months' },
        { node: 'features', title: 'Purchases become behaviour features', data: 'last order 12 days ago · 14 orders · avg $38' },
        { node: 'spend', title: 'One model predicts spend', data: 'next 60 days: $96' },
        { node: 'prob', with: ['features'], title: 'The other predicts buying again', data: 'chance of another purchase: 71%' },
        { node: 'clv', with: ['spend', 'prob'], title: 'Together: lifetime value', data: 'C-1042 → high value' },
        { node: 'dash', title: 'Shown on the dashboard', data: 'high-value segment, ready for an offer' },
      ],
      note: 'Scores refresh on every pipeline run.',
    },
  },
  seculensai: {
    system: {
      title: 'System architecture',
      summary:
        'A Python analysis pipeline cleans 728 written incident reports, sorts them into themes with topic modelling, adds location with GeoPandas, and presents the patterns in interactive charts and maps.',
      height: 230,
      groups: [{ label: 'Python analysis pipeline', x: 182, y: 28, w: 516, h: 92 }],
      nodes: [
        { id: 'reports', label: 'Incident reports', detail: '728 written records', col: 0, y: 56, kind: 'store' },
        { id: 'clean', label: 'NLP cleaning', detail: 'text preparation', col: 1, y: 56 },
        { id: 'topics', label: 'Topic modelling', detail: 'themes', col: 2, y: 56, kind: 'model' },
        { id: 'geo', label: 'GeoPandas', detail: 'location analysis', col: 3, y: 56 },
        { id: 'viz', label: 'Interactive charts', detail: 'maps · drill-down', col: 4, y: 56, kind: 'actor' },
      ],
      edges: [
        { from: 'reports', to: 'clean' },
        { from: 'clean', to: 'topics' },
        { from: 'topics', to: 'geo' },
        { from: 'geo', to: 'viz' },
        { from: 'reports', to: 'geo', exit: 'b', enter: 'b', via: 150, label: 'locations' },
      ],
      sample: 'Laptop stolen from a car in Lot B overnight',
      tour: [
        { node: 'reports', title: 'One incident report among 728', data: '"Laptop stolen from a car in Lot B overnight"' },
        { node: 'clean', title: 'The text is cleaned', data: 'laptop · stolen · car · lot · overnight' },
        { node: 'topics', title: 'Sorted into a theme', data: 'theme: theft from vehicles' },
        { node: 'geo', with: ['reports'], title: 'Joined with where it happened', data: 'theft from vehicles · Lot B' },
        { node: 'viz', title: 'Maps and charts show the pattern', data: 'Lot B stands out for vehicle theft' },
      ],
      note: 'From the big picture down to single incidents.',
    },
    ai: {
      title: 'AI design',
      summary:
        'Topic modelling learns themes from the report text without hand-made labels and tags each incident with one. A spatial join with each report’s location shows where each kind of incident happens.',
      height: 230,
      groups: [],
      nodes: [
        { id: 'text', label: 'Report text', detail: '728 incidents', col: 0, y: 40, kind: 'store' },
        { id: 'clean', label: 'Clean text', detail: 'normalise · tokens', col: 1, y: 40 },
        { id: 'topics', label: 'Topic model', detail: 'unlabelled themes', col: 2, y: 40, kind: 'model' },
        { id: 'tagged', label: 'Theme per report', detail: 'every incident tagged', col: 3, y: 40, kind: 'store' },
        { id: 'places', label: 'Locations', detail: 'from each report', col: 0, y: 150, kind: 'store' },
        { id: 'join', label: 'GeoPandas', detail: 'spatial join', col: 3, y: 150 },
        { id: 'patterns', label: 'Patterns', detail: 'themes by place', col: 4, y: 150, kind: 'actor' },
      ],
      edges: [
        { from: 'text', to: 'clean' },
        { from: 'clean', to: 'topics' },
        { from: 'topics', to: 'tagged' },
        { from: 'tagged', to: 'join' },
        { from: 'places', to: 'join' },
        { from: 'join', to: 'patterns' },
      ],
      sample: 'Laptop stolen from a car in Lot B overnight',
      tour: [
        { node: 'text', title: 'Start from the report text', data: '"Laptop stolen from a car in Lot B overnight"' },
        { node: 'clean', title: 'Normalised into tokens', data: 'laptop · stolen · car · lot · overnight' },
        { node: 'topics', title: 'The topic model, trained without labels, matches a theme', data: 'closest theme: theft from vehicles' },
        { node: 'tagged', title: 'The report is tagged', data: 'this report → theft from vehicles' },
        { node: 'places', title: 'Its location is read', data: 'Lot B' },
        { node: 'join', with: ['tagged', 'places'], title: 'A spatial join combines theme and place', data: 'theme × location' },
        { node: 'patterns', title: 'Patterns appear across all 728', data: 'which themes cluster where' },
      ],
      note: 'Themes are learned from the text; no labels needed.',
    },
  },
};
