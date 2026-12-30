import { useEffect, useState } from 'react';
import { requestQuote } from '../lib/api.js';

export function useOrderQuote(cart, mode, payment, location, catalog) {
  const key = JSON.stringify({ cart, mode, payment, location });
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const ready = cart.length > 0 && Boolean(payment) && (mode !== 'Delivery' || Boolean(location));

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      const order = JSON.parse(key);
      requestQuote(order.cart, order.mode, order.payment, order.location)
        .then(quote => { if (!cancelled) setResult({ key, catalog, quote }); })
        .catch(error => { if (!cancelled) setResult({ key, catalog, error: error.message }); });
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [key, ready, catalog, attempt]);

  const current = ready && result?.key === key && result?.catalog === catalog ? result : null;
  function retry() {
    setResult(null);
    setAttempt(n => n + 1);
  }
  return { quote: current?.quote ?? null, error: current?.error ?? '', loading: ready && !current, retry };
}
