# Accesibilidad visual — Librería Bazar Marvi

## Controles disponibles

El botón flotante aparece en Inicio, Ventas, Administración, Inventario y Gerencia. Abre un panel no modal con dos funciones independientes:

- **Tamaño del texto:** disminuir, aumentar o restablecer. Los pasos disponibles son 90 %, 100 %, 110 %, 120 % y 130 %. El tamaño inicial y el restablecido son 100 %.
- **Colores:** interruptor **Activar presentación accesible** para activar o desactivar la paleta oficial de Marvi.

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

Pruebas en navegador local sobre las cinco páginas:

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
