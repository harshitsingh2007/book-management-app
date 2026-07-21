import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import Sortable from 'sortablejs';
import BookCard from './components/BookCard';
import ShelfStats from './components/ShelfStats';
import {
  createBook,
  filterBooks,
  hasDuplicateBook,
  moveBookInList,
  SEED_BOOKS,
  SHELVES,
  sortBooks,
} from './utils/bookHelpers';
import { buildBooksExportPayload, loadBooks, saveBooks } from './utils/storage';

export default function BookTrackerApp() {
  const [books, setBooks] = useState(() => loadBooks(SEED_BOOKS));
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    status: 'To Read',
    rating: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [shelfFilter, setShelfFilter] = useState('All');
  const [sortBy, setSortBy] = useState('manual');
  const [sortAnnouncement, setSortAnnouncement] = useState('');
  const [formError, setFormError] = useState('');

  const titleId = useId();
  const authorId = useId();
  const statusId = useId();
  const searchId = useId();
  const filterId = useId();
  const sortId = useId();

  const shelfRefs = useRef({});
  const booksRef = useRef(books);
  booksRef.current = books;

  useEffect(() => {
    saveBooks(books);
  }, [books]);

  useEffect(() => {
    const instances = [];

    for (const shelf of SHELVES) {
      const container = shelfRefs.current[shelf.id];
      if (!container) continue;

      const sortable = Sortable.create(container, {
        group: 'books',
        animation: 150,
        ghostClass: 'sortable-ghost',
        onAdd(evt) {
          const bookId = evt.item.dataset.id;
          const toStatus = evt.to.dataset.status;
          const targetIndex = evt.newIndex ?? null;

          // Restore DOM node to its original list before React state reconciles.
          evt.from.insertBefore(evt.item, evt.from.children[evt.oldIndex] || null);
          if (!bookId || !toStatus) return;

          setBooks((prev) => moveBookInList(prev, bookId, toStatus, targetIndex));
        },
        onEnd(evt) {
          if (evt.from !== evt.to) return;
          const bookId = evt.item.dataset.id;
          const status = evt.from.dataset.status;
          const targetIndex = evt.newIndex ?? null;

          evt.from.insertBefore(evt.item, evt.from.children[evt.oldIndex] || null);
          if (!bookId || !status) return;

          setBooks((prev) => moveBookInList(prev, bookId, status, targetIndex));
        },
      });

      instances.push(sortable);
    }

    return () => {
      for (const instance of instances) {
        instance.destroy();
      }
    };
  }, []);

  const visibleBooks = useMemo(
    () => sortBooks(filterBooks(books, searchQuery, shelfFilter), sortBy),
    [books, searchQuery, shelfFilter, sortBy],
  );

  const handleSortChange = (event) => {
    const nextSort = event.target.value;
    setSortBy(nextSort);
    const labelMap = {
      manual: 'Manual shelf order',
      'rating-desc': 'Highest rated',
      'title-asc': 'Title A to Z',
    };
    setSortAnnouncement(`Sorted by ${labelMap[nextSort] || nextSort}, ${visibleBooks.length} books`);
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormError('');
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const title = formData.title.trim();
    const author = formData.author.trim();

    if (!title || !author) {
      setFormError('Please provide both a book title and an author.');
      return;
    }

    if (hasDuplicateBook(booksRef.current, title, formData.status)) {
      setFormError(`"${title}" is already on the ${formData.status} shelf.`);
      return;
    }

    const nextBook = createBook({
      title,
      author,
      status: formData.status,
      rating: formData.rating,
    });
    setBooks((prev) => [...prev, nextBook]);
    setFormData({ title: '', author: '', status: formData.status, rating: 0 });
    setFormError('');
  };

  const handleDelete = useCallback((bookId) => {
    setBooks((prev) => prev.filter((book) => book.id !== bookId));
  }, []);

  const handleMoveStatus = useCallback((bookId, nextStatus) => {
    setBooks((prev) => moveBookInList(prev, bookId, nextStatus));
  }, []);

  const handleRate = useCallback((bookId, nextRating) => {
    setBooks((prev) =>
      prev.map((book) => (book.id === bookId ? { ...book, rating: nextRating } : book)),
    );
  }, []);

  const handleClearCompleted = () => {
    setBooks((prev) => prev.filter((book) => book.status !== 'Completed'));
  };

  const handleResetDemo = () => {
    setBooks(SEED_BOOKS);
    setSearchQuery('');
    setShelfFilter('All');
    setFormError('');
  };

  const handleExportJson = () => {
    const payload = buildBooksExportPayload(books);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'reading-list.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Book Reading Tracker
          </h1>
          <p className="text-sm text-slate-600">
            Drag cards across shelves or use keyboard buttons to organize your reading queue.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleClearCompleted}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Clear Completed
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset Demo Books
          </button>
        </div>
      </header>

      <ShelfStats books={books} />

      <form
        onSubmit={handleSubmit}
        className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor={titleId} className="mb-1 block text-xs font-semibold text-slate-700">
              Book Title
            </label>
            <input
              id={titleId}
              type="text"
              name="title"
              placeholder="e.g. Designing Data-Intensive Applications"
              onChange={handleFieldChange}
              value={formData.title}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor={authorId} className="mb-1 block text-xs font-semibold text-slate-700">
              Author
            </label>
            <input
              id={authorId}
              type="text"
              name="author"
              placeholder="e.g. Martin Kleppmann"
              onChange={handleFieldChange}
              value={formData.author}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor={statusId} className="mb-1 block text-xs font-semibold text-slate-700">
              Shelf
            </label>
            <select
              id={statusId}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              onChange={handleFieldChange}
              name="status"
              value={formData.status}
            >
              {SHELVES.map((shelf) => (
                <option key={shelf.id} value={shelf.id}>
                  {shelf.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Add Book
          </button>
          {formError ? (
            <p role="alert" className="text-sm font-medium text-rose-600">
              {formError}
            </p>
          ) : null}
        </div>
      </form>

      <section
        aria-label="Filter books"
        className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="min-w-[220px] flex-1">
          <label htmlFor={searchId} className="mb-1 block text-xs font-semibold text-slate-700">
            Search by Title or Author
          </label>
          <input
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Filter reading list..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor={filterId} className="mb-1 block text-xs font-semibold text-slate-700">
            Shelf View
          </label>
          <select
            id={filterId}
            value={shelfFilter}
            onChange={(event) => setShelfFilter(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Shelves</option>
            {SHELVES.map((shelf) => (
              <option key={shelf.id} value={shelf.id}>
                {shelf.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={sortId} className="mb-1 block text-xs font-semibold text-slate-700">
            Sort Order
          </label>
          <select
            id={sortId}
            value={sortBy}
            onChange={handleSortChange}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="manual">Manual Order</option>
            <option value="rating-desc">Highest Rated</option>
            <option value="title-asc">Title A–Z</option>
          </select>
        </div>
      </section>

      <p role="status" className="sr-only">
        {sortAnnouncement}
      </p>

      <section aria-label="Reading shelves" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {SHELVES.map((shelf) => {
          const shelfBooks = visibleBooks.filter((book) => book.status === shelf.id);
          return (
            <div key={shelf.id} className="flex flex-col rounded-xl bg-slate-100 p-4">
              <div
                className={`mb-4 flex items-center justify-between rounded-lg px-3 py-2 text-white ${shelf.headerBg}`}
              >
                <h2 className="text-base font-bold">{shelf.label}</h2>
                <span className="rounded-full bg-black/20 px-2 py-0.5 text-xs font-semibold">
                  {shelfBooks.length}
                </span>
              </div>

              <div
                ref={(el) => {
                  shelfRefs.current[shelf.id] = el;
                }}
                data-status={shelf.id}
                className="flex min-h-[160px] flex-col gap-3"
              >
                {shelfBooks.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onDelete={handleDelete}
                    onMoveStatus={handleMoveStatus}
                    onRate={handleRate}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
