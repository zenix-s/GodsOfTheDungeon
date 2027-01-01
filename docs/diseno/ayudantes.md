# Ayudantes

Farmean en zonas secundarias mientras el personaje principal avanza. Lo que hace cada uno está en [dungeon.md](dungeon.md). No entran en la [primera fase del prototipo](prototipo.md).

## Decidido (2027-01-01)

- Cada ayudante es **especialista** en algo.
- Cada ayudante tiene una **rareza**.

## Aplazado: gacha y fusión (2027-01-01)

Sergio quiere añadir más adelante un sistema de **gacha** para conseguirlos y otro de **fusión** (*merge*) para subir su rareza.

## Qué funciona y qué puede fallar

Gacha y fusión se completan: los repetidos, que suelen ser la parte frustrante de un gacha, pasan a ser la materia prima para subir de rareza. Además, la fusión ya existe con los núcleos, así que el jugador conoce la regla.

Puede fallar por tres sitios:

- **Que tape a la herrería.** Si un ayudante raro rinde más que una buena arma, el progreso sale de las tiradas y no de la forja, que es el centro del juego.
- **Que haya demasiado azar.** Ya lo hay al mejorar y al desmontar. Otra capa puede dar la sensación de que nada depende del jugador.
- **Que coleccionar choque con usar.** Si solo trabajan tres o cuatro a la vez, el resto es un almacén. La fusión lo vacía, pero hay que poder hacerla en lote.

## Propuesta: la rareza multiplica al arma, no la sustituye

El rendimiento de un ayudante es la fuerza de su arma por el factor de su rareza. Uno legendario con un arma mala rinde poco. La forja sigue mandando, y además hay motivo para fabricar buenas armas para ellos.

| Rareza | Factor | Comunes necesarios fusionando de 3 en 3 |
|---|---|---|
| Común | x1 | 1 |
| Raro | x1,25 | 3 |
| Épico | x1,5 | 9 |
| Legendario | x2 | 27 |

Para fusionar, los tres deben tener la misma rareza y especialidad. El resultado es seguro, sin probabilidad de fallo.

## Propuesta: especialidades según la zona

Minerales, bestias y núcleos. Cada una da más cantidad de ese tipo de material. Con tres basta para que importe a quién se manda.

## Propuesta: un gacha que se paga jugando

Las tiradas se consiguen venciendo bosses y farmeando, sin dinero real. Las probabilidades se ven en pantalla, y tras cierto número de tiradas sale seguro uno raro o mejor.

| Modelo | A favor | En contra |
|---|---|---|
| **Solo con recursos del juego** | Mantiene la sorpresa sin sus problemas; el equilibrio se hace pensando en divertir | No da ingresos |
| **Con dinero real** | Es un modelo de ingresos conocido | Condiciona todo el equilibrio, trae obligaciones y sube la edad recomendada |

Si se vendiera por dinero real, a fecha de 2027-01-01 habría que contar con esto:

- Google Play exige mostrar las probabilidades antes de la compra, y Apple tiene una norma similar ([Fenwick](https://fenwick.com/insights/publications/google-play-now-requires-disclosure-of-loot-box-odds)).
- PEGI clasifica para mayores de 16 años los juegos digitales con compra de objetos aleatorios ([Vandal](https://vandal.elespanol.com/noticia/2026293024/los-juegos-digitales-con-cajas-de-botin-seran-para-mayores-de-16-anos-en-la-calificacion-pegi/)). Las noticias consultadas no aclaran si afecta a un gacha que no se paga.
- En España ha habido borradores de ley, sin texto definitivo en octubre de 2026 ([Qué!](https://www.que.es/2026/10/20/pegi-loot-boxes-16-anos/)).

Conviene volver a comprobarlo antes de publicar.
