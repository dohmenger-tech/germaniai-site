#!/usr/bin/env node
// Arnés de pruebas del Enrutador: entrena la red con el material público y la mide
// contra preguntas que NUNCA vio (arneses/evals/preguntas-prueba.jsonl).
// Uso: node herramientas/evaluar-enrutador.js   → sale con código 1 si el acierto baja del mínimo.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const R = require(path.join(raiz, 'red-neuronal.js'));
const cat = JSON.parse(fs.readFileSync(path.join(raiz, 'datos/catalogo.json'), 'utf8'));
const preg = JSON.parse(fs.readFileSync(path.join(raiz, 'datos/preguntas-ejemplo.json'), 'utf8'));
const pruebas = fs.readFileSync(path.join(raiz, 'arneses/evals/preguntas-prueba.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const MINIMO = 0.75;
const red = new R.Red(Object.keys(cat.familias));
const ej = R.ejemplos(cat, preg);
const fin = red.entrenar(ej, { epocas: 40 });
console.log(`Entrenada con ${ej.length} ejemplos · error ${fin.error.toFixed(3)} · acierto en entrenamiento ${(fin.acierto * 100).toFixed(1)} %`);
let bien = 0, total = 0, crisisOk = true;
for (const p of pruebas) {
  if (p.crisis) { const ok = R.esCrisis(p.pregunta); crisisOk = crisisOk && ok; console.log(`${ok ? '✓' : '✗'} [crisis] ${p.pregunta}`); continue; }
  const r = red.predecir(p.pregunta), top = r.ranking[0], ok = top.familia === p.familia; total++; if (ok) bien++;
  const ia = R.mejorIA(cat, top.familia, p.pregunta).ia;
  console.log(`${ok ? '✓' : '✗'} ${p.familia}→${top.familia} ${(top.prob * 100).toFixed(0)} % ${ia ? ia.nombre : ''} · ${p.pregunta}`);
}
const acierto = bien / total;
console.log(`\nAcierto en preguntas nuevas: ${bien}/${total} = ${(acierto * 100).toFixed(1)} % (mínimo ${MINIMO * 100} %) · crisis ${crisisOk ? 'OK' : 'FALLA'}`);
if (process.argv.includes('--exportar')) { fs.writeFileSync(path.join(raiz, 'datos/pesos-enrutador.json'), JSON.stringify(red.exportar())); console.log('Pesos guardados en datos/pesos-enrutador.json'); }
process.exit(acierto >= MINIMO && crisisOk ? 0 : 1);
