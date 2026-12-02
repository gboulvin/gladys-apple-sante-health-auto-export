# Apple Santé

Los datos de Apple Salud (pasos, pulso, sueño, peso...) en Gladys, enviados por la app de iPhone [Health Auto Export](https://www.healthyapps.dev/).

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Apple Santé** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Acceso: **nube**. Health Auto Export envía sus datos a una URL pública, que **Gladys Plus** retransmite a tu Gladys.

Requisitos: una suscripción a **Gladys Plus** y la app [Health Auto Export](https://www.healthyapps.dev/) con su automatización **REST API**, una función de pago de la app (no de esta integración).

1. En la pestaña **Configuración**, pega tu clave de API abierta de Gladys Plus en el bloque de **webhooks**: Gladys muestra la URL pública.
2. En Health Auto Export, crea una automatización: tipo **REST API**, formato **JSON**, pega la URL, elige las métricas de salud y los entrenamientos, y la agregación **por día**.
3. Ejecuta la automatización y pulsa **Comprobar el webhook** en Gladys.

La URL es secreta: quien la conozca puede enviar datos a tu Gladys. No la compartas.

Opción: **Valor de la frecuencia cardíaca** (mínimo, promedio o máximo) cuando la exportación agrega la frecuencia cardíaca.

Opción: **Idioma de los nombres de sensores** (inglés, francés, alemán o español). Se aplica al añadir el dispositivo: configúralo antes de añadirlo.

## Uso

El dispositivo **Apple Santé** no lo crea tu iPhone ni se ofrece al instalar: aparece entre los dispositivos descubiertos solo cuando el webhook ha recibido una primera exportación (o cuando **Comprobar el webhook** la encuentra). Añádelo entonces. Los valores de la primera exportación no se guardan; las siguientes rellenan los sensores. Tras reiniciar la integración, el dispositivo se vuelve a ofrecer en la siguiente exportación; uno ya añadido no se ve afectado.

Tiene un sensor por medida: pasos, energía activa, distancia andando y corriendo, tiempo de ejercicio, pisos subidos, sueño (horas), frecuencia cardíaca, frecuencia cardíaca en reposo, oxígeno en sangre, frecuencia respiratoria, peso, grasa corporal, presión sistólica y diastólica. Un sensor queda vacío hasta que la app exporta esa medida. La energía va en kcal, las distancias en km y el peso en kg (convertidos si la app usa kJ, millas o libras). Pasos, energía, distancia, tiempo de ejercicio y pisos son el total del último día de la exportación.

## Escenas y paneles

- **Disparador «Medida de salud recibida»**: se emite por cada medida de una exportación, con las variables `metric` y `value`. Filtra por las medidas que te interesen.
- **Disparador «Entrenamiento recibido»**: se emite una vez por cada entrenamiento nuevo, con `workout`, `duration_minutes`, `distance_km` y `energy_kcal`.
- **Acción «Leer una medida de salud»**: devuelve el último valor recibido (`available`, `value`, `measured_at`) para las siguientes acciones de la escena. Tras un reinicio, los valores se desconocen hasta la próxima exportación.
- **Widget «Resumen de salud»**: mosaicos en directo de pasos, pulso, sueño y peso, y la hora de la última exportación.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-apple-sante-health-auto-export/issues).
