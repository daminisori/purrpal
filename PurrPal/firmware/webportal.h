/**
 * webportal.h — Dual-Mode Wi-Fi (AP + Cloud Bridge) & Live Companion Dashboard
 * 
 * Target: ESP8266 NodeMCU
 * Features:
 * - Self-hosted Air-Gapped Hotspot ("PurrPal-Cat", Open, IP 192.168.4.1)
 * - Captive Portal DNS redirection
 * - Optional Wi-Fi Station (WIFI_AP_STA) saved to EEPROM for live Cloud Sync
 * - Zero-dependency HTTPS bridge to https://purrpal-studio.vercel.app/api/bridge
 * - Bidirectional command execution (Web -> Physical OLED & Hardware -> Web)
 */

#ifndef PURRPAL_WEBPORTAL_H
#define PURRPAL_WEBPORTAL_H

#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecureBearSSL.h>
#include <DNSServer.h>
#include "config.h"
#include "animations.h"
#include "tasks.h"
#include "companion.h"
#include "motion.h"
#include "gestures.h"
#include "sound.h"

#define AP_SSID "PurrPal-Cat"
#define DNS_PORT 53
#define CLOUD_BRIDGE_URL "https://purrpal-studio.vercel.app/api/bridge"

#ifndef WEBPORTAL_GLOBAL_STATE_DEFINED
#define WEBPORTAL_GLOBAL_STATE_DEFINED
static DNSServer dnsServer;
static ESP8266WebServer webServer(80);
static bool portalOnline = false;
static String syncedClockTime = "Syncing...";
static unsigned long lastCloudSyncTime = 0;
static int lastCloudMood = -1;
static int lastCloudDone = -1;
static bool lastCloudPir = false;
static bool cloudBridgeOnline = false;
#endif

static const char PURRPAL_DASHBOARD_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>PurrPal Live Companion</title>
  <style>
    :root {
      --bg: #0b0f19;
      --card: #151c2c;
      --border: #25304a;
      --accent: #38bdf8;
      --pink: #f472b6;
      --green: #34d399;
      --amber: #fbbf24;
      --purple: #a78bfa;
      --text: #f1f5f9;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 14px; max-width: 460px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .brand { font-size: 1.2rem; font-weight: 800; letter-spacing: 0.5px; color: var(--accent); }
    .badge { font-size: 0.68rem; padding: 4px 10px; border-radius: 999px; background: #1e293b; border: 1px solid var(--border); color: var(--green); font-weight: 600; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 14px; margin-bottom: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.25); }
    .cat-stage { text-align: center; padding: 12px 10px; background: #0f1523; border-radius: 12px; border: 1px dashed var(--border); margin-bottom: 10px; }
    .cat-face { font-family: "Courier New", monospace; font-size: 2rem; font-weight: 700; color: var(--accent); margin-bottom: 6px; letter-spacing: 2px; }
    .pill-row { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
    .mood-pill { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: rgba(56,189,248,0.15); color: var(--accent); text-transform: uppercase; }
    .xp-pill { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: rgba(167,139,250,0.16); color: var(--purple); }
    .stats-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .stat-box { background: #0f1523; border-radius: 10px; padding: 9px; text-align: center; border: 1px solid var(--border); }
    .stat-val { font-size: 1rem; font-weight: 700; color: var(--text); }
    .stat-lbl { font-size: 0.68rem; color: var(--muted); text-transform: uppercase; margin-top: 2px; }
    .section-title { font-size: 0.76rem; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
    .habit-item { padding: 9px 11px; border-radius: 10px; background: #0f1523; border: 1px solid var(--border); margin-bottom: 7px; cursor: pointer; }
    .habit-item.active { border-color: var(--accent); background: rgba(56,189,248,0.08); }
    .habit-top { display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; margin-bottom: 5px; }
    .bar-bg { width: 100%; height: 7px; background: #1e293b; border-radius: 99px; overflow: hidden; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--green)); border-radius: 99px; transition: width 0.3s ease; }
    .btn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .btn-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
    button { border: none; border-radius: 10px; padding: 10px 8px; font-size: 0.82rem; font-weight: 700; cursor: pointer; color: #0b0f19; transition: transform 0.1s; }
    button:active { transform: scale(0.96); }
    .btn-treat { background: var(--amber); }
    .btn-pet { background: var(--pink); }
    .btn-log { background: var(--green); }
    .btn-view { background: var(--accent); }
    .btn-focus { background: var(--purple); color: #0b0f19; }
    .btn-ghost { background: #1e293b; color: var(--text); border: 1px solid var(--border); }
    .mood-bar { display: flex; flex-wrap: wrap; gap: 6px; }
    .mood-btn { flex: 1 1 28%; padding: 7px 6px; font-size: 0.72rem; background: #0f1523; color: var(--text); border: 1px solid var(--border); border-radius: 8px; }
    .focus-timer { font-family: "Courier New", monospace; font-size: 1.5rem; font-weight: 800; color: var(--purple); text-align: center; margin-bottom: 8px; }
    .lux-warn { color: var(--amber); font-weight: 700; }
    .wifi-input { width: 100%; padding: 9px 10px; border-radius: 8px; border: 1px solid var(--border); background: #0f1523; color: var(--text); margin-bottom: 7px; font-size: 0.84rem; }
    details { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 11px 14px; margin-bottom: 12px; }
    summary { font-size: 0.78rem; font-weight: 700; color: var(--muted); text-transform: uppercase; cursor: pointer; }
    .tel-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; font-size: 0.75rem; color: var(--muted); }
    .tel-item { background: #0f1523; padding: 7px 9px; border-radius: 8px; border: 1px solid var(--border); }
    .tel-item b { color: var(--text); display: block; margin-top: 2px; font-size: 0.8rem; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">🐾 PURRPAL</div>
    <div class="badge" id="connBadge">● LOCAL LIVE</div>
  </div>

  <div class="card">
    <div class="cat-stage">
      <div class="cat-face" id="catFace">( ^ . ^ )</div>
      <div class="pill-row">
        <span class="mood-pill" id="moodText">MOOD: HAPPY</span>
        <span class="xp-pill" id="xpText">Lv.1 • 15 XP</span>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-box">
        <div class="stat-val" id="presenceVal">AT DESK</div>
        <div class="stat-lbl">PIR Sentinel</div>
      </div>
      <div class="stat-box">
        <div class="stat-val" id="luxVal">GOOD</div>
        <div class="stat-lbl">Eye-Strain Light</div>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="section-title">
      <span>☁️ Vercel Cloud Wi-Fi Sync</span>
      <span id="staBadge" style="color:var(--amber)">NOT LINKED</span>
    </div>
    <p style="font-size:0.74rem;color:var(--muted);margin-bottom:8px;">Connect ESP8266 to your Wi-Fi / Mobile Hotspot to sync live with <b>purrpal-studio.vercel.app</b>:</p>
    <input class="wifi-input" id="wifiSsid" placeholder="Wi-Fi / Hotspot Name (SSID)">
    <input class="wifi-input" id="wifiPass" type="password" placeholder="Wi-Fi Password">
    <button class="btn-view" style="width:100%" onclick="saveWifi()">🔗 Connect &amp; Sync to Vercel</button>
  </div>

  <div class="card">
    <div class="section-title">
      <span>🍅 Pomodoro Focus Sprint</span>
      <span id="progressVal" style="color:var(--green)">6 / 18</span>
    </div>
    <div class="focus-timer" id="focusClock">READY</div>
    <div class="btn-3">
      <button class="btn-focus" onclick="sendCmd('/api/focus?s=1500')">25m Study</button>
      <button class="btn-view" onclick="sendCmd('/api/focus?s=20')">20s Demo</button>
      <button class="btn-ghost" onclick="sendCmd('/api/focus?s=0')">Stop</button>
    </div>
  </div>

  <div class="card">
    <div class="section-title">Remote Companion Actions</div>
    <div class="btn-grid">
      <button class="btn-treat" onclick="sendCmd('/api/treat')">🐟 Give Treat</button>
      <button class="btn-pet" onclick="sendCmd('/api/pet')">💖 Pet Cat</button>
      <button class="btn-log" onclick="sendCmd('/api/log')">✅ Log Habit +1</button>
      <button class="btn-view" onclick="sendCmd('/api/toggle')">🖥️ Flip OLED View</button>
    </div>
  </div>

  <div class="card">
    <div class="section-title">Habit Tracker (Saved in EEPROM)</div>
    <div id="habitList"></div>
  </div>

  <div class="card">
    <div class="section-title">🎭 Judge Mood Showcase (7 States)</div>
    <div class="mood-bar">
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=0')">😊 Happy</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=1')">👀 Curious</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=2')">🤩 Excited</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=3')">💢 Cranky</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=4')">😴 Sleepy</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=5')">💧 Thirsty</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=6')">🎉 Celebrate</button>
    </div>
  </div>

  <details>
    <summary>⚙️ Engineering Telemetry & Controls</summary>
    <div class="tel-grid">
      <div class="tel-item">APDS Light<b id="apdsTel">--</b></div>
      <div class="tel-item">Free Heap RAM<b id="heapTel">--</b></div>
      <div class="tel-item">System Uptime<b id="upTel">--</b></div>
      <div class="tel-item">Wi-Fi STA IP<b id="staIpTel">--</b></div>
    </div>
    <div class="btn-grid" style="margin-top:10px;">
      <button class="btn-ghost" onclick="sendCmd('/api/cal')">🔄 Recalibrate APDS</button>
      <button class="btn-ghost" onclick="sendCmd('/api/reset')">🧹 Reset Habits</button>
    </div>
  </details>

  <script>
    const faces = {
      HAPPY: "( ^ . ^ )",
      CURIOUS: "( o . o ) !?",
      EXCITED: "( > w < )",
      CRANKY: "( ` _ ´ )",
      SLEEPY: "( - . - ) zZ",
      THIRSTY: "( ; _ ; )",
      CELEBRATE: "\\( ^ o ^ )/"
    };

    function syncClock() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      fetch('/api/sync?t=' + hh + ':' + mm).catch(() => {});
    }

    function sendCmd(url) {
      fetch(url).then(() => fetchState()).catch(() => {});
    }

    function selectHabit(idx) {
      fetch('/api/select?idx=' + idx).then(() => fetchState()).catch(() => {});
    }

    function saveWifi() {
      const ssid = document.getElementById('wifiSsid').value.trim();
      const pass = document.getElementById('wifiPass').value;
      if (!ssid) return;
      document.getElementById('staBadge').textContent = "CONNECTING...";
      fetch('/api/wifi?ssid=' + encodeURIComponent(ssid) + '&pass=' + encodeURIComponent(pass))
        .then(() => setTimeout(fetchState, 2000))
        .catch(() => {});
    }

    function fetchState() {
      fetch('/api/state')
        .then(r => r.json())
        .then(d => {
          document.getElementById('connBadge').textContent = d.cloud ? "● CLOUD + AP LIVE" : "● LOCAL AP LIVE";
          document.getElementById('catFace').textContent = faces[d.mood] || "( ^ . ^ )";
          document.getElementById('moodText').textContent = "MOOD: " + d.mood;
          document.getElementById('xpText').textContent = "Lv." + d.lvl + " " + d.title + " • " + d.xp + " XP";
          document.getElementById('presenceVal').textContent = d.pir ? "MOTION!" : (d.active ? "AT DESK (" + d.sessionMin + "m)" : "AWAY");
          document.getElementById('progressVal').textContent = d.totalDone + " / " + d.totalTarget;

          const staBadge = document.getElementById('staBadge');
          if (d.staOk) {
            staBadge.textContent = d.cloud ? "VERCEL SYNCED" : "WI-FI CONNECTED";
            staBadge.style.color = "var(--green)";
          } else if (d.ssid) {
            staBadge.textContent = "CONNECTING (" + d.ssid + ")";
            staBadge.style.color = "var(--amber)";
          } else {
            staBadge.textContent = "NOT LINKED";
            staBadge.style.color = "var(--amber)";
          }

          const luxEl = document.getElementById('luxVal');
          if (!d.apdsOk) {
            luxEl.textContent = "OFFLINE";
            luxEl.className = "stat-val lux-warn";
          } else if (d.light < Math.max(8, d.base * 0.45)) {
            luxEl.textContent = "DIM! LAMP?";
            luxEl.className = "stat-val lux-warn";
          } else {
            luxEl.textContent = "GOOD (" + d.light + ")";
            luxEl.className = "stat-val";
          }

          if (d.focusRem > 0) {
            const m = String(Math.floor(d.focusRem / 60)).padStart(2, '0');
            const s = String(d.focusRem % 60).padStart(2, '0');
            document.getElementById('focusClock').textContent = m + ":" + s;
          } else {
            document.getElementById('focusClock').textContent = "READY";
          }

          document.getElementById('apdsTel').textContent = d.apdsOk ? (d.light + " (Base " + d.base + ")") : "OFFLINE";
          document.getElementById('heapTel').textContent = (d.heap / 1024).toFixed(1) + " KB";
          document.getElementById('upTel').textContent = d.uptime + " s";
          document.getElementById('staIpTel').textContent = d.staIp || "Not connected";

          let html = '';
          d.habits.forEach((h, i) => {
            const pct = Math.min(100, Math.round((h.current / h.target) * 100));
            const cls = (i === d.selected) ? 'habit-item active' : 'habit-item';
            html += `<div class="${cls}" onclick="selectHabit(${i})">
              <div class="habit-top"><span>${i === d.selected ? '▸ ' : ''}${h.name}</span><span>${h.current}/${h.target}</span></div>
              <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
            </div>`;
          });
          document.getElementById('habitList').innerHTML = html;
        })
        .catch(() => {
          document.getElementById('connBadge').textContent = "● RECONNECTING";
        });
    }

    syncClock();
    fetchState();
    setInterval(fetchState, 1200);
  </script>
</body>
</html>
)rawliteral";

inline const char* getMoodString(CatMood m) {
  switch (m) {
    case MOOD_HAPPY:     return "HAPPY";
    case MOOD_CURIOUS:   return "CURIOUS";
    case MOOD_EXCITED:   return "EXCITED";
    case MOOD_CRANKY:    return "CRANKY";
    case MOOD_SLEEPY:    return "SLEEPY";
    case MOOD_THIRSTY:   return "THIRSTY";
    case MOOD_CELEBRATE: return "CELEBRATE";
    default:             return "HAPPY";
  }
}

inline String buildTelemetryJson() {
  String json = "{";
  json += "\"mood\":\""; json += getMoodString(currentMood); json += "\",";
  json += "\"view\":\""; json += (currentView == VIEW_CAT ? "cat" : "dashboard"); json += "\",";
  json += "\"pir\":"; json += (isPirPinHigh() ? "true" : "false"); json += ",";
  json += "\"apdsOk\":"; json += (isApdsOnline() ? "true" : "false"); json += ",";
  json += "\"light\":"; json += String(getApdsLight()); json += ",";
  json += "\"base\":"; json += String(getApdsBaseline()); json += ",";
  json += "\"active\":"; json += (isUserActive() ? "true" : "false"); json += ",";
  json += "\"sessionMin\":"; json += String(getSessionMinutes()); json += ",";
  json += "\"selected\":"; json += String(selectedHabitIndex); json += ",";
  json += "\"totalDone\":"; json += String(getTotalHabitsDone()); json += ",";
  json += "\"totalTarget\":"; json += String(getTotalHabitsTarget()); json += ",";
  json += "\"xp\":"; json += String(bondXP); json += ",";
  json += "\"lvl\":"; json += String(getBondLevel()); json += ",";
  json += "\"title\":\""; json += getBondTitle(); json += "\",";
  json += "\"focusRem\":"; json += String(getFocusRemainingSec()); json += ",";
  json += "\"heap\":"; json += String(ESP.getFreeHeap()); json += ",";
  json += "\"uptime\":"; json += String(millis() / 1000UL); json += ",";
  json += "\"clock\":\""; json += syncedClockTime; json += "\",";
  json += "\"ssid\":\""; json += String(savedWifiSsid); json += "\",";
  json += "\"staOk\":"; json += (WiFi.status() == WL_CONNECTED ? "true" : "false"); json += ",";
  json += "\"staIp\":\""; json += (WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : ""); json += "\",";
  json += "\"cloud\":"; json += (cloudBridgeOnline ? "true" : "false"); json += ",";
  json += "\"habits\":[";
  for (int i = 0; i < HABIT_COUNT; i++) {
    if (i > 0) json += ",";
    json += "{\"name\":\""; json += habitList[i].name;
    json += "\",\"current\":"; json += String(habitList[i].current);
    json += ",\"target\":"; json += String(habitList[i].target);
    json += "}";
  }
  json += "]}";
  return json;
}

inline void applyRemoteCommand(const String& type, const String& val) {
  if (type == "mood") {
    setDisplayView(VIEW_CAT);
    if (val == "happy") setMood(MOOD_HAPPY, false);
    else if (val == "curious") setMood(MOOD_CURIOUS, true, 4000);
    else if (val == "excited") setMood(MOOD_EXCITED, true, 4000);
    else if (val == "cranky") setMood(MOOD_CRANKY, true, 4000);
    else if (val == "sleepy") setMood(MOOD_SLEEPY, false);
    else if (val == "thirsty") setMood(MOOD_THIRSTY, true, 4000);
    else if (val == "celebrate") setMood(MOOD_CELEBRATE, true, 4500);
  } else if (type == "view") {
    setDisplayView(val == "dashboard" ? VIEW_DASHBOARD : VIEW_CAT);
  } else if (type == "toggle") {
    toggleDisplayView();
  } else if (type == "treat") {
    addBondXP(15);
    setDisplayView(VIEW_CAT);
    setMood(MOOD_CELEBRATE, true, 4500);
    triggerCelebrateTone();
  } else if (type == "pet") {
    addBondXP(5);
    setDisplayView(VIEW_CAT);
    setMood(MOOD_EXCITED, true, 3500);
    triggerPurr();
  } else if (type == "log") {
    bool hit = completeSelectedTask();
    addBondXP(10);
    setMood(hit ? MOOD_CELEBRATE : MOOD_EXCITED, true, 3000);
    triggerChirp();
  } else if (type == "blink") {
    isBlinking = true;
    blinkTimer = millis();
  } else if (type == "reset") {
    resetCompanionDay();
    setDisplayView(VIEW_CAT);
    setMood(MOOD_HAPPY, false);
  }
}

inline String extractJsonField(const String& src, const char* key) {
  String pat = String("\"") + key + "\":\"";
  int idx = src.indexOf(pat);
  if (idx < 0) return "";
  int start = idx + pat.length();
  int end = src.indexOf('"', start);
  if (end < 0) return "";
  return src.substring(start, end);
}

inline void syncWithCloudBridge(unsigned long now) {
  if (WiFi.status() != WL_CONNECTED) {
    cloudBridgeOnline = false;
    return;
  }

  int totalDone = getTotalHabitsDone();
  bool pirNow = isPirPinHigh();
  bool changed = ((int)currentMood != lastCloudMood) || (totalDone != lastCloudDone) || (pirNow != lastCloudPir);
  unsigned long interval = changed ? 600UL : 2500UL;
  if (now - lastCloudSyncTime < interval) return;

  lastCloudSyncTime = now;
  lastCloudMood = (int)currentMood;
  lastCloudDone = totalDone;
  lastCloudPir = pirNow;

  std::unique_ptr<BearSSL::WiFiClientSecure> client(new BearSSL::WiFiClientSecure);
  client->setInsecure();
  client->setBufferSizes(1024, 512);

  HTTPClient http;
  http.setTimeout(1800);
  if (!http.begin(*client, CLOUD_BRIDGE_URL)) {
    cloudBridgeOnline = false;
    return;
  }
  http.addHeader("Content-Type", "application/json");

  String payload = buildTelemetryJson();
  payload.remove(payload.length() - 1);
  payload += ",\"source\":\"esp8266\"}";

  int code = http.POST(payload);
  if (code == 200) {
    cloudBridgeOnline = true;
    String resp = http.getString();
    if (resp.indexOf("\"cmd\":null") < 0 && resp.indexOf("\"type\":\"") >= 0) {
      String cmdType = extractJsonField(resp, "type");
      String cmdVal = extractJsonField(resp, "value");
      if (cmdType.length() > 0) {
        Serial.print(F("[CLOUD] Command received: "));
        Serial.print(cmdType);
        Serial.print(F(" -> "));
        Serial.println(cmdVal);
        applyRemoteCommand(cmdType, cmdVal);
      }
    }
  } else {
    cloudBridgeOnline = false;
  }
  http.end();
}

inline void handleWebRoot() {
  webServer.send_P(200, "text/html", PURRPAL_DASHBOARD_HTML);
}

inline void handleWebState() {
  webServer.send(200, "application/json", buildTelemetryJson());
}

inline void initWebPortal() {
  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP(AP_SSID);

  if (strlen(savedWifiSsid) > 0) {
    WiFi.begin(savedWifiSsid, savedWifiPass);
    Serial.print(F("[WIFI] Connecting Station to saved SSID: "));
    Serial.println(savedWifiSsid);
  }

  IPAddress apIP = WiFi.softAPIP();
  dnsServer.start(DNS_PORT, "*", apIP);

  webServer.on("/", handleWebRoot);
  webServer.on("/api/state", handleWebState);

  webServer.on("/api/wifi", []() {
    if (webServer.hasArg("ssid")) {
      String ssid = webServer.arg("ssid");
      String pass = webServer.arg("pass");
      saveWifiCredentials(ssid, pass);
      WiFi.begin(savedWifiSsid, savedWifiPass);
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/treat", []() {
    applyRemoteCommand("treat", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/pet", []() {
    applyRemoteCommand("pet", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/log", []() {
    applyRemoteCommand("log", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/toggle", []() {
    toggleDisplayView();
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/focus", []() {
    if (webServer.hasArg("s")) {
      long sec = webServer.arg("s").toInt();
      if (sec > 0) {
        startFocusTimer((unsigned long)sec);
        setDisplayView(VIEW_CAT);
        setMood(MOOD_CURIOUS, true, 2000);
      } else {
        stopFocusTimer();
      }
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/mood", []() {
    if (webServer.hasArg("m")) {
      int m = webServer.arg("m").toInt();
      if (m >= 0 && m <= 6) {
        setDisplayView(VIEW_CAT);
        setMood((CatMood)m, true, 4500);
      }
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/cal", []() {
    recalibrateApds();
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/reset", []() {
    applyRemoteCommand("reset", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/select", []() {
    if (webServer.hasArg("idx")) {
      int idx = webServer.arg("idx").toInt();
      if (idx >= 0 && idx < HABIT_COUNT) {
        selectedHabitIndex = idx;
      }
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/sync", []() {
    if (webServer.hasArg("t")) {
      syncedClockTime = webServer.arg("t");
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.onNotFound(handleWebRoot);
  webServer.begin();
  portalOnline = true;

  Serial.print(F("[WEB] Captive Portal AP '"));
  Serial.print(AP_SSID);
  Serial.print(F("' online at http://"));
  Serial.println(apIP);
}

inline void updateWebPortal() {
  if (!portalOnline) return;
  dnsServer.processNextRequest();
  webServer.handleClient();
  syncWithCloudBridge(millis());
}

#endif // PURRPAL_WEBPORTAL_H
