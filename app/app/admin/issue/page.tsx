'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Event {
  id: string;
  name: string;
  starts_at: string;
  venue: string;
}

export default function IssuePage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [eventId, setEventId] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [amount, setAmount] = useState(50);
  const [submitting, setSubmitting] = useState(false);
  const [issuedToken, setIssuedToken] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/events', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => {
        setEvents(d.events || []);
        if (d.events?.[0]) setEventId(d.events[0].id);
      });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setIssuedToken(null);
    const res = await fetch('/api/tickets', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, buyerEmail, amount }),
    });
    setSubmitting(false);
    if (res.ok) {
      const data = await res.json();
      setIssuedToken(data.ticket.token);
    }
  }

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold mb-4">Issue ticket</h1>
      <form onSubmit={onSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
        <label className="block">
          <span className="block text-sm text-slate-600 mb-1">Event</span>
          <select
            className="w-full border border-slate-300 rounded px-3 py-2 bg-white"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            required
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm text-slate-600 mb-1">Buyer email</span>
          <input
            type="email"
            className="w-full border border-slate-300 rounded px-3 py-2"
            value={buyerEmail}
            onChange={(e) => setBuyerEmail(e.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="block text-sm text-slate-600 mb-1">Amount (USD)</span>
          <input
            type="number"
            min={0}
            step="0.01"
            className="w-full border border-slate-300 rounded px-3 py-2"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            required
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-slate-900 text-white rounded py-2 disabled:opacity-50"
        >
          {submitting ? 'Issuing…' : 'Issue ticket'}
        </button>
      </form>
      {issuedToken && (
        <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded p-4 text-sm">
          <div className="font-semibold mb-1">Ticket issued</div>
          <div className="text-slate-600 mb-2">Verify token (paste into scanner):</div>
          <code className="block break-all text-xs bg-white p-2 rounded border">{issuedToken}</code>
          <button
            className="mt-3 text-slate-700 underline"
            onClick={() => router.push('/admin/tickets')}
          >
            Back to tickets
          </button>
        </div>
      )}
    </div>
  );
}
