// ---------- DEFAULT FLOW (merged from section files) ----------
const DEFAULT_FLOW = {
  start: "q_calendar",
  nodes: Object.assign(
    {},
    FLOW_CALENDAR,
    FLOW_BIAS_DOL,
    FLOW_POI_POT,
    FLOW_EXECUTION,
    FLOW_MANAGEMENT
  )
};

// ---------- STATE ----------
let flow = null;
let currentId = null;
let history = [];
let bannerStack = []; // parallel to history; holds banner key (or null) per navigation step

const STORAGE_KEY = "trademgmt:flow-v1";

// ---------- STORAGE ----------
async function loadFlow() {
  try {
    const res = await window.storage.get(STORAGE_KEY, false);
    if (res && res.value) {
      flow = JSON.parse(res.value);
      return;
    }
  } catch (e) { /* no saved flow yet */ }
  flow = JSON.parse(JSON.stringify(DEFAULT_FLOW));
}

async function persistFlow() {
  try {
    await window.storage.set(STORAGE_KEY, JSON.stringify(flow), false);
  } catch (e) {
    console.error("save failed", e);
  }
}

// ---------- RENDER ----------

// ---------- MINIMAP ----------
// การทำงานทั้งหมดของ minimap ถูกห่อหุ้มไว้ใน minimap.js (ดูไฟล์นั้น)
// ที่นี่เรียกใช้ผ่าน API เดียว: Minimap.render(section)
function renderCard() {
  const node = flow.nodes[currentId];
  const card = document.getElementById('cardBody');
  updateRiskBanner(bannerStack, currentId, flow);
  Minimap.render(node.section);

  const eyebrow = node.section ? node.section : (node.end ? 'ACTION' : 'CHECKPOINT');
  let html = `<div class="font-mono font-caption tracking-wider text-mute mb-2">${eyebrow}</div>`;
  html += `<h2 class="font-h2 font-semibold mb-4 text-ink">${escapeHtml(node.title)}</h2>`;
  if (node.description) {
    html += `<p class="font-body text-mute leading-relaxed mb-6 whitespace-pre-line">${escapeHtml(node.description)}</p>`;
  }

  if (node.end) {
    html += `<button id="doneBtn" class="w-full font-body tracking-wider bg-go/10 border border-go text-go px-4 py-4 rounded-lg hover:bg-go/20 transition">รับทราบ — เริ่มใหม่</button>`;
  } else if ((node.options || []).length === 1) {
    // Single option — use a big "ไปต่อ" button
    const opt = node.options[0];
    const label = opt.label.replace(/^ไปต่อ\s*→\s*/, '');
    html += `<button data-next="${opt.next}" class="opt-btn w-full font-body tracking-wider bg-go/10 border border-go text-go px-4 py-4 rounded-lg hover:bg-go/20 transition text-center">ไปต่อ → ${escapeHtml(label)}</button>`;
  } else {
    html += `<div class="space-y-3">`;
    (node.options || []).forEach((opt, idx) => {
      html += `<button data-next="${opt.next}" class="opt-btn w-full text-left font-body border border-line rounded-lg px-5 py-4 hover:border-go hover:bg-go/5 transition text-ink">
        <span class="font-mono font-caption text-mute mr-3">${String.fromCharCode(65+idx)}</span>${escapeHtml(opt.label)}
      </button>`;
    });
    html += `</div>`;
  }

  card.innerHTML = html;

  card.querySelectorAll('.opt-btn').forEach(btn => {
    btn.addEventListener('click', () => goTo(btn.dataset.next));
  });
  const doneBtn = document.getElementById('doneBtn');
  if (doneBtn) doneBtn.addEventListener('click', restart);

  document.getElementById('backBtn').disabled = history.length === 0;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function goTo(nextId) {
  if (!flow.nodes[nextId]) return;
  const node = flow.nodes[nextId];
  history.push(currentId);
  currentId = nextId;

  if (node.alert) {
    updateRiskBanner(bannerStack, currentId, flow);
    Minimap.render(node.section);
    const nextStep = (node.options && node.options[0] && node.options[0].next) || '';
    showAlert(node.alertTitle || 'แจ้งเตือน', node.alert, node.alertIcon || '⛔', node.alertColor, nextStep, node.alertBack);
    return;
  }

  renderCard();
}

function goBack() {
  if (history.length === 0) return;
  bannerStack.pop(); // drop the banner attached to the step we're leaving
  currentId = history.pop();
  renderCard();
}

function restart() {
  history = [];
  bannerStack = [];
  currentId = flow.start;
  renderCard();
}

// ---------- INIT ----------
async function init() {
  // Initialize theme
  initTheme();

  await loadFlow();
  currentId = flow.start;
  renderCard();

  document.getElementById('backBtn').addEventListener('click', goBack);
  document.getElementById('restartBtn').addEventListener('click', restart);

  // Theme toggle
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // Alert modal close — pass nav object so alert.js can drive navigation
  const nav = {
    flow,
    bannerStack,
    get currentId() { return currentId; },
    set currentId(v) { currentId = v; },
    goBack,
    restart,
    renderCard
  };
  document.getElementById('alertOk').addEventListener('click', () => hideAlert(nav));
  document.getElementById('alertModal').addEventListener('click', (e) => {
    // Clicking the backdrop closes the alert and returns to the previous node
    // (same as BACK), not advance to the next step.
    if (e.target.id === 'alertModal') hideAlert(nav, true);
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeIcon');
  if (!icon) return;
  // dark mode shows sun (click to go light), light mode shows moon
  if (theme === 'dark') {
    icon.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  } else {
    icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
}

init();
