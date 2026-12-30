import initialCatalog from '../data/menu.json' with { type: 'json' };

export let catalog = initialCatalog;
export function setCatalog(nextCatalog) {
  catalog = nextCatalog;
}
export function productOptions(product, group) {
  const available = catalog[group] ?? [];
  if (!product) return available;
  const names = product.optionGroups?.[group] ?? [];
  return available.filter(option => names.includes(typeof option === 'string' ? option : option.name));
}
export function hasOptions(product) {
  return ['sizes', 'sauces', 'extras', 'exclusions'].some(group => productOptions(product, group).length);
}
export const defaultOptions = product => ({
  size: productOptions(product, 'sizes')[0]?.name ?? null, sauces: [], extras: [], exclusions: [],
});
export const money = n => `$${n.toFixed(2)}`;
const round = n => Math.round(n * 100) / 100;
export function unitPrice(product, options) {
  return round(product.price + (catalog.sizes.find(s => s.name === options.size)?.price ?? 0)
    + catalog.sauces.filter(s => options.sauces.includes(s.name)).reduce((n, s) => n + s.price, 0)
    + catalog.extras.filter(s => options.extras.includes(s.name)).reduce((n, s) => n + s.price, 0));
}
export const subtotal = cart => round(cart.reduce((n, item) => n + unitPrice(item.product, item.options) * item.quantity, 0));
export function deliveryFee(location) {
  const zones = catalog.deliveryZones ?? [];
  if (!zones.length) return Number(catalog.business.deliveryFee);
  if (!location) return null;
  const [lat, lng] = catalog.business.coordinates;
  const radians = degrees => degrees * Math.PI / 180;
  const a = Math.sin(radians(location[0] - lat) / 2) ** 2
    + Math.cos(radians(lat)) * Math.cos(radians(location[0])) * Math.sin(radians(location[1] - lng) / 2) ** 2;
  const distance = 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
  return zones.find(zone => distance <= zone.radius)?.fee ?? null;
}
export const total = (cart, mode, location = null) => round(subtotal(cart) + (mode === 'Delivery' ? deliveryFee(location) ?? 0 : 0));
export function addItem(cart, product, options, quantity) {
  const normalized = { size: options.size, ...Object.fromEntries(['sauces', 'extras', 'exclusions'].map(k => [k, [...options[k]].sort()])) };
  const key = product.id + JSON.stringify(normalized);
  return cart.some(i => i.key === key)
    ? cart.map(i => i.key === key ? { ...i, quantity: i.quantity + quantity } : i)
    : [...cart, { key, product, options: normalized, quantity }];
}
export function ticket(cart, payment, mode, location) {
  return ['🍔 *Pedido tugrill*', '', ...cart.map(i => `${i.quantity} × ${i.product.name} — ${money(unitPrice(i.product, i.options) * i.quantity)}\n  ${[i.options.size, ...i.options.sauces, ...i.options.extras, ...i.options.exclusions].join(', ')}`), '',
    `Modalidad: ${mode}`, `Pago: ${payment}`, `Subtotal: ${money(subtotal(cart))}`,
    mode === 'Delivery' ? `Envío: ${money(catalog.business.deliveryFee)}` : '', `Total: ${money(total(cart, mode))}`,
    mode === 'Delivery' && location ? `Ubicación: https://www.google.com/maps?q=${location[0]},${location[1]}` : '',
    'Por favor, confirma disponibilidad antes de preparar el pedido.'].filter(Boolean).join('\n');
}

