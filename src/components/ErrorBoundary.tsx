import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || '页面渲染出现异常，请刷新重试。',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-light-error">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                error
              </span>
              <h1 className="font-headline text-headline-sm">数据加载或权限异常</h1>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant break-all">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="self-start px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              重新加载页面
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
