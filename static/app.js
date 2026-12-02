document.addEventListener("DOMContentLoaded", () => {
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteCategory = document.getElementById("quote-category");
  const randomBtn = document.getElementById("random-btn");

  const searchForm = document.getElementById("search-form");
  const authorInput = document.getElementById("author-input");
  const categorySelect = document.getElementById("category-select");
  const clearBtn = document.getElementById("clear-btn");

  const resultsSection = document.getElementById("results-section");
  const resultsHeading = document.getElementById("results-heading");
  const resultsList = document.getElementById("results-list");

  function buildFilterParams() {
    const params = new URLSearchParams();
    const author = authorInput.value.trim();
    const category = categorySelect.value.trim();
    if (author) params.set("author", author);
    if (category) params.set("category", category);
    return params.toString();
  }

  function displayFeaturedQuote(quote) {
    quoteText.textContent = `"${quote.text}"`;
    quoteAuthor.textContent = `— ${quote.author}`;
    quoteCategory.textContent = quote.category;
  }

  async function fetchRandomQuote() {
    const query = buildFilterParams();
    const url = query ? `/api/quotes/random?${query}` : "/api/quotes/random";
    try {
      const res = await fetch(url);
      if (!res.ok) {
        quoteText.textContent = "No quotes found matching your current filters.";
        quoteAuthor.textContent = "";
        quoteCategory.textContent = "No Match";
        return;
      }
      const data = await res.json();
      displayFeaturedQuote(data);
    } catch (err) {
      quoteText.textContent = "Failed to load quote. Please try again.";
      quoteAuthor.textContent = "";
      quoteCategory.textContent = "Error";
    }
  }

  async function loadCategories() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      data.categories.forEach((cat) => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
      });
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }

  async function searchQuotes(event) {
    event.preventDefault();
    const query = buildFilterParams();
    const url = query ? `/api/quotes?${query}` : "/api/quotes";

    try {
      const res = await fetch(url);
      const data = await res.json();

      resultsList.innerHTML = "";
      resultsSection.classList.remove("hidden");
      resultsHeading.textContent = `Matching Quotes (${data.count})`;

      if (data.count === 0) {
        const li = document.createElement("li");
        li.className = "result-item";
        li.textContent = "No quotes matched your search criteria.";
        resultsList.appendChild(li);
        return;
      }

      data.quotes.forEach((q) => {
        const li = document.createElement("li");
        li.className = "result-item";

        const bq = document.createElement("blockquote");
        bq.textContent = `"${q.text}"`;

        const meta = document.createElement("div");
        meta.className = "result-meta";

        const authorSpan = document.createElement("span");
        authorSpan.textContent = `— ${q.author}`;

        const catSpan = document.createElement("span");
        catSpan.className = "badge";
        catSpan.style.marginBottom = "0";
        catSpan.textContent = q.category;

        meta.appendChild(authorSpan);
        meta.appendChild(catSpan);
        li.appendChild(bq);
        li.appendChild(meta);
        resultsList.appendChild(li);
      });
    } catch (err) {
      console.error("Failed to search quotes:", err);
    }
  }

  randomBtn.addEventListener("click", fetchRandomQuote);
  searchForm.addEventListener("submit", searchQuotes);
  clearBtn.addEventListener("click", () => {
    authorInput.value = "";
    categorySelect.value = "";
    resultsSection.classList.add("hidden");
    resultsList.innerHTML = "";
    fetchRandomQuote();
  });

  loadCategories();
  fetchRandomQuote();
});
