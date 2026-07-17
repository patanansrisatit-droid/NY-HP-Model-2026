// SECTION 4 — EXECUTION
const FLOW_EXECUTION = {
  q_tap: {
    section: "SECTION 4 — EXECUTION",
    title: "ราคาแตะ POI แล้วหรือยัง? (Tap POI)",
    description: "ต้องรอราคาเข้ามาทดสอบโซน 15m POI จริงๆ ก่อน ไม่เข้าล่วงหน้า",
    status: "neutral",
    options: [
      { label: "แตะแล้ว", next: "q_reaction" },
      { label: "ยังไม่แตะ", next: "a_wait_tap" }
    ]
  },
  a_wait_tap: {
    section: "SECTION 4 — EXECUTION",
    title: "รอราคามาแตะ POI ก่อน",
    description: "ยังไม่มีอะไรให้ทำ เฝ้าโซนไว้แล้วรอ",
    status: "caution",
    alert: "ยังไม่มีอะไรให้ทำ เฝ้าโซนไว้แล้วรอ",
    alertTitle: "รอ — ราคายังไม่แตะ POI",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  q_reaction: {
    section: "SECTION 4 — EXECUTION",
    title: "เกิด Supportive Reaction ใน 3m ไหม?",
    description: "มองหาสัญญาณกลับตัวใน 3m: CISD / FVG / IFVG",
    status: "neutral",
    options: [
      { label: "เกิดแล้ว ชัดเจน", next: "q_sponsorship" },
      { label: "ยังไม่เกิด", next: "a_wait_reaction" }
    ]
  },
  a_wait_reaction: {
    section: "SECTION 4 — EXECUTION",
    title: "รอสัญญาณกลับตัวใน 3m",
    description: "ยังไม่เห็นปฏิกิริยาที่สนับสนุนพอ อย่าเพิ่งเข้า",
    status: "caution",
    alert: "ยังไม่เห็นปฏิกิริยาที่สนับสนุนพอ อย่าเพิ่งเข้า",
    alertTitle: "รอ — ยังไม่มีปฏิกิริยากลับตัว",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  q_sponsorship: {
    section: "SECTION 4 — EXECUTION",
    title: "มี Sponsorship รองรับใน 3m ไหม?",
    description: "โครงสร้าง 3m ที่รองรับความปลอดภัย: OB / BB / FVG / IFVG / TS",
    status: "neutral",
    options: [
      { label: "มี", next: "q_intuition" },
      { label: "ไม่มี", next: "a_no_sponsor" }
    ]
  },
  a_no_sponsor: {
    section: "SECTION 4 — EXECUTION",
    title: "ไม่มีโครงสร้างรองรับ — ข้าม",
    description: "ไม่มี Sponsorship ที่ชัดเจนใน 3m ความปลอดภัยของเซ็ตอัพต่ำ ข้ามไปก่อน",
    status: "stop",
    alert: "ไม่มี Sponsorship ที่ชัดเจนใน 3m ความปลอดภัยของเซ็ตอัพต่ำ ข้ามไปก่อน",
    alertTitle: "ไม่มีโครงสร้างรองรับ — ข้าม",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  q_intuition: {
    section: "SECTION 4 — EXECUTION",
    title: "Intuition Filter: มั่นใจไหม?",
    description: "ถ้าไม่มั่นใจ ไม่แน่ใจ อย่าเทรด การเทรดอย่างไม่มั่นใจไม่เคยเป็นผลดี ถ้ากราฟไซด์เวย์แปลกๆ ดูฝืนๆ ใช้วิจารณญาณไม่เข้าได้เลย",
    status: "caution",
    options: [
      { label: "มั่นใจ ไม่มีอะไรฝืนความรู้สึก", next: "q_liquidity" },
      { label: "ไม่มั่นใจ / รู้สึกฝืน", next: "a_no_confidence" }
    ]
  },
  a_no_confidence: {
    section: "SECTION 4 — EXECUTION",
    title: "ไม่มั่นใจ — อย่าเทรด",
    description: "นี่คือกฎตายตัว ถ้าไม่มั่นใจไม่เทรดเด็ดขาด ไม่ว่าเซ็ตอัพจะดูดีแค่ไหนบนกระดาษ",
    status: "stop",
    alert: "นี่คือกฎตายตัว ถ้าไม่มั่นใจไม่เทรดเด็ดขาด ไม่ว่าเซ็ตอัพจะดูดีแค่ไหนบนกระดาษ",
    alertTitle: "ไม่มั่นใจ — อย่าเทรด",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  q_liquidity: {
    section: "SECTION 4 — EXECUTION",
    title: "ราคากวาด Liquidity ที่ควรกวาดแล้วหรือยัง?",
    description: "เช็คว่าราคากวาด Liquidity ที่ควรจะกวาด หรือสร้าง IDM ไว้แล้วหรือยัง",
    status: "neutral",
    options: [
      { label: "กวาดแล้ว / สร้าง IDM แล้ว", next: "a_trigger" },
      { label: "ยังไม่กวาด", next: "a_wait_liquidity" }
    ]
  },
  a_wait_liquidity: {
    section: "SECTION 4 — EXECUTION",
    title: "รอจนกว่าจะกวาด Liquidity",
    description: "รอจนกว่าราคาจะมากวาด หรือจนกว่าจะมั่นใจมากพอ",
    status: "caution",
    alert: "รอจนกว่าราคาจะมากวาด หรือจนกว่าจะมั่นใจมากพอ",
    alertTitle: "รอ — ยังไม่กวาด Liquidity",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  a_trigger: {
    section: "SECTION 4 — EXECUTION",
    title: "Trigger — เข้าเทรดได้",
    description: "Entry: ตั้ง Limit Order ที่โซน CISD/FVG/IFVG · SL: ที่ Swing High/Low · TP: ขั้นต่ำ 1:1.5 (ปรับลดได้หากกราฟออกข้าง) · ถ้าได้ RR ต่ำกว่า 1.5 ลอง refine entry ไปที่ขอบของโซน 3m",
    status: "go",
    options: [ { label: "เข้าไม้แล้ว → ไปที่ Trade Management", next: "q_state" } ]
  },
};
