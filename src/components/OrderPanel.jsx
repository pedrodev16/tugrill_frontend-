import React, { lazy, Suspense } from 'react';
import { ShoppingBag, Store, Bike, MapPin, MessageCircle } from 'lucide-react';
import { catalog, deliveryFee, money, subtotal, total, unitPrice } from '../lib/order.js';
import { buildWhatsappMessage } from '../lib/whatsappMessage.js';

const DeliveryMap = lazy(() => import('./DeliveryMap.jsx'));
export default function OrderPanel({ cart, changeQuantity, mode, setMode, payment, setPayment, location, setLocation, quote, quoting, quoteError, retryQuote }) {
  const count = cart.reduce((n, i) => n + i.quantity, 0);
  const fee = deliveryFee(location);
  const shipping = mode === 'Delivery' ? (quote?.deliveryFee ?? fee) : 0;
  const amount = quote?.total ?? total(cart, mode, location);
  const whatsappUrl = quote?.whatsapp
    ? `https://api.whatsapp.com/send?phone=${quote.whatsapp}&text=${encodeURIComponent(
      buildWhatsappMessage({ cart, quote, mode, payment, location }))}`
    : null;
  return <div className="order-panel">
    <div className="order-heading"><span className="order-symbol"><ShoppingBag size={21} /></span>
      <h2>Tu pedido</h2><span className="item-count">{count}</span></div>
    <p className="order-subtitle">Aquí empieza algo delicioso.</p>
    <div className="delivery-switch">{['Retiro en local', 'Delivery'].map(m => <button key={m}
      className={mode === m ? 'selected' : ''} aria-pressed={mode === m} onClick={() => setMode(m)}>
      {m === 'Delivery' ? <Bike size={16} /> : <Store size={16} />} {m === 'Delivery' ? m : 'Retiro'}
    </button>)}</div>
    {!cart.length ? <div className="empty-cart"><div className="bag-illustration"><ShoppingBag size={37} /></div>
      <h3>Tu bolsa tiene hambre</h3><p>Agrega tus favoritos de la carta.</p></div>
      : <div className="cart-lines">{cart.map(i => <div className="cart-line" key={i.key}>
        <div className="cart-icon">{i.product.icon}</div><div className="cart-line-detail">
          <h3>{i.product.name}</h3><p>{[i.options.size, ...i.options.sauces, ...i.options.extras, ...i.options.exclusions].filter(Boolean).join(' · ')}</p>
          <div className="cart-line-bottom"><div className="stepper">
            <button onClick={() => changeQuantity(i.key, -1)} aria-label="Quitar uno">−</button><span>{i.quantity}</span>
            <button onClick={() => changeQuantity(i.key, 1)} aria-label="Añadir uno">+</button>
          </div><strong>{money(unitPrice(i.product, i.options) * i.quantity)}</strong></div>
        </div></div>)}</div>}
    {mode === 'Delivery' ? <><Suspense fallback={<p>Cargando mapa…</p>}><DeliveryMap onLocation={setLocation} location={location} /></Suspense>
      {location && <p className="coordinates">Ubicación seleccionada: {location.map(n => n.toFixed(5)).join(', ')}</p>}
      <p className="pending-note">{fee === null ? (location ? 'Fuera de la zona de envío.' : 'Selecciona tu ubicación para calcular el envío.') : `Envío en Calabozo: ${money(fee)}.`}</p></>
      : <div className="pickup-note"><MapPin size={17} />
        <div><strong>Retira en nuestro local</strong>
          <p>{catalog.business.address}</p></div></div>}
    <div className="order-totals">
      <div><span>Subtotal</span>
        <span>{money(quote?.subtotal ?? subtotal(cart))}</span>
      </div>
      <div>
        <span>{mode === 'Delivery' ? 'Costo de delivery' : 'Retiro'}</span>
        <span>{shipping === null ? 'Pendiente' : mode === 'Delivery' ? money(shipping) : 'Gratis'}</span></div>
      <div className="total-line"><strong>Total</strong><strong>{shipping === null ? 'Pendiente' : money(amount)}</strong></div></div>
    <p className="pending-note">{quote?.localTotal != null
      ? `${quote.localTotal.toFixed(2)} ${quote.currency} · Tasa ${quote.rate} por USD`
      : quoting ? 'Calculando conversión…' : 'Conversión pendiente de la tasa del día.'}</p>
    <label className="payment-label" htmlFor="payment">Método de pago</label>
    <select id="payment" className="payment-select" value={payment} onChange={e => setPayment(e.target.value)}>
      {catalog.payments.map(p => <option key={p}>{p}</option>)}</select>
    {whatsappUrl ? <a className="primary-button checkout-button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={18} /> Continuar con WhatsApp</a>
      : <button className="primary-button checkout-button" disabled><MessageCircle size={18} />
        {quoting ? 'Calculando pedido…' : 'Continuar con WhatsApp'}</button>}
    {quoteError && <div role="alert" className="error-text"><p>{quoteError}</p>
      <button className="outline-button" onClick={retryQuote}>Reintentar cálculo</button></div>}
    {mode === 'Delivery' && !location && <p className="checkout-note">Selecciona un punto en el mapa para continuar.</p>}
    <p className="checkout-note">Revisa tu pedido antes de enviarlo</p>
  </div>;

}