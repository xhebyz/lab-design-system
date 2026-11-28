# Migración a paquetes compartidos

## Límites de paquete

| Paquete | Exportaciones iniciales propuestas | Dependencia interna |
| --- | --- | --- |
| `@seba-araos/brand` | Icono maestro LAB cuando esté disponible, firma y tipografías; recursos de producto bajo rutas explícitas | Ninguna |
| `@seba-araos/tokens` | Paletas primitivas, roles por tema, CSS estándar, adaptador Tailwind v4 y JSON | Ninguna |
| `@seba-araos/ui` | Button, Badge, Section, estilos asociados y más adelante navegación y campos parametrizados | Tokens y, si aplica, brand |
| `@seba-araos/civic` | Catálogo de fuentes, cronología, comparación, etiquetas de procedencia y patrones de simulación | UI; charts y math por entrada opcional |
| `@seba-araos/charts` | Barras, distribución y curvas con datos tipados, formatter configurable y alternativa textual | Tokens |
| `@seba-araos/math` | Fórmula KaTeX accesible y contrato de renderizado | Tokens para estilos opcionales |

## Secuencia propuesta

1. **Proteger la identidad.** Incorporar el maestro LAB desde un archivo o fuente autorizada y registrar ruta, versión y hash. Verificar que el pipeline preserve sus bytes y usar el SVG o imagen desde una ruta dedicada. Mantener separados los recursos de Sala Cuna.
2. **Extraer contratos CSS.** Emitir variables de CSS estándar y exportar las equivalencias `@theme inline` en una hoja opcional. Mapear roles por tema y estado sobre sus primitivas. Aplicar la paleta LAB en un contenedor explícito y probar el contraste de cada rol antes de asignarlo. Mantener las importaciones de Fontsource optativas y documentar cómo se cargan localmente.
3. **Publicar las primitivas.** Migrar Button, Badge y Section con estilos acotados. Mantener React como peer, definir entradas ESM y tipos, y señalar el CSS como side effect. Normalizar API del botón compuesto y verificar teclas y semántica del hijo. Separar el diálogo del header y delegar navegación, persistencia y compartir al consumidor.
4. **Separar datos de presentación.** Los gráficos recibirán series y formatters, sin referenciar `calculate` ni parámetros del RSH. Hacer configurables leyenda, unidades, etiquetas, tabla y símbolos de serie. En math, documentar el origen del LaTeX, declarar la política de contenido y preservar HTML y MathML. Conservar cálculo y normativa en Sala Cuna.
5. **Extraer los patrones cívicos.** Definir registros de procedencia, pares de escenarios y eventos de cronología. Evitar que el paquete incluya datos de Chile, cotizaciones, montos, fechas o lógica del boletín por defecto. Cargar desde el producto la lógica del formulario, sus datos y los enlaces legislativos.
6. **Adoptar y verificar.** Probar primero en un consumidor independiente con ambos temas y controles representativos. Añadir pruebas de contratos, foco, semántica, alternativas a gráficos, zoom/reflow y capturas en tamaños móviles y de escritorio. Migrar Sala Cuna pieza por pieza mediante adaptadores y comparar importes, enlaces, estilos y comportamiento con el original. Publicar versiones semánticas con notas de adopción y licencia definida.

El ZIP es una extracción para esta migración. Los seis nombres identifican destinos propuestos; aún no hay paquetes npm publicados en este entregable.
