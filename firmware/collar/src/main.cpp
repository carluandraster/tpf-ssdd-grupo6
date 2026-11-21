#include <Arduino.h>

void setup() {
  Serial.begin(115200);
  Serial.println("Collar: entorno de firmware preparado");
}

void loop() {
  delay(1000);
}

