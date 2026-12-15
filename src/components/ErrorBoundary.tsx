import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen text-white flex items-center justify-center p-6"
          style={{
            background:
              'linear-gradient(180deg, #1B1546 0%, #2E1F6B 50%, #4A2478 100%)',
          }}
        >
          <div className="max-w-sm w-full rounded-3xl bg-white/[0.09] border border-white/[0.14] p-6 text-center space-y-4">
            <h1 className="text-xl font-bold">LinguaDaily</h1>
            <p className="text-sm text-white/75">
              Ein unerwarteter Fehler ist aufgetreten. Bitte lade die Seite neu.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-2xl bg-[#7C5CFF] text-sm font-semibold text-white"
            >
              Neu laden
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
