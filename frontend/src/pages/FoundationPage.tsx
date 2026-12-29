import { useEffect, useState } from 'react';
import { BRAND, type HealthStatusPayload } from '@astrix/shared';
import { WebGLFallback } from '../components/WebGLFallback';
import { fetchHealthStatus } from '../services/apiClient';
import { useAppStore } from '../stores/appStore';

type HealthState =
  | { status: 'loading' }
  | { status: 'online'; data: HealthStatusPayload }
  | { status: 'offline'; message: string };

export function FoundationPage() {
  const prefersReducedMotion = useAppStore((state) => state.prefersReducedMotion);
  const webglSupported = useAppStore((state) => state.webglSupported);
  const [health, setHealth] = useState<HealthState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    fetchHealthStatus(controller.signal)
      .then((data) => {
        setHealth({ status: 'online', data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : 'Unable to reach backend health endpoint.';
        setHealth({ status: 'offline', message });
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <header className="border-b border-stone-800 pb-8">
        <p className="text-xs uppercase tracking-[0.32em] text-[#c8a27a]">
          {BRAND.institution} · {BRAND.edition}
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#efe7d8] sm:text-5xl">
          {BRAND.festIdentity}
        </h1>
        <p className="mt-2 text-xl tracking-[0.14em] text-[#c8a27a]">
          {BRAND.codename}{' '}
          <span className="font-normal tracking-normal text-stone-400">
            ({BRAND.devanagariName})
          </span>
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-400">
          Phase 0 foundation initialized. Full visual identity, 3D architecture scenes, event
          management, registration, manual payment verification, email automation, and admin tools
          follow in Phases 1–9.
        </p>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2" aria-label="Event divisions">
        <div className="rounded border border-stone-800 bg-stone-900/50 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-[#c8a27a]">ASTRA</p>
          <p className="mt-1 text-sm text-stone-300">{BRAND.divisions.ASTRA}</p>
        </div>
        <div className="rounded border border-stone-800 bg-stone-900/50 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-[#c8a27a]">TATVA</p>
          <p className="mt-1 text-sm text-stone-300">{BRAND.divisions.TATVA}</p>
        </div>
      </section>

      <section
        className="mt-6 rounded border border-stone-800 bg-stone-900/50 p-5"
        aria-label="System foundation status"
      >
        <h2 className="text-xs uppercase tracking-[0.25em] text-stone-400">
          Backend Health Check (/api/health)
        </h2>

        {health.status === 'loading' && (
          <p className="mt-3 text-sm text-stone-400">Checking backend connectivity…</p>
        )}

        {health.status === 'online' && (
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-stone-500">API Status</dt>
              <dd className="text-[#efe7d8]">
                {health.data.status.toUpperCase()} (Phase {health.data.phase})
              </dd>
            </div>
            <div>
              <dt className="text-stone-500">Database State</dt>
              <dd className="text-stone-300">
                {health.data.database.state} (
                {health.data.database.configured ? 'configured' : 'not configured'})
              </dd>
            </div>
            <div>
              <dt className="text-stone-500">Cloudinary</dt>
              <dd className="text-stone-300">
                {health.data.integrations.cloudinaryConfigured ? 'configured' : 'not configured'}
              </dd>
            </div>
            <div>
              <dt className="text-stone-500">Brevo Email</dt>
              <dd className="text-stone-300">
                {health.data.integrations.brevoConfigured ? 'configured' : 'not configured'}
              </dd>
            </div>
          </dl>
        )}

        {health.status === 'offline' && (
          <p className="mt-3 text-sm text-[#c8a27a]">
            Backend unreachable ({health.message}). Start the API server to verify live status.
          </p>
        )}
      </section>

      <section className="mt-6 space-y-3" aria-label="Device capabilities">
        <p className="text-xs text-stone-500">
          Motion preference: {prefersReducedMotion ? 'Reduced motion' : 'Standard'} · WebGL:{' '}
          {webglSupported === null
            ? 'Checking'
            : webglSupported
              ? 'Available (scenes added in Phase 2)'
              : 'Unavailable'}
        </p>
        {webglSupported === false && <WebGLFallback />}
      </section>
    </main>
  );
}
