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

## Inyectar comandos en la unidad simulada

En la compilación `esp32dev_wokwi`, BLE real se reemplaza por una conexión TCP
saliente desde la unidad a `host.wokwi.internal:4002`. Para enviar comandos,
el script Python debe escuchar en el puerto TCP `4002` del host; la unidad se
conecta automáticamente cuando la red simulada `Wokwi-GUEST` está disponible.
Este canal está separado del UART RFC2217 de RadioSim (`4001`), por lo que no
interfiere con el tráfico entre la unidad y el collar.

Cada comando se envía como bytes binarios en el formato
`[cmd_code][param_len][params...]`, sin separadores ni terminadores. `param_len`
debe estar entre `0` y `8`:

- `SET_INTERVAL` (`cmd_code = 0x01`): dos bytes para el intervalo en segundos,
  en big-endian; por ejemplo, `00 0F` para 15 segundos.
- `FIND_ME` (`cmd_code = 0x02`): un byte con la duración en segundos.

El comando se convierte al mismo `BleCommand` utilizado por el transporte BLE
real y sigue el flujo normal de la cola y del envío por RadioSim.
