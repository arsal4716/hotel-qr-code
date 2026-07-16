import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught an error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-luxe-black px-4 text-center">
          <div className="glass-panel p-8">
            <p className="mb-2 font-display text-xl text-luxe-gold">Something went wrong</p>
            <p className="text-sm text-white/50">
              Please refresh the page or scan the table QR code again.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
