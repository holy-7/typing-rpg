import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state: { hasError: boolean; error: Error | null } = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    const { hasError, error } = this.state;
    if (hasError) {
      return (
        <div style={{ padding: 40, textAlign: 'center', color: '#e74c3c' }}>
          <h1>Something went wrong</h1>
          <p>{error?.message}</p>
          <button
            style={{ marginTop: 20, fontFamily: '"Press Start 2P"', padding: '10px 20px' }}
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
