'use client';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBook,
  fetchBooks,
  updateBookStatus,
  type Book,
} from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const STATUSES: Book['status'][] = ['WANT_TO_READ', 'READING', 'COMPLETED'];

export default function BooksPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [sortByStatus, setSortByStatus] = useState<'asc' | 'desc' | ''>('');
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['books', { search, status, sortByStatus }],
    queryFn: () =>
      fetchBooks({
        search: search || undefined,
        status: status || undefined,
        sortByStatus: (sortByStatus || undefined) as any,
      }),
  });

  const createMut = useMutation({
    mutationFn: createBook,
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: ['books'] });
      const prev = qc.getQueryData<any>([
        'books',
        { search, status, sortByStatus },
      ]);
      if (prev) {
        qc.setQueryData(['books', { search, status, sortByStatus }], {
          ...prev,
          data: [
            {
              id: `temp-${Date.now()}`,
              title: body.title,
              author: body.author,
              status: body.status ?? 'WANT_TO_READ',
              createdAt: new Date().toISOString(),
            },
            ...prev.data,
          ],
          total: prev.total + 1,
        });
      }
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(['books', { search, status, sortByStatus }], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['books'] }),
  });

  const updateStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Book['status'] }) =>
      updateBookStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['books'] });
      const key = ['books', { search, status: status as string, sortByStatus }];
      const prev = qc.getQueryData<any>(key);
      qc.setQueryData(
        ['books', { search, status: '', sortByStatus }],
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((b: Book) =>
              b.id === id ? { ...b, status } : b,
            ),
          };
        },
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(['books', { search, status, sortByStatus }], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['books'] }),
  });

  const total = data?.total ?? 0;
  const completedCount =
    data?.data?.filter((book) => book.status === 'COMPLETED').length ?? 0;
  const readingCount =
    data?.data?.filter((book) => book.status === 'READING').length ?? 0;
  const wantToReadCount =
    data?.data?.filter((book) => book.status === 'WANT_TO_READ').length ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-light via-bg-light to-primary-50/30 dark:from-bg-dark dark:via-bg-dark dark:to-primary-950/30">
      <Hero
        onAdd={() => setOpen(true)}
        stats={{
          total,
          completed: completedCount,
          reading: readingCount,
          wantToRead: wantToReadCount,
        }}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24 -mt-20 md:-mt-36 lg:-mt-28 relative z-10">
        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <StatsCard
            icon="📚"
            label="Total Books"
            value={total}
            color="primary"
          />
          <StatsCard
            icon="✅"
            label="Completed"
            value={completedCount}
            color="success"
          />
          <StatsCard
            icon="📖"
            label="Reading"
            value={readingCount}
            color="info"
          />
          <StatsCard
            icon="🎯"
            label="Want to Read"
            value={wantToReadCount}
            color="warning"
          />
        </motion.div>

        {/* Main Content Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass rounded-2xl p-6 shadow-large border border-white/20 dark:border-gray-700/30"
        >
          {/* Header */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                My Library
              </h2>
              <span className="text-sm text-subtle-light dark:text-subtle-dark bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                {total} {total === 1 ? 'book' : 'books'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={clsx(
                    'p-2 rounded-md transition-all duration-200',
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-700 shadow-soft text-primary-600 dark:text-primary-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200',
                  )}
                  aria-label="Grid view"
                >
                  <GridIcon />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={clsx(
                    'p-2 rounded-md transition-all duration-200',
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-700 shadow-soft text-primary-600 dark:text-primary-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200',
                  )}
                  aria-label="List view"
                >
                  <ListIcon />
                </button>
              </div>

              <button
                onClick={() => setOpen(true)}
                className="bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white px-4 py-2 rounded-xl shadow-medium hover:shadow-glow transition-all duration-200 font-medium flex items-center gap-2"
              >
                <PlusIcon />
                Add Book
              </button>

              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className={clsx(
                  'p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200',
                  isFetching && 'animate-spin',
                )}
                aria-label="Refresh"
              >
                <RefreshIcon />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
            <div className="lg:col-span-6">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  aria-label="Search books"
                  value={search}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search by title or author..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>
            <div className="lg:col-span-3">
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setStatus(e.target.value)
                }
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">All statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {labelForStatus(s)}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-3">
              <select
                aria-label="Sort by status"
                value={sortByStatus}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setSortByStatus(e.target.value as 'asc' | 'desc' | '')
                }
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Sort: Newest first</option>
                <option value="asc">Status A→Z</option>
                <option value="desc">Status Z→A</option>
              </select>
            </div>
          </div>

          {/* Books Content */}
          <div className="mt-6">
            {isLoading ? (
              <LoadingState viewMode={viewMode} />
            ) : (data?.data?.length ?? 0) === 0 ? (
              <EmptyState onAdd={() => setOpen(true)} />
            ) : (
              <BooksGrid
                books={data!.data}
                viewMode={viewMode}
                onChangeStatus={(id, status) =>
                  updateStatusMut.mutate({ id, status })
                }
              />
            )}
          </div>
        </motion.section>
      </main>

      <AnimatePresence>
        {open && (
          <AddBookModal
            onClose={() => setOpen(false)}
            onSubmit={(payload) =>
              createMut.mutate(payload, { onSuccess: () => setOpen(false) })
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper function
function labelForStatus(s: Book['status']) {
  switch (s) {
    case 'COMPLETED':
      return 'Completed';
    case 'READING':
      return 'Reading';
    default:
      return 'Want to Read';
  }
}

// Icon Components
function PlusIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4v16m8-8H4"
      />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={clsx('w-5 h-5', className)}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="m21 21-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 10h16M4 14h16M4 18h16"
      />
    </svg>
  );
}

// Component definitions
function StatsCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  color: 'primary' | 'success' | 'info' | 'warning';
}) {
  const colorClasses = {
    primary:
      'bg-primary-50 border-primary-200 text-primary-700 dark:bg-primary-950/50 dark:border-primary-800 dark:text-primary-300',
    success:
      'bg-success-50 border-success-200 text-success-700 dark:bg-success-950/50 dark:border-success-800 dark:text-success-300',
    info: 'bg-info-50 border-info-200 text-info-700 dark:bg-info-950/50 dark:border-info-800 dark:text-info-300',
    warning:
      'bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-950/50 dark:border-warning-800 dark:text-warning-300',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={clsx(
        'p-4 rounded-xl border glass backdrop-blur-sm',
        colorClasses[color],
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
    </motion.div>
  );
}

function Hero({
  onAdd,
  stats,
}: {
  onAdd: () => void;
  stats: {
    total: number;
    completed: number;
    reading: number;
    wantToRead: number;
  };
}) {
  return (
    <div
      className="relative h-64 sm:h-80 md:h-96 lg:h-[480px] bg-cover bg-center"
      style={{ backgroundImage: "url('/library.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/50"></div>
      {/* CENTERED horizontally, nudged slightly down vertically */}
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-full flex items-center justify-center">
        <div className="w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center transform translate-y-6 sm:translate-y-8 lg:translate-y-10"
          >
            <h1
              className="text-3xl sm:text-4xl lg:text-6xl font-bold mb-3 leading-tight uppercase"
              style={{ color: '#f5f5dc' }}
            >
              BOOK TRACKER
            </h1>

            <p
              className="text-base sm:text-xl mb-4 sm:mb-8 max-w-2xl mx-auto"
              style={{ color: '#f5f5dc' }}
            >
              Keep track of the books you love and the ones you want to read.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function LoadingState({ viewMode }: { viewMode: 'grid' | 'list' }) {
  const skeletonItems = Array.from(
    { length: viewMode === 'grid' ? 6 : 4 },
    (_, i) => i,
  );

  return (
    <div
      className={clsx(
        'grid gap-6',
        viewMode === 'grid'
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1',
      )}
    >
      {skeletonItems.map((i) => (
        <div
          key={i}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="loading-shimmer h-6 rounded mb-3" />
          <div className="loading-shimmer h-4 rounded mb-2 w-2/3" />
          <div className="loading-shimmer h-4 rounded w-1/3" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16"
    >
      <div className="text-6xl mb-4">📚</div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        No books in your library yet
      </h3>
      <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
        Start building your personal library by adding your first book. Track
        your reading progress and discover new favorites.
      </p>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onAdd}
        className="bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-xl font-medium shadow-medium hover:shadow-glow transition-all duration-200 flex items-center gap-2 mx-auto"
      >
        <PlusIcon />
        Add Your First Book
      </motion.button>
    </motion.div>
  );
}

function BooksGrid({
  books,
  viewMode,
  onChangeStatus,
}: {
  books: Book[];
  viewMode: 'grid' | 'list';
  onChangeStatus: (id: string, status: Book['status']) => void;
}) {
  return (
    <motion.div
      layout
      className={clsx(
        'grid gap-6',
        viewMode === 'grid'
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1',
      )}
    >
      <AnimatePresence>
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            viewMode={viewMode}
            onChangeStatus={(status) => onChangeStatus(book.id, status)}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

function BookCard({
  book,
  viewMode,
  onChangeStatus,
}: {
  book: Book;
  viewMode: 'grid' | 'list';
  onChangeStatus: (status: Book['status']) => void;
}) {
  const statusColors = {
    COMPLETED:
      'bg-success-50 border-success-200 text-success-700 dark:bg-success-950/50 dark:border-success-800 dark:text-success-300',
    READING:
      'bg-info-50 border-info-200 text-info-700 dark:bg-info-950/50 dark:border-info-800 dark:text-info-300',
    WANT_TO_READ:
      'bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-950/50 dark:border-warning-800 dark:text-warning-300',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={clsx(
        'bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-soft hover:shadow-medium transition-all duration-200',
        viewMode === 'list' && 'flex items-center gap-6',
      )}
    >
      {/* Book Icon/Cover */}
      <div
        className={clsx(
          'bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 rounded-lg flex items-center justify-center text-primary-600 dark:text-primary-300 font-bold',
          viewMode === 'grid'
            ? 'w-full h-32 mb-4 text-2xl'
            : 'w-16 h-20 flex-shrink-0 text-lg',
        )}
      >
        📚
      </div>

      <div className={clsx('flex-1', viewMode === 'list' && 'min-w-0')}>
        <div
          className={clsx(
            'flex gap-3',
            viewMode === 'grid' ? 'flex-col' : 'items-center justify-between',
          )}
        >
          <div className={clsx(viewMode === 'list' && 'min-w-0 flex-1')}>
            <h3
              className={clsx(
                'font-bold text-gray-900 dark:text-gray-100',
                viewMode === 'grid'
                  ? 'text-lg mb-1'
                  : 'text-base mb-0 truncate',
              )}
            >
              {book.title}
            </h3>
            <p
              className={clsx(
                'text-gray-600 dark:text-gray-400',
                viewMode === 'grid' ? 'text-sm mb-2' : 'text-sm truncate',
              )}
            >
              by {book.author}
            </p>
            {viewMode === 'grid' && (
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Added {new Date(book.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>

          <div
            className={clsx(
              'flex gap-3',
              viewMode === 'grid'
                ? 'items-center justify-between'
                : 'items-center flex-shrink-0',
            )}
          >
            <span
              className={clsx(
                'px-3 py-1 rounded-full text-xs font-medium border',
                statusColors[book.status],
              )}
            >
              {labelForStatus(book.status)}
            </span>

            <select
              aria-label={`Change status for ${book.title}`}
              value={book.status}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                onChangeStatus(e.target.value as Book['status'])
              }
              className="text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-1 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {labelForStatus(status)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AddBookModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    author: string;
    status?: Book['status'];
  }) => void;
}) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<Book['status'] | ''>('');
  const [error, setError] = useState('');

  const valid = useMemo(
    () => title.trim().length > 0 && author.trim().length > 0,
    [title, author],
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-large p-6 w-[92%] max-w-md mx-4 border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Add New Book
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) {
              setError('Please fill in title and author.');
              return;
            }
            onSubmit({ title, author, status: (status || undefined) as any });
          }}
        >
          <div>
            <label
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              htmlFor="title"
            >
              Book Title
            </label>
            <input
              id="title"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter book title..."
              required
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              htmlFor="author"
            >
              Author
            </label>
            <input
              id="author"
              value={author}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAuthor(e.target.value)
              }
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter author name..."
              required
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              htmlFor="status"
            >
              Reading Status (Optional)
            </label>
            <select
              id="status"
              value={status}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setStatus(e.target.value as any)
              }
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
            >
              <option value="">Select status...</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {labelForStatus(s)}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-600 text-sm bg-red-50 dark:bg-red-950/50 p-3 rounded-lg"
              role="alert"
            >
              {error}
            </motion.p>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!valid}
              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-3 rounded-xl font-medium shadow-medium hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              Add Book
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
