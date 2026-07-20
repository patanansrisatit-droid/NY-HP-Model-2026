// ============================================================
//  alert.js — Risk Banner (sticky) + Alert Modal
//  แยกออกจาก app.js เพื่อความเป็นระเบียบ
// ============================================================

// ---------- BANNER SPECS ----------
// All banner specs live in one data map — no special-case block per type.
// De-Risk is keyed by its flag value ("derisk"); 4h Context banners by node id.
const BANNER_SPECS = {
  derisk:        { text: "DE-RISK — ลดเสี่ยง",        cls: "bg-caution", icon: "warning" },
  a_push_info:   { text: "PUSH — เทรดตามเทรนด์ใหญ่ ห้ามสวน",   cls: "bg-go",     icon: "info" },
  a_pull_info:   { text: "PULL — นั่งทับมือ ระวังวิ่งตามเทรนด์ใหญ่ต่อ", cls: "bg-go", icon: "warning" },
  a_reactive_info:{ text: "REACTIVE — เก็บสั้น ห้ามรันยาว",     cls: "bg-go",     icon: "warning" },
  a_reversal_info:{ text: "REVERSAL — ห้ามฝืน ระวังกลับตัว",   cls: "bg-go",     icon: "warning" },
  a_void_info:   { text: "VOID — เล่นสวนเมื่อมี Entry Model",   cls: "bg-go",     icon: "info" },
  a_ath_info:    { text: "ALL TIME HIGH — ล็อกเป้า Fix 1.5R",   cls: "bg-go",     icon: "info" }
};

// ---------- ALERT ICONS (SVG, no emoji) ----------
const ALERT_ICONS = {
  warning: '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>',
  stop:    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  info:    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
};

// ---------- BANNER BUILDER ----------
// Build a banner element from data — used for both De-Risk and 4h Context
function makeBanner(cls, icon, text) {
  const el = document.createElement('div');
  el.className = "flex items-center gap-2 " + cls + " text-hull px-3 py-1.5 rounded-md font-mono tracking-wider shadow-lg";
  const iconSpan = document.createElement('span');
  iconSpan.className = "icon banner-icon shrink-0";
  iconSpan.innerHTML = ALERT_ICONS[icon] || ALERT_ICONS.warning;
  const textSpan = document.createElement('span');
  textSpan.className = "font-caption font-semibold";
  textSpan.textContent = text;
  el.append(iconSpan, textSpan);
  return el;
}

function getBannerKey(node, id) {
  if (node && node.banner === 'derisk') return 'derisk';
  if (BANNER_SPECS[id]) return id;
  return null;
}

// Renders the sticky banner stack from the current navigation + banner history.
// `bannerStack` (parallel to `history`) is owned by app.js and passed in.
function updateRiskBanner(bannerStack, currentId, flow) {
  const stack = document.getElementById('bannerStack');
  stack.innerHTML = '';
  let anyActive = false;

  // Render every banner key currently on the navigation stack (deduped).
  // The stack is pushed/popped in lockstep with `history`, so a banner
  // disappears automatically when the user BACKs past the node that raised it.
  const seen = new Set();
  // Include the current node's own banner (alert nodes are transparent to the
  // stack, so their banner must be read directly from currentId here).
  const keys = [...bannerStack, getBannerKey(flow.nodes[currentId], currentId)];
  keys.forEach(key => {
    if (!key || seen.has(key)) return;
    seen.add(key);
    const spec = BANNER_SPECS[key];
    if (!spec) return;
    stack.appendChild(makeBanner(spec.cls, spec.icon, spec.text));
    anyActive = true;
  });

  stack.classList.toggle('hidden', !anyActive);
}

// ---------- ALERT MODAL ----------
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
  okBtn.className = "w-full font-body tracking-wider " + btnBg + " text-hull px-4 py-3 rounded-lg font-semibold hover:opacity-90 transition";
  // Store next step so "รับทราบ" goes straight there (skip info page)
  // If back=true, "รับทราบ" returns to previous node instead of restart
  modal.dataset.next = nextId || '';
  modal.dataset.back = back ? '1' : '';
  modal.classList.remove('hidden');
}

// hideAlert needs access to app.js navigation (goBack / restart / goTo).
// Those are passed in as callbacks to avoid a hard dependency.
function hideAlert(nav, forceBack) {
  const modal = document.getElementById('alertModal');
  const nextId = modal.dataset.next;
  const back = forceBack || modal.dataset.back === '1';
  modal.classList.add('hidden');
  modal.dataset.next = '';
  modal.dataset.back = '';
  if (back) {
    nav.goBack();
  } else if (nextId && nav.flow.nodes[nextId]) {
    // Alert node is transparent to history (goTo already pushed the previous
    // node). To keep bannerStack in lockstep with history, we attach the
    // alert's banner key to the NEXT node here. BACK then pops both together
    // and skips the alert entirely.
    const alertKey = getBannerKey(nav.flow.nodes[nav.currentId], nav.currentId);
    if (alertKey) nav.bannerStack.push(alertKey);
    nav.currentId = nextId;
    nav.renderCard();
  } else if (nav.flow.nodes[nav.currentId] && nav.flow.nodes[nav.currentId].end) {
    // End node with alert and no further step — restart directly
    nav.restart();
  }
}
