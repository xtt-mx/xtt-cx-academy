# DESIGN.md: XTT CX Academy 2027

Fuente de verdad visual. Todo cambio de UI se revisa contra este archivo.

## Brief
- **Qué:** landing de registro para 3 sesiones en línea de capacitación comercial (6, 7 y 14 de enero de 2027, 1 h 30 min cada una).
- **Para quién:** partners de XTT (revendedores/integradores de CX y telecom en LATAM). Público B2B, ocupado, que llega desde WhatsApp o correo, a menudo en el móvil.
- **Trabajo principal de la página:** que el partner entienda en 5 segundos qué es, cuándo es, y se registre.
- **Marca:** XTT lidera (identidad de xtt.com.mx). Five9, Heynow y Khomp son el ecosistema de soluciones: aparecen como logos en el programa, nunca compiten con XTT.

## Idea visual: "el calendario es el hero"
Lo único realmente específico de este evento son **tres fechas**. En vez de un hero genérico, el hero muestra la cuadrícula real de enero de 2027 con el 6, el 7 y el 14 encendidos en azul. La cuadrícula de bloques retoma el recuadro del logo de XTT. El calendario informa, no decora.

## Tipografía
- **Display:** League Gothic (tipografía de XTT). Condensada, en mayúsculas, solo en tamaños grandes: título, fechas y números del calendario.
- **Texto e interfaz:** Lato (tipografía de XTT). Solo pesos 400 y 700.
- Prohibidas: Inter, Space Grotesk, Geist, cualquier serif cursiva de acento y monospace para etiquetas.
- Escala con saltos reales: el título del hero ≥ 5× el texto. Líneas de texto ≤ 66 caracteres.

## Color (tokens en `src/styles/global.css`)
| Token | Hex | Uso |
|---|---|---|
| `--ink` | `#060607` | Fondo oscuro (marca XTT) |
| `--paper` | `#F4F4F1` | Fondo claro de la sección editorial (módulos y registro) |
| `--signal` | `#0A2DFF` | Azul de marca: bloques de fecha, botón principal. Solo superficies, nunca texto pequeño sobre oscuro |
| `--signal-ink` | `#051FD9` | Azul para texto y enlaces sobre `--paper` |
| `--signal-soft` | `#8FA6FF` | Azul para texto sobre `--ink` |
| `--fog` | `#A3A3AD` | Texto secundario sobre oscuro (contraste AA ≥ 7:1) |
| `--graphite` | `#4A4A52` | Texto secundario sobre claro |

Un dominante (tinta/papel) y un único acento (azul). Sin gradientes de color, sin brillos ni sombras de color.

## Composición
- Ritmo: **oscuro (hero) → claro (intro + módulos + registro) → oscuro (cierre/footer)**. El cambio de fondo marca el paso de "qué es" a "qué hago".
- Hero asimétrico: texto alineado a la izquierda y calendario a la derecha. En móvil, el calendario va después del CTA, para que el botón quede en la primera pantalla.
- Los módulos son **filas de agenda**, no tarjetas: fecha grande a la izquierda, contenido a la derecha y una línea divisoria. La numeración está permitida porque es una secuencia real.
- El formulario va junto al mensaje de cierre, en dos columnas en escritorio y apilado en móvil.

## Formas
- Esquinas **rectas** en toda la página (radio 0), coherente con el recuadro del logo de XTT. Única excepción: ninguna.
- Bordes de 1px solo donde separan información (filas de agenda, campos del formulario).
- Sin sombras, sin glassmorphism y sin tarjetas con borde de color.

## Logos
- Monocromos (blanco sobre oscuro, tinta sobre claro) mediante `mask-image`, para que las cuatro marcas convivan sin ruido.
- Cabecera y footer: solo el logo de XTT.
- Ecosistema (Five9, Heynow, Khomp): franja "Ecosistema XTT" en la intro y logos de cada día en el programa.

## Motion (nivel A: solo CSS + scroll-driven animations nativas, 0 KB de librerías)
Idea única: **bloques que se construyen**, como el recuadro de XTT.
- **Entrada del hero (~1,6 s, una vez):** las líneas del título suben desde una máscara; las casillas del calendario se arman en diagonal; luego se encienden 6 → 7 → 14.
- **Borde pixelado** (`PixelEdge.astro`) entre la zona oscura y la clara: los bloques se encienden de golpe (`steps(1)`) ligados al scroll. Es decorativo.
- **Agenda:** la línea divisoria se dibuja y el número grande de fecha sube desde su máscara, ligados al scroll. **Títulos y descripciones nunca se mueven.**
- **Calendario interactivo:** los días de sesión son enlaces a su fila, con una etiqueta en hover/foco; al llegar, la fila destella.
- **Botones:** un bloque barre de izquierda a derecha en hover (solo con puntero fino) y escala 0,97 al presionar.
- **Registro exitoso:** 9 bloques azules se ensamblan en un cuadrado y se disuelven para revelar el logo de XTT; luego entra el texto.
- Prohibido: fade de texto al hacer scroll, parallax sobre texto, scroll secuestrado, scroll suave tipo Lenis, cursores personalizados.
- Solo `transform`, `opacity` y `clip-path`. Easing de salida `--ease-out`; interacciones en 120–260 ms.
- **Reduced motion:** sin retardos ni duraciones, todo visible al instante; el borde pixelado queda como escalera estática. Sin soporte de `animation-timeline` también queda estático.

## Copy
- Usar el texto aprobado por XTT (versión corregida del 27 nov 2026) y no inventar beneficios, cifras ni ponentes.
- Botón principal: "Regístrate aquí" (hero y formulario); en la cabecera, "Regístrate".
- Datos pendientes (horario) en `src/data/event.ts`, visibles como "Horario por confirmar".

## Antipatrones a evitar en esta página
Badge sobre el H1 · 3 tarjetas iguales con icono · fila de estadísticas · gradiente morado · eyebrows en MAYÚSCULAS tracked en cada sección · flechas en todos los enlaces · emoji · glassmorphism · texto gris bajo contraste sobre negro · scroll secuestrado.

## Verificación (obligatoria tras cada cambio de UI)
1. Capturas a 375, 768 y 1440 px en el navegador integrado.
2. Consola sin errores.
3. Navegación con teclado: foco visible y orden lógico.
4. Antes de entregar: Lighthouse (móvil) ≥ 95 en rendimiento y accesibilidad.
