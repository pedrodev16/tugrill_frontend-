import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProducts, getCatalogFilters } from '../src/lib/catalog.js';

const products = [
  { name: 'Burger', description: 'Carne', category: 'Parrilla', course: 'Principal', price: 8, popularity: 2 },
  { name: 'Flan', description: 'Caramelo', category: 'Postres', course: 'Postre', price: 4, popularity: 1 },
];
const filters = { query: '', category: 'Todo', course: 'Todos', sort: 'popular' };

test('obtiene filtros y combina búsqueda con categoría', () => {
  assert.deepEqual(getCatalogFilters(products).categories, ['Todo', 'Parrilla', 'Postres']);
  assert.deepEqual(filterProducts(products, { ...filters, query: ' CARAMELO ', category: 'Postres' }), [products[1]]);
  assert.deepEqual(filterProducts(products, { ...filters, query: 'caramelo', course: 'Principal' }), []);
});

test('ordena por precio sin modificar el catálogo', () => {
  assert.deepEqual(filterProducts(products, { ...filters, sort: 'low' }), [products[1], products[0]]);
  assert.equal(products[0].name, 'Burger');
});
