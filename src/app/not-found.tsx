import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ padding: '4rem 2rem' }}>
      <h1>404 — not found</h1>
      <p>This page does not exist. / Esta página no existe.</p>
      <p><Link href="/en">MDCDEV API docs</Link></p>
    </div>
  );
}
