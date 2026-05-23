import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import LogoutButton from './logout-button';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const c = await cookies();
  if (!c.get('session')) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="font-semibold">Ticket Verify Admin</div>
          <nav className="flex gap-4 text-sm items-center">
            <Link href="/admin/tickets" className="hover:underline">Tickets</Link>
            <Link href="/admin/issue" className="hover:underline">Issue</Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-6 py-6">{children}</div>
      </main>
    </div>
  );
}
