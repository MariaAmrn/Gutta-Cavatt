# Gutta Cavat · sitio de asesorías

Sitio de la firma de asesoría de María Arriaga Moreno, programado a partir del diseño aprobado
(«Sitio de asesorías · María Arriaga» en claude.ai). Next.js (App Router) listo para Vercel.

## Qué hace

- **Página principal** con el diseño aprobado: portada, presentación, Asesorías (3 líneas; cada botón abre su sección y solo una queda abierta a la vez), Trayectoria, Cómo funciona, Agenda y pie con avisos.
- **Agenda** (`components/Agenda.tsx`):
  1. Eliges la asesoría.
  2. Escribes nombre y correo **dos veces**. El sitio valida que los correos coincidan (sin distinguir mayúsculas) y no deja pegar en la confirmación.
  3. Sesiones personales: se abre el calendario de Cal.com con tus datos ya llenos. Ahí eliges día y hora y pagas al reservar (Stripe conectado a Cal.com).
  4. Advisory y Growth: primero pasas a una liga de pago de Stripe con **cobro mensual recurrente**. Al volver, el servidor revisa con Stripe que el pago esté completo y que sea del plan correcto, y después se abre el calendario para agendar la primera sesión.
- **Cotización** (Fractional Management, Strategic Partner y Capacitación): pide nombre, empresa, puesto, tamaño, correo, teléfono y qué quiere resolver. «¿Qué te interesa?» llega ya seleccionado según el botón que se usó. La solicitud se envía al correo de María con Resend (`app/api/cotizacion/route.ts`), con validación, campo trampa contra bots y límite de envíos.
- **Avisos**: `/aviso-de-privacidad` y `/terminos` (cancelación con 24 h, Platiquemos no es terapia, Educación financiera no recomienda valores, factura a empresas).
- **Ícono del sitio**: el sello compacto G|C (`app/icon.svg`). El sello circular para documentos y facturas está en `components/Sello.tsx` (`SelloCircular`).
- El sitio dice solo «pago electrónico». No muestra el teléfono ni el correo personal de María: su correo vive solo en una variable del servidor.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y llena las variables
npm run dev                  # http://localhost:3000
npm test                     # pruebas de validación
npm run build
```

## Configuración (una sola vez)

### 1. Cal.com (cuenta de María)
1. **Settings → Calendars**: conectar Google Calendar. Así solo se muestran sus horarios libres.
2. **Apps**: instalar **Google Meet** y la app de **Stripe** (conectar su cuenta de Stripe).
3. Crear estos **tipos de evento**, con ubicación Google Meet y zona horaria de Ciudad de México. El *slug* debe ser exactamente este:

   | Servicio | Slug | Duración | Pago en Cal.com |
   |---|---|---|---|
   | Platiquemos | `platiquemos` | 30 min | $49 MXN |
   | Educación financiera | `educacion-financiera` | 60 min | $799 MXN |
   | Liderazgo y People Management | `liderazgo-people-management` | 60 min | $999 MXN |
   | Sesión individual de KAM | `sesion-kam` | 60 min | $799 MXN |
   | Advisory (mensual) | `advisory` | pendiente de María | Sin pago (se cobra con Stripe, abajo) |
   | Growth (mensual) | `growth` | pendiente de María | Sin pago (se cobra con Stripe, abajo) |

   Los slugs están en `lib/servicios.ts` por si María prefiere otros.
4. En cada evento, en **Advanced → Booking questions**, marcar el correo como no editable cuando ya viene lleno (opción «disable input if prefilled»), para que no se pueda cambiar el correo que ya se validó.
5. **Workflows**: correo de recordatorio **24 horas antes** a quien reserva (la confirmación con la liga de Meet la manda Cal.com solo).
6. Escribir en la descripción de cada evento que el cambio o la cancelación sin costo es con 24 h de anticipación.
7. Poner el usuario en `NEXT_PUBLIC_CAL_USUARIO`.

### 2. Stripe: planes mensuales (cuenta de María)
La app de Stripe de Cal.com cobra **una vez por reserva**. Por eso el cobro mensual de Advisory y Growth se hace con una suscripción de Stripe:
1. Crear dos productos con precio **recurrente mensual** en MXN: Advisory $8,000 y Growth $15,000 (antes, confirmar lo del IVA, abajo).
2. Crear una **Payment Link** para cada uno. En «Después del pago», redirigir a:
   - Advisory: `https://<dominio>/?plan=adv&session_id={CHECKOUT_SESSION_ID}#agenda`
   - Growth: `https://<dominio>/?plan=grow&session_id={CHECKOUT_SESSION_ID}#agenda`
3. Poner las ligas en `NEXT_PUBLIC_STRIPE_LIGA_*`, los IDs de precio en `STRIPE_PRECIO_*` y una **clave restringida** con permiso solo de lectura de Checkout Sessions en `STRIPE_SECRET_KEY`.
4. Activar el portal de clientes de Stripe para que puedan cancelar su plan.

### 3. Resend: correo de cotizaciones
Crear una cuenta en resend.com, generar una API key y llenar `RESEND_API_KEY` y `COTIZACION_CORREO_DESTINO`. Mientras no haya dominio propio, el remitente de prueba `onboarding@resend.dev` solo entrega al correo con el que se abrió la cuenta de Resend, así que conviene abrirla con el correo de María. Con dominio propio, verificarlo en Resend y cambiar el remitente.

### 4. Vercel
Importar el repositorio en Vercel, capturar las variables de `.env.example` y publicar. Prueba completa recomendada: una reserva de **Platiquemos ($49)** de principio a fin (pago, correo con Meet y recordatorio) y un envío del formulario de cotización.

## Pendiente de María (no se hizo nada sin su sí)
- **Dominio** `guttacavat.mx` (49.99 USD al año): **no se ha comprado**. Mientras tanto el sitio funciona con la dirección de Vercel.
- **IVA**: ¿los precios lo incluyen? Hoy el sitio muestra los precios sin decir nada de IVA.
- **Duración** de las sesiones de Advisory y Growth.
- **Aviso de privacidad**: completar domicilio, correo para derechos ARCO y fecha (marcados en amarillo en `/aviso-de-privacidad`) y que lo revise un abogado.
- **Condiciones**: decidir qué pasa si se cancela con menos de 24 h y cómo se cancela un plan mensual (marcado en `/terminos`).
- Revisar la marca Gutta Cavat en el IMPI.
