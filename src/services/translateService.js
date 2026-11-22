const LIBRE_TRANSLATE_URL = 'https://pt.libretranslate.com/translate';
const API_KEY = '';

const translationCache = new Map();

export async function translateText(text) {
  if (!text || typeof text !== 'string') return text;

  const cleanText = text.trim();
  if (!cleanText) return text;

  if (translationCache.has(cleanText)) {
    return translationCache.get(cleanText);
  }

  // 1ª tentativa: API LibreTranslate
  try {
    const res = await fetch(LIBRE_TRANSLATE_URL, {
      method: 'POST',
      body: JSON.stringify({
        q: cleanText,
        source: 'auto',
        target: 'pt',
        format: 'text',
        alternatives: 3,
        api_key: API_KEY,
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await res.json();

    if (res.ok && data.translatedText) {
      translationCache.set(cleanText, data.translatedText);
      return data.translatedText;
    }
  } catch (err) {
    console.warn('LibreTranslate indisponível:', err.message);
  }

  // 2ª tentativa: Fallback gratuito sem chave (MyMemory)
  try {
    const fallbackUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      cleanText
    )}&langpair=en|pt-BR`;

    const fallbackRes = await fetch(fallbackUrl);
    const fallbackData = await fallbackRes.json();

    const translated = fallbackData?.responseData?.translatedText;
    if (translated && typeof translated === 'string') {
      translationCache.set(cleanText, translated);
      return translated;
    }
  } catch (err) {
    console.warn('Fallback de tradução indisponível:', err.message);
  }

  return text;
}

export async function translateCartResponse(cart) {
  if (!cart || !Array.isArray(cart.products)) return cart;

  const translatedProducts = await Promise.all(
    cart.products.map(async (product) => ({
      ...product,
      title: await translateText(product.title),
    }))
  );

  return {
    ...cart,
    products: translatedProducts,
  };
}

// Aliases de compatibilidade caso outro arquivo use os nomes anteriores
export const translateToPortuguese = translateText;
export const translateCartProducts = translateCartResponse;