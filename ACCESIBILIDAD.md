# Accesibilidad visual — Librería Bazar Marvi

## Controles disponibles

El botón flotante aparece en el sitio público (`index.html`, `accesibilidad.html`), el acceso del personal (`acceso.html`) y los módulos Ventas, Administración, Inventario y Gerencia. Abre un panel no modal con estas funciones:

- **Tamaño del texto:** disminuir, aumentar o restablecer. Los pasos disponibles son 90 %, 100 %, 110 %, 120 % y 130 %. El tamaño inicial y el restablecido son 100 %.
- **Colores:** interruptor **Activar presentación accesible** para activar o desactivar la paleta oficial de Marvi.
- **Lectura y navegación:** casillas independientes para *Aumentar espaciado del texto* (valores del criterio 1.4.12), *Resaltar enlaces*, *Fuente de fácil lectura*, *Resaltar foco del teclado* y *Detener animaciones*. Se guardan como `marvi-accessibility-<opción>` (`spacing`, `links`, `font`, `focus`, `motion`) y se aplican con `data-a11y-<opción>="on"` en `<html>`.
- **Restablecer todo** y enlace a la **Declaración de accesibilidad** (`accesibilidad.html`).

El panel puede cerrarse con su botón de cierre o con Escape. Al cerrarlo, el foco vuelve al botón flotante. El panel no bloquea la interacción con el resto de la página.

## Implementación

`accessibility-toggle.js` crea el panel compartido y escala los tamaños tipográficos calculados de los elementos con texto y de los campos de formulario. No cambia el tamaño de fuente de `html`, por lo que las dimensiones Bootstrap definidas en `rem` no se escalan junto con el texto. El escalado también se recalcula al cambiar el viewport y cuando se insertan contenidos dinámicos.

`accessibility.css` contiene los estilos del botón y panel, y aplica la paleta mediante `data-accessibility-colors="on"`. Al desactivar el tema se mantienen los colores originales del sitio. El ajuste de texto no activa ni desactiva el tema de color.

Las páginas conservan Bootstrap 5.3.3. El botón flotante se declara en cada HTML; el panel se crea desde el script compartido para no duplicar su marcado completo.

## Preferencias y almacenamiento

- `marvi-accessibility-text-scale`: porcentaje guardado como texto (`90`, `100`, `110`, `120` o `130`).
- `marvi-accessibility-colors`: estado guardado como texto (`true` o `false`).

Las preferencias se sincronizan entre pestañas mediante el evento `storage` y se restauran al navegar entre páginas del mismo origen. Los errores de almacenamiento se informan en consola, pero no impiden usar los controles en la página actual.

La clave anterior `marvi-accessibility-mode` ya no se lee ni se migra automáticamente, porque representaba conjuntamente texto y colores. No se elimina ni modifica; tampoco se accede a `marvi-products`.

## Identidad visual y tipografía

La presentación accesible usa los colores definidos en la guía: `#B84B00`, `#E6E2E2`, `#D9D9D9`, `#FFFFFF`, `#FAF9F6`, `#082F66`, `#000000`, `#64748B` y `#783000`. Los estados de inventario se diferencian mediante texto además del color; los SVG decorativos de advertencia se ocultan en este modo porque sus colores originales no pertenecen a la paleta.

El proyecto carga **Roboto Slab**. Las tipografías de referencia Patua One, David Libre y Cuprum no están disponibles en los archivos actuales ni se añadieron dependencias para incorporarlas. La implementación conserva la tipografía actual, especialmente cuando el tema accesible está desactivado.

## Validación realizada

Pruebas en navegador local sobre las cinco páginas (versión anterior a la revisión WCAG 2.1):

- Presencia del botón, carga de la hoja de accesibilidad y `position: fixed`.
- Apertura del panel, estado `aria-expanded`, foco inicial en cerrar, cierre con Escape y retorno del foco.
- El botón permaneció anclado a la esquina inferior al desplazar la página.
- Pasos de aumento y disminución, límite de 130 %, restablecimiento a 100 % y tamaño raíz `rem` sin cambios.
- Activación y desactivación de colores sin alterar la escala de texto.
- Persistencia entre los módulos y sincronización de ambas preferencias entre pestañas.
- En viewport de 320 px y escala máxima de texto, las cinco páginas no presentaron desbordamiento horizontal del documento; el panel quedó dentro del viewport.
- La clave `marvi-products` permaneció sin cambios y no se detectaron errores JavaScript de página durante estas interacciones.
- Se comprobó que la presentación desactivada conserva los colores originales de fondo y encabezado en una muestra; al activarla, se aplican los valores oficiales.

No se ejecutó una suite automatizada de ventas/inventario ni una auditoría WCAG con lector de pantalla. La validación no certifica conformidad WCAG.


## Revisión WCAG 2.1 nivel AA (diciembre 2026)

Revisión manual del código de las siete páginas según los criterios A y AA. Cambios realizados:

| Criterio | Problema encontrado | Solución |
|---|---|---|
| 1.1.1 Contenido no textual | Miniaturas con `alt` igual al nombre visible al lado (el lector lo repetía dos veces); avatar decorativo con `alt`. | `alt=""` en imágenes decorativas o redundantes; `alt` descriptivo en la imagen principal del producto. |
| 1.3.1 Información y relaciones | Gerencia usaba `role="tab"` sin panel de pestañas, con `aria-selected` y `aria-pressed` a la vez. El título del detalle de venta era un `div`. | Grupo de botones con `aria-pressed`; el título del detalle pasó a encabezado `h3`. |
| 1.4.1 Uso del color | El módulo activo y la categoría activa se distinguían solo por el color. | Subrayado grueso y negrita además del color. |
| 1.4.3 Contraste mínimo | Texto blanco sobre naranja: 2.4:1 (encabezado, botones de Gerencia, etiquetas del login). Naranja sobre blanco: 2.4:1. Gris secundario sobre gris: 3.7:1. | Texto `#111` sobre naranja (7.8:1); marca «MARVI» en azul en tamaño grande (4.1:1, mínimo 3:1); naranja oscuro `#b84b00` (5.2:1); gris `#4f5357`. |
| 1.4.11 Contraste no textual | Bordes de campos de formulario a 1.3:1; campos del login sin borde. | Borde `#6c757d` (4.7:1) y borde oscuro en el login. |
| 1.4.12 Espaciado del texto | No había forma de comprobarlo ni de activarlo. | Opción «Aumentar espaciado del texto» con los valores exactos del criterio. |
| 2.1.1 Teclado | Las filas de Inventario solo se podían seleccionar con el mouse. | Botón en cada fila con estado `aria-pressed` y foco al campo de stock. |
| 2.2.1 Tiempo ajustable | Los avisos desaparecían a los 2.2 s. | Ahora duran 6 s. |
| 2.4.3 Orden del foco | Al eliminar un producto del ticket se perdía el foco. | El foco pasa al siguiente control del ticket o al buscador. |
| 2.4.7 Foco visible | El contorno azul no se veía sobre fondos azules. | Contorno blanco con anillo oscuro en esas zonas; opción de foco reforzado. |
| 3.2.5 Cambio a petición (AAA, buena práctica) | Los enlaces a WhatsApp abrían una pestaña sin avisar. | Texto oculto para lectores: «(se abre en una pestaña nueva)». |
| 3.3.1 / 3.3.3 Identificación de errores y sugerencias | Errores del login y del formulario de contacto no asociados a los campos. | `aria-invalid`, `aria-describedby`, mensajes que empiezan por «Error:», indican cómo corregir y llevan el foco al primer campo con error. |
| 4.1.3 Mensajes de estado | Los cambios del ticket de venta no se anunciaban. | Región `aria-live` que anuncia producto, cantidad y total; el indicador de horario solo se anuncia si cambia. |

Se mantienen: enlace para saltar al contenido, `lang="es"`, títulos de página únicos, puntos de referencia, etiquetas en todos los campos, `autocomplete` en el login y el contacto, tablas con `th`/`scope`, respeto de `prefers-reduced-motion` y regiones con desplazamiento accesibles por teclado.

### Pendiente para certificar la conformidad

Esta revisión es manual y no reemplaza una auditoría. Antes de declarar conformidad total se recomienda:

1. Ejecutar Lighthouse (Accesibilidad) y la extensión axe DevTools en cada página.
2. Recorrer cada página solo con teclado.
3. Probar con un lector de pantalla (NVDA en Windows) el login, una venta completa y la edición de stock.
4. Comprobar zoom al 200 % y ancho de 320 px.

El mapa de Google Maps y WhatsApp son servicios de terceros; por eso la declaración pública indica conformidad **parcial**.
