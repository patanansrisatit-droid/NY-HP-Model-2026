// SECTION 2 — BIAS & DOL
const FLOW_BIAS_DOL = {
  q_4h_context: {
    section: "SECTION 2 — BIAS & DOL",
    title: "4h Context ตอนนี้เป็นแบบไหน?",
    description: "ดูโครงสร้างใหญ่บน 4h ก่อน ว่าราคากำลังอยู่ในสถานะไหนของ 6 แบบนี้",
    status: "neutral",
    options: [
      { label: "Push", next: "a_push_info" },
      { label: "Pull", next: "a_pull_info" },
      { label: "Reactive", next: "a_reactive_info" },
      { label: "Reversal", next: "a_reversal_info" },
      { label: "Void — 60 Days Low", next: "a_void_info" },
      { label: "All Time High", next: "a_ath_info" }
    ]
  },
  a_push_info: {
    section: "SECTION 2 — BIAS & DOL",
    title: "Push",
    status: "neutral",
    alert: "กราฟวิ่งตามโครงสร้างหลักชัดเจน มีแรงส่งแรง\n\n• เทรดตาม 4h เท่านั้น ห้ามสวน! รอ 15m OF สอดคล้องกันแล้วเข้า รันเทรนด์เล็ง TP ไกลได้",
    alertTitle: "PUSH — เทรดตามเทรนด์ใหญ่",
    alertIcon: "info",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → หา DOL", next: "q_dol" } ]
  },
  a_pull_info: {
    section: "SECTION 2 — BIAS & DOL",
    title: "Pull",
    status: "neutral",
    alert: "ราคาชน D PDA แล้วย่อกลับมา Rebalance (สวนเทรนด์ชั่วคราว)\n\n• ถ้า 15m ไม่ชัด หรือไม่มีเป้าในการย่อ = นั่งทับมือ ระวังตลาดพักตัวเสร็จแล้ววิ่งตามเทรนด์ใหญ่ต่อ",
    alertTitle: "PULL — นั่งทับมือ",
    alertIcon: "warning",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → หา DOL", next: "q_dol" } ]
  },
  a_reactive_info: {
    section: "SECTION 2 — BIAS & DOL",
    title: "Reactive",
    status: "caution",
    alert: "ราคาเด้งไปมาระหว่าง Bullish / Bearish PDA (ไม่มีแรงส่งจาก 4h)\n\n• ยึด Bias จาก 15m Order Flow เดิม ระวังการย่อลึก\n• ยึด Bias ตาม 15m OF เดิม ระวังการย่อลึก ห้ามรันยาว เน้นเก็บสั้น TP ต่ำ",
    alertTitle: "REACTIVE — เก็บสั้น ห้ามรันยาว",
    alertIcon: "warning",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → หา DOL", next: "q_dol" } ]
  },
  a_reversal_info: {
    section: "SECTION 2 — BIAS & DOL",
    title: "Reversal",
    status: "caution",
    alert: "ราคาชน D PDA จากนั้นย่อ Rebalance แล้วทำลาย 4h IRL (คล้าย Pull แต่ปลอดภัยกว่า)\n\n• ถ้าราคาไม่ชน D PDA หรือไม่มีเป้า TP ชัดเจน = ห้ามฝืน ระวังการกลับตัวตามเทรนด์ใหญ่เดิม",
    alertTitle: "REVERSAL — ห้ามฝืน",
    alertIcon: "warning",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → หา DOL", next: "q_dol" } ]
  },
  a_void_info: {
    section: "SECTION 2 — BIAS & DOL",
    title: "Void — 60 Days Low",
    status: "neutral",
    alert: "ราคาไหลลงจุดที่ไม่มี PDA ในช่วง 60 วัน\n\n• เล่นสวนเทรนด์เมื่อเกิด Entry Model เท่านั้น ล็อกเป้า Fix 1R",
    alertTitle: "VOID — เล่นสวนเมื่อมี Entry Model",
    alertIcon: "info",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → หา DOL", next: "q_dol" } ]
  },
  a_ath_info: {
    section: "SECTION 2 — BIAS & DOL",
    title: "All Time High",
    status: "neutral",
    alert: "ราคาทำ ATH ไม่มีเป้า BSL ด้านบน\n\n• เล่นตามเทรนด์เมื่อเกิด Entry Model ไหลตาม Flow ล็อกเป้า Fix 1.5R",
    alertTitle: "ALL TIME HIGH — ล็อกเป้า Fix 1.5R",
    alertIcon: "info",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → หา DOL", next: "q_dol" } ]
  },
  q_dol: {
    section: "SECTION 2 — BIAS & DOL",
    title: "เจอ Clear DOL ชัดเจนไหม?",
    description: "BSL/SSL: EQH/EQL, PXH/PXL, SSH/SSL\nEngineered LIQ.: Inducement (ราคาทิ้ง Swing ล่อ SL เพื่อลงมา Fill ลึกที่ OB หรือ VI)\nInefficiency: VI — Volume Imbalance, NWC — No-Wick Candle, Friday ORG",
    status: "neutral",
    options: [
      { label: "เจอชัดเจน", next: "q_pot" },
      { label: "ยังไม่เจอชัดเจน", next: "a_wait_dol" }
    ]
  },
  a_wait_dol: {
    section: "SECTION 2 — BIAS & DOL",
    title: "รอ — ยังไม่มี DOL ที่ชัดเจน",
    status: "caution",
    alert: "อย่าฝืนหาเซ็ตอัพในจุดที่ยังไม่มีเป้าหมายสภาพคล่องชัดเจน รอจนกว่าจะเห็น DOL ที่ชัดก่อน",
    alertTitle: "รอ — ยังไม่มี DOL",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  q_pot: {
    section: "SECTION 2 — BIAS & DOL",
    title: "หา POT แล้ว เป้าหมายคุ้มไหม?",
    description: "POT คือแนวสุดท้ายของกราฟฝั่งซ้ายที่ถ้าเลยไปคือไม่เหลือเป้าให้เล่น\nPDH/PDL, PWH/PWL, Friday ORG\n\n*เช่น ถ้าราคาพุ่งขึ้นแรง ทะลุผ่าน Friday ORG → ทะลุ PDH → และเหนือกว่านั้นมีแค่ PWH เป็นตัวบนสุด แปลว่า PWH คือ POT ของวันนั้น แต่ถ้าเหนือ PDH ไป ไม่มีแนวราคาหรือระดับนัยสำคัญใดๆ เหลืออยู่แล้ว แปลว่า PDH คือ POT ของวันนั้น*",
    status: "neutral",
    options: [
      { label: "เจอ POT ชัดเจน เป้าคุ้มค่า", next: "q_15m_structure" },
      { label: "ไม่เจอ / ระยะทางไม่คุ้ม", next: "a_no_target" }
    ]
  },
  a_no_target: {
    section: "SECTION 2 — BIAS & DOL",
    title: "ไม่มีเป้าหมายที่คุ้มค่า",
    status: "stop",
    alert: "ไม่มี POT ที่ชัดเจนหรือระยะทางไม่คุ้มความเสี่ยง ข้ามเซ็ตอัพนี้ไปก่อน",
    alertTitle: "ไม่มีเป้าหมายที่คุ้มค่า",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
};