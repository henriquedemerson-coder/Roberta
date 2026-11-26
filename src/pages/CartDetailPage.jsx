import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cartService } from '../services/cartService';
import { formatBRL } from '../services/currencyService';
import { StatusAlert } from '../components/StatusAlert';

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><rect width='48' height='48' rx='6' fill='%23e5e7eb'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='10' fill='%236b7280'>Sem foto</text></svg>";

export function CartDetailPage({ rate, isManager, onRequestManager }) {
  const { id } = useParams();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      setError('');
      try {
        setCart(await cartService.getById(id));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  async function handleAddProduct(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const newProdId = Number(productId);
    const newProdQty = Number(quantity);
    if (!productId || newProdId < 1 || newProdQty < 1) {
      setError('Informe um codigo de produto valido (1 a 194) e quantidade maior que zero.');
      return;
    }

    setUpdating(true);
    try {
      const currentProducts = Array.isArray(cart?.products) ? cart.products : [];
      const existingIndex = currentProducts.findIndex((p) => Number(p.id) === newProdId);
      const mergedProducts = existingIndex >= 0
        ? currentProducts.map((item, index) =>
            index === existingIndex
              ? { id: item.id, quantity: Number(item.quantity) + newProdQty }
              : { id: item.id, quantity: item.quantity }
          )
        : [
            ...currentProducts.map((item) => ({ id: item.id, quantity: item.quantity })),
            { id: newProdId, quantity: newProdQty },
          ];

      const updatedCart = await cartService.updateProducts(id, mergedProducts);
      const finalTotal = updatedCart.discountedTotal ?? updatedCart.discountedPrice ?? updatedCart.total ?? 0;
      setCart(updatedCart);
      setProductId('');
      setQuantity(1);
      setSuccess(`Produto registrado! Novo total da compra: ${formatBRL(finalTotal, rate)}.`);
    } catch (err) {
      setError(`Erro ao registrar produto: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  }

  async function handleChangeItemQty(targetProductId, delta) {
    if (!isManager) {
      onRequestManager();
      return;
    }

    const currentProducts = Array.isArray(cart?.products) ? cart.products : [];
    const targetItem = currentProducts.find((p) => Number(p.id) === Number(targetProductId));
    if (!targetItem) return;

    const nextQty = Number(targetItem.quantity) + delta;
    if (nextQty < 1) {
      handleRemoveProduct(targetProductId, targetItem.title);
      return;
    }

    const updatedList = currentProducts.map((item) =>
      Number(item.id) === Number(targetProductId)
        ? { id: item.id, quantity: nextQty }
        : { id: item.id, quantity: item.quantity }
    );

    setUpdating(true);
    setError('');
    setSuccess('');
    try {
      const updatedCart = await cartService.updateProducts(id, updatedList);
      setCart(updatedCart);
      setSuccess(`[GERENTE] Quantidade de "${targetItem.title}" alterada para ${nextQty}.`);
    } catch (err) {
      setError(`Erro ao alterar quantidade: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  }

  async function handleRemoveProduct(productIdToRemove, productTitle) {
    if (!isManager) {
      onRequestManager();
      return;
    }

    setError('');
    setSuccess('');
    const currentProducts = Array.isArray(cart?.products) ? cart.products : [];
    if (currentProducts.length <= 1) {
      setError('O carrinho precisa ter pelo menos 1 item. Para cancelar a compra inteira, use a tela de Caixas.');
      return;
    }

    const remainingProducts = currentProducts
      .filter((item) => Number(item.id) !== Number(productIdToRemove))
      .map((item) => ({ id: item.id, quantity: item.quantity }));

    setUpdating(true);
    try {
      const updatedCart = await cartService.updateProducts(id, remainingProducts);
      const finalTotal = updatedCart.discountedTotal ?? updatedCart.discountedPrice ?? updatedCart.total ?? 0;
      setCart(updatedCart);
      setSuccess(
        `[GERENTE] Item "${productTitle || `#${productIdToRemove}`}" estornado! Novo total: ${formatBRL(finalTotal, rate)}.`
      );
    } catch (err) {
      setError(`Erro ao estornar item: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <p className="loading-text" role="status">Carregando cupom do carrinho #{id}...</p>;
  }

  const productsList = Array.isArray(cart?.products) ? cart.products : [];
  const cartFinalTotal = cart?.discountedTotal ?? cart?.discountedPrice ?? cart?.total ?? 0;

  return (
    <section aria-labelledby="detail-title">
      <div className="detail-top">
        <Link to="/" className="btn btn-secondary">← Voltar para caixas</Link>
      </div>

      <StatusAlert type="error" message={error} onClose={() => setError('')} />
      <StatusAlert type="success" message={success} onClose={() => setSuccess('')} />

      {!isManager && (
        <div className="manager-notice" role="region" aria-label="Aviso de permissao">
          <span>
            Modo Operador: Para <strong>alterar quantidades</strong> ou <strong>estornar itens</strong>,
            solicite o Cartao de Gerente.
          </span>
          <button type="button" className="btn btn-manager btn-sm" onClick={onRequestManager}>
            Passar Cartao Admin
          </button>
        </div>
      )}

      {cart && (
        <>
          <div className="page-header">
            <h1 id="detail-title">Cupom do Carrinho #{cart.id}</h1>
            <p>
              Cliente ID: <strong>{cart.userId}</strong> | Total de volumes:{' '}
              <strong>{cart.totalQuantity ?? productsList.length}</strong>
            </p>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Cod.</th>
                  <th>Imagem</th>
                  <th>Produto</th>
                  <th>Preco Unit. (R$)</th>
                  <th>Qtd.</th>
                  <th>Desconto</th>
                  <th>Subtotal (R$)</th>
                  <th>Controle Gerencial</th>
                </tr>
              </thead>
              <tbody>
                {productsList.map((prod, index) => {
                  const itemSubtotal = prod.discountedTotal ?? prod.discountedPrice ?? prod.total ?? 0;
                  const productTitle = prod.title || `Produto #${prod.id}`;
                  return (
                    <tr key={`${prod.id}-${index}`}>
                      <td>{prod.id}</td>
                      <td>
                        <img
                          src={prod.thumbnail || FALLBACK_IMAGE}
                          alt={productTitle}
                          className="product-thumb"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                      </td>
                      <td>{productTitle}</td>
                      <td>{formatBRL(prod.price, rate)}</td>
                      <td>
                        <div className="qty-controls">
                          {isManager && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-xs"
                              disabled={updating}
                              onClick={() => handleChangeItemQty(prod.id, -1)}
                            >
                              -
                            </button>
                          )}
                          <span>{prod.quantity ?? 1}</span>
                          {isManager && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-xs"
                              disabled={updating}
                              onClick={() => handleChangeItemQty(prod.id, 1)}
                            >
                              +
                            </button>
                          )}
                        </div>
                      </td>
                      <td>{prod.discountPercentage ?? 0}%</td>
                      <td><strong>{formatBRL(itemSubtotal, rate)}</strong></td>
                      <td>
                        {isManager ? (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={updating}
                            onClick={() => handleRemoveProduct(prod.id, prod.title)}
                          >
                            Estornar Item
                          </button>
                        ) : (
                          <button type="button" className="btn btn-locked btn-sm" onClick={onRequestManager}>
                            Chamar Gerente
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="6">Total a Pagar (com descontos)</td>
                  <td colSpan="2"><strong className="total-brl">{formatBRL(cartFinalTotal, rate)}</strong></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <form className="panel-form" onSubmit={handleAddProduct} noValidate>
            <h2>Registrar Produto no Carrinho (Operacao PUT)</h2>
            <p className="hint">Bipe ou digite o codigo do produto para adiciona-lo a compra atual.</p>
            <div className="inline-fields">
              <div className="form-group">
                <label htmlFor="putProductId">Codigo do Produto (1 a 194)</label>
                <input
                  id="putProductId"
                  type="number"
                  min="1"
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="putQuantity">Quantidade</label>
                <input
                  id="putQuantity"
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={updating}>
                {updating ? 'Registrando...' : 'Adicionar Produto'}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}