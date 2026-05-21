from app.services.visibility import is_article_publicly_visible, is_language_published


def test_published_both_languages():
    article = {
        "status": "published",
        "translations": {
            "ne": {"publishStatus": "published"},
            "en": {"publishStatus": "published"},
        },
    }
    assert is_language_published(article, "ne")
    assert is_article_publicly_visible(article, "ne")


def test_draft_article_hidden():
    article = {
        "status": "draft",
        "translations": {
            "ne": {"publishStatus": "published"},
        },
    }
    assert not is_article_publicly_visible(article, "ne")


def test_ne_only_sports_fixture():
    """NE published, EN missing — sacred rule for hreflang."""
    article = {
        "status": "published",
        "translations": {
            "ne": {"publishStatus": "published", "slug": "cricket-team-t20-tayari"},
            "en": {"publishStatus": "missing"},
        },
    }
    assert is_article_publicly_visible(article, "ne")
    assert not is_article_publicly_visible(article, "en")
