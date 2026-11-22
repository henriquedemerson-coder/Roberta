export function StatusAlert({ type, message, onClose }) {
  if (!message) return null;

  return (
    <div
      className={`alert alert-${type}`}
      role={type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Fechar mensagem"
        >
          ×
        </button>
      )}
    </div>
  );
}