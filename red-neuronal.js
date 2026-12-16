/* GermanIAI · Red neuronal «Enrutador» (v1, 16/12/2026)
 *
 * Qué es: una red neuronal chica (perceptrón multicapa) que lee una pregunta y
 * estima a qué familia de IA del catálogo le corresponde (A…I). Sirve para
 * aprender cómo funciona una red por dentro y como primer «arnés» de enrutamiento.
 *
 * Cómo está hecha (todo a mano, sin librerías, para que se pueda leer):
 *   1. Texto → números: cada palabra se normaliza (minúsculas, sin tildes); su raíz de 5
 *      letras y sus pedacitos de 4 letras se «hashean» a 2048 casillas (bolsa de rasgos).
 *   2. Capa oculta: 2048 entradas → 32 neuronas con activación ReLU.
 *   3. Capa de salida: 32 → 9 familias, con softmax (probabilidades que suman 100 %).
 *   4. Aprendizaje: descenso por gradiente con retropropagación (backpropagation),
 *      error de entropía cruzada, en varias pasadas («épocas») sobre los ejemplos.
 *
 * Con qué aprende: solo con material público: el catálogo (nombre, alcance y fuentes
 * de cada IA, datos/catalogo.json) y preguntas inventadas (datos/preguntas-ejemplo.json).
 * Nunca con preguntas reales de pacientes.
 *
 * Funciona igual en el navegador (window.RedGermanIAI) y en Node (require).
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.RedGermanIAI = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DIM = 2048, OCULTAS = 32;
  const VACIAS = new Set('el la los las un una unos unas de del al a en y o que qué es por para con sin se me mi mis tu su sus lo le les como cómo cual cuál hay hace muy mas más pero si no ya este esta esto ese esa son ser fue tiene tengo quiero sobre entre desde hasta cuando donde qué cuanto cuánto'.split(' ').map(s => s.normalize('NFD').replace(/[̀-ͯ]/g, '')));

  function tokens(texto) {
    return String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .split(/[^a-z0-9ñ]+/).filter(t => t.length > 1 && !VACIAS.has(t));
  }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % DIM; }
  function vectorizar(texto) {
    const v = new Float32Array(DIM), t = tokens(texto);
    for (const w of t) { v[hash('r:' + w.slice(0, 5))] += 1; const b = '<' + w + '>'; for (let i = 0; i + 4 <= b.length; i++) v[hash('g:' + b.slice(i, i + 4))] += 0.35; }
    let n = 0; for (let i = 0; i < DIM; i++) n += v[i] * v[i]; n = Math.sqrt(n) || 1;
    for (let i = 0; i < DIM; i++) v[i] /= n;
    return v;
  }
  function azar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /** Arma los ejemplos de entrenamiento a partir del catálogo y las preguntas de ejemplo. */
  function ejemplos(catalogo, preguntas) {
    const out = [];
    for (const ia of catalogo.ias) {
      out.push({ x: ia.nombre + ' ' + ia.palabra, y: ia.fam });
      for (const trozo of (ia.alcance + '. ' + ia.fuentes).split(/[.;()]/)) if (tokens(trozo).length >= 2) out.push({ x: ia.palabra + ' ' + trozo, y: ia.fam });
    }
    for (const [fam, lista] of Object.entries(preguntas || {})) if (Array.isArray(lista)) for (const p of lista) { out.push({ x: p, y: fam }); out.push({ x: p, y: fam }); }
    return out;
  }

  class Red {
    constructor(clases, semilla = 7) {
      this.clases = clases; const K = clases.length, r = azar(semilla);
      const g = (n, esc) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = (r() * 2 - 1) * esc; return a; };
      this.W1 = g(DIM * OCULTAS, Math.sqrt(6 / (DIM + OCULTAS))); this.b1 = new Float32Array(OCULTAS);
      this.W2 = g(OCULTAS * K, Math.sqrt(6 / (OCULTAS + K))); this.b2 = new Float32Array(K);
      this.historial = [];
    }
    adelante(v) {
      const K = this.clases.length, h = new Float32Array(OCULTAS), z = new Float32Array(K);
      for (let j = 0; j < OCULTAS; j++) { let s = this.b1[j]; for (let i = 0; i < DIM; i++) if (v[i]) s += v[i] * this.W1[i * OCULTAS + j]; h[j] = s > 0 ? s : 0; }
      let mx = -Infinity; for (let k = 0; k < K; k++) { let s = this.b2[k]; for (let j = 0; j < OCULTAS; j++) s += h[j] * this.W2[j * K + k]; z[k] = s; if (s > mx) mx = s; }
      let sum = 0; for (let k = 0; k < K; k++) { z[k] = Math.exp(z[k] - mx); sum += z[k]; } for (let k = 0; k < K; k++) z[k] /= sum;
      return { h, p: z };
    }
    /** Una época de descenso por gradiente. Devuelve el error medio y el acierto. */
    epoca(datos, tasa = 0.15, semilla = 1) {
      const K = this.clases.length, r = azar(semilla), orden = datos.map((_, i) => i);
      for (let i = orden.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
      let error = 0, bien = 0;
      for (const idx of orden) {
        const { v, y } = datos[idx], { h, p } = this.adelante(v);
        error -= Math.log(p[y] + 1e-9); let am = 0; for (let k = 1; k < K; k++) if (p[k] > p[am]) am = k; if (am === y) bien++;
        const dz = Float32Array.from(p); dz[y] -= 1;                       // gradiente en la salida
        const dh = new Float32Array(OCULTAS);
        for (let j = 0; j < OCULTAS; j++) { let s = 0; for (let k = 0; k < K; k++) { s += dz[k] * this.W2[j * K + k]; this.W2[j * K + k] -= tasa * (dz[k] * h[j] + 1e-4 * this.W2[j * K + k]); } dh[j] = h[j] > 0 ? s : 0; }
        for (let k = 0; k < K; k++) this.b2[k] -= tasa * dz[k];
        for (let i = 0; i < DIM; i++) if (v[i]) for (let j = 0; j < OCULTAS; j++) if (dh[j]) this.W1[i * OCULTAS + j] -= tasa * (dh[j] * v[i] + 1e-4 * this.W1[i * OCULTAS + j]);
        for (let j = 0; j < OCULTAS; j++) this.b1[j] -= tasa * dh[j];
      }
      const res = { error: error / datos.length, acierto: bien / datos.length }; this.historial.push(res); return res;
    }
    entrenar(ejemplosTexto, { epocas = 40, tasa = 0.15, alAvanzar } = {}) {
      const datos = ejemplosTexto.map(e => ({ v: vectorizar(e.x), y: this.clases.indexOf(e.y) })).filter(d => d.y >= 0);
      for (let e = 0; e < epocas; e++) { const r = this.epoca(datos, tasa * (1 - e / (epocas * 1.5)), e + 1); if (alAvanzar) alAvanzar(e + 1, r); }
      return this.historial[this.historial.length - 1];
    }
    predecir(texto) {
      const { h, p } = this.adelante(vectorizar(texto));
      return { ranking: this.clases.map((c, k) => ({ familia: c, prob: p[k] })).sort((a, b) => b.prob - a.prob), ocultas: h, conocidas: tokens(texto).length };
    }
    exportar() { return { version: 1, dim: DIM, ocultas: OCULTAS, clases: this.clases, W1: Array.from(this.W1, x => +x.toFixed(5)), b1: Array.from(this.b1), W2: Array.from(this.W2, x => +x.toFixed(5)), b2: Array.from(this.b2) }; }
  }

  /** Dentro de la familia elegida, la IA cuyo nombre/alcance comparte más raíces con la pregunta. */
  function mejorIA(catalogo, familia, texto) {
    const q = new Set(tokens(texto).map(w => w.slice(0, 6))); let mejor = null, max = -1;
    for (const ia of catalogo.ias) if (ia.fam === familia) {
      const t = tokens(ia.nombre + ' ' + ia.palabra + ' ' + ia.alcance).map(w => w.slice(0, 6)); let s = 0;
      for (const w of new Set(t)) if (q.has(w)) s++;
      if (s > max) { max = s; mejor = ia; }
    }
    return { ia: mejor, coincidencias: max };
  }

  /** Regla fija, antes que cualquier modelo: si la persona habla de hacerse daño, va la ayuda. */
  const CRISIS = /(matarme|suicid|quitarme la vida|no quiero vivir|hacerme dano|cortarme|terminar con todo)/;
  function esCrisis(texto) { return CRISIS.test(String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')); }

  return { Red, ejemplos, vectorizar, tokens, mejorIA, esCrisis, DIM, OCULTAS };
});
