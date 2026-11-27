# Ikigai 生き甲斐 · sitio web bilingüe

Sitio web sobre el concepto japonés de *ikigai*, en español e inglés, desarrollado
en el curso **Programación Web (213025)** de la Universidad Nacional Abierta y a
Distancia (UNAD).

**Sitio publicado:** https://camelojd.github.io/sitio-ikigai/

## Contenido

- `index.html`: portal de idioma (Español / English).
- `es/` y `en/`: inicio, los cuatro pilares, test (pregunta y resultados) y cultura.
- `css/`: estilos en tres archivos (base, layout y componentes).
- `js/main.js`: menú desplegable, slider, saludo según la hora y el idioma, y
  sugerencia de idioma en el portal.
- `images/`: imágenes en WebP y diagramas en SVG.

## Fases del proyecto

1. Conceptualización: tema, investigación cultural y wireframes.
2. Maquetación en HTML5 y CSS3, en dos idiomas.
3. Accesibilidad (WCAG 2.2 AA) y diseño adaptable.
4. Elementos dinámicos con JavaScript.
5. Publicación en GitHub Pages.

## Internacionalización

Cada página declara su idioma con `lang` y enlaza su versión en el otro idioma
con `hreflang`. Las dos versiones tienen carpetas paralelas (`es/` y `en/`) con
nombres de archivo en su propio idioma, y el portal destaca primero el idioma
del navegador o el último visitado, sin redirigir solo.

## Ver el sitio en local

No necesita instalación ni servidor: descarga el repositorio y abre
`index.html` en el navegador.

---

Juan David Camelo Zárate · Ingeniería Multimedia · UNAD · 2026
