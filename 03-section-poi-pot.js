// SECTION 3 — POI & POT
const FLOW_POI_POT = {
  q_15m_structure: {
    section: "SECTION 3 — POI & POT",
    title: "15m Structure เทียบกับ 4h เป็นแบบไหน?",
    description: "ความสอดคล้องของ 15m กับ 4h เป็นตัวบอกความน่าเชื่อถือของเซ็ตอัพ",
    status: "neutral",
    options: [
      { label: "Overall Aligned — สอดคล้องกับ 4h ชัดเจน", next: "a_aligned_info" },
      { label: "Potential Reversal — เริ่มส่งสัญญาณกลับตัวติด POI 4h", next: "a_reversal15_info" },
      { label: "Unclear / Conflict — สวนทางหรือไซด์เวย์ไร้ทิศทาง", next: "a_unclear_stop" }
    ]
  },
  a_aligned_info: {
    section: "SECTION 3 — POI & POT",
    title: "Overall Aligned",
    status: "go",
    alert: "15m สอดคล้องกับ 4h ชัดเจน ความน่าเชื่อถือสูงสุด มองหาจุดเข้าตามเทรนด์หลักเพื่อเป้าหมายที่ไกลขึ้นได้\\n\\n• การย่อทะลุ 08:30: เป็นเรื่องปกติมาก ไม่ต้องสนใจหรือตื่นตกใจ\\n• MO คือจุดสำคัญ: ราคาอาจย่อลึกสุดจนปิดทะลุ MO ได้ (รวมถึงเคสที่เคยเบรกควบทุกแนวไปก่อนหน้าแล้วย่อลึก) แต่ต้อง Reclaimed (ดึงกลับมาปิดเนื้อเทียนเหนือ MO ได้ใหม่) เพื่อยืนยันการไปต่อตามเทรนด์\\n• ถ้าทะลุ LND ในวันข่าวแรง: ให้เลิกมองฝั่งเดิมเด็ดขาด ตลาดจะเสียทรง เปลี่ยนทิศทางจริง หรือกลายเป็นไซด์เวย์ → Bias Invalidation",
    alertTitle: "OVERALL ALIGNED — ความน่าเชื่อถือสูงสุด",
    alertIcon: "info",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → เช็ค IMA", next: "q_ima" } ]
  },
  a_reversal15_info: {
    section: "SECTION 3 — POI & POT",
    title: "Potential Reversal",
    status: "caution",
    alert: "15m เริ่มส่งสัญญาณกลับตัวทำลายโครงสร้างภายในติด POI 4h เข้าต้นเทรนด์ได้แต่เสี่ยงสะบัด ห้ามหวังไกล\\n\\n• เป้าหมายขั้นต่ำ: ราคาต้องวิ่งปิดทะลุ 08:30 ให้ได้ก่อนเพื่อส่งสัญญาณชิมลาง\\n• ข้อควรระวัง: ระวังโดน MO ตบกลับลงมาตามเทรนด์เดิม เนื่องจาก MO คือกำแพงใหญ่ของฝั่ง HTF Bias ถ้าราคาไม่สามารถปิดเนื้อเทียนชนะ MO ได้ ห้ามฝืนเบสสู้ต่อเด็ดขาด",
    alertTitle: "POTENTIAL REVERSAL — เสี่ยงสะบัด",
    alertIcon: "warning",
    alertColor: "var(--go)",
    options: [ { label: "ไปต่อ → เช็ค IMA", next: "q_ima" } ]
  },
  a_unclear_stop: {
    section: "SECTION 3 — POI & POT",
    title: "Unclear / Conflict — อยู่นิ่งๆ",
    status: "stop",
    alert: "15m สวนทางกับ 4h หรือวิ่งไซด์เวย์ไร้ทิศทาง กลยุทธ์ที่ดีที่สุดคืออยู่เฉยๆ ไม่มองหาเซ็ตอัพ เลือกที่จะไม่เทรดก็เป็นเทรดที่ดีที่สุด",
    alertTitle: "UNCLEAR — เลือกที่จะไม่เทรด",
    alertIcon: "stop",
    alertColor: "var(--stop)",
    end: true
  },
  q_ima: {
    section: "SECTION 3 — POI & POT",
    title: "Intermarket Alignment (IMA) สอดคล้องไหม?",
    description: "อนุญาตให้ยืนยัน Bias เพื่อเทรด ES ได้ก็ต่อเมื่อมี NQ / YM / DXY 2 ใน 3 สนับสนุนกันชัดเจน ในภาพ 15m / ถ้าสอดคล้องรุนแรง = รันเทรนด์ไกลได้",
    status: "neutral",
    options: [
      { label: "สอดคล้องชัดเจน (2/3 ขึ้นไป)", next: "q_bias" },
      { label: "ไม่สอดคล้อง / ไม่ชัดเจน", next: "a_ima_fail" }
    ]
  },
  a_ima_fail: {
    section: "SECTION 3 — POI & POT",
    title: "IMA ไม่สอดคล้อง — รอหรือข้าม",
    status: "caution",
    alert: "Intermarket ไม่ยืนยัน Bias ไม่ควรฝืนเข้าเทรด ES รอจนกว่าจะมีการสอดคล้องชัดเจน",
    alertTitle: "IMA FAIL — ไม่ยืนยัน Bias",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
  q_bias: {
    section: "SECTION 3 — POI & POT",
    title: "Determine Bias",
    description: "Bullish: 4h Bullish Bias + 15m OF ชัดเจน + มีเป้า DOL ชัดเจน + IMA สอดคล้อง\\nBearish: 4h Bearish Bias + 15m OF ชัดเจน + มีเป้า DOL ชัดเจน + IMA สอดคล้อง\\nReactive: เกิด Bias Invalidation (มักวันข่าวนอกตาราง หรือ Pull/Reversal ไม่มีเป้าไปต่อ) ราคาสะบัดกลับวิ่งตาม HTF Order Flow เดิม",
    status: "neutral",
    options: [
      { label: "Bullish", next: "q_poi" },
      { label: "Bearish", next: "q_poi" },
      { label: "Reactive", next: "q_poi" }
    ]
  },
  q_poi: {
    section: "SECTION 3 — POI & POT",
    title: "เจอ POI แล้วหรือยัง?",
    description: "15m OB/BB หรือ 15m FVG/IFVG",
    status: "neutral",
    options: [
      { label: "เจอแล้ว", next: "q_tap" },
      { label: "ยังไม่เจอ", next: "a_wait_poi" }
    ]
  },
  a_wait_poi: {
    section: "SECTION 3 — POI & POT",
    title: "รอ — ยังไม่มี POI",
    status: "caution",
    alert: "ยังไม่มีโซนที่น่าสนใจให้เฝ้า รอจนกว่าราคาจะสร้าง POI ที่ชัดเจนก่อน",
    alertTitle: "รอ — ยังไม่มี POI",
    alertIcon: "warning",
    alertColor: "var(--caution)",
    alertBack: true,
    end: true
  },
};
