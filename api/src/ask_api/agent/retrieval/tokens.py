"""Turn text into search terms: lower-case, drop filler words, strip simple suffixes, add synonyms."""

from __future__ import annotations

import re
import unicodedata

_WORD_SPLIT = re.compile(r"[^a-z0-9+#]+")

STOP_WORDS = frozenset(
    [
        "a",
        "an",
        "and",
        "are",
        "as",
        "at",
        "be",
        "been",
        "but",
        "by",
        "can",
        "could",
        "did",
        "do",
        "does",
        "for",
        "from",
        "had",
        "has",
        "have",
        "how",
        "i",
        "if",
        "in",
        "into",
        "is",
        "it",
        "its",
        "me",
        "my",
        "of",
        "on",
        "or",
        "our",
        "so",
        "tell",
        "than",
        "that",
        "the",
        "their",
        "them",
        "then",
        "there",
        "these",
        "they",
        "this",
        "to",
        "us",
        "was",
        "we",
        "were",
        "what",
        "when",
        "where",
        "which",
        "who",
        "why",
        "will",
        "with",
        "would",
        "you",
        "your",
        "yours",
        "about",
        "any",
        "anything",
        "some",
        "please",
        "much",
        "many",
        "more",
        "most",
        "kind",
        "sort",
        "also",
        "just",
        "really",
        "very",
        "done",
        "doing",
        "make",
        "made",
        "use",
        "used",
        "using",
        "work",
        "worked",
        "working",
        "build",
        "built",
        "know",
        "knows",
        "experience",
        "experienced",
        "deep",
        "site",
        "portfolio",
    ]
)

# How visitors ask, mapped to how the site says it.
SYNONYMS: dict[str, tuple[str, ...]] = {
    "llm": ("language", "model"),
    "llms": ("language", "model"),
    "genai": ("language", "model", "ai"),
    "sql": ("sql", "nl2sql"),
    "text2sql": ("nl2sql",),
    "texttosql": ("nl2sql",),
    "agent": ("agentic", "agent"),
    "agents": ("agentic", "agent"),
    "multiagent": ("agentic", "multi"),
    "latency": ("latency", "p50", "p95"),
    "fast": ("latency", "p50", "p95"),
    "speed": ("latency", "p50", "p95"),
    "quick": ("latency",),
    "safe": ("guardrails", "safety", "checks", "limits", "leak", "permission"),
    "safety": ("guardrails", "safety", "checks", "limits"),
    "guardrail": ("guardrails",),
    "hallucination": ("grounding", "guardrails"),
    "cloud": ("aws", "azure", "gcp", "cloud"),
    "education": ("education", "guelph", "master"),
    "degree": ("guelph", "master"),
    "study": ("guelph", "master"),
    "studied": ("guelph", "master"),
    "university": ("guelph",),
    "college": ("guelph",),
    "masters": ("master", "guelph"),
    "school": ("guelph", "education"),
    "teach": ("teaching", "taught", "lectures"),
    "taught": ("teaching", "lectures"),
    "teacher": ("teaching", "lectures"),
    "mentor": ("mentored", "mentoring"),
    "certified": ("certification", "certified"),
    "cert": ("certification",),
    "certs": ("certification",),
    "certificate": ("certification",),
    "contact": ("contact", "email"),
    "email": ("email",),
    "hire": ("contact", "email"),
    "reach": ("contact", "email"),
    "rag": ("rag", "retrieval"),
    "search": ("retrieval", "search"),
    "retrieval": ("retrieval", "rag"),
    "observability": ("opentelemetry", "monitoring", "phoenix", "observability", "tracing"),
    "monitoring": ("monitoring", "observability"),
    "money": ("savings", "annual"),
    "savings": ("savings",),
    "impact": ("savings", "results", "impact"),
    "roi": ("savings",),
    "current": ("present", "current"),
    "now": ("present", "current"),
    "job": ("engineer", "present"),
    "communicator": ("communication", "explain"),
    "communicate": ("communication", "explain"),
    "communication": ("communication", "explain"),
    "teamwork": ("teammate", "collaborative"),
    "teammate": ("teammate", "collaborative"),
    "multilingual": ("multilingual", "languages"),
    "languages": ("multilingual", "languages"),
    "language": ("multilingual", "languages"),
    "chemistry": ("jee", "chemical"),
    "physics": ("jee",),
    "maths": ("jee",),
    "math": ("jee",),
    "mathematics": ("jee",),
    "jee": ("jee",),
    "evaluate": ("evaluation", "eval", "relevance", "test", "quality"),
    "evaluation": ("evaluation", "eval"),
    "evals": ("evaluation", "eval"),
    "testing": ("test", "evaluation"),
}


def stem(word: str) -> str:
    """Strip one common English suffix, so "agents" and "agent" match."""
    if len(word) > 5 and word.endswith("ing"):
        return word[:-3]
    if len(word) > 4 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 4 and word.endswith("ed"):
        return word[:-2]
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    return word


def words(text: str) -> list[str]:
    folded = unicodedata.normalize("NFKD", text.lower()).encode("ascii", "ignore").decode()
    return [w for w in _WORD_SPLIT.split(folded) if w]


def tokenize(text: str) -> list[str]:
    return [stem(w) for w in words(text) if len(w) > 1 and w not in STOP_WORDS]


def query_terms(question: str) -> list[str]:
    """Return the distinct search terms for a question, synonyms included."""
    terms: list[str] = []
    for word in words(question):
        terms.extend(stem(s) for s in SYNONYMS.get(word, ()))
        if len(word) > 1 and word not in STOP_WORDS:
            terms.append(stem(word))
    return list(dict.fromkeys(terms))
