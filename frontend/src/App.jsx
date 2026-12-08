import React, { useCallback, useEffect, useState } from 'react';
import { api, auth } from './api.js';
import AccountDialog from './components/AccountDialog.jsx';
import AuthForm from './components/AuthForm.jsx';
import ContentEditor from './components/ContentEditor.jsx';
import ContentList from './components/ContentList.jsx';
import PasteView from './components/PasteView.jsx';

export default function App() {
  const routePath = window.location.hash.startsWith('#/')
    ? window.location.hash.slice(1)
    : window.location.pathname;
  const match = routePath.match(/^\/files\/([^/]+)\/?$/);
  if (match) return <PasteView code={match[1]} />;
  return <Dashboard />;
}

function Dashboard() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [contents, setContents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadContents = useCallback(async () => {
    const result = await api.get('/api/contents');
    setContents(result.contents);
  }, []);

  useEffect(() => {
    api.get('/api/auth/me')
      .then(({ user: sessionUser }) => setUser(sessionUser))
      .catch(() => { auth.clearToken(); })
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (user) loadContents().catch((issue) => setError(issue.message));
  }, [user, loadContents]);

  async function saveContent(data) {
    if (editing) await api.put(`/api/contents/${editing.id}`, data);
    else await api.post('/api/contents', data);
    await loadContents();
    setShowEditor(false);
    setEditing(null);
    setNotice(editing ? 'Changes saved.' : 'Content created.');
  }

  async function removeContent(content) {
    if (!window.confirm(`Delete “${content.title}”?`)) return;
    try {
      await api.delete(`/api/contents/${content.id}`);
      setContents((items) => items.filter((item) => item.id !== content.id));
      setNotice('Content deleted.');
    } catch (issue) { setError(issue.message); }
  }

  async function createShareLink(content) {
    setError('');
    setShareUrl('');
    try {
      const result = await api.post(`/api/contents/${content.id}/share-link`);
      setShareUrl(result.shareUrl);
    } catch (issue) { setError(issue.message); }
  }

  async function openEditor(content) {
    setError('');
    if (!content) {
      setEditing(null);
      setShowEditor(true);
      return;
    }
    setLoadingEdit(true);
    try {
      const result = await api.get(`/api/contents/${content.id}`);
      setEditing(result.content);
      setShowEditor(true);
    } catch (issue) {
      setError(issue.message);
    } finally {
      setLoadingEdit(false);
    }
  }

  async function logOut() {
    auth.clearToken();
    setUser(null);
    setContents([]);
    setNotice('');
  }

  async function removeAccount(password) {
    await api.delete('/api/auth/account', { password });
    auth.clearToken();
    setUser(null);
    setContents([]);
    setDeleteAccount(false);
  }

  if (checkingSession) return <main className="mx-auto mt-20 max-w-4xl px-5 text-sm text-stone-500">Loading…</main>;
  if (!user) return <AuthForm onAuthenticated={(sessionUser) => { setUser(sessionUser); setError(''); }} />;

  return <main className="mx-auto w-full max-w-4xl px-5 pb-16 pt-8">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
      <a href="/" className="text-xl font-semibold tracking-tight">pastebox</a>
      <div className="flex items-center gap-4 text-sm">
        <span className="max-w-40 truncate text-stone-500">{user.name || user.email}</span>
        <button onClick={() => setDeleteAccount(true)} className="text-stone-500 hover:text-red-700">Account</button>
        <button onClick={logOut} className="font-medium hover:underline">Log out</button>
      </div>
    </header>

    <section className="mt-9 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-semibold tracking-tight">Your content</h1><p className="mt-1 text-sm text-stone-500">Private by default. Share only when you choose.</p></div>
      {!showEditor && <button onClick={() => openEditor(null)} className="rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700">New content</button>}
    </section>

    {notice && <p className="mt-5 text-sm text-green-800">{notice}</p>}
    {error && <p role="alert" className="mt-5 text-sm text-red-700">{error}</p>}

    {showEditor ? <div className="mt-6"><ContentEditor key={editing?.id ?? 'new'} content={editing} onSave={saveContent} onCancel={() => { setShowEditor(false); setEditing(null); }} /></div> :
      <section className="mt-6">{loadingEdit ? <p className="text-sm text-stone-500">Loading content…</p> : <ContentList contents={contents} onEdit={openEditor} onDelete={removeContent} onShare={createShareLink} />}</section>}

    {shareUrl && <div className="mt-5 rounded-lg border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium">Share link</span>
        <input readOnly value={shareUrl} onFocus={(event) => event.target.select()} className="min-w-0 flex-1 rounded border border-stone-200 bg-stone-50 px-2.5 py-2 text-sm" />
        <button onClick={async () => { await navigator.clipboard.writeText(shareUrl); setNotice('Link copied.'); }} className="text-sm font-medium hover:underline">Copy</button>
        <button onClick={() => setShareUrl('')} aria-label="Close link" className="px-1 text-lg text-stone-400 hover:text-stone-900">×</button>
      </div>
    </div>}

    {deleteAccount && <AccountDialog onCancel={() => setDeleteAccount(false)} onDelete={removeAccount} />}
  </main>;
}
