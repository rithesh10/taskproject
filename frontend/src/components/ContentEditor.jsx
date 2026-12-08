import React, { useState } from 'react';

export default function ContentEditor({ content, onSave, onCancel }) {
  const [title, setTitle] = useState(content?.title ?? '');
  const [text, setText] = useState(content?.text ?? '');
  const [sharable, setSharable] = useState(content?.sharable ?? false);
  const [expiresInDays, setExpiresInDays] = useState(content?.expiresAt ? String(Math.max(1, Math.ceil((new Date(content.expiresAt) - Date.now()) / 86400000))) : '');
  const [viewLimit, setViewLimit] = useState(content?.viewLimit ? String(content.viewLimit) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({ title, text, sharable, expiresInDays: expiresInDays || null, viewLimit: viewLimit || null });
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-stone-200 bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{content ? 'Edit content' : 'New content'}</h2>
        <button type="button" onClick={onCancel} className="text-sm text-stone-500 hover:text-stone-900">Cancel</button>
      </div>
      <label className="mt-6 block text-sm font-medium">Title
        <input value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} placeholder="Untitled content"
          className="mt-1.5 block w-full rounded-md border border-stone-300 px-3 py-2.5 font-normal outline-none focus:border-stone-600" />
      </label>
      <label className="mt-4 block text-sm font-medium">Text
        <textarea required value={text} maxLength={200000} onChange={(event) => setText(event.target.value)} rows={14} placeholder="Write or paste your text here"
          className="mt-1.5 block w-full resize-y rounded-md border border-stone-300 px-3 py-3 font-mono text-sm font-normal leading-6 outline-none focus:border-stone-600" />
        <span className="mt-1 block text-right text-xs font-normal text-stone-400">{text.length.toLocaleString()} / 200,000</span>
      </label>
      <div className="mt-5 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={sharable} onChange={(event) => setSharable(event.target.checked)} className="size-4 accent-stone-800" />
          Shareable by link
        </label>
        <p className="text-xs text-stone-500 sm:col-span-2">Private content is only visible in your account. Turn sharing on to create a short link.</p>
        <label className="text-sm font-medium">Expire after (days)
          <input type="number" min="1" max="365" value={expiresInDays} onChange={(event) => setExpiresInDays(event.target.value)} placeholder="Never"
            className="mt-1.5 block w-full rounded-md border border-stone-300 px-3 py-2 font-normal outline-none focus:border-stone-600" />
        </label>
        <label className="text-sm font-medium">View limit
          <input type="number" min="1" max="1000000" value={viewLimit} onChange={(event) => setViewLimit(event.target.value)} placeholder="Unlimited"
            className="mt-1.5 block w-full rounded-md border border-stone-300 px-3 py-2 font-normal outline-none focus:border-stone-600" />
        </label>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end">
        <button disabled={busy} className="rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50">{busy ? 'Saving…' : 'Save content'}</button>
      </div>
    </form>
  );
}
