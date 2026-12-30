import { useState } from 'react';
import { addItem, defaultOptions } from '../lib/order.js';

export function useCart() {
  const [cart, setCart] = useState([]);
  const [notice, setNotice] = useState({ message: '', revision: 0 });

  function add(product, options = defaultOptions(product), quantity = 1) {
    setCart(current => addItem(current, product, options, quantity));
    setNotice(current => ({ message: `${product.name} añadido al pedido`, revision: current.revision + 1 }));
  }

  function changeQuantity(key, delta) {
    setCart(current => current.map(item => item.key === key
      ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0));
  }

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  return { cart, count, add, changeQuantity, notice };
}
