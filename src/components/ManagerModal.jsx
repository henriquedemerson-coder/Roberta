import { useEffect, useRef, useState } from 'react';

const VALID_MANAGER_CARDS = ['1234', 'ADMIN', 'GERENTE'];

export function ManagerModal({ isOpen, onClose, onAuthorize }) {
  const [cardCode, setCardCode] = useState('');
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  const cardInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    cardInputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setError('');
        setCardCode('');
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableElements = Array.from(
        dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const focusIsInsideDialog = dialogRef.current.contains(document.activeElement);

      if (event.shiftKey && (document.activeElement === firstElement || !focusIsInsideDialog)) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && (document.activeElement === lastElement || !focusIsInsideDialog)) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const normalized = cardCode.trim().toUpperCase();

    if (!normalized) {
      setError('Aproxime ou digite o codigo do Cartao de Gerente.');
      return;
    }

    if (!VALID_MANAGER_CARDS.includes(normalized)) {
      setError('Cartao nao autorizado. Utilize o codigo de demonstracao: 1234');
      return;
    }

    setError('');
    setCardCode('');
    onAuthorize();
    onClose();
  }

  function handleCancel() {
    setError('');
    setCardCode('');
    onClose();
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-modal-title"
      ref={dialogRef}
      tabIndex={-1}
    >
      <div className="modal-card">
        <h2 id="manager-modal-title">Autorizacao do Gerente</h2>
        <p className="hint">
          Passe o <strong>Cartao de Admin</strong> para liberar exclusao de itens,
          alteracao de quantidades e cancelamento de compras.
        </p>
        <p className="demo-badge">Codigo do Cartao Admin para teste: 1234</p>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="managerCardInput">Codigo do Cartao de Gerente *</label>
            <input
              id="managerCardInput"
              type="password"
              placeholder="Digite 1234"
              ref={cardInputRef}
              value={cardCode}
              onChange={(e) => setCardCode(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Validar Cartao
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
