document.addEventListener("DOMContentLoaded", () => {
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteCategory = document.getElementById("quote-category");
  const copyFeaturedBtn = document.getElementById("copy-featured-btn");
  const randomBtn = document.getElementById("random-btn");

  const searchForm = document.getElementById("search-form");
  const authorInput = document.getElementById("author-input");
  const categorySelect = document.getElementById("category-select");
  const clearBtn = document.getElementById("clear-btn");

  const resultsSection = document.getElementById("results-section");
  const resultsHeading = document.getElementById("results-heading");
  const exportCsvBtn = document.getElementById("export-csv-btn");
  const resultsList = document.getElementById("results-list");
  const themeToggle = document.getElementById("theme-toggle");

  let currentFeaturedQuote = null;
  let currentResults = [];

  function buildFilterParams() {
    const params = new URLSearchParams();
    const author = authorInput.value.trim();
    const category = categorySelect.value.trim();
    if (author) params.set("author", author);
    if (category) params.set("category", category);
    return params.toString();
  }

  function displayFeaturedQuote(quote) {
    currentFeaturedQuote = quote;
    quoteText.textContent = `"${quote.text}"`;
    quoteAuthor.textContent = `— ${quote.author}`;
    quoteCategory.textContent = quote.category;
  }

  async function copyQuoteToClipboard(quote, button) {
    if (!quote) return;
    const formatted = `"${quote.text}" — ${quote.author}`;
    try {
      await navigator.clipboard.writeText(formatted);
      const originalText = button.textContent;
      button.textContent = "Copied!";
      setTimeout(() => {
        button.textContent = originalText;
      }, 1500);
    } catch (err) {
      console.error("Failed to copy quote:", err);
    }
  }

  function exportQuotesToCsv(quotes) {
    if (!quotes || quotes.length === 0) return;
    const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;
    const header = ["Text", "Author", "Category"].join(",");
    const rows = quotes.map((q) =>
      [escapeCsv(q.text), escapeCsv(q.author), escapeCsv(q.category)].join(",")
    );
    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quotes.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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

      currentResults = data.quotes || [];
      resultsList.innerHTML = "";
      resultsSection.classList.remove("hidden");
      resultsHeading.textContent = `Matching Quotes (${data.count})`;
      exportCsvBtn.classList.toggle("hidden", data.count === 0);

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

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn btn-ghost btn-sm";
        copyBtn.textContent = "Copy";
        copyBtn.addEventListener("click", () => copyQuoteToClipboard(q, copyBtn));

        meta.appendChild(authorSpan);
        meta.appendChild(catSpan);
        meta.appendChild(copyBtn);
        li.appendChild(bq);
        li.appendChild(meta);
        resultsList.appendChild(li);
      });
    } catch (err) {
      console.error("Failed to search quotes:", err);
    }
  }

  copyFeaturedBtn.addEventListener("click", () =>
    copyQuoteToClipboard(currentFeaturedQuote, copyFeaturedBtn)
  );
  exportCsvBtn.addEventListener("click", () => exportQuotesToCsv(currentResults));
  randomBtn.addEventListener("click", fetchRandomQuote);
  searchForm.addEventListener("submit", searchQuotes);
  clearBtn.addEventListener("click", () => {
    authorInput.value = "";
    categorySelect.value = "";
    resultsSection.classList.add("hidden");
    resultsList.innerHTML = "";
    fetchRandomQuote();
  });

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggle.textContent = "Light Mode";
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeToggle.textContent = "Dark Mode";
    }
  }

  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const nextTheme = isDark ? "light" : "dark";
    localStorage.setItem("theme", nextTheme);
    applyTheme(nextTheme);
  });

  loadCategories();
  fetchRandomQuote();
});
