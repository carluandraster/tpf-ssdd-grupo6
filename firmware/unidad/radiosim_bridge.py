#!/usr/bin/env python3
"""Forward raw RadioSim UART bytes between the collar and unit Wokwi projects."""

import argparse
import queue
import threading
import time

import serial


FRAME_TYPES = {
    0x01: "TELEMETRY",
    0x02: "COMMAND",
    0x03: "ACK",
}


def crc16_ccitt_false(data: bytes) -> int:
    crc = 0xFFFF
    for byte in data:
        crc ^= byte << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021) & 0xFFFF if crc & 0x8000 else (crc << 1) & 0xFFFF
    return crc


class FrameLogger:
    def __init__(self, direction: str) -> None:
        self.direction = direction
        self.buffer = bytearray()
        self.bytes_received = 0
        self.frames_received = 0
        self.crc_errors = 0
        self.invalid_lengths = 0

    def feed(self, data: bytes) -> None:
        self.bytes_received += len(data)
        self.buffer.extend(data)
        while True:
            sync = self.buffer.find(b"\xaa\x55")
            if sync < 0:
                keep_aa = self.buffer[-1:] == b"\xaa"
                self.buffer[:] = b"\xaa" if keep_aa else b""
                return
            if sync:
                del self.buffer[:sync]
            if len(self.buffer) < 5:
                return

            frame_len = self.buffer[4]
            if not 12 <= frame_len <= 64:
                self.invalid_lengths += 1
                del self.buffer[0]
                continue
            if len(self.buffer) < frame_len:
                return

            frame = bytes(self.buffer[:frame_len])
            expected_crc = int.from_bytes(frame[-2:], "big")
            actual_crc = crc16_ccitt_false(frame[2:-2])
            if actual_crc != expected_crc:
                self.crc_errors += 1
                print(
                    f"{self.direction} CRC ERROR len={frame_len} "
                    f"expected=0x{expected_crc:04X} actual=0x{actual_crc:04X}",
                    flush=True,
                )
                del self.buffer[0]
                continue

            del self.buffer[:frame_len]
            self.frames_received += 1
            dev_id = int.from_bytes(frame[5:7], "big")
            frame_type = FRAME_TYPES.get(frame[3], f"TYPE 0x{frame[3]:02X}")
            print(
                f"{self.direction} {frame_type} dev=0x{dev_id:04X} "
                f"len={frame_len} crc=OK: {frame.hex(' ').upper()}",
                flush=True,
            )


def forward(
    source: serial.Serial,
    destination: serial.Serial,
    direction: str,
    stop: threading.Event,
    errors: queue.Queue[Exception],
    logger: FrameLogger,
) -> None:
    try:
        while not stop.is_set():
            data = source.read(64)
            if data:
                destination.write(data)
                destination.flush()
                logger.feed(data)
    except Exception as error:
        errors.put(error)
        stop.set()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--collar-port", type=int, default=4000)
    parser.add_argument("--unit-port", type=int, default=4001)
    args = parser.parse_args()

    collar = serial.serial_for_url(
        f"rfc2217://127.0.0.1:{args.collar_port}", baudrate=115200, timeout=0.1
    )
    try:
        unit = serial.serial_for_url(
            f"rfc2217://127.0.0.1:{args.unit_port}", baudrate=115200, timeout=0.1
        )
    except Exception:
        collar.close()
        raise

    stop = threading.Event()
    errors: queue.Queue[Exception] = queue.Queue()
    loggers = {
        "collar->unit": FrameLogger("collar->unit"),
        "unit->collar": FrameLogger("unit->collar"),
    }
    threads = [
        threading.Thread(
            target=forward,
            args=(collar, unit, "collar->unit", stop, errors, loggers["collar->unit"]),
            daemon=True,
        ),
        threading.Thread(
            target=forward,
            args=(unit, collar, "unit->collar", stop, errors, loggers["unit->collar"]),
            daemon=True,
        ),
    ]

    print(
        f"RadioSim bridge conectado a collar:{args.collar_port} y "
        f"unidad:{args.unit_port}. Ctrl+C para salir."
    )
    try:
        for thread in threads:
            thread.start()
        last_report = time.monotonic()
        while not stop.wait(0.1):
            now = time.monotonic()
            if now - last_report >= 5:
                for logger in loggers.values():
                    print(
                        f"[bridge] {logger.direction}: {logger.bytes_received} bytes, "
                        f"{logger.frames_received} frames, {logger.crc_errors} CRC errors, "
                        f"{logger.invalid_lengths} invalid lengths",
                        flush=True,
                    )
                last_report = now
    except KeyboardInterrupt:
        pass
    finally:
        stop.set()
        collar.close()
        unit.close()
        for thread in threads:
            thread.join(timeout=1)

    if not errors.empty():
        raise RuntimeError("Falló la comunicación con un servidor RFC2217") from errors.get()


if __name__ == "__main__":
    main()
