import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryState {
  error: boolean;
  resetKey: number;
}

/** Keeps a rendering exception from leaving the entire single-page app blank. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: false, resetKey: 0 };

  static getDerivedStateFromError(): Partial<AppErrorBoundaryState> {
    return { error: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Do not print component state or user data to production logs.
  }

  private recover = () => {
    this.setState(state => ({ error: false, resetKey: state.resetKey + 1 }));
  };

  render() {
    if (this.state.error) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 text-slate-900 dark:bg-[#0A0A0A] dark:text-slate-100">
          <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm dark:border-white/10 dark:bg-slate-900" role="alert">
            <h1 className="text-xl font-semibold">This page could not be displayed</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">A temporary page error interrupted rendering. Try opening the page again. Your saved account data has not been changed.</p>
            <button className="mt-5 rounded-xl bg-[#007BA7] px-4 py-2 text-sm font-semibold text-white" onClick={this.recover}>
              Try this page again
            </button>
          </section>
        </main>
      );
    }

    return <Fragment key={this.state.resetKey}>{this.props.children}</Fragment>;
  }
}
