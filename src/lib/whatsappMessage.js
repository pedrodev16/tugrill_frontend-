import { money, unitPrice } from './order.js';

export function buildWhatsappMessage({ cart, quote, mode, payment, location }) {
    const esDelivery = mode === 'Delivery';

    const productos = cart.map(i => {
        const detalles = [i.options.size, ...i.options.sauces, ...i.options.extras, ...i.options.exclusions]
            .filter(Boolean).join(', ');
        const linea = `• *${i.quantity} × ${i.product.name}* — ${money(unitPrice(i.product, i.options) * i.quantity)}`;
        return detalles ? `${linea}\n      _${detalles}_` : linea;
    });

    return [
        '👋 ¡Hola! Quiero hacer este pedido:',
        '',
        '🧾 *PEDIDO TUGRILLJ*',
        '',
        ...productos,
        '',
        `${esDelivery ? '🛵' : '🏪'} *Modalidad:* ${mode}`,
        `💳 *Pago:* ${payment}`,
        '',
        `🛒 Subtotal: ${money(quote.subtotal)}`,
        ...(esDelivery ? [`📦 Envío: ${money(quote.deliveryFee)}`] : []),
        `💰 *TOTAL: ${money(quote.total)}*`,
        ...(quote.localTotal != null
            ? [`💱 Equivalente: ${quote.localTotal.toFixed(2)} ${quote.currency}`,
            `📈 Tasa: ${quote.rate} por USD`]
            : []),
        ...(esDelivery && location
            ? ['', '📍 *Ubicación:*', `https://www.google.com/maps?q=${location[0]},${location[1]}`]
            : []),
        '',
        '🙏 Por favor, confirma disponibilidad. ¡Gracias!'
    ].join('\r\n');

}