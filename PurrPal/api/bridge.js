/**
 * PurrPal Studio — Vercel Cloud Bridge (/api/bridge)
 * Zero-dependency Node.js Serverless Function backed by Vercel Blob + warm memory.
 * Enables bidirectional sync between ESP8266 hardware (Wi-Fi) and purrpal-studio.vercel.app.
 */

const BLOB_NAME = 'purrpal-state.json';

function defaultState() {
  return {
    mood: 'happy',
    view: 'cat',
    pir: false,
    active: true,
    apdsOk: false,
    light: 0,
    base: 0,
    xp: 15,
    lvl: 1,
    title: 'Shy Kitten',
    focusRem: 0,
    habits: [
      { name: 'WATER', current: 3, target: 8 },
      { name: 'EYE REST', current: 2, target: 6 },
      { name: 'POSTURE', current: 1, target: 4 }
    ],
    lastHardwareSeen: 0,
    pendingCmd: null,
    cmdSeq: 0
  };
}

function getMemory() {
  if (!globalThis.__purrpalBridge) {
    globalThis.__purrpalBridge = {
      state: defaultState(),
      blobUrl: null,
      lastBlobWrite: 0,
      loadedFromBlob: false
    };
  }
  return globalThis.__purrpalBridge;
}

async function loadFromBlobIfNeeded(mem) {
  if (mem.loadedFromBlob || !process.env.BLOB_READ_WRITE_TOKEN) return;
  mem.loadedFromBlob = true;
  try {
    const listRes = await fetch(
      `https://blob.vercel-storage.com?prefix=${encodeURIComponent(BLOB_NAME)}&limit=1`,
      { headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` } }
    );
    if (!listRes.ok) return;
    const listJson = await listRes.json();
    const match = listJson.blobs && listJson.blobs.find((b) => b.pathname === BLOB_NAME);
    if (match && match.url) {
      mem.blobUrl = match.url;
      const dataRes = await fetch(match.url, { cache: 'no-store' });
      if (dataRes.ok) {
        const saved = await dataRes.json();
        mem.state = { ...mem.state, ...saved };
      }
    }
  } catch (err) {
    console.warn('[Bridge] Blob load skipped:', err.message);
  }
}

async function persistToBlob(mem, force = false) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return;
  const now = Date.now();
  if (!force && now - mem.lastBlobWrite < 15000) return;

  mem.lastBlobWrite = now;
  try {
    const res = await fetch(`https://blob.vercel-storage.com/${BLOB_NAME}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        'x-add-random-suffix': '0',
        'x-allow-overwrite': '1'
      },
      body: JSON.stringify(mem.state)
    });
    if (res.ok) {
      const info = await res.json();
      if (info && info.url) mem.blobUrl = info.url;
    }
  } catch (err) {
    console.warn('[Bridge] Blob save skipped:', err.message);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const mem = getMemory();
  await loadFromBlobIfNeeded(mem);

  if (req.method === 'GET') {
    const now = Date.now();
    const isOnline = mem.state.lastHardwareSeen > 0 && (now - mem.state.lastHardwareSeen < 15000);
    return res.status(200).json({
      ...mem.state,
      hardwareOnline: isOnline,
      serverTime: now
    });
  }

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    body = body || {};

    if (body.source === 'esp8266') {
      const prevMood = mem.state.mood;
      const prevDone = (mem.state.habits || []).reduce((s, h) => s + (h.current || 0), 0);

      mem.state.mood = String(body.mood || mem.state.mood).toLowerCase();
      mem.state.view = String(body.view || mem.state.view).toLowerCase();
      mem.state.pir = Boolean(body.pir);
      mem.state.active = body.active !== undefined ? Boolean(body.active) : mem.state.active;
      mem.state.apdsOk = Boolean(body.apdsOk);
      mem.state.light = Number(body.light || 0);
      mem.state.base = Number(body.base || 0);
      mem.state.xp = Number(body.xp ?? mem.state.xp);
      mem.state.lvl = Number(body.lvl ?? mem.state.lvl);
      mem.state.title = String(body.title || mem.state.title);
      mem.state.focusRem = Number(body.focusRem || 0);
      if (Array.isArray(body.habits) && body.habits.length > 0) {
        mem.state.habits = body.habits;
      }
      mem.state.lastHardwareSeen = Date.now();

      // Deliver and clear queued web command
      const cmdToRun = mem.state.pendingCmd;
      const hadCmd = Boolean(cmdToRun);
      mem.state.pendingCmd = null;

      const newDone = (mem.state.habits || []).reduce((s, h) => s + (h.current || 0), 0);
      const importantChange = prevMood !== mem.state.mood || prevDone !== newDone || hadCmd;
      await persistToBlob(mem, importantChange);

      return res.status(200).json({
        ok: true,
        cmd: cmdToRun
      });
    }

    if (body.source === 'web' && (body.cmd || Array.isArray(body.habits))) {
      if (Array.isArray(body.habits) && body.habits.length > 0) {
        mem.state.habits = body.habits.slice(0, 3);
      }
      if (body.cmd) {
        mem.state.cmdSeq = (mem.state.cmdSeq || 0) + 1;
        mem.state.pendingCmd = {
          ...body.cmd,
          seq: mem.state.cmdSeq,
          ts: Date.now()
        };
      }
      await persistToBlob(mem, true);
      return res.status(200).json({ ok: true, queued: mem.state.pendingCmd });
    }

    return res.status(400).json({ error: 'Invalid bridge payload' });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
