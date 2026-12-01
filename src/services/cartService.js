import { translateCartResponse, translateText } from './translateService';

const BASE_URL = 'https://dummyjson.com/carts';
const STORAGE_KEYS = {
  CREATED: 'dummycarts_created',
  UPDATED: 'dummycarts_updated',
  DELETED: 'dummycarts_deleted',
};

function readStorage(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora falhas de armazenamento
  }
}

async function translateCarts(carts) {
  return Promise.all(carts.map((cart) => translateCartResponse(cart)));
}

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    const rawMessage = data.message || `Erro na requisição (Status ${response.status})`;
    const translatedError = await translateText(rawMessage);
    throw new Error(translatedError);
  }
  return data;
}

export const cartService = {
  async getAll({ limit = 12, skip = 0, sortBy = 'id', order = 'asc' } = {}) {
    const response = await fetch(
      `${BASE_URL}?limit=${limit}&skip=${skip}&sortBy=${sortBy}&order=${order}`
    );
    const data = await handleResponse(response);

    const created = readStorage(STORAGE_KEYS.CREATED, []);
    const updated = readStorage(STORAGE_KEYS.UPDATED, {});
    const deleted = readStorage(STORAGE_KEYS.DELETED, []);

    const serverCarts = (data.carts || [])
      .filter((cart) => !deleted.includes(Number(cart.id)))
      .map((cart) => updated[cart.id] || cart);

    const activeCreated = created.filter((cart) => !deleted.includes(Number(cart.id)));
    const carts = await translateCarts([...activeCreated, ...serverCarts]);

    return {
      ...data,
      carts,
    };
  },

  async getById(id) {
    const numericId = Number(id);
    const updated = readStorage(STORAGE_KEYS.UPDATED, {});
    if (updated[numericId]) return translateCartResponse(updated[numericId]);

    const created = readStorage(STORAGE_KEYS.CREATED, []);
    const localCart = created.find((c) => Number(c.id) === numericId);
    if (localCart) return translateCartResponse(localCart);

    const response = await fetch(`${BASE_URL}/${id}`);
    const cart = await handleResponse(response);
    return translateCartResponse(cart);
  },

  async getByUser(userId) {
    const response = await fetch(`${BASE_URL}/user/${userId}`);
    const data = await handleResponse(response);

    const created = readStorage(STORAGE_KEYS.CREATED, []);
    const updated = readStorage(STORAGE_KEYS.UPDATED, {});
    const deleted = readStorage(STORAGE_KEYS.DELETED, []);

    const serverCarts = (data.carts || [])
      .filter((cart) => !deleted.includes(Number(cart.id)))
      .map((cart) => updated[cart.id] || cart);

    const userCreatedCarts = created.filter(
      (cart) =>
        Number(cart.userId) === Number(userId) && !deleted.includes(Number(cart.id))
    );
    const carts = await translateCarts([...userCreatedCarts, ...serverCarts]);

    return {
      ...data,
      carts,
    };
  },

  async create(userId, products) {
    const response = await fetch(`${BASE_URL}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: Number(userId),
        products: products.map((p) => ({
          id: Number(p.id),
          quantity: Number(p.quantity),
        })),
      }),
    });
    const createdCart = await handleResponse(response);
    const translatedCart = await translateCartResponse(createdCart);

    const createdList = readStorage(STORAGE_KEYS.CREATED, []);
    const maxId = createdList.reduce(
      (max, item) => Math.max(max, Number(item.id)),
      Number(translatedCart.id) - 1
    );

    const normalizedCart = {
      ...translatedCart,
      id: maxId + 1,
      totalProducts: translatedCart.totalProducts ?? translatedCart.products?.length ?? 0,
      totalQuantity:
        translatedCart.totalQuantity ??
        (translatedCart.products || []).reduce((acc, p) => acc + Number(p.quantity || 0), 0),
      total: Number(translatedCart.total ?? 0),
      discountedTotal: Number(
        translatedCart.discountedTotal ?? translatedCart.discountedPrice ?? translatedCart.total ?? 0
      ),
    };

    writeStorage(STORAGE_KEYS.CREATED, [normalizedCart, ...createdList]);
    return normalizedCart;
  },

  async updateProducts(cartId, products) {
    const numericId = Number(cartId);
    const createdList = readStorage(STORAGE_KEYS.CREATED, []);
    const localCreated = createdList.find((c) => Number(c.id) === numericId);
    const targetEndpointId = localCreated ? 1 : numericId;

    const response = await fetch(`${BASE_URL}/${targetEndpointId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merge: false,
        products: products.map((p) => ({
          id: Number(p.id),
          quantity: Number(p.quantity),
        })),
      }),
    });
    const updatedCart = await handleResponse(response);
    const translatedCart = await translateCartResponse(updatedCart);

    const finalCart = {
      ...translatedCart,
      id: numericId,
      userId: localCreated ? localCreated.userId : translatedCart.userId,
    };

    if (localCreated) {
      const nextCreated = createdList.map((c) =>
        Number(c.id) === numericId ? finalCart : c
      );
      writeStorage(STORAGE_KEYS.CREATED, nextCreated);
    } else {
      const updatedMap = readStorage(STORAGE_KEYS.UPDATED, {});
      updatedMap[numericId] = finalCart;
      writeStorage(STORAGE_KEYS.UPDATED, updatedMap);
    }

    return finalCart;
  },

  async remove(cartId) {
    const numericId = Number(cartId);
    const createdList = readStorage(STORAGE_KEYS.CREATED, []);
    const isLocalOnly = createdList.some((c) => Number(c.id) === numericId);

    let result;
    if (isLocalOnly) {
      result = {
        id: numericId,
        isDeleted: true,
        deletedOn: new Date().toISOString(),
      };
    } else {
      const response = await fetch(`${BASE_URL}/${numericId}`, {
        method: 'DELETE',
      });
      result = await handleResponse(response);
    }

    const deletedList = readStorage(STORAGE_KEYS.DELETED, []);
    if (!deletedList.includes(numericId)) {
      writeStorage(STORAGE_KEYS.DELETED, [...deletedList, numericId]);
    }

    writeStorage(
      STORAGE_KEYS.CREATED,
      createdList.filter((c) => Number(c.id) !== numericId)
    );

    return result;
  },
};