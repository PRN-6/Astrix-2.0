import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('frontend Phase 0 foundation', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('keeps the Earth page independent of backend health and handles unavailable WebGL', () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Earth' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('WebGL 2');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('renders brand hierarchy and online backend health status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            status: 'ok',
            service: 'astrix-2.0-backend',
            phase: 0,
            environment: 'test',
            uptimeSeconds: 1,
            timestamp: '2026-12-29T08:00:00.000Z',
            database: { configured: false, state: 'disconnected' },
            integrations: { cloudinaryConfigured: false, brevoConfigured: false },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    window.history.replaceState(null, '', '/foundation');
    render(<App />);

    expect(screen.getByRole('heading', { name: /AJ ASTRIX 2.0/i })).toBeInTheDocument();
    expect(screen.getByText(/YUGANTAR/)).toBeInTheDocument();
    expect(screen.getByText('ASTRA')).toBeInTheDocument();
    expect(screen.getByText('TATVA')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/OK \(Phase 0\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/disconnected \(not configured\)/i)).toBeInTheDocument();
  });

  it('gracefully reports when backend is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    window.history.replaceState(null, '', '/foundation');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Backend unreachable \(Network down\)/i)).toBeInTheDocument();
    });
  });
});
