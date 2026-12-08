# Walk With Me 0.3.1 — español

Traducción de la interfaz de Walk With Me para Skyrim SE 1.6.1170.

## Contenido

| Archivo | Para qué |
|---|---|
| `es.json` | Mapa inglés → español que consume `scripts/apply-wwm-es.mjs` en el build |
| `_menu.tsv` | Lista extraída de `src/menu_ui.cpp` con su id (`M###`) |
| `_others.tsv` | Lista extraída del resto de fuentes (`O###`) |
| `_menu-es-1.tsv`, `_menu-es-2.tsv`, `_others-es.tsv` | Traducciones revisadas, por id |
| `candidates.json` | Volcado del extractor (párrafos agrupados) |
| `glossary.md` | Glosario y lista de lo que no se traduce |

## Flujo

```bash
# 1. Extraer del código fuente (una vez por versión del mod)
node scripts/extract-wwm-ui.mjs --source _src/wwm --out translations/wwm/candidates.json

# 2. Revisar _menu.tsv y _others.tsv, escribir las traducciones en los *_es.tsv

# 3. Construir el mapa (falla si un id no existe o una clave se repite)
node scripts/build-wwm-map.mjs --check
node scripts/build-wwm-map.mjs

# 4. Aplicar y compilar (lo hace el workflow)
node scripts/apply-wwm-es.mjs --source _src/wwm --translation translations/wwm/es.json \
  --files src/menu_ui.cpp,src/dialogue_management.cpp,src/formation_controller.cpp,src/plugin.cpp \
  --cmake CMakeLists.txt
```

`apply-wwm-es.mjs` agrupa literales contiguos (`"a " "b "`), así las frases largas se
traducen enteras y se escriben como un solo literal. También añade `/utf-8` al
`CMakeLists.txt`, necesario para que los acentos no se corrompan.

## Build

`.github/workflows/build-wwm-es.yml` compila contra:

- `fatalCMD/walk-with-me` en `1ccaa82c53e65a2feaca171a6182445df4f03993` (0.3.1).
- `alandtse/CommonLibSSE-NG` en `bedcb1e05418baba7b316a650b6180c2dd6007a8` (7.5.1).

El artefacto es `Wayfarer.dll`; en MO2 va en un mod aparte por encima del original.
