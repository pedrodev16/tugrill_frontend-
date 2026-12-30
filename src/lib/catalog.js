export function filterProducts(products, { query, category, course, sort }) {
  const search = query.trim().toLocaleLowerCase();
  const compare = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    popular: (a, b) => b.popularity - a.popularity,
  };

  return products.filter(product =>
    (category === 'Todo' || product.category === category) &&
    (course === 'Todos' || product.course === course) &&
    `${product.name} ${product.description}`.toLocaleLowerCase().includes(search)
  ).sort(compare[sort] ?? compare.popular);
}

export function getCatalogFilters(products) {
  return {
    categories: ['Todo', ...new Set(products.map(product => product.category))],
    courses: ['Todos', ...new Set(products.map(product => product.course))],
  };
}
