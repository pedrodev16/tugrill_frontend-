import React, { useState } from 'react';
import Modal from './Modal.jsx';
import { FoodImage } from './ProductCard.jsx';
import { defaultOptions, money, productOptions, unitPrice } from '../lib/order.js';

export default function Customize({ product, onClose, onAdd }) {
  const [options, setOptions] = useState(() => defaultOptions(product));
  const [quantity, setQuantity] = useState(1);
  const sizes = productOptions(product, 'sizes');
  const exclusions = productOptions(product, 'exclusions');
  function toggle(field, name) {
    setOptions(old => ({ ...old, [field]: old[field].includes(name)
      ? old[field].filter(n => n !== name) : [...old[field], name] }));
  }
  return <Modal title={product.name} onClose={onClose} className="customize-dialog">
    <div className="customize-header"><div className="customize-image"><FoodImage product={product} /></div>
      <div><span className="small-eyebrow">A TU MANERA</span><h2>{product.name}</h2></div>
    </div>
    <div className="customize-body">
      {!!sizes.length && <><h3>Tamaño</h3>
      <div className="size-options">{sizes.map(s => <label key={s.name} className={options.size === s.name ? 'selected' : ''}>
        <input type="radio" name="size" checked={options.size === s.name} onChange={() => setOptions(o => ({ ...o, size: s.name }))} />
        <strong>{s.name}</strong><span>{s.price ? '+' + money(s.price) : 'Sin recargo'}</span>
      </label>)}</div></>}
      {['sauces', 'extras'].filter(field => productOptions(product, field).length).map(field => <React.Fragment key={field}>
        <h3>{field === 'sauces' ? 'Salsas' : 'Extras'}</h3>
        <div className="option-grid">{productOptions(product, field).map(e => <label key={e.name}><input type="checkbox" checked={options[field].includes(e.name)}
            onChange={() => toggle(field, e.name)} />{e.name}<small>+{money(e.price)}</small></label>)}</div>
      </React.Fragment>)}
      {!!exclusions.length && <><h3>¿Algo que prefieras quitar?</h3>
      <div className="exclusions">{exclusions.map(e => <label key={e}><input type="checkbox"
        checked={options.exclusions.includes(e)} onChange={() => toggle('exclusions', e)} />{e}</label>)}</div></>}
    </div>
    <div className="customize-footer">
      <div className="stepper"><button disabled={quantity === 1} onClick={() => setQuantity(q => q - 1)} aria-label="Reducir cantidad">−</button>
        <span>{quantity}</span><button onClick={() => setQuantity(q => q + 1)} aria-label="Aumentar cantidad">+</button></div>
      <button className="primary-button" onClick={() => { onAdd(product, options, quantity); onClose(); }}>
        Añadir al pedido <strong>{money(unitPrice(product, options) * quantity)}</strong>
      </button>
    </div>
  </Modal>;
}
