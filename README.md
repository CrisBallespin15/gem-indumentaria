# GEM Indumentaria — Tienda online de uniformes

Demo de la tienda online de **GEM Indumentaria SS** (Banda del Río Salí, Tucumán), hecha por Crisani Software.

> Versión de demostración: los pagos son simulados, los precios y las prendas son de ejemplo, y los datos se guardan en el navegador.

## Qué incluye

**Tienda**
- Catálogo por colegio → prendas → talles, con stock por talle ("Sin stock" cuando no hay)
- Tabla de talles por prenda y sugerencia de talle según altura y contextura
- Carrito con envío a domicilio (solo localidades habilitadas) o retiro en el local
- Precio con descuento pagando con dinero en cuenta y precio de lista con tarjeta (con cuotas)
- Pedido confirmado con número y **código de entrega/retiro** (2 letras + 2 números)
- Corte diario: lo pagado antes de las 18 hs se entrega o retira al día siguiente
- Seguimiento del pedido con número y celular (pagado, preparado o listo para retirar, entregado)
- Preguntas frecuentes, ubicación con mapa y horarios, política de cambios, términos y privacidad

**Panel de administración** (`/#/admin` · demo: usuario `gem`, clave `gem2026`)
- Resumen de ventas: hoy, 7 y 30 días, ventas por día, prendas y talles más vendidos, ventas por colegio
- Pedidos por estado, detalle, verificación del código de entrega
- Lista de preparación del corte: qué sacar de la fábrica por colegio, prenda y talle, y cómo armar cada pedido
- Ticket de 80 mm para la etiquetera, de a uno o todos los pedidos a preparar
- Alta y edición de colegios y prendas (foto, precio, talles, stock, stock mínimo)
- Alertas de stock bajo, carga de stock desde fábrica y pedido de reposición en PDF
- Configuración de descuento, costo de envío, localidades con envío y hora de corte

**Pendiente para la versión final:** backend (Node + Express + MongoDB), cobro real con Mercado Pago, factura electrónica con ARCA.

## Desarrollo

```bash
cd frontend
npm install
npm run dev
```

Se publica solo en GitHub Pages con cada push a `main` (`.github/workflows/pages.yml`).
