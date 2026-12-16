# Datos para entrenar la IA propia de GermanIAI

Objetivo: juntar desde hoy, con orden, el material con el que más adelante se puede **ajustar (fine-tuning) o entrenar** un modelo propio. Un modelo aprende lo que ve: la calidad y la legalidad de estos datos valen más que la cantidad.

## Qué SÍ entra

| Fuente | Por qué sirve | Quién aprueba |
|---|---|---|
| Respuestas del Libro **aprobadas y publicadas** | Pregunta real anónima + respuesta revisada por el Dr. con fuentes | El Dr. en el panel |
| Catálogo de las 89 IA (`datos/catalogo.json`) | Enseña el enrutamiento y el alcance de cada especialista | Ya es público |
| Directiva GermanIAI (ejemplar vigente) | Enseña las reglas y el estilo | El Titular |
| Textos propios del Dr. (guías del sitio, artículos) | Estilo y criterio clínico general | El Titular |
| Preguntas inventadas (`datos/preguntas-ejemplo.json`) | Cubren huecos sin datos personales | Revisión en el PR |

## Qué NUNCA entra

Historias clínicas, mensajes o cuestionarios de pacientes, la base de contactos, turnos, pagos, ni nada que identifique a una persona. Lo impide el registro ante la AAIP (Ley 25.326) y el secreto profesional (Ley 26.529).

## Formato (JSONL, una línea por ejemplo)

```json
{"id":"libro-0001","fuente":"libro","fecha":"2026-12-16","ia":"DepresIA","familia":"A","pregunta":"…","respuesta":"…","fuentes":["https://…"],"aprobado_por":"Dr. Dohmen","licencia":"propia"}
```

Ese formato se convierte sin pérdida al de los proveedores de fine-tuning (pares «usuario / asistente») o a un corpus para entrenar desde cero.

## Escalones (de barato a caro)

1. **Arneses sobre Claude** (hoy): instrucciones + Libro + herramientas. Costo: el uso de API que ya existe.
2. **Red propia chica** (hoy, `red-neuronal.js`): enrutador que corre gratis en el navegador.
3. **Ajuste fino de un modelo abierto** (Llama, Mistral, Qwen) con LoRA, cuando haya unos 1.000–5.000 ejemplos aprobados: horas de GPU alquilada, del orden de decenas a pocos cientos de dólares por corrida.
4. **Modelo propio desde cero**: millones de dólares y miles de millones de palabras. No tiene sentido antes de tener los escalones anteriores funcionando.
