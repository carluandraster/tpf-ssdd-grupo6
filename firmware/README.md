# Simulación del firmware con Wokwi y RadioSim

Esta guía explica cómo ejecutar los diagramas del collar y de la unidad y
conectar ambos proyectos mediante el puente RadioSim.

## Requisitos

- Visual Studio Code.
- La extensión **PlatformIO IDE** para compilar los proyectos.
- La extensión **Wokwi Simulator** para ejecutar los diagramas.
- Python 3 y `pip`.

Instala las extensiones desde la vista **Extensions** de Visual Studio Code.

## Ejecutar los simuladores

Abre cada proyecto en una ventana separada de Visual Studio Code:

1. Abre la carpeta `firmware/collar`.
2. Abre la carpeta `firmware/unidad` en otra ventana.
3. En una terminal de cada proyecto, compila el firmware:

   En `firmware/collar`:

   ```sh
   pio run -e nano_wokwi
   ```

   En `firmware/unidad`:

   ```sh
   pio run -e esp32dev_wokwi
   ```

4. En cada ventana, abre la paleta de comandos con `Ctrl+Shift+P` y ejecuta
   **Wokwi: Start Simulator**. La ventana del collar usa
   `firmware/collar/diagram.json`; la de la unidad usa
   `firmware/unidad/diagram.json`.
5. Deja ambos simuladores ejecutándose. Sus servidores RFC2217 escuchan en los
   puertos locales `4000` (collar) y `4001` (unidad).

## Conectar el collar y la unidad

Con los dos simuladores en ejecución, abre una terminal desde
`firmware/unidad`, instala la dependencia del puente y ejecútalo:

```sh
python3 -m pip install -r radiosim-requirements.txt
python3 radiosim_bridge.py
```

El puente intercambia los bytes de RadioSim en ambas direcciones y muestra en
la terminal las tramas recibidas y el estado de su CRC. Déjalo ejecutándose
mientras pruebas la comunicación. Para detenerlo, pulsa `Ctrl+C`.

Si los simuladores o el puente no logran conectarse, comprueba que ambos
diagramas sigan ejecutándose y que los puertos `4000` y `4001` estén libres.
