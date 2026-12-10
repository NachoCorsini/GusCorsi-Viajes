# Catálogo Guscorsi — Viajes de Gustavo Corsini

Web catálogo de viajes con globo 3D, animaciones al hacer scroll, galería 360° y contacto por WhatsApp.

## Cómo verla
Doble click en `index.html`. Hace falta conexión a internet: las librerías (Three.js, GSAP, Lenis) y las fuentes se cargan desde CDN.

## Cómo cambiar los viajes
Todo está en **`js/data.js`**:

- `CONTACTO`: nombre, número de WhatsApp (formato `549` + característica + número, sin el 15) y ciudad de origen de las rutas del globo.
- `DESTINOS`: la lista de viajes. Copiá un bloque `{ ... }`, cambiá los datos y listo: aparece solo en el recorrido del globo, el catálogo, la galería 360°, los filtros y el modal.
  - `lat` / `lon`: coordenadas del destino (se sacan de Google Maps: click derecho sobre el lugar → copiar coordenadas).
  - `escena`: estilo de la ilustración (`montana`, `cataratas`, `glaciar`, `cerros`, `playa`, `ruinas`, `ciudad`).
  - `imagen`: para usar una foto real, guardala en `img/` y poné `'img/nombre.jpg'`.

> ⚠ Los destinos actuales son **de ejemplo**: hay que reemplazarlos por los viajes reales.

## Estructura
```
index.html        página
css/styles.css    estilos
js/data.js        ← datos editables (destinos y contacto)
js/main.js        animaciones, catálogo, modal, galería
js/globe.js       globo 3D (Three.js)
js/posters.js     ilustraciones automáticas de cada destino
js/landmask.js    mapa de continentes del globo (no editar)
img/              fotos reales (opcional)
```

## Publicarla
Es un sitio estático: se puede subir tal cual a Netlify (arrastrando la carpeta), GitHub Pages, Vercel o cualquier hosting.
