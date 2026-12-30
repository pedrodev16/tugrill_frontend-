import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, defaultOptions, unitPrice, addItem, subtotal, total, ticket, productOptions, hasOptions } from '../src/lib/order.js';

test('el catálogo tiene identificadores únicos y precios válidos', () => {
  assert.equal(new Set(catalog.products.map(p => p.id)).size, catalog.products.length);
  assert.ok(catalog.products.every(p => Number.isFinite(p.price) && p.price >= 0));
  assert.ok(catalog.sizes.length && catalog.payments.length);
});
test('calcula tamaño, salsas y extras', () => {
  const options = { ...defaultOptions(), size: 'Grande', sauces: ['BBQ'], extras: ['Extra queso'] };
  assert.equal(unitPrice(catalog.products[0], options), 12.5);
});
test('agrupa opciones equivalentes y calcula delivery', () => {
  const product = catalog.products[0];
  const a = { ...defaultOptions(), sauces: ['BBQ', 'Ajo'] };
  const b = { ...defaultOptions(), sauces: ['Ajo', 'BBQ'] };
  const cart = addItem(addItem([], product, a, 1), product, b, 2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 3);
  assert.equal(subtotal(cart), 28.5);
  assert.equal(total(cart, 'Delivery'), 30);
  assert.equal(total(cart, 'Retiro en local'), 28.5);
});
test('el mensaje incluye ubicación solo en delivery', () => {
  const cart = addItem([], catalog.products[0], defaultOptions(), 1);
  assert.match(ticket(cart, 'Efectivo', 'Delivery', [8.9, -67.4]), /maps\?q=8.9,-67.4/);
  assert.doesNotMatch(ticket(cart, 'Efectivo', 'Retiro en local', [8.9, -67.4]), /maps\?q=/);
});
test('solo ofrece opciones asignadas al producto', () => {
  const drink = { optionGroups: { sizes: [], sauces: [], extras: [], exclusions: [] } };
  const burger = { optionGroups: { sizes: ['Mediano'], sauces: ['BBQ'], extras: [], exclusions: [] } };
  assert.equal(hasOptions(drink), false);
  assert.equal(defaultOptions(drink).size, null);
  assert.equal(defaultOptions(burger).size, 'Mediano');
  assert.deepEqual(productOptions(burger, 'sauces').map(option => option.name), ['BBQ']);
});
