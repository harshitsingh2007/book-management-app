import { memo } from 'react';
import { SHELVES } from '../utils/bookHelpers';

const BookCard = memo(function BookCard({ book, onDelete, onMoveStatus, onRate }) {
  const currentIdx = SHELVES.findIndex((shelf) => shelf.id === book.status);
  const prevShelf = currentIdx > 0 ? SHELVES[currentIdx - 1].id : null;
  const nextShelf = currentIdx < SHELVES.length - 1 ? SHELVES[currentIdx + 1].id : null;

  return (
    <article
      data-id={book.id}
      className="rounded-lg border border-slate-200 bg-white p-4 text-slate-900 shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold leading-snug">{book.title}</h3>
          <p className="text-sm text-slate-600">by {book.author}</p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(book.id)}
          className="rounded px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          aria-label={`Delete ${book.title}`}
        >
          Delete
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
        <div className="flex items-center gap-1" role="group" aria-label={`Rate ${book.title}`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onRate(book.id, star === book.rating ? 0 : star)}
              aria-label={`Set rating ${star} out of 5`}
              aria-pressed={star <= book.rating}
              className={`text-sm ${star <= book.rating ? 'text-amber-500' : 'text-slate-300'}`}
            >
              ★
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {prevShelf ? (
            <button
              type="button"
              onClick={() => onMoveStatus(book.id, prevShelf)}
              className="rounded border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              ← {prevShelf}
            </button>
          ) : null}
          {nextShelf ? (
            <button
              type="button"
              onClick={() => onMoveStatus(book.id, nextShelf)}
              className="rounded border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {nextShelf} →
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
});

export default BookCard;
