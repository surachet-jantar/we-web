const TRACKS = {
  media: { icon: '🎨', name: 'สายสื่อดิจิทัล', text: 'คุณชอบเล่าเรื่องด้วยภาพ ลองดูวิชาการออกแบบสื่อดิจิทัล โปรแกรมกราฟิก การผลิตสื่อมัลติมีเดีย และสื่อเสมือนจริง' },
  dev: { icon: '💻', name: 'สายโปรแกรมและแอป', text: 'คุณชอบคิดเป็นระบบและแก้ปัญหา ลองดูวิชาการเขียนโปรแกรม ระบบจัดการฐานข้อมูล และการพัฒนาโปรแกรมบนอุปกรณ์พกพา' },
  biz: { icon: '🛒', name: 'สายธุรกิจออนไลน์', text: 'คุณมีหัวการค้า ลองดูวิชาพาณิชย์อิเล็กทรอนิกส์ การสร้างแบรนด์ธุรกิจดิจิทัล และหลักการตลาด' },
};

// คำตอบของทุกข้อเรียงตาม media, dev, biz
const QUESTIONS = [
  ['เวลาว่างคุณชอบทำอะไร', 'แต่งรูปหรือตัดคลิป', 'ลองเล่นแอปแล้วสงสัยว่ามันทำงานยังไง', 'ดูร้านออนไลน์ว่าเขาขายยังไง'],
  ['งานกลุ่ม คุณมักรับหน้าที่', 'ทำสไลด์ให้สวย', 'จัดการไฟล์และแก้ปัญหาเครื่อง', 'วางแผนและนำเสนอ'],
  ['ถ้าได้ทำโครงงานหนึ่งชิ้น จะเลือก', 'วิดีโอแนะนำชุมชน', 'แอปจองคิว', 'เปิดร้านขายของออนไลน์'],
  ['คำชมไหนทำให้คุณดีใจที่สุด', '“ออกแบบสวยมาก”', '“ใช้งานได้ลื่นไม่มีพัง”', '“ไอเดียนี้ขายได้แน่”'],
  ['เจอปัญหาแล้วคุณจะ', 'ร่างภาพออกมาก่อน', 'แยกเป็นขั้น ๆ แล้วลองทีละขั้น', 'ถามผู้ใช้หรือลูกค้าว่าต้องการอะไร'],
  ['สิ่งที่อยากฝึกให้เก่ง', 'กราฟิกและ AR', 'การเขียนโค้ดและฐานข้อมูล', 'การตลาดและการสร้างแบรนด์'],
  ['ภาพตัวเองในอนาคต', 'ครีเอเตอร์หรือนักออกแบบ', 'นักพัฒนาเว็บหรือแอป', 'เจ้าของธุรกิจออนไลน์'],
];
const KEYS = Object.keys(TRACKS);

// คืนสายที่ได้คะแนนสูงสุด ถ้าเสมอจะคืนหลายสาย
function score(answers) {
  const count = KEYS.map(k => answers.filter(a => a === k).length);
  const max = Math.max(...count);
  return KEYS.filter((_, i) => count[i] === max);
}

if (typeof module !== 'undefined') module.exports = { score, QUESTIONS, KEYS };

if (typeof document !== 'undefined') {
  const root = document.getElementById('quiz');
  let answers = [];

  const render = focus => {
    const i = answers.length;
    if (i < QUESTIONS.length) {
      const [q, ...options] = QUESTIONS[i];
      // หมุนลำดับตัวเลือก ไม่ให้ตำแหน่งเดิมเป็นสายเดิมทุกข้อ
      const order = KEYS.map((_, n) => (n + i) % KEYS.length);
      root.innerHTML = `
        <p>ข้อ ${i + 1} จาก ${QUESTIONS.length}</p>
        <div class="progress" aria-hidden="true"><span style="width:${i / QUESTIONS.length * 100}%"></span></div>
        <h2 tabindex="-1">${q}</h2>
        ${order.map(n => `<button type="button" class="choice" data-k="${KEYS[n]}">${options[n]}</button>`).join('')}
        ${i ? '<button type="button" class="btn ghost" data-back>← ข้อก่อนหน้า</button>' : ''}`;
    } else {
      const top = score(answers);
      root.innerHTML = `
        <h2 tabindex="-1">${top.length > 1 ? 'คุณเป็นสายผสม!' : 'ผลของคุณ'}</h2>
        ${top.map(k => `<div class="card" style="margin-bottom:16px"><span class="icon" aria-hidden="true">${TRACKS[k].icon}</span><h3>${TRACKS[k].name}</h3><p>${TRACKS[k].text}</p></div>`).join('')}
        <div class="btns" style="margin-bottom:20px">
          <button type="button" class="btn" data-reset>ทำอีกครั้ง</button>
          <a class="btn sun" href="about.html">ดูรายวิชา</a>
          <a class="btn ghost" href="apply.html">สนใจสมัคร</a>
        </div>`;
    }
    if (focus) root.querySelector('h2').focus();
  };

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.k) answers.push(b.dataset.k);
    else if ('back' in b.dataset) answers.pop();
    else answers = [];
    render(true);
  });
  render(false);
}
