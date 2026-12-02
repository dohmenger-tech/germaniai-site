# germaniai.com

Sitio de GermanIAI: catálogo público de la familia de IA, chat con búsqueda web y fuentes, y libro público de investigaciones revisadas.

## Cómo está armado (desde el 02/12/2026)

| Parte | Dónde vive | Qué hace |
|---|---|---|
| Las páginas (`index.html`, `libro.html`, `estadisticas.html`…) | GitHub Pages → germaniai.com | Páginas fijas. |
| El servidor del chat | El mismo servicio de Render que dohmenger.com (`dohmenger-psiquiatria`), en `https://dohmenger.com/api/germaniai-com` | Chat con la API de Anthropic y búsqueda web, libro, estadísticas, aprobación por email. Código: `germaniai-com.js` del repositorio `Claude-para-VS-Code---DGBC---DOHMENGER`. |
| La base de datos | El Supabase de dohmenger.com, tabla `germaniai_investigaciones` | Solo lo que la persona autoriza a publicar, anonimizado, hasta que el titular lo aprueba. |

No hay un segundo servicio de Render ni otra cuenta: el titular decidió usar el mismo Render, el mismo Supabase y la misma clave de Claude que dohmenger.com. La URL del servidor está en `config.js`.

## Qué falta

- **Ingreso con cuenta, biblioteca privada y panel** (`cuenta.html`, `biblioteca.html`, `panel.html`): siguen apagados. Usaban un Supabase propio que nunca se configuró. Si se hacen sobre el Supabase de dohmenger.com, las cuentas quedarían junto a las de los pacientes, así que antes hay que decidirlo (finalidad declarada ante la AAIP).
- Mientras tanto, las investigaciones se aprueban o se descartan desde el email que le llega al titular.

Ninguna clave va en el código ni en este repositorio, que es público.
