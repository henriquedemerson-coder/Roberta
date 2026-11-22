import { Link } from 'react-router-dom';
import { formatBRL } from '../services/currencyService';

export function CartCard({ cart, rate, isManager, onDelete, onRequestManager }) {
  return (
    <article className="card">
      <div className="card-header">
        <h2>Carrinho #{cart.id}</h2>
        <span className="badge">Cliente #{cart.userId}</span>
      </div>

      <dl className="card-metrics">
        <div>
          <dt>Itens distintos</dt>
          <dd>{cart.totalProducts}</dd>
        </div>
        <div>
          <dt>Qtd. volumes</dt>
          <dd>{cart.totalQuantity}</dd>
        </div>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatBRL(cart.total, rate)}</dd>
        </div>
        <div>
          <dt>Total c/ Desconto</dt>
          <dd className="highlight">{formatBRL(cart.discountedTotal, rate)}</dd>
        </div>
      </dl>

      <div className="card-actions">
        <Link to={`/carts/${cart.id}`} className="btn btn-secondary">
          Abrir Caixa
        </Link>
        {isManager ? (
          <button type="button" className="btn btn-danger" onClick={() => onDelete(cart.id)}>
            Cancelar Compra
          </button>
        ) : (
          <button type="button" className="btn btn-locked" onClick={onRequestManager}>
            Cancelar (Gerente)
          </button>
        )}
      </div>
    </article>
  );
}