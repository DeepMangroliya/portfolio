from ask_api.data_access.corpus.site_passages import load_passages


def test_snapshot_loads_every_passage_with_a_citation_target() -> None:
    passages = load_passages()
    assert len(passages) > 50
    assert all(p.text and p.source and p.href.startswith("/") for p in passages)
