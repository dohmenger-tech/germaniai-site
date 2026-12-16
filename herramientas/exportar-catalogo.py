#!/usr/bin/env python3
"""Saca el catálogo (const D y const F) de index.html y lo guarda en datos/catalogo.json.
Correr después de cambiar el catálogo:  python3 herramientas/exportar-catalogo.py
La red neuronal (red-neuronal.js) se entrena con este archivo."""
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
s = (raiz / 'index.html').read_text(encoding='utf-8')
dec = json.JSONDecoder()
D, _ = dec.raw_decode(s[s.index('const D=') + 8:])
F, _ = dec.raw_decode(s[s.index('F={') + 2:])
salida = {'familias': F, 'ias': [{k: d[k] for k in ('n', 'nombre', 'palabra', 'fam', 'alcance', 'fuentes')} for d in D]}
(raiz / 'datos' / 'catalogo.json').write_text(json.dumps(salida, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(D), 'IA en', len(F), 'familias → datos/catalogo.json')
