'use client';

import { useEffect, useState } from 'react';
import { Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import Logo from '@/components/site/Logo';

// PROTOTYPE-ONLY admin gate.
// This is NOT real authentication. It is a visual lock to keep the
// public from stumbling into the admin during demos. Do not rely on
// it for any kind of access control. Real auth comes with the
// FastAPI backend slice.

const STORAGE_KEY = 'tpr_admin_unlocked_v1';
const DEMO_PASSWORD = 'admin123';

export default function AdminGate({ children }) {
  const [unlocked, setUnlocked] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setHydrated(true);
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') {
        setUnlocked(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (pwd === DEMO_PASSWORD) {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        /* ignore */
      }
      setUnlocked(true);
      setError('');
    } else {
      setError('Incorrect demo password.');
    }
  };

  const lock = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setUnlocked(false);
    setPwd('');
  };

  if (!hydrated) {
    // Avoid hydration mismatch flash.
    return <div className="min-h-screen bg-navy" />;
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-navy text-[#F3F4F6]">
        <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4">
          <div className="w-full border border-gold-soft bg-navy-card p-8">
            <div className="mb-6 flex flex-col items-center gap-3 text-center">
              <Logo variant="admin" lang="en" />
              <div>
                <div className="eyebrow flex items-center justify-center gap-2">
                  <Lock className="h-3 w-3" /> Admin · Prototype
                </div>
                <h1 className="mt-1 font-serif text-xl font-bold">The Political Review</h1>
              </div>
            </div>

            <p className="text-sm text-secondary">
              This is a prototype-only admin area. Enter the demo password to
              continue. Real authentication will arrive with the FastAPI
              backend.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-[0.2em] text-gold">
                Demo password
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  autoFocus
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-4 py-3 pr-10 text-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-km hover:text-gold"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" /> {error}
                </div>
              )}
              <button type="submit" className="btn-gold w-full px-5 py-3 text-xs">
                Unlock admin
              </button>
            </form>

            <div className="mt-5 border-t border-gold-soft pt-4 text-[11px] leading-relaxed text-muted-km">
              <p>
                Demo password: <span className="font-mono text-gold">admin123</span>
              </p>
              <p className="mt-1">
                Unlock state is stored in <span className="text-gold">sessionStorage</span> and ends when the browser tab closes.
              </p>
              <p className="mt-3">
                <Link href="/ne" className="text-gold hover:underline">
                  ← Back to public site
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      <button
        type="button"
        onClick={lock}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 border border-gold-soft bg-navy-deep/90 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary backdrop-blur hover:text-gold"
      >
        <Lock className="h-3 w-3" /> Lock admin
      </button>
    </>
  );
}
