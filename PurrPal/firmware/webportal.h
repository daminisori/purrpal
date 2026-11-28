/**
 * webportal.h — Japanese Bento Offline Mobile Wi-Fi Portal + Cloud Bridge
 * 
 * Target: ESP8266 NodeMCU
 * Features:
 * - Self-hosted Offline Mobile Wi-Fi ("PurrPal-Cat", Open, IP 192.168.4.1)
 * - Captive Portal DNS redirection (auto-opens on mobile phones)
 * - Japanese Bento UI matching purrpal-studio.vercel.app with zero internet dependencies
 * - Edit OLED Task slots (Name, Progress, Target) directly onto physical OLED + EEPROM
 * - Touchless Gesture Simulator Pad (Prev / Next / Log +1 / Pet / Flip View)
 * - Dual-Mode Cloud Bridge (WIFI_AP_STA) syncing to https://purrpal-studio.vercel.app/api/bridge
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
static int lastCloudSelected = -1;
static bool cloudBridgeOnline = false;
#endif

static const char PURRPAL_DASHBOARD_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>PurrPal Offline Mobile Studio</title>
  <style>
    :root {
      --bg: #F7F5F0;
      --card: #FFFFFF;
      --border: #E8E3D9;
      --text: #171717;
      --muted: #77736D;
      --yellow: #FFE58A;
      --pink: #F5B6C5;
      --mint: #B8DFD1;
      --sky: #A9D5F5;
      --lav: #D9C8F2;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 14px; max-width: 480px; margin: 0 auto; line-height: 1.45; }
    .header { display: flex; justify-content: space-between; align-items: center; background: var(--card); border: 1px solid var(--border); border-radius: 999px; padding: 10px 16px; margin-bottom: 12px; }
    .brand { font-size: 0.95rem; font-weight: 800; letter-spacing: 0.02em; }
    .badge { font-size: 0.66rem; padding: 4px 10px; border-radius: 999px; background: var(--mint); color: var(--text); font-weight: 700; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 22px; padding: 14px; margin-bottom: 12px; }
    .card-sky { background: var(--sky); border: none; }
    .card-mint { background: var(--mint); border: none; }
    .cat-stage { text-align: center; padding: 12px 10px; background: #101626; color: #FFFFFF; border-radius: 16px; margin-bottom: 10px; }
    .cat-face { font-family: "Courier New", monospace; font-size: 1.9rem; font-weight: 700; letter-spacing: 2px; margin-bottom: 6px; }
    .pill-row { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
    .pill { font-size: 0.7rem; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: rgba(255,255,255,0.14); }
    .stats-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .stat-box { background: rgba(255,255,255,0.84); border-radius: 12px; padding: 8px; text-align: center; }
    .stat-val { font-size: 0.92rem; font-weight: 800; }
    .stat-lbl { font-size: 0.64rem; color: var(--muted); text-transform: uppercase; font-weight: 700; }
    .sec-title { font-size: 0.7rem; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
    .habit-item { padding: 10px 12px; border-radius: 14px; background: var(--bg); border: 1.5px solid transparent; margin-bottom: 8px; }
    .habit-item.active { border-color: var(--text); background: #FFFFFF; }
    .habit-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px; }
    .bar-bg { width: 100%; height: 7px; background: #E8E3D9; border-radius: 99px; overflow: hidden; }
    .bar-fill { height: 100%; background: var(--text); border-radius: 99px; transition: width 0.3s ease; }
    .edit-form { display: grid; grid-template-columns: 1fr 56px 56px auto; gap: 6px; margin-top: 8px; }
    .inp { width: 100%; padding: 8px 10px; border-radius: 10px; border: 1.5px solid var(--border); background: #FFFFFF; font-size: 0.8rem; color: var(--text); }
    .btn { border: none; border-radius: 999px; padding: 9px 12px; font-size: 0.76rem; font-weight: 700; cursor: pointer; background: var(--text); color: #FFFFFF; }
    .btn:active { transform: scale(0.96); }
    .btn-soft { background: rgba(255,255,255,0.88); color: var(--text); border: 1px solid rgba(23,23,23,0.1); }
    .btn-yellow { background: var(--yellow); color: var(--text); }
    .btn-pink { background: var(--pink); color: var(--text); }
    .btn-mini { padding: 4px 9px; font-size: 0.68rem; border-radius: 999px; }
    .btn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dpad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
    #gU { grid-column: 2; grid-row: 1; } #gL { grid-column: 1; grid-row: 2; }
    #gP { grid-column: 2; grid-row: 2; } #gR { grid-column: 3; grid-row: 2; }
    #gD { grid-column: 2; grid-row: 3; }
    .mood-bar { display: flex; flex-wrap: wrap; gap: 6px; }
    .mood-btn { flex: 1 1 29%; padding: 7px 6px; font-size: 0.7rem; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 10px; font-weight: 700; cursor: pointer; }
    details { background: var(--card); border: 1px solid var(--border); border-radius: 18px; padding: 11px 14px; margin-bottom: 12px; }
    summary { font-size: 0.72rem; font-weight: 800; color: var(--muted); text-transform: uppercase; cursor: pointer; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">🐾 PURRPAL STUDIO</div>
    <div class="badge" id="connBadge">● OFFLINE WI-FI</div>
  </div>

  <div class="card card-sky">
    <div class="cat-stage">
      <div class="cat-face" id="catFace">( ^ . ^ )</div>
      <div class="pill-row">
        <span class="pill" id="moodText">HAPPY</span>
        <span class="pill" id="xpText">Lv.1 • 15 XP</span>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-box"><div class="stat-val" id="presenceVal">AT DESK</div><div class="stat-lbl">PIR Sentinel</div></div>
      <div class="stat-box"><div class="stat-val" id="luxVal">GOOD</div><div class="stat-lbl">APDS Light</div></div>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span>👋 Name &amp; Self-Introduce</span><span id="petNameChip">MOCHI</span></div>
    <div style="display:flex;gap:8px;">
      <input class="inp" id="petNameInp" maxlength="8" placeholder="Enter cat name (e.g. Mochi)">
      <button class="btn" style="white-space:nowrap;" onclick="sayHello()">👋 Say Hi</button>
    </div>
  </div>

  <div class="card">
    <div class="sec-title">
      <span>📋 OLED Tasks (Edit &amp; Sync Live)</span>
      <span id="progressVal">6 / 18</span>
    </div>
    <div id="habitList"></div>
    <div class="btn-grid" style="margin-top:8px;">
      <button class="btn btn-yellow" onclick="sendCmd('/api/treat')">🐟 Give Treat</button>
      <button class="btn btn-soft" onclick="sendCmd('/api/toggle')">🖥️ Flip OLED View</button>
    </div>
  </div>

  <div class="card card-mint">
    <div class="sec-title" style="color:var(--text)"><span>✋ Hand Gesture System</span><span>TOUCHLESS</span></div>
    <div class="dpad">
      <button id="gU" class="btn btn-soft" onclick="sendCmd('/api/log')">▲ Log +1</button>
      <button id="gL" class="btn btn-soft" onclick="sendCmd('/api/prev')">◀ Prev</button>
      <button id="gP" class="btn" onclick="sendCmd('/api/pet')">🐾 Pet</button>
      <button id="gR" class="btn btn-soft" onclick="sendCmd('/api/next')">▶ Next</button>
      <button id="gD" class="btn btn-soft" onclick="sendCmd('/api/toggle')">▼ View</button>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span>🐟 Break Mini-Game (APDS Gesture Only)</span><span id="gameScoreChip">FISH: 0</span></div>
    <p style="font-size:0.72rem;color:var(--muted);margin-bottom:8px;">Wave 3x over APDS-9960 to start · Move palm height to catch fish · Cover 1.5s to exit (Zero manual steer controls).</p>
    <div class="btn-grid">
      <button class="btn btn-yellow" onclick="sendCmd('/api/game?cmd=start')">▶ Start Break</button>
      <button class="btn btn-soft" onclick="sendCmd('/api/game?cmd=stop')">■ Exit</button>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span>🍅 Study Timer (Leaves Seat = Cranky!)</span><span id="focusClock">READY</span></div>
    <div style="display:flex;gap:8px;margin-bottom:8px;">
      <input class="inp" id="focusMinInp" type="number" min="1" max="120" value="25" placeholder="Min" style="width:78px;flex:0 0 78px;">
      <button class="btn" style="flex:1;" onclick="startCustomFocus()">▶ Start Study</button>
      <button class="btn btn-soft" onclick="sendCmd('/api/focus?s=0')">■ Stop</button>
    </div>
    <div class="btn-grid">
      <button class="btn btn-pink" onclick="sendCmd('/api/focus?s=20')">20s Demo Study</button>
      <button class="btn btn-soft" onclick="sendCmd('/api/mood?m=9')">👓 Study Pose</button>
    </div>
  </div>

  <div class="card card-pink">
    <div class="sec-title" style="color:var(--text)"><span>🔔 Active Buzzer Controller</span><span>D8 (GPIO15)</span></div>
    <p style="font-size:0.72rem;color:var(--muted);margin-bottom:8px;">Test active buzzer sounds directly over Wi-Fi:</p>
    <div class="btn-grid">
      <button class="btn btn-yellow" onclick="sendCmd('/api/buzz?type=victory')">🏆 Study Finish Chime</button>
      <button class="btn btn-soft" onclick="sendCmd('/api/buzz?type=chirp')">🎶 Quick Chirp</button>
    </div>
  </div>

  <div class="card">
    <div class="sec-title">🎭 10 Mood Showcase</div>
    <div class="mood-bar">
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=0')">Happy</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=1')">Curious</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=2')">Excited</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=7')">Love</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=8')">Wink</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=9')">Study</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=3')">Cranky</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=4')">Sleepy</button>
      <button class="mood-btn" onclick="sendCmd('/api/mood?m=5')">Thirsty</button>
      <button class="mood-btn" style="flex-basis:100%" onclick="sendCmd('/api/mood?m=6')">🎉 Celebrate</button>
    </div>
  </div>

  <details>
    <summary>☁️ Link to Vercel Cloud &amp; Telemetry (<span id="staBadge">AP ONLY</span>)</summary>
    <p style="font-size:0.72rem;color:var(--muted);margin:8px 0;">Optional: link ESP8266 to hotspot to mirror live on <b>purrpal-studio.vercel.app</b>.</p>
    <input class="inp" style="margin-bottom:6px;" id="wifiSsid" placeholder="Hotspot / Wi-Fi Name (SSID)">
    <input class="inp" style="margin-bottom:8px;" id="wifiPass" type="password" placeholder="Password">
    <button class="btn" style="width:100%;margin-bottom:8px;" onclick="saveWifi()">🔗 Connect Wi-Fi Bridge</button>
    <div style="font-size:0.72rem;color:var(--muted);margin-bottom:8px;" id="telLine">APDS: -- · Heap: -- · IP: --</div>
    <div class="btn-grid">
      <button class="btn btn-soft" onclick="sendCmd('/api/cal')">🔄 Recalibrate APDS</button>
      <button class="btn btn-soft" onclick="sendCmd('/api/reset')">🧹 Reset Counts</button>
    </div>
  </details>

  <script>
    const faces = { HAPPY:"( ^ . ^ )", CURIOUS:"( o . o ) !?", EXCITED:"( > w < )", CRANKY:"( ` _ ´ )", SLEEPY:"( - . - ) zZ", THIRSTY:"( ; _ ; )", CELEBRATE:"\\( ^ o ^ )/", LOVE:"( ♥ ◡ ♥ )", WINK:"( ^ . < )", STUDY:"( ⊡ _ ⊡ )", INTRO:"\\( ^ ◡ ^ )ﾉ" };
    let editingIdx = -1;

    function sayHello() {
      const nm = document.getElementById('petNameInp').value.trim() || 'MOCHI';
      fetch('/api/intro?name=' + encodeURIComponent(nm)).then(() => fetchState()).catch(()=>{});
    }
    function startCustomFocus() {
      const mins = Math.max(1, Math.min(120, parseInt(document.getElementById('focusMinInp').value, 10) || 25));
      sendCmd('/api/focus?s=' + (mins * 60));
    }

    function syncClock() {
      const now = new Date();
      fetch('/api/sync?t=' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0')).catch(()=>{});
    }
    function sendCmd(url) { fetch(url).then(() => fetchState()).catch(()=>{}); }
    function openEdit(idx) { editingIdx = (editingIdx === idx) ? -1 : idx; fetchState(); }
    function saveEdit(idx) {
      const n = document.getElementById('edName_' + idx).value.trim();
      const c = document.getElementById('edCur_' + idx).value;
      const t = document.getElementById('edTar_' + idx).value;
      editingIdx = -1;
      fetch('/api/edit?idx=' + idx + '&name=' + encodeURIComponent(n) + '&current=' + c + '&target=' + t).then(() => fetchState());
    }
    function saveWifi() {
      const s = document.getElementById('wifiSsid').value.trim();
      const p = document.getElementById('wifiPass').value;
      if (!s) return;
      fetch('/api/wifi?ssid=' + encodeURIComponent(s) + '&pass=' + encodeURIComponent(p)).then(() => setTimeout(fetchState, 1800));
    }

    function fetchState() {
      fetch('/api/state').then(r => r.json()).then(d => {
        document.getElementById('connBadge').textContent = d.cloud ? "● CLOUD + AP" : "● OFFLINE WI-FI";
        document.getElementById('catFace').textContent = faces[d.mood] || "( ^ . ^ )";
        document.getElementById('moodText').textContent = d.mood;
        document.getElementById('xpText').textContent = "Lv." + d.lvl + " • " + d.xp + " XP";
        if (d.petName) document.getElementById('petNameChip').textContent = d.petName;
        if (d.gameScore !== undefined) document.getElementById('gameScoreChip').textContent = "FISH: " + d.gameScore;
        document.getElementById('presenceVal').textContent = d.pir ? "MOTION!" : (d.active ? "AT DESK" : "AWAY");
        document.getElementById('progressVal').textContent = d.totalDone + " / " + d.totalTarget;
        document.getElementById('luxVal').textContent = d.apdsOk ? d.light : "OFFLINE";
        document.getElementById('staBadge').textContent = d.staOk ? "LINKED" : "AP ONLY";
        document.getElementById('telLine').textContent = "APDS: " + d.light + " (Base " + d.base + ") · Heap: " + (d.heap/1024).toFixed(1) + "KB · IP: " + (d.staIp || "192.168.4.1");

        if (d.focusRem > 0) {
          document.getElementById('focusClock').textContent = String(Math.floor(d.focusRem/60)).padStart(2,'0') + ":" + String(d.focusRem%60).padStart(2,'0');
        } else { document.getElementById('focusClock').textContent = "READY"; }

        if (editingIdx !== -1) return;
        let html = '';
        d.habits.forEach((h, i) => {
          const pct = Math.min(100, Math.round((h.current / h.target) * 100));
          html += `<div class="habit-item ${i===d.selected?'active':''}">
            <div class="habit-top">
              <span onclick="sendCmd('/api/select?idx=${i}')" style="cursor:pointer;flex:1">${i===d.selected?'▸ ':''}${h.name} (${h.current}/${h.target})</span>
              <button class="btn btn-soft btn-mini" onclick="openEdit(${i})">✏️ Edit</button>
            </div>
            <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>`;
        });
        document.getElementById('habitList').innerHTML = html;
      }).catch(()=>{});
    }

    syncClock();
    fetchState();
    setInterval(() => { if (editingIdx === -1) fetchState(); }, 1200);

    // Override openEdit to render editor inline without overwriting inputs
    openEdit = function(idx) {
      fetch('/api/state').then(r => r.json()).then(d => {
        editingIdx = idx;
        let html = '';
        d.habits.forEach((h, i) => {
          const pct = Math.min(100, Math.round((h.current / h.target) * 100));
          html += `<div class="habit-item ${i===d.selected?'active':''}">
            <div class="habit-top"><span>${h.name} (${h.current}/${h.target})</span></div>
            <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
            ${i===idx ? `<div class="edit-form">
              <input class="inp" id="edName_${i}" value="${h.name}" maxlength="9" placeholder="Name">
              <input class="inp" id="edCur_${i}" type="number" min="0" max="99" value="${h.current}">
              <input class="inp" id="edTar_${i}" type="number" min="1" max="99" value="${h.target}">
              <button class="btn btn-mini" onclick="saveEdit(${i})">Save</button>
            </div>` : ''}
          </div>`;
        });
        document.getElementById('habitList').innerHTML = html;
      });
    };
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
    case MOOD_LOVE:      return "LOVE";
    case MOOD_WINK:      return "WINK";
    case MOOD_STUDY:     return "STUDY";
    case MOOD_INTRO:     return "INTRO";
    default:             return "HAPPY";
  }
}

inline String buildTelemetryJson() {
  String json = "{";
  json += "\"mood\":\""; json += getMoodString(currentMood); json += "\",";
  json += "\"view\":\""; json += (currentView == VIEW_GAME ? "game" : (currentView == VIEW_CAT ? "cat" : "dashboard")); json += "\",";
  json += "\"gameScore\":"; json += String(gameScore); json += ",";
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
  json += "\"petName\":\""; json += String(savedPetName); json += "\",";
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

inline void parseAndApplyTasksList(const String& encoded) {
  int slot = 0;
  int start = 0;
  while (slot < HABIT_COUNT && start < (int)encoded.length()) {
    int semi = encoded.indexOf(';', start);
    String item = (semi < 0) ? encoded.substring(start) : encoded.substring(start, semi);
    int p1 = item.indexOf('|');
    int p2 = (p1 >= 0) ? item.indexOf('|', p1 + 1) : -1;
    if (p1 > 0 && p2 > p1) {
      String nm = item.substring(0, p1);
      int cur = item.substring(p1 + 1, p2).toInt();
      int tar = item.substring(p2 + 1).toInt();
      setHabitSlot(slot, nm, cur, tar);
      slot++;
    }
    if (semi < 0) break;
    start = semi + 1;
  }
  saveCompanionState();
  setDisplayView(VIEW_DASHBOARD);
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
    else if (val == "love") setMood(MOOD_LOVE, true, 4000);
    else if (val == "wink") setMood(MOOD_WINK, true, 3500);
    else if (val == "study") setMood(MOOD_STUDY, true, 4500);
  } else if (type == "intro") {
    setPetName(val);
    setDisplayView(VIEW_CAT);
    setMood(MOOD_INTRO, true, 4500);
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
  } else if (type == "nexttask") {
    selectNextTask();
    setMood(MOOD_CURIOUS, true, 2000);
  } else if (type == "prevtask") {
    selectPrevTask();
    setMood(MOOD_CURIOUS, true, 2000);
  } else if (type == "settasks") {
    parseAndApplyTasksList(val);
    addBondXP(5);
  } else if (type == "focus") {
    long sec = val.toInt();
    if (sec > 0) {
      startFocusTimer((unsigned long)sec);
      lastMotionSeenTime = millis();
      userActiveAtDesk = true;
      setDisplayView(VIEW_CAT);
      setMood(MOOD_STUDY, false);
    } else {
      stopFocusTimer();
      setMood(MOOD_HAPPY, false);
    }
  } else if (type == "game") {
    if (val == "start") {
      startCatchGame();
      setDisplayView(VIEW_GAME);
    } else if (val == "left") {
      steerGameLeft();
    } else if (val == "right") {
      steerGameRight();
    } else if (val == "stop") {
      stopCatchGame();
      setDisplayView(VIEW_CAT);
    }
  } else if (type == "blink") {
    isBlinking = true;
    blinkTimer = millis();
  } else if (type == "buzz" || type == "buzzer") {
    if (val == "chirp") {
      triggerChirp();
    } else {
      triggerStudySessionEndTone();
    }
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
  bool changed = ((int)currentMood != lastCloudMood) || (totalDone != lastCloudDone) || (pirNow != lastCloudPir) || (selectedHabitIndex != lastCloudSelected);
  unsigned long interval = changed ? 500UL : 3000UL;
  if (now - lastCloudSyncTime < interval) return;

  lastCloudSyncTime = now;
  lastCloudMood = (int)currentMood;
  lastCloudDone = totalDone;
  lastCloudPir = pirNow;
  lastCloudSelected = selectedHabitIndex;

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
  webServer.sendHeader("Access-Control-Allow-Origin", "*");
  webServer.send(200, "application/json", buildTelemetryJson());
}

inline void initWebPortal() {
  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP(AP_SSID);

  if (strlen(savedWifiSsid) > 0) {
    WiFi.begin(savedWifiSsid, savedWifiPass);
  }

  IPAddress apIP = WiFi.softAPIP();
  dnsServer.start(DNS_PORT, "*", apIP);

  webServer.on("/", handleWebRoot);
  webServer.on("/api/state", handleWebState);

  webServer.on("/api/wifi", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("ssid")) {
      saveWifiCredentials(webServer.arg("ssid"), webServer.arg("pass"));
      WiFi.begin(savedWifiSsid, savedWifiPass);
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/edit", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    int idx = webServer.arg("idx").toInt();
    String nm = webServer.arg("name");
    int cur = webServer.arg("current").toInt();
    int tar = webServer.arg("target").toInt();
    setHabitSlot(idx, nm, cur, tar);
    saveCompanionState();
    setDisplayView(VIEW_DASHBOARD);
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/settasks", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("data")) {
      applyRemoteCommand("settasks", webServer.arg("data"));
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/next", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    applyRemoteCommand("nexttask", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/prev", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    applyRemoteCommand("prevtask", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/intro", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    String nm = webServer.hasArg("name") ? webServer.arg("name") : "MOCHI";
    applyRemoteCommand("intro", nm);
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/treat", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    applyRemoteCommand("treat", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/pet", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    applyRemoteCommand("pet", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/log", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    applyRemoteCommand("log", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/toggle", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    toggleDisplayView();
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/game", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("cmd")) applyRemoteCommand("game", webServer.arg("cmd"));
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/focus", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("s")) applyRemoteCommand("focus", webServer.arg("s"));
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/buzz", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    String bType = webServer.hasArg("type") ? webServer.arg("type") : "victory";
    applyRemoteCommand("buzz", bType);
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/mood", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("m")) {
      int m = webServer.arg("m").toInt();
      if (m >= 0 && m <= 9) {
        setDisplayView(VIEW_CAT);
        setMood((CatMood)m, true, 4500);
      }
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/cal", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    recalibrateApds();
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/reset", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    applyRemoteCommand("reset", "");
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/select", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("idx")) {
      int idx = webServer.arg("idx").toInt();
      if (idx >= 0 && idx < HABIT_COUNT) {
        selectedHabitIndex = idx;
      }
    }
    webServer.send(200, "text/plain", "OK");
  });

  webServer.on("/api/sync", []() {
    webServer.sendHeader("Access-Control-Allow-Origin", "*");
    if (webServer.hasArg("t")) {
      syncedClockTime = webServer.arg("t");
      syncedClockTime.toCharArray(oledClockLabel, 7);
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
