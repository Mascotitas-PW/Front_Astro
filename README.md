# Mascotitas — Front-end

Interfaz de la tienda Mascotitas hecha con **Astro** y **React**. Es una aplicación de una sola URL con navegación por estado, estilo **neumórfico**, **responsiva**, **bilingüe (es/en)** e **instalable como PWA**.

## Tecnologías

|Área|Herramienta|
|---|---|
|Framework|Astro 7 + `@astrojs/react` (isla `client:only="react"`)|
|i18n|Astro i18n: `es` (por defecto, sin prefijo) y `en` (`/en/`)|
|PWA|`@vite-pwa/astro` (manifest + service worker con Workbox)|
|Estado|Store propio con `useSyncExternalStore` (`useStore.js`, `useCartStore.js`)|
|Datos|GraphQL por `fetch` + suscripciones con `graphql-ws`|
|Pagos|Mercado Pago (Brick de tarjeta) y PayPal (SDK v6)|
|Mapa|Leaflet + OpenStreetMap + Nominatim|
|Gráficas|Recharts 3|
|Inicio de sesión|Google Identity Services|
|Estilos|Tailwind CSS v4 + CSS propio (`global.css`, `Neumorfismo.css`, `auth.css`)|

## Estructura

```text
Front_Astro/
├── astro.config.mjs          site, base '/Front_Astro/', i18n, PWA
├── public/                   favicon, icons/, manifest, sw.js, offline.html
└── src/
    ├── pages/
    │   ├── index.astro       → /Front_Astro/      (español)
    │   └── en/index.astro    → /Front_Astro/en/   (inglés)
    ├── App.jsx               Selecciona la pantalla según el estado
    ├── screens/              Home, Login, Register, Checkout, ResumenPedido,
    │                         PedidoConfirmado, FormularioEntrega, Historial,
    │                         Domicilios, Facturas, Dashboard, Estadisticas,
    │                         FormularioProducto, Legal
    ├── components/           CartModal, DetalleProducto, ProductoCard, PayPalButton,
    │                         Mapa, SolicitarFactura, RegistrarVenta,
    │                         ConsentimientoLegal, OfflineBanner, Skeleton
    ├── layout/               Base.astro (<head> único), TopBar, Sidebar, Hero,
    │                         ContextSection, Footer
    ├── hooks/                useStore (estado global), useCartStore (carrito),
    │                         useBrickMercadoPago
    ├── services/             pedidos, domicilios, facturas, imagenes,
    │                         productosAdmin, legal, stockEnVivo
    ├── graphql/client.js     Endpoint, token y fetchGraphQL
    ├── auth/                 auth.js (sesión), Btngoogle.jsx
    ├── i18n/                 index.js (diccionario es/en y setLocale) + pruebas
    └── styles/               global.css, Neumorfismo.css
```

## Instalación

Requisitos: **Node.js 22.12.0 o superior** (así lo indica `engines` en `package.json`) y el back-end en marcha (local o el de Render).

```bash
npm install
npm run dev        # http://localhost:4321/Front_Astro/
npm run build      # genera dist/ (incluye dist/en/index.html)
npm run preview    # sirve el build para probar la PWA
npm test           # pruebas (auth e i18n)
```

### Variables de entorno (`.env`)

|Variable|Descripción|
|---|---|
|`PUBLIC_GRAPHQL_URL`|URL de `/graphql` del back. Por defecto `https://back-astro.onrender.com/graphql`|
|`PUBLIC_GOOGLE_CLIENT_ID`|ID de cliente de Google (si falta, se muestra un aviso)|
|`PUBLIC_MP_KEY`|Public key de Mercado Pago|
|`PUBLIC_PAYPAL_CLIENT_ID`|Client ID de PayPal|
|`PUBLIC_PAYPAL_ENVIRONMENT`|`sandbox` (defecto) o `production`|

Ejemplo para desarrollo local:

```env
PUBLIC_GRAPHQL_URL=http://localhost:5097/graphql
PUBLIC_GOOGLE_CLIENT_ID=...
PUBLIC_MP_KEY=TEST-...
PUBLIC_PAYPAL_CLIENT_ID=...
```

> Las variables `PUBLIC_*` quedan visibles en el navegador: solo van claves públicas, nunca secretos.

## Pantallas

|Pantalla (`pantalla`)|Acceso|Descripción|
|---|---|---|
|`HOME`|Público|Catálogo con búsqueda, categorías y stock en vivo|
|`DETALLE_PRODUCTO`|Público|Ficha del producto y selector de cantidad|
|`LOGIN` / `REGISTER`|Público|Correo/contraseña o Google|
|`CHECKOUT`|Sesión|Entrega, cotización de envío, método de pago|
|`HISTORIAL`|Sesión|Pedidos con detalle, mapa, descuento de envío cuando aplica y botón de facturar|
|`DOMICILIOS`|Sesión|Domicilios guardados|
|`FACTURAS`|Sesión|Facturas emitidas (XML y PDF/HTML)|
|`DASHBOARD`|Admin|Estadísticas, stock en vivo y CRUD de productos|
|`TERMINOS` / `PRIVACIDAD`|Público|Textos legales (versionados en `legal.js`)|

Para ir a otra pantalla se usa `cambiarPantalla('NOMBRE')` del store. La tienda no tiene rutas internas.

## Funcionamiento

- **Sesión:** el token JWT y los datos del usuario se guardan en `localStorage` (`auth.js`). Se sincronizan entre pestañas con el evento `storage`.
- **Catálogo:** se guarda en caché local para mostrarse al instante y se refresca en segundo plano; se actualiza en vivo con las suscripciones `onStockActualizado` y `onProductoCambiado`.
- **Checkout:** el resumen muestra el envío cotizado y, si el subtotal es de $500 MXN o más, una línea de descuento de envío por el mismo importe, de modo que el envío queda en cero. El total que se muestra es informativo; el back recalcula el monto real. El pago con tarjeta usa el Brick de Mercado Pago, y el de PayPal crea y captura la orden en el back.
- **Consentimiento legal:** la primera vez (y cada vez que cambia `VERSION_LEGAL`, actualmente `2026-11`) se pide aceptar términos y aviso de privacidad.
- **Carrito:** vive en memoria del estado global; se vacía al cerrar sesión o recargar la página. El envío es gratis desde $500 MXN (subtotal igual o mayor a 500).
- **Idioma:** el cambio de idioma no recarga la página; actualiza la URL (`/` o `/en/`) con `history.pushState`.

## Responsive, idiomas y PWA

- **Viewport:** `width=device-width, initial-scale=1, viewport-fit=cover`.
- **CSS mobile-first** con puntos de ajuste en **360 / 768 / 1200 px**, sin scroll horizontal.
- **Orientación y altura:** unidades `dvh`; ajustes para `landscape` de poca altura.
- **Safe areas:** `env(safe-area-inset-*)` en barra superior, carrito, modales y pie.
- **i18n:** `defaultLocale: 'es'`, `locales: ['es','en']`, `prefixDefaultLocale: false`; `<html lang>`, `hreflang` y `x-default` en `Base.astro`; selector de idioma en la barra superior.
- **PWA:** `display: standalone`, `scope` y `start_url` en `/Front_Astro/`, íconos de 192 y 512 px (uno `maskable`). Sin conexión, el service worker muestra `offline.html` y el banner `OfflineBanner` avisa del estado. Para probarla, usa `npm run build && npm run preview`, instala desde el navegador y abre la ventana instalada.

## Despliegue (GitHub Pages)

`astro.config.mjs` define `site: 'https://mascotitas-pw.github.io'` y `base: '/Front_Astro/'`. Después de `npm run build`, se publica el contenido de `dist/`. Todos los enlaces a archivos públicos deben usar `import.meta.env.BASE_URL` para respetar la subcarpeta.

## Problemas conocidos

- Los nombres de producto y categoría no se traducen (vienen de la base de datos).
- El costo de envío que muestra el carrito (`useCartStore.js`: gratis desde $500 MXN y $80 por debajo) es una estimación. El cobro real lo calcula el back: gratis desde $500 MXN y, por debajo de ese monto, la tarifa cotizada con Skydropx. Si la tarifa real es distinta de $80, el total del carrito no coincidirá con el cobrado.
