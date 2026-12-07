'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { AuthUser, saveAuth } from '@/lib/auth';

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };
      const data = await apiFetch<AuthResponse>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      saveAuth(data.accessToken, data.user);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = (demoEmail: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#EAE2D6] bg-white p-6 shadow-sm">
      <div className="mb-6 flex rounded-xl bg-[#F5EFE6] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
            mode === 'login' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
            mode === 'register' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
          }`}
        >
          Create Account
        </button>
      </div>

      <h1 className="mb-1 text-xl font-bold text-[#1C1917]">
        {mode === 'login' ? 'Welcome to Campus Connect' : 'Create your account'}
      </h1>
      <p className="mb-5 text-sm text-[#57534E]">
        {mode === 'login'
          ? 'Sign in to post threads, reply, view notifications, and chat live.'
          : 'Join Campus Connect in seconds.'}
      </p>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your display name"
              className="w-full rounded-xl border border-[#EAE2D6] px-3.5 py-2 text-sm outline-none focus:border-[#0F766E]"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#EAE2D6] px-3.5 py-2 text-sm outline-none focus:border-[#0F766E]"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="w-full rounded-xl border border-[#EAE2D6] px-3.5 py-2 text-sm outline-none focus:border-[#0F766E]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-50"
        >
          {loading
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>

      <div className="mt-5 space-y-2 rounded-xl border border-[#F5C2B8] bg-[#FFF5F2] p-3.5 text-xs text-[#7C2D12]">
        <div className="font-semibold text-[#E05A47]">Demo Accounts (password: password123)</div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => fillDemoUser('alice@example.com')}
            className="rounded-lg border border-[#F5C2B8] bg-white px-2.5 py-1 font-medium text-[#1C1917] hover:bg-[#FFF0ED]"
          >
            Fill Alice (alice@example.com)
          </button>
          <button
            type="button"
            onClick={() => fillDemoUser('bob@example.com')}
            className="rounded-lg border border-[#F5C2B8] bg-white px-2.5 py-1 font-medium text-[#1C1917] hover:bg-[#FFF0ED]"
          >
            Fill Bob (bob@example.com)
          </button>
        </div>
      </div>
    </div>
  );
}