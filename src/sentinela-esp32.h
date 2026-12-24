// Sentinela Cloud — complemento para o firmware existente do ESP32-C3.
// Defina SENTINELA_TOKEN e SENTINELA_ROOT_CA ANTES de incluir este arquivo.
// Nunca publique a chave da estação em um repositório.
#pragma once
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <time.h>
#include <math.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#ifndef SENTINELA_TOKEN
#define SENTINELA_TOKEN ""
#endif
#ifndef SENTINELA_ROOT_CA
#define SENTINELA_ROOT_CA ""
#endif
#ifndef SENTINELA_URL
#define SENTINELA_URL "https://graficatreevo.com.br/sentinela-cloud/api/ingest"
#endif

namespace SentinelaCloud {
struct Sample {
  float temperature, humidity, pressure, pressureMSL, dewPoint, heatIndex;
  float trend3h, trend6h, trend24h, motionScore, rssi;
  uint32_t motionEvents;
  bool motionDetected;
};
static QueueHandle_t queue = nullptr;
static uint32_t lastQueued = 0;
static bool first = true;
static constexpr uint32_t PERIOD = 300000;

static String number(float n) {
  return isfinite(n) ? String(n, 3) : String("null");
}
static String json(const Sample& s) {
  String p = "{";
  p.reserve(480);
  p += "\"temperature\":" + number(s.temperature);
  p += ",\"humidity\":" + number(s.humidity);
  p += ",\"pressure\":" + number(s.pressure);
  p += ",\"pressureMSL\":" + number(s.pressureMSL);
  p += ",\"dewPoint\":" + number(s.dewPoint);
  p += ",\"heatIndex\":" + number(s.heatIndex);
  p += ",\"trend3h\":" + number(s.trend3h);
  p += ",\"trend6h\":" + number(s.trend6h);
  p += ",\"trend24h\":" + number(s.trend24h);
  p += ",\"motionScore\":" + number(s.motionScore);
  p += ",\"rssi\":" + number(s.rssi);
  p += ",\"motionEvents\":" + String(s.motionEvents);
  p += ",\"motionDetected\":" + String(s.motionDetected ? "true" : "false");
  return p + "}";
}
static void worker(void*) {
  Sample s{};
  bool pending = false, ntp = false;
  for (;;) {
    Sample newest;
    if (xQueueReceive(queue, &newest, pdMS_TO_TICKS(pending ? 15000 : 1000)) == pdTRUE) {
      s = newest;
      pending = true;
    }
    if (!pending || WiFi.status() != WL_CONNECTED) continue;
    if (strlen(SENTINELA_TOKEN) != 64 || strlen(SENTINELA_ROOT_CA) < 100) {
      Serial.println("[Cloud] Configure a chave e o certificado raiz.");
      pending = false;
      continue;
    }
    if (!ntp) { configTime(0, 0, "pool.ntp.org", "time.nist.gov"); ntp = true; }
    if (time(nullptr) < 1700000000) continue;
    WiFiClientSecure client;
    client.setCACert(SENTINELA_ROOT_CA); // TLS verificado; nunca usar setInsecure()
    HTTPClient http;
    http.setConnectTimeout(5000);
    http.setTimeout(5000);
    if (!http.begin(client, SENTINELA_URL)) continue;
    http.addHeader("Content-Type", "application/json");
    http.addHeader("Authorization", String("Bearer ") + SENTINELA_TOKEN);
    int code = http.POST(json(s));
    http.end();
    Serial.printf("[Cloud] HTTP %d\n", code);
    if ((code >= 200 && code < 300) || code == 400 || code == 401 || code == 403) pending = false;
  }
}
static bool begin() {
  if (queue) return true;
  queue = xQueueCreate(1, sizeof(Sample));
  if (!queue) return false;
  if (xTaskCreate(worker, "sentinela-cloud", 8192, nullptr, 1, nullptr) != pdPASS) {
    vQueueDelete(queue); queue = nullptr; return false;
  }
  return true;
}
static void tick(const Sample& sample) {
  if (!queue) return;
  const uint32_t now = millis();
  if (!first && (uint32_t)(now-lastQueued) < PERIOD) return;
  first = false; lastQueued = now;
  xQueueOverwrite(queue, &sample);
}
}
