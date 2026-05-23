'use client';

import { useEffect, useState } from 'react';

interface Ticket {
  id: string;
  buyer_email: string;
  status: 'active' | 'used' | 'revoked';
  amount: number;
  total?: number;
  eventName?: string;
  created_at: string;
  token: string;
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/tickets?page=${page}`, { credentials: 'include' });
    const data = await res.json();
    setTickets(data.tickets || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [page]);

  async function revoke(id: string) {
    if (!confirm('Revoke this ticket?')) return;
    await fetch(`/api/tickets/${id}/revoke`, { method: 'POST', credentials: 'include' });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Tickets</h1>
        <div className="flex gap-2 items-center text-sm">
          <button
            className="px-2 py-1 border rounded disabled:opacity-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Prev
          </button>
          <span>Page {page}</span>
          <button
            className="px-2 py-1 border rounded"
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="px-3 py-2">Event</th>
              <th className="px-3 py-2">Buyer</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Total</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-slate-500">Loading…</td>
              </tr>
            )}
            {!loading && tickets.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-slate-500">No tickets.</td>
              </tr>
            )}
            {tickets.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-3 py-2">{t.eventName ?? '—'}</td>
                <td className="px-3 py-2">{t.buyer_email}</td>
                <td className="px-3 py-2">
                  <span
                    className={
                      t.status === 'active'
                        ? 'text-emerald-700'
                        : t.status === 'used'
                        ? 'text-slate-500'
                        : 'text-red-700'
                    }
                  >
                    {t.status}
                  </span>
                </td>
                <td className="px-3 py-2">${t.total?.toFixed(2) ?? t.amount}</td>
                <td className="px-3 py-2">{new Date(t.created_at).toLocaleString()}</td>
                <td className="px-3 py-2 text-right">
                  {t.status !== 'revoked' && (
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => revoke(t.id)}
                    >
                      Revoke
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
