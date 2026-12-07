'use client';

import { useEffect, useState } from 'react';
import { Database, Info } from 'lucide-react';
import { apiFetch, HealthStatus } from '@/lib/api';

export default function ModeBanner() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    apiFetch<HealthStatus>('/health')
      .then((data) => {
        setHealth(data);
        setOffline(false);
      })
      .catch(() => {
        setOffline(true);
      });
  }, []);

  if (offline) {
    return (
      <div className="border-b border-[#F5C2B8] bg-[#FFF1EE] px-4 py-2 text-xs text-[#9A3412]">
        <div className="mx-auto flex max-w-5xl items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-[#E05A47]" />
          <span>
            <strong>Backend offline:</strong> Start the NestJS backend on port 4000 to load
            discussions, login, and live chat.
          </span>
        </div>
      </div>
    );
  }

  if (!health) return null;

  if (health.mode === 'demo') {
    return (
      <div className="border-b border-[#F5C2B8] bg-[#FFF5F2] px-4 py-2 text-xs text-[#7C2D12]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#E05A47] px-2 py-0.5 text-[11px] font-semibold text-white">
              Local Demo Mode
            </span>
            <span>
              PostgreSQL is not connected. Data persists locally in{' '}
              <code className="rounded bg-white/80 px-1 py-0.5">backend/.demo-data/store.json</code>.
              Configure <code className="rounded bg-white/80 px-1 py-0.5">backend/.env</code> for
              PostgreSQL persistence.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-[#CCFBF1] bg-[#F0FDFA] px-4 py-1.5 text-xs text-[#0F766E]">
      <div className="mx-auto flex max-w-5xl items-center gap-2">
        <Database className="h-3.5 w-3.5" />
        <span>Connected to PostgreSQL.</span>
      </div>
    </div>
  );
}