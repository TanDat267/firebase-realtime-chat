const messagesEl = document.getElementById('messages');
const presenceEl = document.getElementById('presence');
const modeEl = document.getElementById('mode');
const form = document.getElementById('form');

function renderMessage({ name, text, at }) {
  const div = document.createElement('div');
  div.className = 'msg';
  div.innerHTML = `<b>${escapeHtml(name)} · ${new Date(at).toLocaleTimeString()}</b><span>${escapeHtml(text)}</span>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function startFirebase() {
  const mod = await import('./firebase-config.js');
  const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js');
  const { getDatabase, ref, push, onChildAdded, onValue, set, onDisconnect, serverTimestamp } =
    await import('https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js');

  const app = initializeApp(mod.firebaseConfig);
  const db = getDatabase(app);
  const room = ref(db, 'demoChat/messages');
  const onlineRef = ref(db, 'demoChat/online');
  const me = push(onlineRef);
  await set(me, { at: serverTimestamp() });
  onDisconnect(me).remove();

  onChildAdded(room, (snap) => renderMessage(snap.val()));
  onValue(onlineRef, (snap) => {
    presenceEl.textContent = `Online: ${snap.size || 0}`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const text = document.getElementById('text').value.trim();
    if (!name || !text) return;
    await push(room, { name, text, at: Date.now() });
    document.getElementById('text').value = '';
  });

  modeEl.textContent = 'Mode: Firebase Realtime Database';
}

function startFallback() {
  modeEl.textContent = 'Mode: local BroadcastChannel fallback (add firebase-config.js for Firebase)';
  const channel = new BroadcastChannel('demo-chat');
  const onlineKey = 'demo-chat-online';
  const id = crypto.randomUUID();

  function bumpPresence(delta) {
    const map = JSON.parse(localStorage.getItem(onlineKey) || '{}');
    if (delta > 0) map[id] = Date.now();
    else delete map[id];
    // prune stale > 30s
    const now = Date.now();
    Object.keys(map).forEach((k) => {
      if (now - map[k] > 30000) delete map[k];
    });
    localStorage.setItem(onlineKey, JSON.stringify(map));
    presenceEl.textContent = `Online (tab estimate): ${Object.keys(map).length}`;
  }

  bumpPresence(1);
  setInterval(() => bumpPresence(1), 10000);
  window.addEventListener('beforeunload', () => bumpPresence(-1));

  channel.onmessage = (ev) => renderMessage(ev.data);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const text = document.getElementById('text').value.trim();
    if (!name || !text) return;
    const payload = { name, text, at: Date.now() };
    renderMessage(payload);
    channel.postMessage(payload);
    document.getElementById('text').value = '';
  });
}

try {
  await startFirebase();
} catch (err) {
  console.warn(err);
  startFallback();
}
