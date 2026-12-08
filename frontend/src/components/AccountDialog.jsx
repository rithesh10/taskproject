import React, { useState } from 'react';

export default function AccountDialog({ onCancel, onDelete }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try { await onDelete(password); } catch (issue) { setError(issue.message); setBusy(false); }
  }

  return <div className="fixed inset-0 z-10 grid place-items-center bg-black/30 p-4">
    <form onSubmit={submit} className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
      <h2 className="text-lg font-semibold">Delete account?</h2>
      <p className="mt-2 text-sm text-stone-500">Your account and all its content will be permanently deleted.</p>
      <label className="mt-5 block text-sm font-medium">Confirm with your password
        <input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 block w-full rounded-md border border-stone-300 px-3 py-2 outline-none focus:border-stone-600" />
      </label>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="px-3 py-2 text-sm text-stone-600">Cancel</button>
        <button disabled={busy} className="rounded-md bg-red-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Deleting…' : 'Delete account'}</button>
      </div>
    </form>
  </div>;
}
