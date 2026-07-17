// SECTION 1 — ECONOMIC CALENDAR
const FLOW_CALENDAR = {
  q_calendar: {
    section: "SECTION 1 — ECONOMIC CALENDAR",
    title: "วันนี้เป็นวันประเภทไหน?",
    description: "เช็คปฏิทินเศรษฐกิจก่อนอย่างอื่นทั้งหมด นี่คือเงื่อนไขแรกที่ตัดสินว่าวันนี้เทรดได้เต็มที่แค่ไหน",
    status: "neutral",
    options: [
      { label: "No Trade Day", next: "a_no_trade_day" },
      { label: "De-Risk Day", next: "a_derisk" },
      { label: "Regular Day", next: "q_4h_context" },
    ]
  },
  a_no_trade_day: {
    section: "SECTION 1 — ECONOMIC CALENDAR",
    title: "No Trade Day — เหตุผลอะไร?",
    description: "ระบุเหตุผลเจาะจงว่าทำไมเป็น No Trade Day ก่อนหยุดเทรด",
    status: "stop",
    options: [
      { label: "FOMC AM", next: "a_no_trade_confirm" },
      { label: "Bank Holiday", next: "a_no_trade_confirm" },
      { label: "Low Volume", next: "a_no_trade_confirm" }
    ]
  },
  a_no_trade_confirm: {
    section: "SECTION 1 — ECONOMIC CALENDAR",
    title: "No Trade Day — ไม่เทรดวันนี้",
    description: "วันนี้อยู่ใน No Trade Day ตามปฏิทิน หยุดที่นี่ ไม่ต้องมองหาเซ็ตอัพใดๆ ทั้งสิ้น",
    status: "stop",
    alert: "วันนี้เป็น No Trade Day ตามปฏิทิน — ห้ามเทรดเด็ดขาด หยุดที่นี่ ไม่ต้องมองหาเซ็ตอัพใดๆ ทั้งสิ้น",
    alertTitle: "NO TRADE DAY — ห้ามเทรด",
    alertIcon: "stop",
    alertColor: "var(--stop)",
    end: true
  },
  a_derisk: {
    section: "SECTION 1 — ECONOMIC CALENDAR",
    title: "De-Risk Day — เหตุผลอะไร?",
    description: "ระบุเหตุผลเจาะจงว่าทำไมเป็น De-Risk Day ก่อนไปต่อ",
    status: "caution",
    options: [
      { label: "Pre-CPI", next: "a_derisk_confirm" },
      { label: "Pre-NFP", next: "a_derisk_confirm" }
    ]
  },
  a_derisk_confirm: {
    section: "SECTION 1 — ECONOMIC CALENDAR",
    title: "De-Risk Day",
    status: "caution",
    banner: "derisk",
    alert: "วันนี้เป็น De-Risk Day — ลดขนาดไม้ลงจากปกติ และเพิ่มความระมัดระวังเป็นพิเศษตลอดทั้งวัน ห้ามเทรดเต็มกำลัง",
    alertTitle: "DE-RISK — ลดเสี่ยง",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    options: [ { label: "ไปต่อ", next: "q_4h_context" } ]
  },
};
