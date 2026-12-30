import React, { useEffect, useRef, useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { catalog } from '../lib/order.js';
import 'leaflet/dist/leaflet.css';

export default function DeliveryMap({ onLocation, location }) {
  const container = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const place = useRef(null);
  const callback = useRef(onLocation);
  const initialLocation = useRef(location);
  callback.current = onLocation;
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let disposed = false;
    import('leaflet').then(module => {
      if (disposed || !container.current) return;
      const L = module.default ?? module;
      const instance = L.map(container.current).setView(catalog.business.coordinates, 15);
      map.current = instance;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 19 }).addTo(instance);
      const icon = color => L.divIcon({ className: 'custom-map-pin', html: `<span class="${color}"></span>`, iconSize: [28, 36], iconAnchor: [14, 36] });
      L.marker(catalog.business.coordinates, { icon: icon('store-pin') }).addTo(instance);
      place.current = point => {
        if (marker.current) marker.current.setLatLng(point);
        else {
          marker.current = L.marker(point, { icon: icon('map-pin'), draggable: true }).addTo(instance);
          marker.current.on('dragend', () => {
            const p = marker.current.getLatLng();
            callback.current([p.lat, p.lng]);
          });
        }
        callback.current(point);
      };
      instance.on('click', e => place.current([e.latlng.lat, e.latlng.lng]));
      if (initialLocation.current) place.current(initialLocation.current);
      setReady(true);
    }).catch(() => { if (!disposed) setError('No se pudo cargar el mapa.'); });
    return () => {
      disposed = true;
      map.current?.remove();
      map.current = marker.current = place.current = null;
    };
  }, []);
  function locate() {
    if (!navigator.geolocation) { setError('Tu navegador no ofrece geolocalización.'); return; }
    navigator.geolocation.getCurrentPosition(p => {
      const point = [p.coords.latitude, p.coords.longitude];
      map.current?.setView(point, 16);
      place.current?.(point);
      setError('');
    }, () => setError('No pudimos obtener tu ubicación. Selecciónala en el mapa.'));
  }
  return <div className="delivery-section">
    <p>Selecciona tu ubicación en el mapa.</p>
    <div ref={container} className="delivery-map" aria-label="Mapa de entrega" />
    <button className="outline-button locate-button" disabled={!ready} onClick={locate}><LocateFixed size={16} /> Usar mi ubicación</button>
    {error && <p role="alert" className="error-text">{error}</p>}
  </div>;
}
