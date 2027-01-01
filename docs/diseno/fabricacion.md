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
- Los núcleos se fusionan en otros de mayor calidad (tier), si se tiene la receta.
- Las armas sirven para avanzar por la dungeon.

**Otro equipo** (2026-12-25)

- También se fabrican armaduras y herramientas.

## Qué funciona y qué puede fallar

Funciona porque cada pieza responde a una pregunta distinta, qué hace el arma y con cuánta fuerza, y eso se explica en una frase. También da sentido a fusionar: un núcleo mejor sube el arma entera.

Puede fallar por tres sitios:

- **Que el rango alto siempre gane.** Si da lo mismo que el bajo y además veneno, los materiales de rango bajo dejan de servir en cuanto aparece otro mejor.
- **Que solo importe el núcleo.** Como lo multiplica todo, lo lógico sería guardar los materiales hasta tener el mejor núcleo. Hace falta que los núcleos se recuperen y que fabricar con uno bajo compense.
- **Que desmontar salga gratis.** Si devuelve todo, los materiales dejan de escasear y elegir no cuesta nada.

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

## Propuesta: desmontar y fusionar

- Desmontar devuelve la mitad de los materiales, redondeando hacia abajo, y siempre el núcleo.
- Fusionar gasta tres núcleos del mismo tier y da uno del siguiente.
- Las recetas de fusión se consiguen en la dungeon, lo que da otro motivo para avanzar.

## Propuesta: mejorar

Mejorar cambia el núcleo del arma por otro de tier más alto, y el anterior se recupera. Sube toda el arma sin añadir reglas nuevas, y conserva su identidad. Para cambiar de material, se desmonta.
