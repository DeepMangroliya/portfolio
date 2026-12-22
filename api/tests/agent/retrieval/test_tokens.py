from ask_api.agent.retrieval.tokens import query_terms, stem, tokenize


def test_stem_strips_one_suffix() -> None:
    assert [stem(w) for w in ("agents", "building", "queries", "deployed", "class")] == [
        "agent",
        "build",
        "query",
        "deploy",
        "class",
    ]


def test_tokenize_drops_filler_and_folds_accents() -> None:
    assert tokenize("What is the café's NL2SQL?") == ["cafe", "nl2sql"]


def test_query_terms_add_synonyms_once() -> None:
    terms = query_terms("Is it multilingual? multilingual")
    assert terms.count("multilingual") == 1
    assert "language" in terms
