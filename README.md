# Recreo

70 juegos en una sola app. Gratis, sin anuncios, sin cuentas y sin conexión.

**Abrir:** https://dieguix10.github.io/app-de-juegos-para-viaje/

## Instalar en el iPhone

1. Abre el enlace en Safari, con internet.
2. En la pestaña Perfil, espera a ver «Lista sin conexión».
3. Toca Compartir y luego «Añadir a pantalla de inicio».
4. Ábrela una vez desde el icono con internet. A partir de ahí funciona también en modo avión.

Necesita iOS 16.2 o posterior.

## Los juegos

- **Arcade**: Serpiente, Piezas, Ladrillos, Planeo, Torre, Saltarín, Cruce, Invasores, Comepuntos, Macedonia, Pinball, Burbujas, Pesca, Lengüetazo, Teclas, Defensa.
- **Multijugador** (varias personas en un solo móvil): Sumo, Circuito, Estelas, Fútbol chapas, Tanques, Reflejos, El impostor, Sin decirlo, Pinta y adivina, La bomba.
- **Puzles**: 2048, Joyas, Encaje, Frascos, Cables, Almacén, Atasco, Un trazo, Planetas, Mahjong, Parejas.
- **Lógica**: Sudoku, Buscaminas, Nonograma, Sol y luna, Reinas, Puentes, Código.
- **Palabras**: Cinco letras, El globo, Sopa de letras, Panal, De la A a la Z, Crucigrama, Banderas.
- **Cartas**: Solitario, Carta blanca, Araña, Brisca, Escoba.
- **Deportes**: Minigolf, Hockey de aire, Billar, Bolos, Canastas, Carretera.
- **Mesa**: Ajedrez, Damas, Cuatro en raya, Reversi, Hundir la flota, Dominó, Parchís, Cinco dados.

Cada juego tiene tres estrellas y cada día salen tres retos. Todo se guarda en el propio dispositivo.

## Desarrollo

```sh
npm install
npm run dev     # compila en dist/ y lo sirve en local
```

- `src/catalog.js`: lista de juegos, reglas, opciones y estrellas.
- `src/pantallas.js`, `src/partida.js`: portada, listas, ficha y la pantalla de juego.
- `src/paleta.js`: los colores de fondo de cada juego.
- `src/games/`: un archivo por juego.
- `src/core/`: motor de lienzo, figuras, sonido, cartas y tableros.
- `src/motor/`: rivales de ajedrez, damas, reversi y cuatro en raya, en un hilo aparte.
- `src/core/juntos.js`, `src/core/grupo.js`: lo común de los juegos para varias personas.
- `src/core/juntos.js`, `src/core/grupo.js`: lo común de los juegos para varias personas.
- `src/data/`: niveles y palabras, creados con los guiones de `tools/`.
- `src/img/`: portadas y figuras en 3D, creadas con los guiones de `tools/blender/`.

Cada cambio en `main` se compila y se publica solo en la rama `gh-pages`.

## Créditos

- Tipografía [Gabarito](https://github.com/naipefoundry/gabarito), licencia OFL.
- Banderas de [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons), licencia MIT.
- Diccionario de [an-array-of-spanish-words](https://github.com/words/an-array-of-spanish-words), licencia MIT.
- Frecuencias de [FrequencyWords](https://github.com/hermitdave/FrequencyWords), CC BY-SA 4.0.

Las ilustraciones, los sonidos y los niveles son propios.
