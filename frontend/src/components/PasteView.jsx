import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function PasteView({ code }) {
  const [content, setContent] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    api.get(`/api/public/${encodeURIComponent(code)}`)
      .then((data) => { if (active) setContent(data); })
      .catch((issue) => { if (active) setError(issue.message); });
    return () => { active = false; };
  }, [code]);

  async function copyText() {
    await navigator.clipboard.writeText(content.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return <main className="mx-auto mt-12 w-full max-w-3xl px-5 pb-16">
    <a href="/" className="text-lg font-semibold tracking-tight">pastebox</a>
    {error ? <section className="mt-10 rounded-lg border border-stone-200 bg-white p-6">
      <h1 className="text-xl font-semibold">This link is unavailable</h1><p className="mt-2 text-sm text-stone-500">{error}</p>
    </section> : !content ? <p className="mt-10 text-sm text-stone-500">Loading…</p> : <>
      <div className="mt-10 flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight">{content.title}</h1>
          <p className="mt-2 text-sm text-stone-500">View {content.viewCount}{content.viewLimit ? ` of ${content.viewLimit}` : ''}{content.expiresAt ? ` · Expires ${new Date(content.expiresAt).toLocaleString()}` : ''}</p>
        </div>
        <button onClick={copyText} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm hover:bg-stone-50">{copied ? 'Copied' : 'Copy text'}</button>
      </div>
      <pre className="mt-5 min-h-64 whitespace-pre-wrap break-words rounded-lg border border-stone-200 bg-white p-5 font-mono text-sm leading-6">{content.text}</pre>
    </>}
  </main>;
}
