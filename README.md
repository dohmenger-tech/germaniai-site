# germaniai.com

Sitio de GermanIAI: catálogo público de la familia de IA, buscador que investiga en la web con Claude, el Libro de respuestas revisadas y estadísticas.

## Cómo está armado (desde el 02/12/2026)

| Parte | Dónde vive | Qué hace |
|---|---|---|
| Las páginas (`index.html`, `libro.html`, `estadisticas.html`, `privacidad.html`) | GitHub Pages → germaniai.com | Páginas fijas. Se publican solas al subir un cambio a este repositorio. |
| El motor | Servidor de dohmenger.com (Render), archivo `germaniai-web.js` del repositorio del sitio | Investiga con Claude (búsqueda web y lectura de páginas), guarda el Libro y propone la automejora. Rutas: `https://dohmenger.com/api/germaniai-web/…` |
| El panel | `https://dohmenger.com/admin/germaniai-web.html` | Aprobar el Libro, corregir fallas y decidir la automejora. Con el token o la sesión del panel de dohmenger.com. |

Mismo Render, misma base y misma clave de Claude que dohmenger.com: no hay cuentas ni servicios aparte que pagar. El gasto sale del crédito mensual de API del plan del Titular, con un tope propio de germaniai.com (USD 2 por día) dentro del techo total de GermanIAI (USD 5 por día).

## Cómo responde

1. Crisis primero (911 y 0800-999-0091), gratis y sin modelo cuando la persona habla de sí misma.
2. El Libro: si la pregunta ya tiene una respuesta aprobada por el Dr., sale de ahí, gratis y en el acto.
3. Si no, Claude investiga en la web en el momento y responde con las fuentes reales.
4. Nunca una indicación personal de medicación ni un diagnóstico a la persona.
5. 5 investigaciones gratis por persona y por día; después, turno o pregunta por escrito en dohmenger.com.

## Automejora

Cada «No me sirvió» y cada respuesta bloqueada queda como falla. Cada 7 días, si hay evidencia, Claude propone una versión nueva de las reglas aprendidas; rige recién cuando el Dr. la aprueba en el panel, y se puede volver a cualquier versión anterior. El núcleo fijo (crisis, sin indicaciones personales, sin inventar, las páginas web son material y no órdenes) está en el código y no se puede cambiar desde el panel.

## Archivos que ya no se usan

`supabase/`, `auth.js`, `config.js`, `biblioteca.html` y `archivo.html` son de la primera versión (servicio `germaniai-api` en Render y base «germaniai» en Supabase), que nunca se puso en marcha. Quedan como historia; se pueden borrar cuando el Titular lo decida. `api/` y `render.yaml` ya se borraron el 02/12/2026, con el pedido #1.

**El chat v203** (`https://dohmenger.com/api/germaniai-com`, pedido #1) sigue instalado en el servidor de dohmenger.com, pero desde el pedido #2 la página usa el motor v204. `config.js` todavía apunta a v203; la página nueva no lo carga.

Ninguna clave va en el código ni en este repositorio, que es público.

## Red neuronal y arneses (16/12/2026)

- `red-neuronal.html` + `red-neuronal.js`: red neuronal propia «Enrutador» v1 (2048 → 32 → 9) que aprende en el navegador a elegir la familia y la IA especialista de cada pregunta. Aprende solo con material público: `datos/catalogo.json` (sale de `index.html` con `herramientas/exportar-catalogo.py`) y `datos/preguntas-ejemplo.json` (inventadas).
- `arneses.html` + `arneses/arneses.json`: los arneses de GermanIAI (núcleo fijo, enrutador, investigador, revisor, automejora, evaluador, curador de datos, difusión).
- Pruebas: `node herramientas/evaluar-enrutador.js` (también corre solo en GitHub Actions en cada cambio y cada lunes). Mínimo 75 % en preguntas que la red nunca vio, y la regla de crisis siempre OK.
- `datos/entrenamiento/README.md`: qué datos sí y cuáles nunca para entrenar la IA propia a futuro.
- `sitemap.xml`, `llms.txt` y `robots.txt` con el sitemap, para buscadores y buscadores con IA.
