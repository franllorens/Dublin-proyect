# Restaurant QR Demo

Demo de venta: fidelización con QR, carta con IA y vista AR de los platos, pedido a cocina con upsell por pasos, pago y propina, reseña, WhatsApp automático y puntos. Un solo HTML en `site/`, sin build.

```bash
cd restaurant-qr-demo/site && python3 -m http.server 8080
```

Contexto completo, decisiones y pendientes: [`CONTEXT.md`](CONTEXT.md).

Se publica en Cloudflare Pages (proyecto `restaurant-qr-demo`) con `.github/workflows/deploy-restaurant-demo.yml` al llegar a `main`. Usa los mismos secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` que el sitio de Fallow.

_Restaurante, carta, clientes y métricas son datos de ejemplo. Créditos de los modelos 3D en la página y en `CONTEXT.md`._
