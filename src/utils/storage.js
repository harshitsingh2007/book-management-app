const STORAGE_KEY = 'book-tracker:shelves:v1';

export function loadBooks(fallbackBooks = []) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallbackBooks;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallbackBooks;
  } catch {
    return fallbackBooks;
  }
}

export function saveBooks(books) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export function buildBooksExportPayload(books) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      count: books.length,
      books,
    },
    null,
    2,
  );
}
