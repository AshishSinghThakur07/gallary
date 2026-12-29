import { Component, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export class PageLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="editorial-container py-16" role="alert">
        <h1 className="type-directory">This page could not load</h1>
        <p className="my-5">Check your connection and retry. Your current link will be preserved.</p>
        <div className="flex flex-wrap items-center gap-5">
          <button type="button" className="min-h-12 px-5 bg-orange text-navy cursor-pointer font-semibold"
            onClick={() => window.location.reload()}>Retry page</button>
          <Link to="/" className="py-3 underline">Back to the exhibition</Link>
        </div>
      </div>
    );
  }
}
