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
let editMode = false;
let deriskActive = false;
let biasActive = false;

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
function setLights(status) {
  const go = document.getElementById('lightGo');
  const caution = document.getElementById('lightCaution');
  const stop = document.getElementById('lightStop');
  const label = document.getElementById('statusLabel');
  go.className = "light w-3 h-3 rounded-full " + (status === 'go' ? 'light-go' : 'light-off');
  caution.className = "light w-3 h-3 rounded-full " + (status === 'caution' ? 'light-caution' : 'light-off');
  stop.className = "light w-3 h-3 rounded-full " + (status === 'stop' ? 'light-stop' : 'light-off');
  const labels = { go: 'CLEAR TO ACT', caution: 'CHECK BEFORE ACTING', stop: 'DO NOT ACT', neutral: 'ASSESS' };
  label.textContent = labels[status] || 'STANDBY';
}

function renderBreadcrumb() {
  const wrap = document.getElementById('breadcrumb');
  wrap.innerHTML = '';
  const total = history.length + 1;
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('span');
    dot.className = 'crumb-dot' + (i === total - 1 ? ' active' : '');
    wrap.appendChild(dot);
  }
}

// ---------- RISK BANNER ----------
let activeBias = null; // last activated 4h context banner spec (sticky)

// Build a banner element from data — used for both De-Risk and 4h Context
function makeBanner(cls, icon, text) {
  const el = document.createElement('div');
  el.className = "flex items-center gap-3 " + cls + " text-hull px-4 py-3 rounded-lg font-mono tracking-wider shadow-lg";
  const iconSpan = document.createElement('span');
  iconSpan.className = "icon shrink-0";
  iconSpan.innerHTML = ALERT_ICONS[icon] || ALERT_ICONS.warning;
  const textSpan = document.createElement('span');
  textSpan.className = "text-sm sm:text-base font-semibold";
  textSpan.textContent = text;
  const note = document.createElement('span');
  note.className = "text-[11px] opacity-80 ml-auto hidden sm:inline";
  note.textContent = "เตือนความจำไว้เสมอตลอด session";
  el.append(iconSpan, textSpan, note);
  return el;
}

function updateRiskBanner() {
  const stack = document.getElementById('bannerStack');
  stack.innerHTML = '';
  let anyActive = false;

  // Activate De-Risk banner when the node declares it (defined in calendar.js)
  if (flow.nodes[currentId] && flow.nodes[currentId].banner === 'derisk') {
    deriskActive = true;
  }
  // All banner specs live in one data map — no special-case block per type.
  // De-Risk is keyed by its flag value ("derisk", declared in calendar.js);
  // 4h Context banners are keyed by their node id.
  const BANNER_SPECS = {
    derisk: { text: "DE-RISK — ลดเสี่ยง", cls: "bg-caution", icon: "warning" },
    a_push_info: { text: "PUSH — เทรดตามเทรนด์ใหญ่ ห้ามสวน", cls: "bg-go", icon: "info" },
    a_pull_info: { text: "PULL — นั่งทับมือ ระวังวิ่งตามเทรนด์ใหญ่ต่อ", cls: "bg-go", icon: "warning" },
    a_reactive_info: { text: "REACTIVE — เก็บสั้น ห้ามรันยาว", cls: "bg-go", icon: "warning" },
    a_reversal_info: { text: "REVERSAL — ห้ามฝืน ระวังกลับตัว", cls: "bg-go", icon: "warning" },
    a_void_info: { text: "VOID — เล่นสวนเมื่อมี Entry Model", cls: "bg-go", icon: "info" },
    a_ath_info: { text: "ALL TIME HIGH — ล็อกเป้า Fix 1.5R", cls: "bg-go", icon: "info" }
  };

  // Activate banners (sticky once seen)
  if (flow.nodes[currentId] && flow.nodes[currentId].banner === 'derisk') {
    deriskActive = true;
  }
  if (BANNER_SPECS[currentId]) {
    biasActive = true;
    activeBias = BANNER_SPECS[currentId];
  }

  // Single render loop — De-Risk and 4h Context rendered identically
  const specs = [];
  if (deriskActive && BANNER_SPECS.derisk) specs.push(BANNER_SPECS.derisk);
  if (biasActive && activeBias) specs.push(activeBias);
  specs.forEach(s => {
    stack.appendChild(makeBanner(s.cls, s.icon, s.text));
    anyActive = true;
  });

  // Show stack if any banner active
  stack.classList.toggle('hidden', !anyActive);
}

// ---------- ALERT MODAL ----------
// SVG icons (no emoji)
const ALERT_ICONS = {
  warning: '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
};

function showAlert(title, msg, icon, colorVar, nextId, back) {
  const modal = document.getElementById('alertModal');
  const box = document.getElementById('alertBox');
  const okBtn = document.getElementById('alertOk');
  document.getElementById('alertTitle').textContent = title;
  document.getElementById('alertMsg').textContent = msg;
  // Icon: use SVG based on type, fallback to warning
  const iconType = (icon === 'stop' || icon === '⛔') ? 'stop' : (icon === 'info' ? 'info' : 'warning');
  document.getElementById('alertIcon').innerHTML = ALERT_ICONS[iconType] || ALERT_ICONS.warning;
  // Border color + matching OK button color
  const color = colorVar || 'var(--caution)';
  box.style.borderColor = color;
  // Icon color matches border
  document.getElementById('alertIcon').style.color = color;
  // Map color var to a button bg class
  let btnBg = 'bg-caution';
  if (color === 'var(--go)') btnBg = 'bg-go';
  else if (color === 'var(--stop)') btnBg = 'bg-stop';
  okBtn.className = "w-full text-sm tracking-wider " + btnBg + " text-hull px-4 py-3 rounded-lg font-semibold hover:opacity-90 transition";
  // Store next step so "รับทราบ" goes straight there (skip info page)
  // If back=true, "รับทราบ" returns to previous node instead of restart
  modal.dataset.next = nextId || '';
  modal.dataset.back = back ? '1' : '';
  modal.classList.remove('hidden');
}

function hideAlert() {
  const modal = document.getElementById('alertModal');
  const nextId = modal.dataset.next;
  const back = modal.dataset.back;
  modal.classList.add('hidden');
  modal.dataset.next = '';
  modal.dataset.back = '';
  if (back === '1') {
    // Return to previous node (like BACK)
    goBack();
  } else if (nextId && flow.nodes[nextId]) {
    // Go straight to next step (skip info page)
    history.push(currentId);
    currentId = nextId;
    renderCard();
  } else if (flow.nodes[currentId] && flow.nodes[currentId].end) {
    // End node with alert and no further step — restart directly
    restart();
  }
}

function renderCard() {
  const node = flow.nodes[currentId];
  const card = document.getElementById('card');
  setLights(node.status || 'neutral');
  renderBreadcrumb();
  updateRiskBanner();

  const eyebrow = node.section ? node.section : (node.end ? 'ACTION' : 'CHECKPOINT');
  let html = `<div class="font-mono text-[10px] tracking-wider text-mute mb-2">${eyebrow}</div>`;
  html += `<h2 class="text-xl sm:text-2xl font-semibold mb-4 text-ink">${escapeHtml(node.title)}</h2>`;
  if (node.description) {
    html += `<p class="text-base text-mute leading-relaxed mb-6 whitespace-pre-line">${escapeHtml(node.description)}</p>`;
  }

  if (node.end) {
    html += `<button id="doneBtn" class="w-full text-base tracking-wider bg-go/10 border border-go text-go px-4 py-4 rounded-lg hover:bg-go/20 transition">รับทราบ — เริ่มใหม่</button>`;
  } else if ((node.options || []).length === 1) {
    // Single option — use a big "ไปต่อ" button
    const opt = node.options[0];
    const label = opt.label.replace(/^ไปต่อ\s*→\s*/, '');
    html += `<button data-next="${opt.next}" class="opt-btn w-full font-mono text-base tracking-wider bg-go/10 border border-go text-go px-4 py-4 rounded-lg hover:bg-go/20 transition text-center">ไปต่อ → ${escapeHtml(label)}</button>`;
  } else {
    html += `<div class="space-y-3">`;
    (node.options || []).forEach((opt, idx) => {
      html += `<button data-next="${opt.next}" class="opt-btn w-full text-left text-base border border-line rounded-lg px-5 py-4 hover:border-go hover:bg-go/5 transition text-ink">
        <span class="font-mono text-[11px] text-mute mr-3">${String.fromCharCode(65+idx)}</span>${escapeHtml(opt.label)}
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

  if (editMode) fillEditPanel();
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

  // Alert-only nodes act as a pass-through: the alert box itself IS the info
  // page, so we skip rendering the (redundant) info card and show the alert
  // directly. The user reads the alert and clicks รับทราบ to move on.
  if (node.alert && !editMode) {
    setLights(node.status || 'neutral');
    renderBreadcrumb();
    updateRiskBanner();
    const nextStep = (node.options && node.options[0] && node.options[0].next) || '';
    showAlert(node.alertTitle || 'แจ้งเตือน', node.alert, node.alertIcon || '⚠', node.alertColor, nextStep, node.alertBack);
    return;
  }

  renderCard();

  // Big alert popup for important nodes — skip info page, go straight to next
  if (node.alert) {
    const nextStep = (node.options && node.options[0] && node.options[0].next) || '';
    showAlert(node.alertTitle || 'แจ้งเตือน', node.alert, node.alertIcon || '⚠', node.alertColor, nextStep, node.alertBack);
  }
}

function goBack() {
  if (history.length === 0) return;
  currentId = history.pop();
  renderCard();
}

function restart() {
  history = [];
  currentId = flow.start;
  deriskActive = false;
  biasActive = false;
  activeBias = null;
  renderCard();
}

// ---------- EDIT MODE ----------
function toggleEditMode() {
  editMode = !editMode;
  document.getElementById('editState').textContent = editMode ? 'ON' : 'OFF';
  document.getElementById('editPanel').classList.toggle('hidden', !editMode);
  if (editMode) fillEditPanel();
}

function fillEditPanel() {
  const node = flow.nodes[currentId];
  document.getElementById('editTitle').value = node.title || '';
  document.getElementById('editDesc').value = node.description || '';
  document.getElementById('editStatus').value = node.status || 'neutral';
  renderEditOptions(node);
}

function renderEditOptions(node) {
  const list = document.getElementById('editOptionsList');
  list.innerHTML = '';
  if (node.end) {
    list.innerHTML = '<div class="font-mono text-[10px] text-mute">Node นี้เป็น action ปลายทาง ไม่มีตัวเลือกถัดไป</div>';
    return;
  }
  (node.options || []).forEach((opt, idx) => {
    const row = document.createElement('div');
    row.className = 'flex gap-2 items-center';
    row.innerHTML = `
      <input data-idx="${idx}" data-field="label" type="text" value="${escapeHtml(opt.label)}" placeholder="ข้อความตัวเลือก" class="flex-1 border border-line rounded px-2 py-1.5 text-xs text-ink bg-hull focus:outline-none focus:border-go">
      <input data-idx="${idx}" data-field="next" type="text" value="${escapeHtml(opt.next)}" placeholder="id ปลายทาง" class="w-32 border border-line rounded px-2 py-1.5 text-xs font-mono text-mute bg-hull focus:outline-none focus:border-go">
      <button data-idx="${idx}" class="delOptBtn font-mono text-[10px] text-stop px-2 hover:opacity-70">✕</button>
    `;
    list.appendChild(row);
  });
  list.querySelectorAll('.delOptBtn').forEach(btn => {
    btn.addEventListener('click', () => {
      node.options.splice(Number(btn.dataset.idx), 1);
      renderEditOptions(node);
    });
  });
}

function saveNode() {
  const node = flow.nodes[currentId];
  node.title = document.getElementById('editTitle').value;
  node.description = document.getElementById('editDesc').value;
  node.status = document.getElementById('editStatus').value;

  if (!node.end) {
    const rows = document.getElementById('editOptionsList').querySelectorAll('div.flex');
    const opts = [];
    rows.forEach(row => {
      const labelInput = row.querySelector('[data-field="label"]');
      const nextInput = row.querySelector('[data-field="next"]');
      if (labelInput && nextInput && labelInput.value.trim()) {
        opts.push({ label: labelInput.value.trim(), next: nextInput.value.trim() });
      }
    });
    node.options = opts;
  }

  persistFlow();
  const msg = document.getElementById('saveMsg');
  msg.textContent = 'บันทึกแล้ว';
  setTimeout(() => { msg.textContent = ''; }, 1500);
  renderCard();
}

function addOption() {
  const node = flow.nodes[currentId];
  if (node.end) return;
  if (!node.options) node.options = [];
  const newId = 'node_' + Date.now();
  flow.nodes[newId] = { title: 'Node ใหม่', description: '', status: 'neutral', options: [] };
  node.options.push({ label: 'ตัวเลือกใหม่', next: newId });
  renderEditOptions(node);
}

function exportJson() {
  const blob = new Blob([JSON.stringify(flow, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'trade-management-flow.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importJson(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed && parsed.nodes && parsed.start) {
        flow = parsed;
        persistFlow();
        restart();
      } else {
        alert('ไฟล์ JSON ไม่ตรงรูปแบบที่ต้องการ');
      }
    } catch (err) {
      alert('อ่านไฟล์ JSON ไม่สำเร็จ');
    }
  };
  reader.readAsText(file);
}

async function resetToDefault() {
  if (!confirm('รีเซ็ต flow กลับเป็นค่าเริ่มต้นทั้งหมด? การแก้ไขที่ทำไว้จะหายไป')) return;
  flow = JSON.parse(JSON.stringify(DEFAULT_FLOW));
  await persistFlow();
  restart();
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
  document.getElementById('editToggle').addEventListener('click', toggleEditMode);
  document.getElementById('saveNodeBtn').addEventListener('click', saveNode);
  document.getElementById('addOptionBtn').addEventListener('click', addOption);
  document.getElementById('exportBtn').addEventListener('click', exportJson);
  document.getElementById('resetBtn').addEventListener('click', resetToDefault);
  document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
  document.getElementById('importFile').addEventListener('change', (e) => {
    if (e.target.files[0]) importJson(e.target.files[0]);
  });
  
  // Theme toggle
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // Alert modal close
  document.getElementById('alertOk').addEventListener('click', hideAlert);
  document.getElementById('alertModal').addEventListener('click', (e) => {
    if (e.target.id === 'alertModal') hideAlert();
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