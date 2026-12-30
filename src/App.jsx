import React, { useEffect, useState } from 'react';
import { Flame, ShoppingBag, MapPin, ArrowRight, Bike, Utensils, SlidersHorizontal, MessageCircle, Search } from 'lucide-react';
import ProductCard from './components/ProductCard.jsx';
import Customize from './components/Customize.jsx';
import OrderPanel from './components/OrderPanel.jsx';
import Modal from './components/Modal.jsx';
import { catalog, setCatalog, total, money } from './lib/order.js';
import { fetchCatalog } from './lib/api.js';
import { useCatalog } from './hooks/useCatalog.js';
import { useCart } from './hooks/useCart.js';
import { useOrderQuote } from './hooks/useOrderQuote.js';

export default function App() {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [, refreshView] = useState(0);
  useEffect(() => {
    let cancelled = false;
    fetchCatalog().then(data => {
      if (!cancelled) { setCatalog(data); setStatus('ready'); }
    }).catch(error => {
      if (!cancelled) { setError(error.message); setStatus('error'); }
    });
    return () => { cancelled = true; };
  }, [attempt]);
  useEffect(() => {
    if (status !== 'ready') return;
    let cancelled = false;
    const timer = setInterval(() => {
      fetchCatalog().then(data => { if (!cancelled) { setCatalog(data); refreshView(n => n + 1); } }).catch(() => {});
    }, 60000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [status]);
  if (status !== 'ready') return <main className="app-shell" style={{ padding: 32 }}>
    {status === 'loading' ? <p>Cargando la carta…</p> : <><p role="alert">{error}</p>
      <button className="primary-button" onClick={() => { setStatus('loading'); setAttempt(n => n + 1); }}>Reintentar</button></>}
  </main>;
  return <Storefront />;
}

function Storefront() {
  const { cart, count, add, changeQuantity, notice } = useCart();
  const [active, setActive] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mode, setMode] = useState('Retiro en local');
  const [payment, setPayment] = useState(catalog.payments[0]);
  const [location, setLocation] = useState(null);
  const { quote, error: quoteError, loading: quoting, retry: retryQuote } = useOrderQuote(cart, mode, payment, location, catalog);
  const { query, setQuery, category, setCategory, course, setCourse, sort, setSort,
    categories, courses, shown, resetFilters } = useCatalog(catalog.products);

  function openCart() {
    if (window.matchMedia('(max-width: 800px)').matches) setCartOpen(true);
    else document.getElementById('pedido')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const panel = <OrderPanel {...{ cart, changeQuantity, mode, setMode, payment, setPayment, location, setLocation }}
    quote={quote} quoting={quoting} quoteError={quoteError} retryQuote={retryQuote} />;

  return <div className="app-shell">
    <header className="site-header">
      <a className="brand" href="#"><Flame size={31} fill="currentColor" /><span>tu<span>grill</span><i>®</i></span></a>
      <nav aria-label="Navegación principal"><a className="nav-active" href="#carta">Nuestra carta</a><a href="#como-pedir">Cómo pedir</a></nav>
      <div className="header-location"><MapPin size={16} /> Calabozo, Guárico</div>
      <button className="header-cart" onClick={openCart}><ShoppingBag size={17} /> <span>Mi pedido</span><b>{count}</b></button>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span /> HECHO A LA PARRILLA. HECHO PARA TI.</div>
          <h1>El buen sabor.<br /><span>A tu manera.</span></h1>
          <p>Elige lo que se te antoja, dale tu toque<br className="desktop-break" /> y déjanos el resto a nosotros.</p>
          <a className="primary-button hero-button" href="#carta">Arma tu pedido <ArrowRight size={18} /></a>
          <div className="hero-benefits"><span><Flame size={16} /> Recién preparado</span><i /><span><Bike size={18} /> Delivery en Calabozo</span></div>
        </div>
        <div className="hero-art"><div className="hero-circle" />
          {catalog.products[0]?.image ? <img src={catalog.products[0].image} alt={catalog.products[0].name} /> : <span className="hero-food" aria-hidden="true">🍔</span>}
          <div className="hero-tag"><Flame size={17} /> 100% sabor a la parrilla</div>
          <span className="hero-spark spark-one">✦</span><span className="hero-spark spark-two">✦</span>
        </div>
      </section>
      {!catalog.open && <p className="demo-notice">El local está cerrado. Puedes enviar una solicitud por WhatsApp para confirmar disponibilidad.</p>}
      {!catalog.rateCurrent && <p className="demo-notice">La tasa del día está pendiente de actualizar. Puedes explorar la carta.</p>}
      <section className="service-strip" id="como-pedir">
        {[[Utensils, 'Elige tus favoritos', 'Algo rico para cada antojo'], [SlidersHorizontal, 'Hazlo a tu gusto', 'Tus salsas, tus extras, tu estilo'], [MessageCircle, 'Pídelo por WhatsApp', 'Sin registros, sin complicaciones']].map(([Icon, title, subtitle]) =>
          <div key={title}><span className="service-icon"><Icon size={21} /></span><span><strong>{title}</strong><small>{subtitle}</small></span></div>)}
      </section>
      <div className="menu-layout" id="carta">
        <section className="menu-section">
          <div className="menu-title-row"><div><div className="small-eyebrow">EL ANTOJO EMPIEZA AQUÍ</div><h2>Nuestra carta<span>.</span></h2></div>
            <span className="menu-count">{catalog.products.length} opciones para disfrutar</span></div>
          <div className="search-sort"><div className="search-box"><Search size={19} /><input aria-label="Buscar productos"
            placeholder="Busca tu favorito…" value={query} onChange={e => setQuery(e.target.value)} /></div>
            <select className="sort-select" aria-label="Ordenar productos" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="popular">Más populares</option><option value="low">Menor precio</option><option value="high">Mayor precio</option>
            </select></div>
          <div className="categories" aria-label="Categorías">{categories.map(c => <button key={c} className={category === c ? 'active' : ''}
            aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}</div>
          <div className="course-row"><div>{courses.map(c => <button key={c} className={course === c ? 'active' : ''} onClick={() => setCourse(c)}>{c}</button>)}</div>
            <span>{shown.length} productos</span></div>
          <div className="product-grid">{shown.map(p => <ProductCard key={p.id} product={p} onAdd={add} onCustomize={setActive} />)}</div>
          {!shown.length && <div className="no-results"><h3>No encontramos ese antojo</h3><button className="outline-button"
            onClick={resetFilters}>Ver toda la carta</button></div>}
          <div className="menu-bottom"><Flame size={20} /> Buena comida, buenos momentos. <strong>Eso es tugrill.</strong></div>
        </section>
        <aside id="pedido" className="desktop-order">{!cartOpen && panel}</aside>
      </div>
    </main>
    <footer><a className="brand" href="#"><Flame size={24} /><span>tu<span>grill</span></span></a>
      <p>A tu gusto. A la parrilla.</p><span>{catalog.business.address}</span>
      <details><summary>Horarios</summary>{['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((day, index) => {
        const hours = catalog.hours[index + 1];
        return <p key={day}>{day} · {hours?.enabled ? `${hours.open} – ${hours.close}` : 'Cerrado'}</p>;
      })}</details><small>© {new Date().getFullYear()} tugrill</small></footer>
    <span className="sr-only" role="status" key={notice.revision}>{notice.message}</span>
    <button className="mobile-cart-bar" onClick={openCart}><ShoppingBag size={19} /> Ver mi pedido · {count}
      <strong>{money(total(cart, mode, location))}</strong><ArrowRight size={18} /></button>
    {active && <Customize product={active} onClose={() => setActive(null)} onAdd={add} />}
    {cartOpen && <Modal title="Tu pedido" onClose={() => setCartOpen(false)} className="order-dialog">{panel}</Modal>}
  </div>;
}
