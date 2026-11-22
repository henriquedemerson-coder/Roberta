const AWESOME_API_URL = 'https://economia.awesomeapi.com.br/json/last/USD-BRL';
const RATE_STORAGE_KEY = 'supercart_usd_brl_rate';
const FALLBACK_RATE = 5.5;

export async function getUsdToBrlRate() {
  try {
    const cached = sessionStorage.getItem(RATE_STORAGE_KEY);
    if (cached) {
      const parsed = Number(cached);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
  } catch {
    // Storage indisponivel
  }

  try {
    const response = await fetch(AWESOME_API_URL);
    if (!response.ok) {
      throw new Error(`Erro HTTP ${response.status} na AwesomeAPI`);
    }

    const data = await response.json();
    const bid = Number(data?.USDBRL?.bid);

    if (Number.isFinite(bid) && bid > 0) {
      try {
        sessionStorage.setItem(RATE_STORAGE_KEY, String(bid));
      } catch {
        // Storage indisponivel
      }
      return bid;
    }
  } catch (err) {
    console.warn('Falha ao obter cotacao na AwesomeAPI, usando taxa padrao:', err.message);
  }

  return FALLBACK_RATE;
}

export function formatBRL(usdValue, rate = FALLBACK_RATE) {
  const numericUsd = Number(usdValue);
  const numericRate = Number(rate) || FALLBACK_RATE;
  const brlValue = Number.isFinite(numericUsd) ? numericUsd * numericRate : 0;

  return brlValue.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
