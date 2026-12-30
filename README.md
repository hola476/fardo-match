# Match · Fardo en Punta Tech

App de match de Consultora M² para los eventos **Pibas Startuperas** (vie 8/1) y **Los Juegos** (sáb 9/1) de Fardo en Punta Tech.
Sitio estático: HTML + JS, sin compilación.

## Rutas

| Vista | Dirección |
|---|---|
| Inicio de la demo | `/` |
| Celular Pibas | `/#pibas` |
| Celular Los Juegos | `/#juegos` |
| Panel (Cami y Eli) | `/#panel-pibas` · `/#panel-juegos` |
| Pantalla grande | `/#pantalla-pibas` · `/#pantalla-juegos` |

## Modo demo

Mientras `config.js` no tenga los datos de Supabase, la app funciona en **modo demo**: datos ficticios que viven solo en el navegador de cada persona. Sirve para recorrerla y opinar, no para usarla entre celulares distintos.

## Archivos

- `config.js`: textos, preguntas, rompehielos, sorteo, tamaño de los equipos (Pibas de a 4, Los Juegos de a 5), sponsor, panel, charla, premios, firma y conexión. **Lo único que hay que tocar para cambiar contenido.**
- `algo.js`: armado de equipos y feedback grupal.
- `store.js`: datos (demo ahora, Supabase después).
- `icons.js`: íconos de verano en 3D.
- `app.js`: pantallas.

## Publicar en Vercel (una sola vez)

1. Entrar a vercel.com con la cuenta de M².
2. **Add New → Project → Import Git Repository** y elegir `fardo-match`.
3. Framework: **Other**. No hace falta configurar nada más. **Deploy**.
4. Cada cambio que se suba a este repositorio se publica solo.

## Pantalla grande
Para que el sorteo suene, tocar **Activar sonido** una vez al abrir la pantalla.
