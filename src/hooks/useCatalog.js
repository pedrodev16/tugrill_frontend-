import { useMemo, useState } from 'react';
import { filterProducts, getCatalogFilters } from '../lib/catalog.js';

export function useCatalog(products) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todo');
  const [course, setCourse] = useState('Todos');
  const [sort, setSort] = useState('popular');
  const { categories, courses } = useMemo(() => getCatalogFilters(products), [products]);
  const shown = useMemo(() => filterProducts(products, { query, category, course, sort }),
    [products, query, category, course, sort]);

  function resetFilters() {
    setQuery('');
    setCategory('Todo');
    setCourse('Todos');
  }

  return { query, setQuery, category, setCategory, course, setCourse, sort, setSort,
    categories, courses, shown, resetFilters };
}
