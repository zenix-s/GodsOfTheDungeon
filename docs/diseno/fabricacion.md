# Fabricación

## Decidido

**Fabricar es juntar componentes, sin minijuego** (2027-01-01)

- Se meten materiales en la forja en cantidades (x1, x2, x3...), y lo que se mete determina lo que sale.
- Un arma tiene tres partes, y el material de cada una aporta cosas distintas:
  - **Hoja.** Por ejemplo, con material de araña puede salir una hoja que envenena y ralentiza.
  - **Mango.**
  - **Núcleo.**

**El material decide qué, el núcleo decide cuánto** (2027-01-01)

- El **rango del material** decide qué efectos puede dar. En la hoja, uno de rango bajo solo llega a dar daño extra; uno de rango alto da daño, veneno y ralentización.
- El **tier del núcleo** decide la cantidad de todos esos efectos, en el arma entera.

**Qué se puede hacer con un arma** (2027-01-01)

- Fabricarla, mejorarla o desmontarla.
- Desmontarla devuelve cierta cantidad de materiales, el núcleo o ambas cosas.
- Mejorar y desmontar tienen **probabilidad de fallo**.
- Cada fallo al mejorar **desgasta el núcleo**. Cuanto más desgastado está, más probable es la pérdida al desmontar.
- Al **tercer fallo** mejorando, el arma se desmonta.
- Los núcleos se fusionan en otros de mayor calidad (tier), si se tiene la receta.
- Las armas sirven para avanzar por la dungeon.

**Otro equipo** (2026-12-25)

- También se fabrican armaduras y herramientas.

## Qué funciona y qué puede fallar

Funciona porque cada pieza responde a una pregunta distinta, qué hace el arma y con cuánta fuerza, y eso se explica en una frase. También da sentido a fusionar: un núcleo mejor sube el arma entera.

El riesgo al mejorar añade la pregunta «¿lo intento otra vez o me planto?», que es una decisión de verdad y no necesita pantallas nuevas.

Puede fallar por cuatro sitios:

- **Que el rango alto siempre gane.** Si da lo mismo que el bajo y además veneno, los materiales de rango bajo dejan de servir en cuanto aparece otro mejor.
- **Que solo importe el núcleo.** Como lo multiplica todo, lo lógico sería guardar los materiales hasta tener el mejor núcleo. Hace falta que los núcleos se recuperen y que fabricar con uno bajo compense.
- **Que experimentar dé miedo.** Si desmontar suele salir mal, el jugador guarda los materiales buenos y repite lo conocido. Un arma sin fallos debería poder desmontarse con poco riesgo.
- **Que el azar parezca injusto.** Las probabilidades y los fallos acumulados tienen que verse antes de confirmar.

## Propuesta: la fuerza del núcleo se reparte

El núcleo da una cantidad fija de puntos a cada parte, y los efectos de esa parte se los reparten. Ejemplo con una hoja y un núcleo que da 30 puntos:

| Material de la hoja | Daño | Veneno | Ralentización |
|---|---|---|---|
| Hierro, rango bajo | 30 | | |
| Araña, rango alto | 10 | 10 | 10 |

El rango alto da más variedad y el bajo concentra la fuerza, así que los dos siguen siendo útiles. Alternativa: que cada efecto reciba los 30 completos. Subir de rango se nota más, pero los materiales bajos quedan obsoletos.

## Propuesta: qué hace la cantidad

Cada parte admite tres unidades y se pueden mezclar materiales. La cantidad decide el **reparto**, nunca la fuerza total, que es cosa del núcleo. Con los mismos 30 puntos:

| Hoja | Daño | Veneno | Ralentización |
|---|---|---|---|
| Hierro x3 | 30 | | |
| Hierro x2 + araña x1 | 23 | 3 | 3 |
| Araña x3 | 10 | 10 | 10 |

Cada unidad aporta 10 puntos, que se dividen entre sus efectos (los decimales se redondean, y por eso la fila mixta suma 29).

- **A favor:** x1, x2 y x3 tienen un papel propio y las mezclas dan muchas armas.
- **En contra:** hay que enseñar el reparto en pantalla mientras se eligen los materiales.
- **Alternativa más simple:** la cantidad es solo el precio, por ejemplo «una hoja cuesta 3 unidades del mismo material». Se entiende al instante, pero no hay mezclas.

## Propuesta: hoja y mango con papeles distintos

La hoja decide qué pasa al golpear (daño, veneno, ralentización). El mango decide cómo se maneja (velocidad, precisión, críticos). Así un mismo material es una elección distinta en cada sitio.

## Propuesta: resultado fijo que se descubre

La misma mezcla da siempre lo mismo. La primera vez que se usa un material en una parte, sus efectos aparecen como «?», y al forjar quedan apuntados en un recetario.

- **A favor:** hay sorpresa al experimentar y se puede planificar después.
- **En contra:** cuando se conoce todo, o se consulta en internet, la sorpresa se acaba.

## Propuesta: números para mejorar

Cada mejora añade fuerza al arma y gasta materiales, salga bien o mal. Los fallos se acumulan en el arma y no se borran al acertar.

| Mejora | Probabilidad de éxito | Llegar hasta aquí sin perder el arma |
|---|---|---|
| +1 | 80 % | 99 % |
| +2 | 60 % | 90 % |
| +3 | 40 % | 61 % |

La última columna está calculada contando que el tercer fallo desmonta el arma. Un +1 es casi seguro y un +3 es una apuesta. Alternativa: que solo cuenten tres fallos **seguidos**. Es más amable, pero cada acierto borra el riesgo y plantarse deja de tener sentido.

## Aguantar más fallos

**Idea de Sergio, por concretar** (2027-01-01): tres fallos es el límite de partida, y algo que se añada al arma puede darle resistencia o más fallos posibles. Podría ser otro ingrediente, un encantamiento o un material.

| Forma | A favor | En contra |
|---|---|---|
| **Un material del mango** | No añade huecos ni pantallas; se paga renunciando a velocidad o críticos | Menos visible: hay que explicar que el mango protege |
| **Un cuarto ingrediente opcional** | Fácil de entender: «refuerzo» | Si solo protege, se pondrá siempre y acaba siendo un coste más |
| **Un encantamiento posterior** | Permite salvar un arma que ya va mal | Pide un sistema nuevo, con sus materiales y su pantalla |

**Propuesta: el mango.** Un mango hecho entero de un material resistente da un fallo más y no aporta nada más. Así hay que elegir entre un arma mejor ahora o una que pueda llegar más lejos. El encantamiento encaja como ampliación posterior.

Con las probabilidades de arriba, las armas que llegan a +3 serían:

| Fallos que aguanta | Llegan a +3 |
|---|---|
| 3 | 61 % |
| 4 | 75 % |
| 5 | 85 % |

Conviene un máximo de un fallo extra: con cinco queda muy poco riesgo. «Resistencia» puede significar también que cada fallo desgaste menos el núcleo, pero tener las dos cosas a la vez sería difícil de explicar.

## Propuesta: números para desmontar

Fallar al desmontar significa **perder el núcleo**. La mitad de los materiales vuelve siempre, redondeando hacia abajo.

| Fallos del arma | Probabilidad de perder el núcleo |
|---|---|
| 0 | 10 % |
| 1 | 30 % |
| 2 | 60 % |
| 3 (se desmonta sola) | 80 % |

- **A favor:** probar mezclas cuesta poco, y el peligro viene de haber forzado el arma.
- **Alternativa más dura:** perder también los materiales. Da más tensión, pero un solo mal resultado deja al jugador sin nada con lo que seguir.

## Propuesta: el desgaste se queda en el núcleo

Un núcleo recuperado conserva su desgaste, así que usarlo en otra arma hereda el riesgo. Al fusionarlo desaparece: los núcleos gastados tienen una salida y fusionar gana otro uso.

## Propuesta: fusionar

- Fusionar gasta tres núcleos del mismo tier y da uno del siguiente, sin riesgo. Ya hay azar en mejorar y en desmontar.
- Las recetas se consiguen en la dungeon, lo que da otro motivo para avanzar.
