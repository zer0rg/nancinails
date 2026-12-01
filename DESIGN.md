# Design

## Campañas estacionales

El diseño descrito a continuación es la base `default`. Las campañas lo amplían
mediante tokens aislados por `data-tema`, sin sustituirlo. El interruptor y los
pasos para añadir campañas están en [README.md](README.md#campañas-de-temporada).

Halloween usa ciruela oscuro, marfil y naranja calabaza, conserva las fuentes y
recupera su imagen de uñas de campaña. Vuelven los murciélagos originales y la
araña sobre el botón de reserva; no hay calabaza decorativa. Los adornos no
interceptan clics ni se pintan sobre los controles de cookies. El movimiento
reducido oculta la bandada. El titular y la reserva son estables entre campañas;
`default` conserva la foto real habitual y elimina la decoración.
La galería mantiene su contraste oscuro/claro; las reservas comparten un acento
naranja en todas las páginas.

Navidad («invierno claro») es la campaña activa. A diferencia de Halloween,
conserva el tema claro por la misma razón que el diseño base: lectura en móvil a
pleno sol. Papel marfil `#faf6ef`, tinta con traza de abeto `#1b2420`, verde abeto
`#1f3d2f` en el fondo de la galería, rojo esmalte `#a3242f` en la reserva y dorado
champán `#d9bf86` en la línea de campaña sobre la placa oscura del hero y, como
detalle, en el filete bajo la cabecera, los bordes y el título de la galería. Dentro de la galería la reserva se invierte a marfil con texto abeto,
como hace el diseño base en su banda oscura: un solo estilo de botón.

La imagen de portada es una manicura navideña de campaña (purpurina roja y
dorada, copo de nieve y lazo) sobre ramas nevadas y luces cálidas, sin ningún
texto incrustado. El mensaje de campaña es una línea sobre el titular: rojo esmalte sobre el
papel crema de escritorio y champán (`--campana-portada`) sobre la portada oscura
del móvil, donde el titular va en marfil; en escritorio la cursiva va en verde
abeto (`--titular-acento`).

Sobre la foto nieva sin parar, con suavidad: catorce copos grandes y algo
translúcidos, cristales nítidos y copos desenfocados, cruzan la imagen de arriba
abajo en bucle lento. Sus fases se reparten por igual, así que siempre entra nieve
nueva por arriba y al cargar ya está nevando. Con veintidós copos parecía una
ventisca.
Los copos diminutos se descartaron porque se leían como motas de polvo. Con
movimiento reducido solo quedan diez, quietos en la franja superior y los bordes,
nunca sobre las uñas ni bajo el texto de la portada.

Los adornos dibujados son pocos y van agrupados. Un gorro de Papá Noel corona la
esquina del botón de reserva. Una escena (muñeco de nieve, árbol y regalos sobre
un montículo de nieve) se apoya en la nieve de la foto, pegada a su esquina
inferior derecha, sin tocar el botón ni el estado de apertura. Anclada al borde
de la foto deja de quedar «en medio de la nada», como cuando iba suelta en la
columna o sobre una franja de nieve. Los dos logotipos llevan
tras «Nails» una pequeña pila de regalos. Guirnaldas de pino con luces, acebo y
bolas cuelgan solo de la galería y de «Dónde estamos», para que nunca se apilen
dos en secciones vecinas. Nada se dibuja sobre las uñas.

## Visual Theme

**Editorial de moda en blanco y negro.** La referencia es una portada de Vogue o Harper's Bazaar: negro sobre blanco, serif de altísimo contraste a tamaño enorme, composición asimétrica y fotografía a sangre.

El tema es claro, no oscuro. La escena que lo decide: una mujer mirando el móvil en la cola del súper de Rivas, a media tarde, con la pantalla al 60% de brillo. Necesita leer un precio y pulsar un botón. Un fondo negro a pleno sol es peor, y esta marca vive de que las fotos de uñas se lean con fidelidad de color, cosa que el blanco favorece.

El ritmo se rompe con **una sección invertida a negro pleno** (la galería). No es decoración: el color de las uñas revienta sobre negro, y la inversión marca el cambio de registro entre "lo que cuesta" y "lo que hace".

## Color

Estrategia: **Restrained**. Monocromo tintado más un acento de menos del 5%. La página no compite con las fotos, las enmarca.

Ningún negro ni blanco puros. Todos los neutros llevan una traza de rosa (hue 350) tomada del propio material fotográfico: a simple vista se lee como blanco y negro, pero evita el gris digital barato.

```css
--tinta:        oklch(0.145 0.006 350);  /* negro de imprenta, texto y fondos invertidos */
--tinta-media:  oklch(0.32  0.005 350);  /* texto sobre fondo oscuro, jerarquía secundaria */
--grafito:      oklch(0.52  0.004 350);  /* texto secundario. 5.3:1 sobre papel */
--linea:        oklch(0.88  0.004 350);  /* divisorias decorativas */
--borde:        oklch(0.62  0.004 350);  /* bordes de controles. 3:1, cumple AA no textual */
--papel-hueso:  oklch(0.965 0.003 350);  /* fondos alternos, apenas perceptible */
--papel:        oklch(0.985 0.002 350);  /* fondo principal */
--laca:         oklch(0.55  0.19  25);   /* rojo esmalte. 4.65:1 sobre papel */
--abierto:      oklch(0.55  0.13  150);  /* estado "abierto ahora". 4.6:1 */
```

Los dos únicos colores con croma real, y ambos se usan con cuentagotas.

`--laca` es el rojo del esmalte clásico, no un acento arbitrario. `--abierto` marca el estado del salón: verde apagado, no de semáforo. El rojo se probó ahí y se descartó, porque un punto rojo junto a "Abierto ahora" contradice al propio texto. Cuando el salón está cerrado, el punto es gris en lugar de rojo: informa sin alarmar.

El mapa incrustado va en escala de grises. Es la única imagen de la página que se desatura, y procede: el color aquí está reservado a las fotos del trabajo, y los verdes y amarillos de Google romperían la paleta entera.

Mientras no hay consentimiento, el hueco del mapa no es un panel gris: muestra la
fotografía real de los puestos del salón, en la misma escala de grises, con la
dirección en marfil sobre un degradado oscuro y las dos acciones («Cargar el mapa»
y «Abrir en Google Maps») como botones de contorno de 44 px. Quien llega a esta
sección ve el sitio al que va a ir.

El verde corporativo de WhatsApp queda prohibido en la interfaz. El botón de reserva es negro sobre blanco; el icono de WhatsApp aparece monocromo dentro del botón.

## Typography

Dos familias, ambas autoalojadas mediante Fontsource. Nada de Google Fonts por CDN: es una fuga de datos personales a un tercero y en España tiene consecuencias legales bajo el RGPD.

**Display: Bodoni Moda Variable.** Serif didona de altísimo contraste, la familia tipográfica de la prensa de moda desde hace dos siglos. No es una elección estética arbitraria: la marca de agua que Nanci lleva años estampando en sus fotos ya es una didona fina en blanco. Se formaliza lo que ya existe.

**Texto: Jost Variable.** Geométrica derivada de Futura, la tipografía histórica de la cosmética (Dior, Calvin Klein). Neutra, muy legible en móvil, y su frialdad geométrica equilibra el dramatismo de la Bodoni.

Escala fluida, ratio mínimo 1.25 entre pasos:

```css
--texto-xs:      0.75rem;                                    /* etiquetas, tracking amplio */
--texto-sm:      0.875rem;
--texto-base:    1.0625rem;                                  /* 17px, cuerpo cómodo en móvil */
--texto-lg:      clamp(1.25rem, 1.1rem + 0.6vw,  1.5rem);
--texto-xl:      clamp(1.75rem, 1.4rem + 1.5vw,  2.5rem);
--texto-2xl:     clamp(2.5rem,  1.8rem + 3.2vw,  4rem);
--texto-3xl:     clamp(3.5rem,  2rem   + 7vw,    7rem);
--texto-display: clamp(3.75rem, 1rem   + 14vw,   12rem);
```

Reglas:

- El titular del hero en escritorio crece con la ventana (`clamp(3rem, 5.6vw, 6.5rem)`, unos 80 px a 1440) hasta llenar su media pantalla en dos líneas.
- Cuerpo de texto limitado a 65ch.
- Bodoni solo a partir de `--texto-xl`. A tamaño pequeño su contraste de trazo se rompe y pierde legibilidad.
- Las etiquetas en versalitas con `letter-spacing: 0.18em` se reservan para el catálogo de servicios. No se repiten como encabezado de cada sección: eso es andamiaje de plantilla.
- Nunca cuerpo de texto en mayúsculas.

## Layout

**Rejilla de 12 columnas, composición asimétrica.** El centrado sistemático es lo que hace que una página parezca plantilla.

- Hero: una sola foto, nunca un mosaico de trabajos. En escritorio la foto va a la derecha, vertical, a toda altura y a su tamaño natural, para que la mano no se amplíe de más. La columna de texto, sobre el papel de la página (crema en Navidad, blanco sin campaña; la placa oscura es solo de la portada móvil), ocupa toda la altura: la línea de campaña y un titular grande que llena la columna arriba, la reserva y el estado en medio, y el horario e Instagram al pie; así nada flota en el vacío. Antes se descartaron dos mitades con el texto flotando a media altura, una portada centrada sobre negro o sobre la foto desenfocada, y una foto a sangre que ampliaba demasiado la mano. En móvil es una portada de revista que ocupa exactamente la primera pantalla visible (`100svh` menos la cabecera, con las barras del navegador): la foto a todo el ancho y con su proporción, para que la mano nunca se corte por los lados, se funde en una placa oscura; encima van el titular en marfil a tamaño de portada, la línea de campaña, la reserva y el estado de apertura. La dirección y el horario siguen debajo. Apilar el texto sobre la foto no cabía en un móvil real: la foto quedaba casi entera bajo el pliegue.
- Bajo la reserva, un único dato concreto: «Abierto ahora · hasta las 20:00» o «Cerrado ahora · abre mañana a las 10:00», calculado en hora de Madrid con el mismo componente que «Dónde estamos» (`EstadoApertura.astro`). Sin JavaScript no se muestra nada. La fila inferior da el horario y enlaza Instagram; no repite la dirección, que ya está en la entradilla.
- Servicios: seis categorías desplegables en la portada, con el catálogo completo dentro de cada una; las páginas de servicio conservan su carta completa. Solo se muestran duraciones, no precios sin confirmar.
- Galería: ocho trabajos iniciales sobre fondo negro, con acceso al resto y al visor completo por categoría. Las fotos conservan su tratamiento y las marcas de agua.
- Salón y equipo: bloque dividido para el local, seguido de una fila compacta de equipo y atención con fotos 3:2 del mismo tamaño, apiladas en móvil. Las tres fotos de detalle también comparten proporción 3:2.
- Sin tarjetas. En ningún sitio. Las tarjetas son la respuesta perezosa y aquí no son la mejor forma de nada.

Espaciado fluido con `clamp()`, variando el ritmo: separaciones amplias entre secciones, agrupaciones apretadas dentro de cada una.

## Components

- **Botón de reserva**: fondo `--tinta`, texto `--papel`, sin radio de esquina (el rectángulo puro es más editorial), icono de WhatsApp monocromo. Estado de foco con contorno desplazado, nunca `outline: none`.
- **Grupo de servicios**: fila de carta con filete superior fino, sin caja ni fondo. Cerrado ya enseña lo que contiene: «4 servicios · Manicura express · …» en `--grafito`, oculto a lectores de pantalla porque la lista repite esos nombres al abrir.
- **Fila de servicio**: nombre en Jost 500, descripción en `--grafito`, línea de puntos flexible, duración y precio en Bodoni. Sin caja, sin fondo, sin borde lateral de color.
- **Pieza de galería**: fotografía a 4:5 con texto alternativo descriptivo real. Sin superposición de texto, sin marco. La marca de agua original de Nanci se conserva: es suya y protege su trabajo.
- **Logo**: componente aislado en `src/components/Logo.astro`. Ahora mismo es una marca tipográfica en Bodoni. La dueña aporta el logotipo definitivo, y se sustituye en ese único archivo.

La barra fija de reserva en móvil no repite el botón principal: espera oculta
mientras el botón del hero (o de la portada de cada servicio) está en pantalla y
sube cuando ese botón ha quedado atrás. Sin JavaScript se muestra siempre.

## Motion

Discreta y orquestada, nunca decorativa.

- Revelado al entrar en pantalla mediante animaciones CSS ligadas al scroll (`animation-timeline: view()`), sin JavaScript. Si el navegador no lo soporta, el contenido aparece visible sin más.
- Servicios: al abrir cada categoría, el contenido aparece con un fundido y desplazamiento de 240 ms; el indicador pasa de «+» a «−». Funciona sin JavaScript y se omite con movimiento reducido.
- Curva de salida exponencial (`cubic-bezier(0.16, 1, 0.3, 1)`). Sin rebote, sin elástico.
- Nunca se animan propiedades de layout. Solo `opacity`, `transform` y `filter`.
- `prefers-reduced-motion: reduce` desactiva todo movimiento de entrada.
