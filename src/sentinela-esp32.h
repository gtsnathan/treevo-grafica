// Sentinela Cloud — complemento para o firmware existente do ESP32-C3.
// Defina SENTINELA_TOKEN e SENTINELA_ROOT_CA ANTES de incluir este arquivo.
// Nunca publique a chave da estação em um repositório.
#pragma once
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiUdp.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <time.h>
#include <math.h>
#include <stdio.h>
#include <string.h>
#include <ctype.h>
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

// Ligar o PC (Wake-on-LAN). Sem SENTINELA_PC_MAC, a função fica desativada.
#ifndef SENTINELA_PC_MAC
#define SENTINELA_PC_MAC ""      // placa de rede com cabo, ex.: "AA:BB:CC:DD:EE:FF"
#endif
#ifndef SENTINELA_PC_IP
#define SENTINELA_PC_IP ""       // opcional, ex.: "192.168.1.10": informa se o PC respondeu
#endif
#ifndef SENTINELA_PC_PORT
#define SENTINELA_PC_PORT 21118  // acesso direto por IP do RustDesk (o instalador ativa)
#endif
#ifndef SENTINELA_WAKE_URL
#define SENTINELA_WAKE_URL "https://graficatreevo.com.br/sentinela-cloud/api/wake"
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
static constexpr uint32_t WAKE_PERIOD = 30000;
static bool parseMac(const char* text, uint8_t mac[6]) {
  unsigned v[6]; char extra;
  if (sscanf(text, "%2x%*1[:-]%2x%*1[:-]%2x%*1[:-]%2x%*1[:-]%2x%*1[:-]%2x%c",
             &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &extra) != 6) return false;
  for (int i = 0; i < 6; i++) mac[i] = (uint8_t)v[i];
  return true;
}
// Pacote mágico: 6 bytes FF + 16 repetições do MAC, em broadcast na rede local.
static bool sendMagicPacket(const uint8_t mac[6]) {
  uint8_t packet[102];
  memset(packet, 0xFF, 6);
  for (int i = 0; i < 16; i++) memcpy(packet + 6 + i * 6, mac, 6);
  WiFiUDP udp;
  bool sent = false;
  for (int i = 0; i < 3; i++) {
    if (udp.beginPacket(WiFi.broadcastIP(), 9)) {
      udp.write(packet, sizeof(packet));
      if (udp.endPacket()) sent = true;
    }
    delay(100);
  }
  return sent;
}
static String computerState() {
  IPAddress ip;
  if (!strlen(SENTINELA_PC_IP) || !ip.fromString(SENTINELA_PC_IP)) return "null";
  WiFiClient probe;
  bool up = probe.connect(ip, SENTINELA_PC_PORT, 1500);
  probe.stop();
  return up ? "true" : "false";
}
static bool commandOk(const String& id) {
  if (id.length() != 24) return false;
  for (unsigned i = 0; i < 24; i++) if (!isxdigit((unsigned char)id[i])) return false;
  return true;
}
// Consulta se há pedido para ligar o PC. Retorna true quando deve confirmar logo em seguida.
static bool pollWake(const uint8_t mac[6]) {
  static String done;            // último pedido executado: nunca repete o mesmo
  String payload = "{\"pcOnline\":" + computerState();
  if (done.length()) payload += ",\"ack\":\"" + done + "\"";
  payload += "}";
  WiFiClientSecure client;
  client.setCACert(SENTINELA_ROOT_CA);
  HTTPClient http;
  http.setConnectTimeout(5000);
  http.setTimeout(5000);
  if (!http.begin(client, SENTINELA_WAKE_URL)) return false;
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + SENTINELA_TOKEN);
  int code = http.POST(payload);
  String answer = code == 200 ? http.getString() : String();
  http.end();
  if (code != 200) { Serial.printf("[Wake] HTTP %d\n", code); return false; }
  int at = answer.indexOf("\"wake\":\"");
  if (at < 0) return false;
  String id = answer.substring(at + 8, at + 32);
  if (!commandOk(id) || id == done) return false;
  if (!sendMagicPacket(mac)) { Serial.println("[Wake] Falha ao enviar o sinal."); return false; }
  done = id;
  Serial.println("[Wake] Sinal para ligar o PC enviado.");
  return true;
}
static void worker(void*) {
  uint8_t pcMac[6];
  const bool wakeEnabled = parseMac(SENTINELA_PC_MAC, pcMac);
  if (strlen(SENTINELA_PC_MAC) && !wakeEnabled) Serial.println("[Wake] MAC do PC invalido.");
  uint32_t lastWake = 0;
  bool wakeNow = true;
  Sample s{};
  bool pending = false, ntp = false;
  for (;;) {
    Sample newest;
    if (xQueueReceive(queue, &newest, pdMS_TO_TICKS(pending ? 15000 : 1000)) == pdTRUE) {
      s = newest;
      pending = true;
    }
    if ((!pending && !wakeEnabled) || WiFi.status() != WL_CONNECTED) continue;
    if (strlen(SENTINELA_TOKEN) != 64 || strlen(SENTINELA_ROOT_CA) < 100) {
      if (pending) Serial.println("[Cloud] Configure a chave e o certificado raiz.");
      pending = false;
      continue;
    }
    if (!ntp) { configTime(0, 0, "pool.ntp.org", "time.nist.gov"); ntp = true; }
    if (time(nullptr) < 1700000000) continue;
    if (wakeEnabled && (wakeNow || (uint32_t)(millis() - lastWake) >= WAKE_PERIOD)) {
      wakeNow = pollWake(pcMac);
      lastWake = millis();
    }
    if (!pending) continue;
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
  if (xTaskCreate(worker, "sentinela-cloud", 10240, nullptr, 1, nullptr) != pdPASS) {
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
