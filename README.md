# Pedidos360 | Frontend EP6

Aplicación Angular de una tienda de prueba. Microsoft Entra gestiona el inicio de sesión; las consultas y las compras pasan por el API Gateway del backend.

**Entrega:** [Abrir la aplicación en AWS](https://tth2b9rzhi.execute-api.us-east-1.amazonaws.com) · [Repositorio backend](https://github.com/Antonellacuvertino/pedidos360-backend) · [Guía de presentación](https://github.com/Antonellacuvertino/pedidos360-backend/blob/main/docs/PRESENTACION_EP6.md)

## Recorrido

1. Inicia sesión con Microsoft y abre **Productos**.
2. Agrega un artículo. **Para ti** aparece debajo del catálogo cuando Analítica devuelve una sugerencia.
3. En **Carrito**, elige **Pago simulado** o **Webpay de prueba**. Para aprobar en el simulador usa `0000 0000 0000 0001`. Con la tarjeta `0000 0000 0000 0002`, tres intentos dentro de diez segundos permiten demostrar el bloqueo sin vaciar el carrito.
4. Después del comprobante, revisa **Mi cuenta → Mis pedidos**. El dashboard resume los movimientos recientes. El token y las pruebas HTTP están en **Acceso y pruebas de API**.

No hay cobros reales. Usa solo tarjetas ficticias y no compartas el token.

## Estructura

| Ruta | Contenido |
| --- | --- |
| [`src/app/pages/`](src/app/pages/) | Dashboard, Productos, Carrito, Mi cuenta y Streaming. |
| [`src/app/services/`](src/app/services/) | Cliente HTTP y estado del carrito. |
| [`app.routes.ts`](src/app/app.routes.ts) y [`app.config.ts`](src/app/app.config.ts) | Rutas protegidas y configuración de MSAL. |
| [`environment.prod.ts`](src/environments/environment.prod.ts) | Gateway del backend y URI de retorno a la SPA. |
| [`Dockerfile`](Dockerfile) y [`Caddyfile`](Caddyfile) | Compilación y entrega del frontend por HTTPS desde EC2. |

## Compilar

Con Node.js 22:

```bash
npm ci
npm run build
```

Las [imágenes del catálogo](src/assets/catalogo/) son ilustrativas. El comprobante es de una operación de prueba, no una boleta fiscal.
