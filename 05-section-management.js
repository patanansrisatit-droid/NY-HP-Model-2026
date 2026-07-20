// SECTION 5/6 — TRADE MANAGEMENT & BIAS INVALIDATION
const FLOW_MANAGEMENT = {
  q_state: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ตอนนี้ไม้ที่เปิดอยู่ สถานะเป็นแบบไหน?",
    description: "เช็คสถานะราคาปัจจุบันเทียบกับแผนที่วางไว้ตอนเข้าเทรด ก่อนจะตัดสินใจทำอะไรทั้งนั้น",
    status: "neutral",
    options: [
      { label: "ราคายังไม่ถึงเป้าไหน แค่แกว่งไปมา", next: "q_swing" },
      { label: "ราคาชน POT (Point of Termination) แล้ว", next: "a_be_pot" },
      { label: "ราคาวิ่งไกลจาก TP มาก จนทิ้ง IDM ไว้ข้างหลัง", next: "a_be_idm" },
      { label: "โครงสร้าง 15m เสียทรง/เปลี่ยนทิศทางรุนแรง ไม่ใช่ย่อธรรมดา", next: "q_invalidation" }
    ]
  },
  q_swing: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ลักษณะการแกว่งตอนนี้เป็นแบบไหน?",
    description: "ตลาดผันผวนไม่ได้แปลว่าต้องทำอะไรเสมอไป แยกให้ออกก่อนว่ากำลังเห็นอะไรอยู่จริงๆ",
    status: "neutral",
    options: [
      { label: "ออกข้าง ไซด์เวย์แปลกๆ ดูฝืนๆ", next: "a_sideway" },
      { label: "สวิงแรง รู้สึกกลัว/อยากขยับ SL หรือ TP เดี๋ยวนี้", next: "q_plan_check" },
      { label: "ยังไม่มีอะไรเปลี่ยนจากแผนเดิมจริงๆ แค่ใจเราไม่นิ่ง", next: "a_hold_still" }
    ]
  },
  q_plan_check: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ก่อนขยับอะไร เช็คตัวเองก่อน:",
    description: "สิ่งที่กำลังจะทำตอนนี้ อยู่ใน scenario ที่เขียนไว้ล่วงหน้าก่อนเข้าเทรดหรือเปล่า? ไม่ใช่สิ่งที่เพิ่งคิดขึ้นมาตอนนี้",
    status: "caution",
    options: [
      { label: "ใช่ อยู่ใน plan ที่วางไว้จริง", next: "a_follow_plan" },
      { label: "ไม่แน่ใจ / ไม่ได้อยู่ใน plan", next: "q_reason" }
    ]
  },
  q_reason: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "STOP. เหตุผลที่อยากขยับตอนนี้คืออะไร?",
    description: "ตอบตามจริงกับตัวเอง ข้อนี้ไม่มีคำตอบผิด แต่การเลือกจะบอกว่ากำลังเทรดด้วยระบบ หรือด้วยอารมณ์",
    status: "stop",
    options: [
      { label: "กลัวขาดทุนเพิ่ม (Fear)", next: "a_emotional" },
      { label: "โลภอยากได้กำไรเพิ่มกว่าที่วางแผนไว้ (Greed)", next: "a_emotional" },
      { label: "แค่ตอบสนองไปตามราคาที่ขยับ ไม่มีเหตุผลเชิงโครงสร้าง (Reactive)", next: "a_emotional" }
    ]
  },
  q_invalidation: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "เช็ค Bias Invalidation 2 เงื่อนไข",
    description: "(1) อีกฝั่งมี Clear DOL ที่ชัดเจนและดึงดูดกว่าหน้างานตอนนี้ไหม (2) 4h วิ่งชน PDA ฝั่งตรงข้ามที่แข็งแรงพอเปลี่ยนเทรนด์ใหญ่ไหม",
    status: "caution",
    options: [
      { label: "ใช่ทั้งสองข้อ ชัดเจน", next: "a_invalidated" },
      { label: "ไม่ใช่ หรือไม่ชัดเจนพอ", next: "a_not_invalidated" }
    ]
  },
  a_be_pot: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ตั้ง BE",
    description: "ราคาชน POT แล้ว — ตาม Section 5: เมื่อไม้เดินทางไปชนโซน POT ให้ตั้ง Break Even ทันที ไม่ต้อง trailing stop เพิ่ม",
    status: "go",
    end: true
  },
  a_be_idm: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ตั้ง BE",
    description: "ราคาไกล TP มากจนสร้าง IDM ทิ้งไว้ — ตาม Section 5 ให้ตั้ง Break Even เพื่อป้องกันไม้ ไม่ใช่ trailing stop",
    status: "go",
    end: true
  },
  a_sideway: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ถือต่อ แต่ปรับลด TP ให้สั้นลง",
    description: "ราคาออกข้างไซด์เวย์แปลกๆ ฝืนๆ — ตาม Section 5 ให้ถือไม้ต่อได้ แต่ลดระยะเป้าหมายลงให้สอดคล้องกับสภาพตลาดจริง ไม่ใช่ยกเลิกแผนทั้งหมด",
    status: "caution",
    end: true
  },
  a_hold_still: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ไม่ต้องทำอะไร — รอ",
    description: "ยังไม่มีอะไรเปลี่ยนจากแผนจริงๆ สิ่งที่ไม่นิ่งคือใจเรา ไม่ใช่ตลาด กลับไปเชื่อ plan ที่วางไว้ตอนสมองยังนิ่งอยู่",
    status: "go",
    end: true
  },
  a_follow_plan: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ทำตาม plan เดิมที่วางไว้ได้เลย",
    description: "สิ่งที่กำลังจะทำอยู่ใน scenario ที่เตรียมไว้ล่วงหน้าแล้ว เดินหน้าตามนั้นได้ ไม่ใช่การตัดสินใจสด",
    status: "go",
    end: true
  },
  a_emotional: {    section: "SECTION 5 — TRADE MANAGEMENT",    title: "ห้ามขยับอะไรทั้งนั้น",
    description: "นี่คือสัญญาณของการตัดสินใจด้วยอารมณ์ ไม่ใช่ระบบ — ตาม Section 4.4 Intuition Filter: ถ้าไม่มั่นใจหรือไม่ได้มาจาก plan อย่าเทรดสด กลับไปที่กฎเดิม แล้วจดบันทึกความรู้สึกนี้ไว้ใน journal เพื่อรีวิวทีหลัง",
    status: "stop",
    end: true
  },
  a_invalidated: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "Bias Invalidated — พลิกไปตามที่ตลาดเฉลย",
    description: "ทั้งสองเงื่อนไขชัดเจน โครงสร้างเปลี่ยนจริง ไม่ใช่แค่ย่อลึก ปิดไม้เดิมและพลิกไปเล่นตามทิศทางที่ตลาดเพิ่งเฉลยทันที ตาม Section 6",
    status: "stop",
    end: true
  },
  a_not_invalidated: {
    section: "SECTION 5 — TRADE MANAGEMENT",
    title: "ยังไม่ Invalidate — รอดูต่อ",
    description: "เงื่อนไขยังไม่ครบหรือไม่ชัดเจนพอ อย่าเพิ่งตื่นตระหนกหรือพลิกฝั่งตามความรู้สึก รอสัญญาณที่ชัดเจนกว่านี้ก่อน",
    status: "caution",
    end: true
  }
};
