const base = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: { Accept: 'application/json', ...options.headers },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const detail = data?.errors && Object.values(data.errors).flat()[0];
    throw new Error(detail || data?.message || 'No se pudo conectar con el restaurante.');
  }
  return data;
}

export const fetchCatalog = () => request('/catalog');
export function requestQuote(cart, mode, payment, location) {
  return request('/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: cart.map(({ product, quantity, options }) => ({ id: product.id, quantity, ...options })),
      mode, payment, location,
    }),
  });
}
