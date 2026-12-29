import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error caught by ErrorBoundary', error, info);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-[#c8a27a]">AJ ASTRIX 2.0</p>
          <h1 className="mt-4 text-2xl font-semibold text-[#efe7d8]">
            Something interrupted this view
          </h1>
          <p className="mt-3 text-sm text-stone-400">
            Please reload the page. Core event information and registration remain safe.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded border border-[#c8a27a]/50 px-5 py-2 text-sm text-[#efe7d8] transition hover:border-[#c8a27a]"
          >
            Reload Page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
