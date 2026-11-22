import { useState } from 'react';

const VALID_MANAGER_CARDS = ['1234', 'ADMIN', 'GERENTE'];

export function ManagerModal({ isOpen, onClose, onAuthorize }) {
  const [cardCode, setCardCode] = useState('');
  const [error, setError] = useState('');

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
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="manager-modal-title">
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
              autoFocus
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
