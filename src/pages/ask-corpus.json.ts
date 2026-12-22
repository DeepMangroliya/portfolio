// The site's passages as JSON, for the Ask API (api/), so the backend answers from exactly what the pages say.
import type { APIRoute } from 'astro';
import { buildCorpus } from '../lib/corpus';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(buildCorpus()), { headers: { 'Content-Type': 'application/json' } });
