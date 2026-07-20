// ============================================================
//  MINIMAP MODULE
//  กรอบล่องหนที่ครอบการทำงานของ minimap ไว้ทั้งหมด
//  สั่งแก้จุดไหนก็ได้แค่ในไฟล์นี้ — app.js เรียกผ่าน Minimap.render()
// ============================================================
const Minimap = (() => {

  // ---- CONFIG: ลำดับ section (key ต้องตรงกับ node.section ใน flow) ----
  const SECTION_ORDER = [
    { key: "SECTION 1 — ECONOMIC CALENDAR", short: "1. Calendar" },
    { key: "SECTION 2 — BIAS & DOL", short: "2. Bias/DOL" },
    { key: "SECTION 3 — POI & POT", short: "3. POI/POT" },
    { key: "SECTION 4 — EXECUTION", short: "4. Execution" },
    { key: "SECTION 5 — TRADE MANAGEMENT", short: "5. Mgmt" },
  ];

  // ---- HELPERS ----
  // ดึง node id ทั้งหมดที่ belong to section นี้
  function getNodesBySection(sectionKey) {
    return Object.keys(flow.nodes).filter(id => flow.nodes[id].section === sectionKey);
  }

  // ความลึกสุดของกิ่งที่ยาวที่สุดใน section (ไม่ใช่จำนวน node ทั้งหมด)
  // ใช้ memo ป้องกัน cycle
  function computeSectionDepth(sectionKey) {
    const memo = {};
    function depth(id) {
      if (memo[id] !== undefined) return memo[id];
      memo[id] = 1; // guard กัน loop
      const node = flow.nodes[id];
      let maxChild = 0;
      if (node && node.options) {
        node.options.forEach(opt => {
          const child = flow.nodes[opt.next];
          if (child && child.section === sectionKey) {
            maxChild = Math.max(maxChild, depth(opt.next));
          }
        });
      }
      memo[id] = 1 + maxChild;
      return memo[id];
    }
    let maxDepth = 0;
    getNodesBySection(sectionKey).forEach(id => { maxDepth = Math.max(maxDepth, depth(id)); });
    return maxDepth || 1;
  }

  // ---- RESIZE REACTIVITY ----
  // เส้น (.mm-line) วัดตำแหน่งเป็น px ตาย ๆ ตอน render → ต้องเมasure ใหม่
  // ทุกครั้งที่หน้าต่างเปลี่ยนขนาด (resize / หมุนจอ) ไม่งั้นเส้นจะหลุดจุด
  let _lastSection = null;
  let _resizeTimer = null;
  function onResize() {
    if (_resizeTimer) clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(() => {
      if (_lastSection) render(_lastSection);
    }, 80); // debounce เล็กน้อย กัน resize ไฟร์ถี่เกิน
  }
  // ลงทะเบียนครั้งเดียวตอนโหลด module
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onResize);
    // orientationchange สำคัญบนมือถือ (หมุนจอ) — หลายเบราว์เซอร์ไม่ไฟร์ resize ซ้ำ
    window.addEventListener('orientationchange', onResize);
  }

  // ---- RENDER ----
  // วาด minimap สำหรับ section ปัจจุบัน
  // SINGLE LINE design: <span class="mm-line"> ตัวเดียว
  //   - วิ่งจากจุดแรกของ sec1 ถึงจุดสุดท้ายของ sec5 (วัดจาก DOM จริง)
  //   - background เป็น linear-gradient เขียวถึงจุด active แล้วเทาสีเทาต่อ
  //   - คำนวณใหม่ทุกครั้งที่ถูกเรียก (next/back/restart/alert)
  function render(currentSection) {
    const mm = document.getElementById('minimap');
    if (!mm) return;
    _lastSection = currentSection; // จำ section ล่าสุดไว้ให้ resize เรียกซ้ำ
    const idx = SECTION_ORDER.findIndex(s => s.key === currentSection);
    if (idx === -1) { mm.innerHTML = ''; return; }

    // สร้าง .mm-track / .mm-line ครั้งเดียว แล้วใช้ซ้ำทุก render
    // ห้ามสร้างใหม่ทุกครั้ง — ไม่งั้น width ของเส้นจะรีเซ็ตกลับ 0 เสมอ
    // ทำให้ animation วิ่งจากศูนย์ใหม่ทุกคลิก แทนที่จะขยับแค่ปลาย
    let track = mm.querySelector('.mm-track');
    if (!track) {
      mm.innerHTML = `<div class="mm-track flex items-stretch w-full">
        <span class="mm-line"></span>
        <div class="mm-pills flex items-stretch w-full"></div>
      </div>`;
      track = mm.querySelector('.mm-track');
    }
    const line = track.querySelector('.mm-line');
    const pillsContainer = track.querySelector('.mm-pills');

    const visitedPath = [...history, currentId];

    let pillsHtml = '';
    SECTION_ORDER.forEach((s, i) => {
      const state = i < idx ? 'done' : (i === idx ? 'active' : 'upcoming');
      const totalDepth = computeSectionDepth(s.key);

      // Section ที่ผ่านไปแล้ว (done) = ติดสีเต็มเสมอ ไม่ว่าจะเดินผ่านจริง
      // กี่ node หรือกดลัดข้ามไปเลยก็ตาม — เพราะในทางลอจิกมันคือ "ผ่านแล้ว"
      // ส่วน section ปัจจุบัน (active) ยังคงนับตามที่เดินผ่านจริง
      let filledCount;
      if (state === 'done') {
        filledCount = totalDepth;
      } else if (state === 'active') {
        const visitedInSection = visitedPath.filter(id => flow.nodes[id] && flow.nodes[id].section === s.key);
        filledCount = Math.min(visitedInSection.length, totalDepth);
      } else {
        filledCount = 0;
      }

      let subHtml = '';
      for (let d = 0; d < totalDepth; d++) {
        let subClass = 'mm-sub';
        if (state === 'active' && d === filledCount - 1) subClass += ' active';
        else if (d < filledCount) subClass += ' done';
        subHtml += `<span class="${subClass}"></span>`;
      }

      pillsHtml += `<div class="mm-pill flex flex-col items-center">
        <div class="mm-box-row flex items-center w-full">
          <div class="mm-dots flex flex-wrap justify-center content-center gap-1">${subHtml}</div>
        </div>
        <span class="mm-label font-mono ${state === 'active' ? 'text-go' : (state === 'done' ? 'text-ink' : 'text-mute')} text-center leading-tight mt-1">${s.short}</span>
      </div>`;
    });

    // อัปเดตแค่ pills ไม่แตะ track/line
    pillsContainer.innerHTML = pillsHtml;

    // วัดหลัง layout (rAF) เพื่อให้ getBoundingClientRect ได้ค่าจริง
    requestAnimationFrame(() => {
      const track = mm.querySelector('.mm-track');
      const line = mm.querySelector('.mm-line');
      // ห้ามใช้ :first-child/:last-child เพราะ .mm-line แทรกอยู่เป็นลูกคนแรก
      // ของ .mm-track เสมอ (position:absolute ไม่เปลี่ยนตำแหน่งใน DOM)
      const dotsGroups = mm.querySelectorAll('.mm-pill .mm-dots');
      const firstDots = dotsGroups[0];
      const lastDots = dotsGroups[dotsGroups.length - 1];
      // เขียวต้องถึงจุด active (.mm-sub.active) ไม่ใช่แค่จุดสุดท้ายของ pill
      const activeDot = mm.querySelector('.mm-sub.active');

      if (!track || !firstDots || !lastDots || !line) return;
      const tRect = track.getBoundingClientRect();
      const tLeft = tRect.left;
      const startX = firstDots.getBoundingClientRect().left - tLeft;
      const endX = lastDots.getBoundingClientRect().right - tLeft;

      // แนวตั้ง: จัดเส้นให้อยู่กึ่งกลางแถวจุดจริง (บั๊กเดิม: ไม่เคยตั้ง top เลย)
      const dotsRect = firstDots.getBoundingClientRect();
      const topY = (dotsRect.top + dotsRect.height / 2) - tRect.top;
      line.style.top = topY + 'px';

      const activeX = activeDot
        ? activeDot.getBoundingClientRect().left + activeDot.offsetWidth / 2 - tLeft
        : startX;
      const railLen = Math.max(1, endX - startX);
      const activePct = Math.max(0, Math.min(100, ((activeX - startX) / railLen) * 100));
      // เส้นเดียว: เขียวถึง active แล้วเทา
      line.style.left = startX + 'px';
      line.style.width = railLen + 'px';
      line.style.background = `linear-gradient(to right, var(--go) 0%, var(--go) ${activePct}%, var(--line) ${activePct}%, var(--line) 100%)`;
    });
  }

  // API สาธารณะ
  return { render };

})();
