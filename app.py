import json
import os
import random
from typing import Dict, List, Optional

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

DATA_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "quotes_data.json")


def load_quotes() -> List[Dict]:
    """Load the quotes dataset from quotes_data.json."""
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


QUOTES = load_quotes()


def filter_quotes(
    author: Optional[str] = None, category: Optional[str] = None
) -> List[Dict]:
    """Filter quotes by author (case-insensitive substring) and/or category (exact match)."""
    results = QUOTES
    if author:
        author_lower = author.strip().lower()
        results = [q for q in results if author_lower in q["author"].lower()]
    if category:
        category_lower = category.strip().lower()
        results = [q for q in results if q["category"].lower() == category_lower]
    return results


@app.route("/")
def index():
    """Render the main quotes page."""
    return render_template("index.html")


@app.route("/api/quotes/random")
def get_random_quote():
    """Return a single random quote, optionally filtered by author and/or category."""
    author = request.args.get("author", "").strip()
    category = request.args.get("category", "").strip()
    matching = filter_quotes(author=author or None, category=category or None)
    if not matching:
        return jsonify({"error": "No quotes found matching the given criteria."}), 404
    return jsonify(random.choice(matching))


@app.route("/api/quotes")
def get_quotes():
    """Return all quotes matching optional author and/or category filters."""
    author = request.args.get("author", "").strip()
    category = request.args.get("category", "").strip()
    matching = filter_quotes(author=author or None, category=category or None)
    return jsonify({"count": len(matching), "quotes": matching})


@app.route("/api/categories")
def get_categories():
    """Return a sorted list of unique quote categories."""
    categories = sorted({q["category"] for q in QUOTES})
    return jsonify({"categories": categories})


if __name__ == "__main__":
    app.run(debug=True)
