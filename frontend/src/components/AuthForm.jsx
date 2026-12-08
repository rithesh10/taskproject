import React, { useState } from 'react';
import { api, auth } from '../api.js';

export default function AuthForm({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { user, token } = await api.post(`/api/auth/${registering ? 'register' : 'login'}`, {
        ...(registering ? { name } : {}), email, password,
      });
      auth.setToken(token);
      onAuthenticated(user);
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto mt-20 w-full max-w-sm px-5">
      <a href="/" className="text-xl font-semibold tracking-tight">pastebox</a>
      <h1 className="mt-12 text-3xl font-semibold tracking-tight">{registering ? 'Create an account' : 'Log in'}</h1>
      <p className="mt-2 text-sm text-stone-500">Save and manage your text in one place.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {registering && <Field label="Name" value={name} onChange={setName} autoComplete="name" />}
        <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete={registering ? 'new-password' : 'current-password'} />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50">
          {busy ? 'Please wait…' : registering ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-sm text-stone-500">
        {registering ? 'Already have an account?' : 'New here?'}{' '}
        <button onClick={() => { setMode(registering ? 'login' : 'register'); setError(''); }} className="font-medium text-stone-900 underline underline-offset-4">
          {registering ? 'Log in' : 'Create an account'}
        </button>
      </p>
    </main>
  );
}

function Field({ label, type = 'text', value, onChange, autoComplete }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input required type={type} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 block w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-stone-600" />
    </label>
  );
}
