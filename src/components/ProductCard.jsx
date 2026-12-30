import React from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { hasOptions, money } from '../lib/order.js';

export function FoodImage({ product }) {
  return product.image
    ? <img src={product.image} alt={product.name} />
    : <span className="food-placeholder" role="img" aria-label={product.name}>{product.icon || '🍽️'}</span>;
}
export default function ProductCard({ product, onAdd, onCustomize }) {
  return <article className="product-card">
    <div className="product-image">
      <FoodImage product={product} />
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <button className="quick-add" onClick={() => onAdd(product)} aria-label={`Añadir ${product.name}`}><Plus size={20} /></button>
    </div>
    <div className="product-info">
      <span className="product-category">{product.category}</span>
      <h3>{product.name}</h3><p>{product.description}</p>
      <div className="product-price"><strong>{money(product.price)}</strong><span>Precio base</span></div>
      <div className="product-actions">
        {hasOptions(product) && <button className="outline-button" onClick={() => onCustomize(product)}><SlidersHorizontal size={13} /> Personalizar</button>}
        <button className="add-button" onClick={() => onAdd(product)}><Plus size={15} /> Añadir</button>
      </div>
    </div>
  </article>;
}
