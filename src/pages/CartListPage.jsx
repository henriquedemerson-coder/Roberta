import { useEffect, useState } from 'react';
import { cartService } from '../services/cartService';
import { CartCard } from '../components/CartCard';
import { StatusAlert } from '../components/StatusAlert';

export function CartListPage({ rate, isManager, onRequestManager }) {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Estados de filtro e ordenação
  const [userIdFilter, setUserIdFilter] = useState('');
  const [activeUserId, setActiveUserId] = useState('');
  const [order, setOrder] = useState('asc');

  useEffect(() => {
    let isMounted = true;

    async function fetchCarts() {
      setLoading(true);
      setError('');
      try {
        const data = activeUserId
          ? await cartService.getByUser(activeUserId)
          : await cartService.getAll({ limit: 12, sortBy: 'total', order });

        if (isMounted) {
          setCarts(data.carts || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
          setCarts([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchCarts();
    return () => {
      isMounted = false;
    };
  }, [activeUserId, order]);

  function handleFilterSubmit(e) {
    e.preventDefault();
    setSuccess('');
    setActiveUserId(userIdFilter.trim());
  }

  function handleClearFilter() {
    setUserIdFilter('');
    setActiveUserId('');
    setSuccess('');
  }

  async function handleDelete(cartId) {
    if (!isManager) {
      onRequestManager();
      return;
    }

    const confirmed = window.confirm(
      `[MODO GERENTE] Confirma o cancelamento completo do carrinho #${cartId}?`
    );
    if (!confirmed) return;

    setError('');
    setSuccess('');
    try {
      const deletedCart = await cartService.remove(cartId);
      setCarts((prev) => prev.filter((item) => item.id !== cartId));
      setSuccess(
        `Compra #${deletedCart.id} cancelada pelo gerente com sucesso!`
      );
    } catch (err) {
      setError(`Falha ao excluir: ${err.message}`);
    }
  }

  return (
    <section aria-labelledby="page-title">
      <div className="page-header">
        <h1 id="page-title">Frente de Caixa — Carrinhos Ativos</h1>
        <p>
          Valores convertidos automaticamente para Real (BRL). Cancelamentos e remocoes exigem
          o <strong>Cartao de Gerente</strong>.
        </p>
      </div>

      {/* Barra de Filtro e Ordenação */}
      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <div className="form-group">
          <label htmlFor="userIdFilter">Buscar por ID do Cliente</label>
          <input
            id="userIdFilter"
            type="number"
            min="1"
            placeholder="Ex: 5"
            value={userIdFilter}
            onChange={(e) => setUserIdFilter(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="orderSelect">Ordenar por Valor (R$)</label>
          <select
            id="orderSelect"
            value={order}
            disabled={Boolean(activeUserId)}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="asc">Menor Valor</option>
            <option value="desc">Maior Valor</option>
          </select>
        </div>

        <div className="filter-actions">
          <button type="submit" className="btn btn-primary">
            Buscar
          </button>
          {activeUserId && (
            <button type="button" className="btn btn-secondary" onClick={handleClearFilter}>
              Limpar Filtro
            </button>
          )}
        </div>
      </form>

      <StatusAlert type="error" message={error} onClose={() => setError('')} />
      <StatusAlert type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <p className="loading-text" role="status">
          Carregando carrinhos...
        </p>
      ) : carts.length === 0 && !error ? (
        <p className="empty-text">Nenhum carrinho encontrado para este cliente.</p>
      ) : (
        <div className="cards-grid">
          {carts.map((cart) => (
            <CartCard
              key={cart.id}
              cart={cart}
              rate={rate}
              isManager={isManager}
              onDelete={handleDelete}
              onRequestManager={onRequestManager}
            />
          ))}
        </div>
      )}
    </section>
  );
}