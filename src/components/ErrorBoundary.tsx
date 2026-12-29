import React from 'react';
import { AppIcon } from './AppIcon';
import { isChunkLoadError, tryAutoReloadForChunk } from '../utils/chunkReload';

interface State {
  hasError: boolean;
  message: string;
  isChunkError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '', isChunkError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    const chunkErr = isChunkLoadError(error);
    return {
      hasError: true,
      isChunkError: chunkErr,
      message: error?.message || '页面渲染出现异常，请刷新重试。',
    };
  }

  componentDidCatch(error: Error) {
    if (isChunkLoadError(error)) {
      if (tryAutoReloadForChunk()) {
        return;
      }
    }
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-light-error">
              <AppIcon name="error" className="text-headline-sm" />
              <h1 className="font-headline text-headline-sm">
                {this.state.isChunkError ? '页面已更新，请刷新' : '页面加载异常'}
              </h1>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant break-all">
              {this.state.isChunkError
                ? '站点刚刚发布了新版本，当前标签页加载旧脚本失败。点击下方按钮刷新页面即可恢复。'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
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
