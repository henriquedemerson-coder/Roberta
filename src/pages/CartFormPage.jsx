import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cartService } from '../services/cartService';
import { StatusAlert } from '../components/StatusAlert';
import { formatBRL } from '../services/currencyService';

export function CartFormPage({ rate }) {
  const [userId, setUserId] = useState('');
  const [items, setItems] = useState([{ id: '', quantity: 1 }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdCart, setCreatedCart] = useState(null);

  function handleItemChange(index, field, value) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function handleAddRow() {
    setItems((prev) => [...prev, { id: '', quantity: 1 }]);
  }

  function handleRemoveRow(index) {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function validateForm() {
    if (!userId || Number(userId) < 1) {
      return 'Informe um ID de usuário válido (maior que 0).';
    }
    for (let i = 0; i < items.length; i++) {
      if (!items[i].id || Number(items[i].id) < 1) {
        return `Informe um ID de produto válido na linha ${i + 1} (ex: 1 a 194).`;
      }
      if (!items[i].quantity || Number(items[i].quantity) < 1) {
        return `A quantidade na linha ${i + 1} deve ser pelo menos 1.`;
      }
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCreatedCart(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await cartService.create(userId, items);
      setCreatedCart(response);
      setUserId('');
      setItems([{ id: '', quantity: 1 }]);
    } catch (err) {
      setError(`Erro ao registrar compra: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="form-title">
      <div className="detail-top">
        <Link to="/" className="btn btn-secondary">
          ← Voltar para caixas
        </Link>
      </div>

      <div className="page-header">
        <h1 id="form-title">Abrir Nova Compra (POST)</h1>
        <p>Informe o codigo do cliente e os produtos passados no leitor.</p>
      </div>

      <StatusAlert type="error" message={error} onClose={() => setError('')} />

      <form className="panel-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="userIdInput">ID do Cliente *</label>
          <input
            id="userIdInput"
            type="number"
            min="1"
            placeholder="Ex: 1"
            required
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
        </div>

        <fieldset className="items-fieldset">
          <legend>Itens Passados no Caixa</legend>

          {items.map((item, index) => (
            <div key={index} className="inline-fields item-row">
              <div className="form-group">
                <label htmlFor={`prod-id-${index}`}>Codigo do Produto #{index + 1} *</label>
                <input
                  id={`prod-id-${index}`}
                  type="number"
                  min="1"
                  placeholder="Ex: 144"
                  required
                  value={item.id}
                  onChange={(e) => handleItemChange(index, 'id', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor={`prod-qty-${index}`}>Quantidade *</label>
                <input
                  id={`prod-qty-${index}`}
                  type="number"
                  min="1"
                  required
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                />
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleRemoveRow(index)}
                  aria-label={`Remover linha de produto ${index + 1}`}
                >
                  Remover
                </button>
              )}
            </div>
          ))}

          <button type="button" className="btn btn-secondary" onClick={handleAddRow}>
            + Bipar Outro Produto
          </button>
        </fieldset>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Registrando...' : 'Finalizar Abertura do Carrinho'}
          </button>
        </div>
      </form>

      {/* Exibição do resultado retornado pelo POST */}
      {createdCart && (
        <div className="result-box" role="status" aria-live="polite">
          <h2>Carrinho Aberto com Sucesso!</h2>
          <p>
            <strong>Carrinho:</strong> #{createdCart.id} | <strong>Cliente:</strong> #
            {createdCart.userId} | <strong>Total em Real:</strong>{' '}
            {formatBRL(createdCart.discountedTotal, rate)}
          </p>
          <ul>
            {createdCart.products.map((prod) => (
              <li key={prod.id}>
                {prod.title} — {prod.quantity}x ({formatBRL(prod.price, rate)})
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}