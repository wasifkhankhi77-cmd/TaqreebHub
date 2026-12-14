'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#EFD8D0', color: '#2B2124', display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <h1 style={{ fontFamily: 'Georgia, serif', fontWeight: 400 }}>Something went wrong</h1>
          <p>Please try again in a moment.</p>
          <button onClick={reset} style={{ padding: '12px 28px', borderRadius: 999, border: 0, background: '#86525D', color: '#fff', fontSize: 16, cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
