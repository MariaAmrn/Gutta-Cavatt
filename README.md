# Gutta Cavat · sitio de asesorías

Sitio de la firma de asesoría de María Arriaga Moreno, programado a partir del diseño aprobado
(«Sitio de asesorías · María Arriaga» en claude.ai). Next.js (App Router) listo para Vercel.

## Qué hace

- **Página principal** con el diseño aprobado: portada, presentación, Asesorías (3 líneas; cada botón abre su sección y solo una queda abierta a la vez), Trayectoria, Cómo funciona, Agenda y pie con avisos.
- **Agenda** (`components/Agenda.tsx`):
  1. Eliges la asesoría.
  2. Escribes nombre y correo **dos veces**. El sitio valida que los correos coincidan (sin distinguir mayúsculas) y no deja pegar en la confirmación.
  3. Sesiones personales: al continuar se pasa a la página de Cal.com del evento con nombre, correo y notas ya llenos (el correo queda bloqueado). Ahí se eligen día y hora y se paga con tarjeta (Stripe conectado a Cal.com). No se usa el calendario incrustado porque la pantalla de pago de Cal.com no aparece dentro de otra página.
  4. Advisory y Growth: primero pasas a una liga de pago de Stripe con **cobro mensual recurrente**. Al volver, el servidor revisa con Stripe que el pago esté completo y que sea del plan correcto, y después el sitio muestra «¡Pago recibido! Tu plan … quedó activo» y abre el calendario para agendar la primera sesión, con el correo que la persona escribió en el sitio (Apple Pay o Link pueden cambiar el de Stripe). En Cal.com, Advisory y Growth no deben tener precio en «Pagos y asientos»: ya se cobraron en Stripe. Stripe manda el recibo por correo (activar en Stripe: Configuración → Correos electrónicos a clientes → Pagos exitosos).
- **Cancelar en planes mensuales** (`/cancelar`, `app/api/cancelar/route.ts`): dos botones, «Cancelar solo esta sesión» y «Cancelar mi plan completo», y siempre el cuadro del motivo, que es obligatorio y le llega a María por correo. Solo redirige a ligas de cancelación de Cal.com.
- **Recordatorio un día antes** (`/api/recordatorios`, cada 15 minutos con GitHub Actions): lo manda el sitio, solo para sesiones pagadas, con confirmar en un clic, reagendar y cancelar (dos botones en los planes).
- **Horarios sin pago se liberan solos**: en la misma tarea, las reservas de sesiones de pago que siguen «sin confirmar» (no se pagaron) 30 minutos después de hechas se cancelan en Cal.com, para que la agenda solo guarde sesiones pagadas. La persona recibe el aviso de cancelación de Cal.com con el motivo. El plazo se cambia con `PAGO_PLAZO_MINUTOS` (mínimo 10).
- **Clave de Cal.com (`CAL_API_KEY`) dura máximo 365 días.** Si vence, la tarea queda en rojo y el sitio le manda a María un correo al día («Acción necesaria: renovar la clave de Cal.com del sitio») con los pasos: crear una nueva en Cal.com, cambiarla en Vercel y hacer Redeploy.
- **Confirmación en un clic** (`/confirmar`): botón del recordatorio; confirma la sesión y avisa a María por correo.
- **Cotización** (Fractional Management, Strategic Partner y Capacitación): pide nombre, empresa, puesto, tamaño, correo, teléfono y qué quiere resolver. «¿Qué te interesa?» llega ya seleccionado según el botón que se usó. La solicitud se envía al correo de María con Resend (`app/api/cotizacion/route.ts`) y quien cotiza recibe un acuse «Recibí tu solicitud» (`lib/acuse.ts`; solo repite su primer nombre y lo que le interesa, no su mensaje). Todo con validación, campo trampa contra bots y límite de envíos.
- **Avisos**: `/aviso-de-privacidad` (con el domicilio y el correo de privacidad que dio María) y `/terminos` (confirmación y recordatorio con opciones de reagendar y cancelar, reembolsos, Platiquemos no es terapia, Educación financiera no recomienda valores, precios con IVA incluido, factura a empresas).
- **Ícono del sitio**: el sello compacto G|C (`app/icon.svg`). El sello circular para documentos y facturas está en `components/Sello.tsx` (`SelloCircular`).
- El sitio dice solo «pago electrónico». No muestra el teléfono de María. Su correo aparece **solo** en el aviso de privacidad, como contacto para derechos ARCO, porque ella así lo decidió; en el resto del sitio no aparece, y el destino de las cotizaciones vive en una variable del servidor.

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
2. **Apps**: instalar **Google Meet** y la app de **Stripe** (conectar su cuenta de Stripe). El precio de cada sesión se pone dentro del evento, en **Pagos y asientos** (no en la pestaña Aplicaciones).
3. Crear estos **tipos de evento**, con ubicación Google Meet y zona horaria de Ciudad de México. El *slug* debe ser exactamente este:

   | Servicio | Slug | Duración | Pago en Cal.com |
   |---|---|---|---|
   | Platiquemos | `platiquemos` | 30 min | $89 MXN |
   | Educación financiera | `educacion-financiera` | 60 min | $799 MXN |
   | Liderazgo y People Management | `liderazgo-people-management` | 60 min | $999 MXN |
   | Sesión individual de KAM | `sesion-kam` | 60 min | $799 MXN |
   | Advisory (mensual) | `advisory` | 60 min | Sin pago (se cobra con Stripe, abajo) |
   | Growth (mensual) | `growth` | 60 min | Sin pago (se cobra con Stripe, abajo) |

   Los precios ya incluyen IVA: capturarlos tal cual, sin agregar impuestos.

   Los slugs están en `lib/servicios.ts` por si María prefiere otros.
4. En cada evento, en **Advanced → Booking questions**, marcar el correo como no editable cuando ya viene lleno (opción «disable input if prefilled»), para que no se pueda cambiar el correo que ya se validó.
5. **Correo de confirmación**: Cal.com lo manda solo al reservar (gratis), con la liga de Google Meet y las ligas para **cancelar** y **reagendar**. Reagendar lleva al calendario de Cal.com para elegir otro horario.
6. **Recordatorio un día antes: lo manda el sitio, no Cal.com.** Los flujos de Cal.com con texto propio son de pago, así que **no se crea ningún flujo en Cal.com**. El sitio (`app/api/recordatorios/route.ts`, armado en `lib/recordatorio.ts`) revisa cada 15 minutos en Cal.com las reservas de los 6 eventos de Gutta Cavat que empiezan en 20 a 25 horas y manda a cada persona un correo con:
   - **Confirmar mi sesión** en un clic (`/confirmar`): la página confirma sola y le manda a María un correo «Sesión confirmada» con quién, qué sesión y cuándo; antes comprueba con Cal.com que la reserva existe, no está cancelada y no ya pasó. La confirmación la hace la página con JavaScript, no la liga sola, para que los revisores automáticos de ligas de algunos correos no confirmen por la persona.
   - La liga de Google Meet, **Reagendar** y **Cancelar** (liga de Cal.com).
   - En **Advisory y Growth**, en lugar de «Cancelar», dos botones: **«Cancelar solo esta sesión»** y **«Cancelar mi plan completo»**, hacia `/cancelar`.
   - La leyenda de reembolsos.

   Nunca sale dos veces: cada recordatorio lleva una clave de idempotencia por reserva y Resend no repite ese envío. Asesoría FATED y cualquier otro evento que no sea de Gutta Cavat se ignoran, igual que las reservas canceladas o **pendientes** (Cal.com marca «pendiente» una reserva cuyo pago no se completó; esas tampoco se pueden confirmar). Las reservas hechas con menos de 20 horas de anticipación no reciben recordatorio (ya tienen su confirmación reciente).

   Para que funcione:
   1. Cal.com → **Settings → Developer → API keys**: crear una clave y ponerla en Vercel como `CAL_API_KEY`.
   2. Inventar una contraseña larga al azar (32+ caracteres) y ponerla en Vercel como `RECORDATORIOS_SECRETO`.
   3. GitHub → el repositorio → **Settings → Secrets and variables → Actions**: secreto `RECORDATORIOS_SECRETO` (el mismo valor) y variable `SITIO_URL` = `https://guttacavat.mx`. La tarea `.github/workflows/recordatorios.yml` corre cada 15 minutos (se usa GitHub Actions porque el plan gratuito de Vercel solo permite tareas una vez al día). También se puede correr a mano en la pestaña **Actions → Recordatorios de sesiones → Run workflow**.
   4. El dominio debe estar verificado en Resend (ver Resend, abajo), porque los recordatorios van a los clientes. Remitente en `RECORDATORIO_CORREO_REMITENTE` y, si se quiere, a dónde llegan las respuestas en `RECORDATORIO_RESPONDER_A`.
   5. Prueba sin mandar nada: `curl -H "Authorization: Bearer <RECORDATORIOS_SECRETO>" "https://guttacavat.mx/api/recordatorios?simular=1"` devuelve a quién se le mandaría.
7. Poner en la descripción de cada evento la leyenda de reembolsos: «Si cancelas a más tardar 24 horas después de haber hecho tu reserva, se te devuelve el total. Pasado ese tiempo, solo se devuelve la mitad.»
8. **Reembolsos**: Cal.com no calcula reembolsos parciales. Cuando alguien cancele, María hace el reembolso desde el panel de Stripe (Pagos → el cobro → Reembolsar): el total si canceló dentro de las 24 h siguientes a reservar, o la mitad si fue después.
   - **Planes mensuales (Advisory y Growth)**: misma regla de reembolso, con **dos botones**: «Cancelar solo esta sesión» y «Cancelar mi plan completo». Los dos llevan a la página del sitio `/cancelar`, que siempre pide el **motivo de cancelación** y se lo manda a María por correo:
     - *Solo esta sesión*: después de enviar el motivo, el sitio lleva a la liga de cancelar de Cal.com, que cancela esa sesión y libera el horario. El plan sigue activo.
     - *Plan completo*: María recibe la solicitud con el motivo, cancela la suscripción en Stripe (Clientes → el cliente → Suscripción → Cancelar), cancela en Cal.com las sesiones futuras y reembolsa el último cobro: total si fue a más tardar 24 h después de pagarlo; si no, la mitad.
   - Los dos botones van en el recordatorio. El correo de confirmación al reservar es el estándar de Cal.com, con una sola liga «Cancelar» (la de Cal.com, que también pide motivo).
9. Poner el usuario en `NEXT_PUBLIC_CAL_USUARIO`.

### 2. Stripe: planes mensuales (cuenta de María)
La app de Stripe de Cal.com cobra **una vez por reserva**. Por eso el cobro mensual de Advisory y Growth se hace con una suscripción de Stripe:
1. Crear dos productos con precio **recurrente mensual** en MXN, con IVA incluido: Advisory $8,000 y Growth $15,000 (en Stripe, comportamiento de impuestos «incluido», sin cobrar impuesto adicional).
2. Crear una **Payment Link** para cada uno. En «Después del pago», redirigir a:
   - Advisory: `https://guttacavat.mx/?plan=adv&session_id={CHECKOUT_SESSION_ID}#agenda`
   - Growth: `https://guttacavat.mx/?plan=grow&session_id={CHECKOUT_SESSION_ID}#agenda`
3. Poner las ligas en `NEXT_PUBLIC_STRIPE_LIGA_*`, los IDs de precio en `STRIPE_PRECIO_*` y una **clave restringida** con permiso solo de lectura de Checkout Sessions en `STRIPE_SECRET_KEY`.

### 3. Resend: correo de cotizaciones
Crear una cuenta en resend.com, generar una API key y llenar `RESEND_API_KEY` y `COTIZACION_CORREO_DESTINO`. Para enviar desde el dominio, agregar `guttacavat.mx` en Resend y copiar los registros DNS que indique en Vercel (Domains → guttacavat.mx → DNS Records); luego usar un remitente como `Gutta Cavat <cotizaciones@guttacavat.mx>`. Mientras no esté verificado, el remitente de prueba `onboarding@resend.dev` solo entrega al correo con el que se abrió la cuenta de Resend.

### 4. Vercel
El dominio `guttacavat.mx` ya está comprado y registrado en la cuenta de Vercel de María. Importar el repositorio en Vercel, en el proyecto agregar el dominio `guttacavat.mx` (Settings → Domains), capturar las variables de `.env.example` y publicar. Prueba completa recomendada: una reserva de **Platiquemos ($89)** de principio a fin (pago, correo con Meet y recordatorio) y un envío del formulario de cotización.

## Decisiones de María (18 de diciembre de 2026)
- Los precios **incluyen IVA**.
- Cada sesión de **Advisory y Growth dura 1 hora**.
- Aviso de privacidad: correo de contacto y domicilio confirmados.
- Confirmación y recordatorio un día antes con opciones de **cancelar y reagendar**. Reembolso total si se cancela a más tardar 24 h después de reservar; después, la mitad.
- El dominio **guttacavat.mx ya está comprado** en Vercel. No comprar nada.
- Planes mensuales (Advisory y Growth): misma regla de reembolso que las sesiones, con **dos botones** (cancelar solo la sesión o el plan completo) y siempre un cuadro para el motivo de cancelación.

## Pendiente
- Que un abogado revise el aviso de privacidad y las condiciones.
- Revisar la marca Gutta Cavat en el IMPI.

## Página de gracias

`/gracias` es la página a la que Cal.com regresa a la persona después de reservar y pagar una sesión personal. En Cal.com, en Platiquemos, Educación financiera, Liderazgo y KAM: **Avanzado → Redirigir al reservar** → `https://guttacavat.mx/gracias`, con la opción de reenviar los parámetros activada. La página usa solo el primer nombre, la sesión y la fecha; nunca muestra el correo. Sin parámetros muestra un «¡Gracias!» general. No se usa en Advisory ni Growth (esos se agendan dentro del sitio).
