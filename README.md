# tugrill · Tienda y administración

Aplicación React con API y panel de administración en Laravel 12. El catálogo se guarda en la base de datos de Laravel. El mapa de entrega usa Leaflet y OpenStreetMap.

## Requisitos

PHP 8.2 o superior con SQLite, Composer y Node.js 20.19+ o 22.12+.

## Iniciar

Desde esta carpeta, instala las dependencias:

```sh
npm install
cd backend
composer install
```

Si todavía no existe `backend/.env`, copia `.env.example` a `.env` dentro de backend y ejecuta `php artisan key:generate`. Para SQLite, crea `database/database.sqlite` si no existe. También puedes configurar otra base de datos en `.env`.

```sh
php artisan migrate --seed
php artisan admin:create admin@tu-negocio.com
php artisan serve --host=127.0.0.1 --port=8000
```

El comando de creación de administrador solicita una contraseña. En otra terminal, desde la raíz del proyecto:

```sh
npm run dev
```

Abre la dirección de Vite para la tienda y http://127.0.0.1:8000/admin para el panel. Vite redirige las solicitudes /api al servidor Laravel local.

La configuración local de React está en `.env.local` con `VITE_API_BASE=/api`.
Si Laravel está en otro servidor, cambia esa variable a la URL completa de la API, por ejemplo `https://tu-dominio.com/api`. Reinicia Vite después de modificar el archivo. Para producción, la variable se incorpora al compilar.

## Configuración del negocio

El panel organiza la gestión en pestañas de resumen, productos, opciones, negocio, tasa, delivery, pagos y horarios. Cada sección de configuración se guarda por separado. La lista de productos permite buscar y abrir la edición de cada uno.

En el panel se editan productos, tiempos del menú, categorías, precios y disponibilidad. También se editan tamaños, salsas, extras, exclusiones, métodos de pago, horario semanal, ubicación, WhatsApp y tarifas. Los importes base se expresan en USD.

En **Opciones de personalización** puedes crear, renombrar, cambiar el precio o quitar opciones. En cada producto marca las opciones permitidas y guarda el producto. Una opción nueva queda sin asignar hasta que la selecciones. Renombrarla conserva sus asignaciones. Al quitarla se elimina de los productos. Los productos sin opciones se añaden directamente desde la carta.

La API valida las opciones de cada producto al cotizar. La carta consulta los cambios periódicamente y el modal muestra únicamente las opciones asignadas.

La tasa se introduce manualmente en el panel como moneda local por USD junto con su fecha. La conversión del pedido es automática cuando la tasa corresponde al día local del negocio. Si está pendiente, el ticket indica que falta la conversión. No hay conexión automática con una fuente externa de tasas.

Las zonas de envío aceptan una línea por radio en kilómetros y tarifa USD, por ejemplo `3 | 1.50`. Se aplica el menor radio que cubra la ubicación seleccionada. Sin zonas se usa la tarifa general. Fuera de las zonas configuradas no se acepta delivery. La distancia es en línea recta desde las coordenadas del local.

Los datos iniciales son de ejemplo. Antes de operar, confirma precios, tasa, horarios, ubicación y número de WhatsApp en el panel.

## API

- `GET /api/catalog` devuelve el catálogo disponible, la configuración, los horarios y el estado de apertura y de la tasa.
- `POST /api/quote` recibe `items` con `id`, `quantity`, `size`, `sauces`, `extras` y `exclusions`, además de `mode`, `payment` y `location` cuando corresponde. Devuelve el desglose, los totales y el texto del ticket.

Laravel recalcula el importe con los datos de la base de datos al cambiar el pedido. React muestra el desglose y habilita **Continuar con WhatsApp** con el ticket preparado. Para delivery se requiere seleccionar una ubicación dentro de la zona configurada. Fuera del horario se puede enviar una solicitud pendiente de confirmación. El cliente decide enviar el mensaje. No se registra una venta ni se envía el mensaje automáticamente.

## Compilar y probar

```sh
npm run test
npm run build
cd backend
php artisan test
```

Para producción, publica `backend/public` como raíz de Laravel y sirve la compilación de React desde un sitio configurado para acceder a `/api` en el mismo origen. Si usas otro origen para la API, configura `VITE_API_BASE` al compilar React y habilita ese origen en la configuración CORS de Laravel. Configura la base de datos, el entorno y el servidor antes de publicar.

Leaflet carga teselas de OpenStreetMap y necesita conexión. La ubicación del dispositivo requiere permiso del navegador y normalmente HTTPS o localhost.
