# Famous Quotes

A lightweight Flask web application for discovering, searching, and filtering famous quotes by author and category.

## Features

- **Random Quote**: Displays a featured random quote on load and via the **New Random Quote** button (respecting active filters).
- **Search & Filter**: Filter quotes by author (case-insensitive substring match) and/or category (exact match).
- **Dynamic Categories**: Automatically populates the category dropdown from the dataset.
- **JSON API**: Clean REST endpoints for random quotes, filtered quote lists, and available categories.

## Project Structure

```
famous-quotes/
├── app.py               # Flask server and API endpoints
├── quotes_data.json     # Quotes dataset
├── requirements.txt     # Python dependencies (Flask, pytest)
├── static/
│   ├── app.js           # Client-side fetch logic and DOM updates
│   └── style.css        # Application styles
├── templates/
│   └── index.html       # Main web page
└── tests/
    └── test_app.py      # Pytest test suite
```

## Getting Started

### Prerequisites

- Python 3.8+

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/NesKamdz70/NesKamdz70-famous-quotes.git
   cd NesKamdz70-famous-quotes
   ```

2. Create and activate a virtual environment (recommended):
   ```bash
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # macOS/Linux
   source .venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running the App

```bash
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.

### Running Tests

```bash
pytest
```

## API Endpoints

| Method | Endpoint | Query Parameters | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | — | Renders the main web interface |
| `GET` | `/api/quotes/random` | `author`, `category` | Returns a single random quote matching the filters (`404` if none match) |
| `GET` | `/api/quotes` | `author`, `category` | Returns `{"count": <int>, "quotes": [...]}` matching the filters |
| `GET` | `/api/categories` | — | Returns `{"categories": [...]}` sorted alphabetically |
