import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import QUOTES, app


def test_quotes_dataset_count_and_schema():
    assert len(QUOTES) == 100
    for q in QUOTES:
        assert "id" in q
        assert "text" in q and isinstance(q["text"], str) and q["text"]
        assert "author" in q and isinstance(q["author"], str) and q["author"]
        assert "category" in q and isinstance(q["category"], str) and q["category"]


def test_index_route():
    client = app.test_client()
    res = client.get("/")
    assert res.status_code == 200
    assert b"Famous Quotes" in res.data


def test_random_quote_route():
    client = app.test_client()
    res = client.get("/api/quotes/random")
    assert res.status_code == 200
    data = json.loads(res.data)
    assert "text" in data
    assert "author" in data
    assert "category" in data


def test_filter_by_author():
    client = app.test_client()
    res = client.get("/api/quotes?author=einstein")
    assert res.status_code == 200
    data = json.loads(res.data)
    assert data["count"] >= 1
    assert all("Einstein" in q["author"] for q in data["quotes"])


def test_filter_by_category():
    client = app.test_client()
    res = client.get("/api/quotes?category=Science")
    assert res.status_code == 200
    data = json.loads(res.data)
    assert data["count"] >= 1
    assert all(q["category"] == "Science" for q in data["quotes"])


def test_filter_combined_no_match():
    client = app.test_client()
    res = client.get("/api/quotes/random?author=NonExistentAuthorXYZ")
    assert res.status_code == 404


def test_categories_route():
    client = app.test_client()
    res = client.get("/api/categories")
    assert res.status_code == 200
    data = json.loads(res.data)
    assert "categories" in data
    assert len(data["categories"]) >= 5
