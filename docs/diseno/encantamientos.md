# Encantamientos

Mecánica de midgame y endgame. No entra en la [primera fase del prototipo](prototipo.md).

## Decidido (2027-01-01)

- El tier del arma da **huecos para encantamientos**. Por ejemplo, un arma de tier 4 tendría cuatro.
- Se pueden añadir **en cualquier momento**.
- Ponerlos **tiene un precio**, que se paga con un **material raro que solo sirve para encantar**.
- Uno de ellos es el de **protección**:
  - Protege el arma cuando falla una mejora, y cada fallo gasta una carga.
  - El número de cargas depende de la calidad del encantamiento.
  - Sin cargas, el encantamiento desaparece.
- Se desbloquean más adelante, no al principio (ver [progresion.md](progresion.md)).

Falta confirmar una lectura: un fallo protegido **no cuenta** para los tres fallos del arma **ni desgasta el núcleo**.

## Qué funciona y qué puede fallar

Funciona porque subir de tier da algo más que números: más huecos para dar forma al arma. Las cargas se entienden de un vistazo, y los huecos sirven para muchos encantamientos futuros sin cambiar las reglas.

Puede fallar por tres sitios:

- **Que elimine el riesgo.** Si se puede reponer cada vez que se agota, quien tenga recursos no pierde nunca un arma. El fallo pasa a ser solo un coste.
- **Que el hueco no cueste nada.** Como desaparece al gastarse, lo óptimo es mejorar primero con protección y llenar los huecos después. No llega a competir con otros encantamientos.
- **Que los demás encantamientos no estén a la altura.** Con uno tan valioso, los otros necesitan un atractivo claro.

## Propuesta: un solo material para todos los encantamientos

La protección y los demás encantamientos se pagan con el mismo material raro. Como no se usa para forjar, la duda tiene que estar aquí: gastarlo en proteger un arma o en hacerla más fuerte. También ayuda a que el hueco de la protección cueste algo.

Alternativa: un material distinto para cada encantamiento. Da más objetivos que buscar, pero llena el inventario y elimina esa duda.

Se consigue en zonas avanzadas de la dungeon, así que su aparición es lo que desbloquea los encantamientos, sin una regla aparte.

## Propuesta: el precio sube con el arma

Poner protección cuesta más unidades del material raro cuanto más mejorada está el arma y cada vez que se repone en ella. Se puede salvar siempre, pero llega un punto en que sale mejor fabricar otra. Respeta que se pueda añadir en cualquier momento y evita la protección infinita.

Alternativa: una sola protección por arma. Es más fácil de explicar, pero más rígida.

La protección **no borra** los fallos que el arma ya tenía ni el desgaste de su núcleo.

## Propuesta: cargas según la calidad

| Calidad | Cargas | Armas que llegan a +3 |
|---|---|---|
| Sin encantamiento | 0 | 61 % |
| Común | 1 | 75 % |
| Rara | 2 | 85 % |
| Épica | 3 | 90 % |

Calculado con las probabilidades de mejora propuestas en [fabricacion.md](fabricacion.md), y poniéndolo una vez antes del primer fallo.

## Propuesta: otros encantamientos para llenar huecos

- **Afinado:** más fuerza para un efecto que el arma ya tiene.
- **Eco:** el efecto de la hoja se repite una vez con menos fuerza.
- **Cosecha:** la expedición que lleva el arma trae más materiales.

Quitar un encantamiento lo destruye, para que elegir importe.
