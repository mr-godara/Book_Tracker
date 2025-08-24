export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export type Book = {
  id: string;
  title: string;
  author: string;
  status: 'COMPLETED' | 'READING' | 'WANT_TO_READ';
  createdAt: string;
};

export async function fetchBooks(params: { search?: string; status?: string; sortByStatus?: 'asc' | 'desc' }) {
  const q = new URLSearchParams();
  if (params.search) q.set('search', params.search);
  if (params.status) q.set('status', params.status);
  if (params.sortByStatus) q.set('sortByStatus', params.sortByStatus);
  const res = await fetch(`${API_BASE_URL}/books?${q.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch books');
  return (await res.json()) as { data: Book[]; total: number };
}

export async function createBook(body: { title: string; author: string; status?: Book['status'] }) {
  const res = await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Failed to create book');
  return (await res.json()) as Book;
}

export async function updateBookStatus(id: string, status: Book['status']) {
  const res = await fetch(`${API_BASE_URL}/books/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update status');
  return (await res.json()) as Book;
}
