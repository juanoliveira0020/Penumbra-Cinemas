import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="empty wrap page-loading">
        <h1>Esta cena não carregou</h1>
        <p>Recarregue a página para tentar de novo. Seus ingressos continuam salvos.</p>
        <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
          Recarregar
        </button>
      </div>
    );
  }
}
