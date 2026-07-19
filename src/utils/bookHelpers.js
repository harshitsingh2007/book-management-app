export const SHELVES = [
  { id: 'To Read', label: 'To Read', headerBg: 'bg-amber-600' },
  { id: 'Reading', label: 'Reading', headerBg: 'bg-sky-600' },
  { id: 'Completed', label: 'Completed', headerBg: 'bg-emerald-600' },
];

export const SEED_BOOKS = [
  { id: 'seed-1', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', status: 'Reading', rating: 5 },
  { id: 'seed-2', title: 'Clean Architecture', author: 'Robert C. Martin', status: 'To Read', rating: 4 },
  { id: 'seed-3', title: 'You Don’t Know JS Yet', author: 'Kyle Simpson', status: 'Completed', rating: 5 },
];

export function createBookId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `book-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createBook({ title, author, status = 'To Read', rating = 0 }) {
  return {
    id: createBookId(),
    title: String(title).trim(),
    author: String(author).trim(),
    status,
    rating: Math.max(0, Math.min(5, Number(rating) || 0)),
  };
}

export function hasDuplicateBook(books, title, status) {
  const normalized = String(title).trim().toLowerCase();
  return books.some(
    (book) => book.status === status && book.title.trim().toLowerCase() === normalized,
  );
}

export function filterBooks(books, query = '', shelfFilter = 'All') {
  const term = query.trim().toLowerCase();
  return books.filter((book) => {
    if (shelfFilter !== 'All' && book.status !== shelfFilter) {
      return false;
    }
    if (!term) return true;
    return (
      book.title.toLowerCase().includes(term) ||
      book.author.toLowerCase().includes(term)
    );
  });
}

export function computeShelfStats(books) {
  const counts = { 'To Read': 0, Reading: 0, Completed: 0 };
  for (const book of books) {
    if (counts[book.status] !== undefined) {
      counts[book.status] += 1;
    }
  }
  const total = books.length;
  const completionPct = total === 0 ? 0 : Math.round((counts.Completed / total) * 100);
  return {
    total,
    toRead: counts['To Read'],
    reading: counts.Reading,
    completed: counts.Completed,
    completionPct,
  };
}

export function moveBookInList(books, bookId, nextStatus, targetIndex = null) {
  const currentIndex = books.findIndex((book) => book.id === bookId);
  if (currentIndex === -1) return books;

  const nextList = [...books];
  const [removed] = nextList.splice(currentIndex, 1);
  const updated = { ...removed, status: nextStatus };

  if (targetIndex === null || targetIndex < 0) {
    nextList.push(updated);
    return nextList;
  }

  let seenInShelf = 0;
  let insertAt = nextList.length;
  for (let i = 0; i < nextList.length; i += 1) {
    if (nextList[i].status === nextStatus) {
      if (seenInShelf === targetIndex) {
        insertAt = i;
        break;
      }
      seenInShelf += 1;
    }
  }
  nextList.splice(insertAt, 0, updated);
  return nextList;
}

export function sortBooks(books, sortBy = 'manual') {
  const list = [...books];
  if (sortBy === 'rating-desc') {
    return list.sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.title.localeCompare(b.title));
  }
  if (sortBy === 'title-asc') {
    return list.sort((a, b) => a.title.localeCompare(b.title));
  }
  return list;
}
