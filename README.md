# Ventanilla

50 juegos para el viaje. Se instala en el iPhone desde Safari y funciona sin conexión.

**Abrir:** https://dieguix10.github.io/app-de-juegos-para-viaje/

## Instalar en el iPhone

1. Abre el enlace en Safari, con internet.
2. En la pestaña Ajustes, espera a ver «Lista sin conexión».
3. Toca Compartir y luego «Añadir a pantalla de inicio».
4. Ábrela una vez desde el icono antes de salir. A partir de ahí funciona en modo avión.

Necesita iOS 16 o posterior.

## Los juegos

- **Arcade**: Serpiente, Piezas, Ladrillos, Planeo, Torre, Saltarín, Cruce, Invasores, Comepuntos, Macedonia, Pinball, Burbujas, Minigolf.
- **Puzles**: 2048, Joyas, Encaje, Frascos, Cables, Almacén, Atasco, Un trazo, Planetas.
- **Lógica**: Sudoku, Buscaminas, Nonograma, Sol y luna, Reinas, Puentes, Código.
- **Palabras**: Cinco letras, El globo, Sopa de letras, Panal, De la A a la Z, Crucigrama, Banderas.
- **Cartas**: Solitario, Carta blanca, Araña, Brisca, Escoba.
- **Mesa**: Ajedrez, Damas, Cuatro en raya, Reversi, Hundir la flota, Dominó, Parchís, Cinco dados, Hockey de aire.

Cada juego tiene tres sellos para el pasaporte, y cada día salen tres retos. Todo se guarda en el propio dispositivo: sin cuentas, sin anuncios y sin servidor.

## Desarrollo

```sh
npm install
npm run dev     # compila en dist/ y lo sirve en local
```

- `src/catalog.js`: lista de juegos, reglas, opciones y sellos.
- `src/games/`: un archivo por juego.
- `src/core/`: portada, motor de lienzo, sonido, cartas y tableros.
- `src/motor/`: rivales de ajedrez, damas, reversi y cuatro en raya, en un hilo aparte.
- `src/data/`: niveles y palabras, creados con los guiones de `tools/`.

Cada cambio en `main` se compila y se publica solo en la rama `gh-pages`.

## Créditos

- Tipografía [Barlow](https://github.com/jpt/barlow), licencia OFL.
- Banderas de [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons), licencia MIT.
- Diccionario de [an-array-of-spanish-words](https://github.com/words/an-array-of-spanish-words), licencia MIT.
- Frecuencias de [FrequencyWords](https://github.com/hermitdave/FrequencyWords), CC BY-SA 4.0.

Las ilustraciones, los sonidos y los niveles son propios.
