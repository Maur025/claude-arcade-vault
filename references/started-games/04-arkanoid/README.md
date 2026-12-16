# Juego de Arkanoid

Arkanoid para el navegador, hecho con HTML, CSS y JavaScript, sin dependencias. Se desarrolla como ejercicio de curso con un flujo guiado por specs.

## Cómo jugar

Abre `index.html` con doble clic. También puedes levantar un servidor local desde esta carpeta y visitar `localhost:8000`:

```bash
python3 -m http.server
```

### Controles

| Acción                                   | Control                       |
| ---------------------------------------- | ----------------------------- |
| Mover la paleta                          | Flechas izquierda/derecha o ratón |
| Lanzar la bola                           | Espacio                       |
| Reiniciar (al terminar la partida)       | Espacio                       |

El ángulo de rebote depende del punto de la paleta en el que golpea la bola: en el centro sale en vertical y hacia los extremos sale más inclinada.

### Reglas

- Hay 10 niveles fijos. Ganas al completar el décimo.
- Empiezas con 3 vidas. Pierdes una cuando la bola cae por debajo de la paleta.
- Los puntos y las vidas se conservan al pasar de nivel.
- Los bloques de color se rompen con un golpe y dan 10 puntos.
- Los bloques grises necesitan 2 golpes y dan 20 puntos.
- La bola y la paleta (con teclado) aceleran cada 2 niveles.

## Estructura

```text
index.html    Página y canvas de 800x600
style.css     Estilos de la página
game.js       Lógica del juego
levels.js     Disposición de los 10 niveles
assets/       Sprites y sonidos
specs/        Especificaciones de cada funcionalidad
```

## Desarrollo guiado por specs

Las funcionalidades grandes se especifican antes de programarlas, con dos skills de Claude Code:

1. `/spec` crea `specs/NN-slug.md` en estado `Borrador`, sin escribir código.
2. Revisas la spec y cambias su estado a `Aprobado`.
3. `/spec-impl NN-slug` la implementa paso a paso.
4. Se verifican los criterios de aceptación y la spec pasa a `Implementado`.

### Specs implementadas

| Spec | Funcionalidad |
| ---- | ------------- |
| [01](specs/01-mvp-jugable.md) | MVP jugable |
| [02](specs/02-animacion-destruccion-bloques.md) | Animación de destrucción de bloques |
| [03](specs/03-sonidos-rebote-y-destruccion.md) | Sonidos de rebote y destrucción |
| [04](specs/04-niveles-y-dificultad.md) | Niveles y dificultad progresiva |

No hay tests automáticos: cada funcionalidad se prueba a mano contra los criterios de su spec.
