#!/usr/bin/env python3
"""Send BLE-style commands to the simulated unit over TCP."""

import socket


HOST = "0.0.0.0"
PORT = 4002


def build_set_interval_command(interval: int) -> bytes:
    if not 5 <= interval <= 3600:
        raise ValueError("El intervalo debe estar entre 5 y 3600 segundos.")
    return bytes((0x01, 2, interval >> 8, interval & 0xFF))


def build_find_me_command(duration: int) -> bytes:
    if not 0 <= duration <= 60:
        raise ValueError("La duración debe estar entre 0 y 60 segundos.")
    return bytes((0x02, 1, duration))


def build_request_telemetry_command() -> bytes:
    return bytes((0x03, 0))


def read_integer(prompt: str, minimum: int, maximum: int) -> int:
    while True:
        value = input(prompt).strip()
        try:
            number = int(value)
        except ValueError:
            print("Ingresa un número entero.")
            continue

        if minimum <= number <= maximum:
            return number
        print(f"El valor debe estar entre {minimum} y {maximum}.")


def handle_client(connection: socket.socket, address: tuple[str, int]) -> int:
    print(f"\nUnidad conectada desde {address[0]}:{address[1]}.")
    print(
        "Escribe 1 para SET_INTERVAL, 2 para FIND_ME, "
        "3 para REQUEST_TELEMETRY o 0 para salir."
    )

    while True:
        option = input("\nOpción: ").strip()
        if option == "0":
            return 0
        if option == "1":
            interval = read_integer("Intervalo en segundos (5-3600): ", 5, 3600)
            command = build_set_interval_command(interval)
            label = f"SET_INTERVAL a {interval} segundos"
        elif option == "2":
            duration = read_integer("Duración de FIND_ME en segundos (0-60): ", 0, 60)
            command = build_find_me_command(duration)
            label = f"FIND_ME durante {duration} segundos"
        elif option == "3":
            command = build_request_telemetry_command()
            label = "REQUEST_TELEMETRY"
        else:
            print("Opción no válida. Elige 1, 2, 3 o 0.")
            continue

        try:
            connection.sendall(command)
        except OSError as error:
            print(f"Se perdió la conexión con la unidad: {error}")
            return 0

        print(f"Enviado {label}: {command.hex(' ').upper()}")


def main() -> None:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server:
        server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        server.bind((HOST, PORT))
        server.listen()
        print(f"Escuchando conexiones de la unidad en el puerto TCP {PORT}.")
        print("Inicia la simulación Wokwi de la unidad para conectarla.")

        opcion=3
        while opcion != 0:
            try:
                connection, address = server.accept()
            except KeyboardInterrupt:
                print("\nCerrando AppCelular.")
                return

            with connection:
                opcion=handle_client(connection, address)
            print("Esperando que la unidad vuelva a conectarse...")


if __name__ == "__main__":
    main()
