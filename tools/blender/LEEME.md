# Ilustraciones en 3D

Las portadas, las figuras y el icono se modelan con código y se renderizan con Blender 4.5 (módulo `bpy` de Python) y Pillow. Desde esta carpeta:

```sh
python run.py e1 cov 720 900 40 serpiente torre   # portadas (escenas en e1, e2, e3 y e4)
python portadas.py cov pre ../../src/img ../../src/covers.json serpiente torre
python spr.py figuras                              # figuras de los juegos (SAM=8 para una prueba rápida)
python spr2.py figuras                             # figuras de la versión 3: personajes, torres, peces, mahjong…
python empaqueta.py figuras ../../src/img/s ../../src/sprites.json
python ico.py                                      # dado del icono → guardar como icono.webp y ejecutar ../icons.mjs
```

`portadas.py` reescribe `covers.json` con los juegos indicados: para una actualización completa hay que pasarle los 70. `gente.py` modela a los personajes que salen en los juegos con amigos.
