# Heynow Partner Academy 2027: landing de registro

Landing estática (Astro) para el registro a las 3 sesiones en línea de XTT × Heynow
(6, 7 y 14 de enero de 2027). Los registros llegan a una hoja de Google Sheets.

## Desarrollo

```bash
npm install
npx astro dev --background   # http://localhost:4321
npm run build                # genera dist/
```

- Textos, fechas, horario y endpoint: `src/data/event.ts`
- Dirección visual y reglas: `DESIGN.md`
- Logos (monocromos vía CSS mask): `public/brand/`

En desarrollo, si `registrationEndpoint` está vacío, el envío del formulario se **simula**.

## 1. Conectar el formulario a Google Sheets (≈5 min)

1. Crea una hoja de Google Sheets (p. ej. "Partner Academy 2027 · Registros").
2. Menú **Extensiones → Apps Script**. Borra el contenido y pega `apps-script/Code.gs`. Guarda.
3. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
4. Autoriza los permisos (Sheets y, si `SEND_CONFIRMATION = true`, envío de correo).
5. Copia la URL que termina en `/exec` y pégala en `src/data/event.ts` → `registrationEndpoint`.
6. Prueba: abre la URL `/exec` en el navegador; debe responder `{"result":"ok",...}`.

La hoja crea automáticamente la pestaña **Registros** con encabezados. Cada registro guarda
fecha, nombre, email, empresa, cargo, país, teléfono, sesiones elegidas y URL de origen.
Con `SEND_CONFIRMATION = true` el partner recibe un correo de confirmación desde la cuenta
que implementó el script (límite gratuito de Gmail: ~100 correos/día).

> Si editas `Code.gs` después, usa **Implementar → Administrar implementaciones → Editar →
> Nueva versión** para conservar la misma URL.

## 2. Publicar en GitHub Pages

1. Crea un repo en GitHub y sube este proyecto a la rama `main`.
2. En el repo: **Settings → Pages → Source: GitHub Actions**.
3. Cada push a `main` publica automáticamente (`.github/workflows/deploy.yml`) en
   `https://<usuario>.github.io/<repo>/`.

¿Dominio propio (p. ej. `academy.xtt.com.mx`)? En el workflow cambia `SITE` por
`https://academy.xtt.com.mx` y `BASE_PATH` por `/`, añade el dominio en Settings → Pages y
crea el registro CNAME en el DNS.

## Pendientes de contenido

- Horario y zona horaria de las sesiones → `event.time` en `src/data/event.ts`.
