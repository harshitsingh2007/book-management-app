import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeShelfStats,
  createBook,
  filterBooks,
  hasDuplicateBook,
  moveBookInList,
  SEED_BOOKS,
  sortBooks,
} from '../src/utils/bookHelpers.js';

describe('bookHelpers', () => {
  it('filters by search query and shelf status', () => {
    const byQuery = filterBooks(SEED_BOOKS, 'martin', 'All');
    assert.equal(byQuery.length, 2);

    const byShelf = filterBooks(SEED_BOOKS, '', 'Reading');
    assert.equal(byShelf.length, 1);
    assert.equal(byShelf[0].id, 'seed-1');
  });

  it('computes shelf counts and completion percentage', () => {
    const stats = computeShelfStats(SEED_BOOKS);
    assert.deepEqual(stats, {
      total: 3,
      toRead: 1,
      reading: 1,
      completed: 1,
      completionPct: 33,
    });
  });

  it('detects duplicate titles within the same shelf case-insensitively', () => {
    assert.equal(hasDuplicateBook(SEED_BOOKS, '  clean architecture ', 'To Read'), true);
    assert.equal(hasDuplicateBook(SEED_BOOKS, 'Clean Architecture', 'Completed'), false);
  });

  it('creates normalized books and moves books across shelves', () => {
    const added = createBook({ title: '  Refactoring  ', author: 'Martin Fowler', rating: 7 });
    assert.equal(added.title, 'Refactoring');
    assert.equal(added.rating, 5);

    const moved = moveBookInList(SEED_BOOKS, 'seed-2', 'Completed', 0);
    const updated = moved.find((b) => b.id === 'seed-2');
    assert.equal(updated.status, 'Completed');
  });

  it('sorts books by rating descending or title ascending without mutating source', () => {
    const byRating = sortBooks(SEED_BOOKS, 'rating-desc');
    assert.deepEqual(
      byRating.map((b) => b.id),
      ['seed-1', 'seed-3', 'seed-2'],
    );

    const byTitle = sortBooks(SEED_BOOKS, 'title-asc');
    assert.deepEqual(
      byTitle.map((b) => b.id),
      ['seed-2', 'seed-1', 'seed-3'],
    );
  });
});
