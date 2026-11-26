// เมนูและส่วนท้ายใช้ชุดเดียวกันทุกหน้า แก้ที่นี่ที่เดียว
const MENU = [
  ['index.html', 'หน้าแรก'],
  ['about.html', 'แนะนำสาขา'],
  ['activities.html', 'ผลงานและกิจกรรม'],
  ['careers.html', 'อาชีพและเรียนต่อ'],
  ['apply.html', 'สมัครและติดต่อ'],
  ['quiz.html', 'แบบทดสอบ'],
  ['faq.html', 'คำถามพบบ่อย'],
  ['sources.html', 'แหล่งอ้างอิง'],
];

const page = location.pathname.split('/').pop() || 'index.html';
const links = MENU.map(([href, label]) =>
  `<li><a href="${href}"${href === page ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');

document.getElementById('site-header').outerHTML = `
<a class="skip" href="#main">ข้ามไปยังเนื้อหา</a>
<header class="site-header">
  <div class="container bar">
    <a class="brand" href="index.html" aria-label="กลับหน้าแรก">
      <img src="assets/img/logo.png" alt="ตราวิทยาลัยอาชีวศึกษาเทคนิคบริหารธุรกิจกรุงเทพ" width="46" height="47">
      <span>DBT · B.T.Ad.<small>เทคโนโลยีธุรกิจดิจิทัล</small></span>
    </a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">☰ เมนู</button>
    <nav class="nav" id="nav" aria-label="เมนูหลัก"><ul>${links}</ul></nav>
  </div>
</header>`;

document.getElementById('site-footer').outerHTML = `
<footer class="site-footer">
  <div class="container">
    <div class="grid">
      <p><strong>วิทยาลัยอาชีวศึกษาเทคนิคบริหารธุรกิจกรุงเทพ</strong><br>
        88 ซอยสุขุมวิท 73 แขวงพระโขนงเหนือ เขตวัฒนา กรุงเทพฯ 10260</p>
      <p>รับสมัคร <a href="tel:023320252">0-2332-0252</a><br>
        โทร <a href="tel:023112339">0-2311-2339</a>, <a href="tel:023116810">0-2311-6810</a></p>
      <p><a href="index.html">🏠 กลับหน้าแรก</a><br><a href="sources.html">ที่มาของข้อมูลและรูปภาพ</a></p>
    </div>
    <p class="disclaimer"><strong>จัดทำโดย สุรเชษฐ์ จันทรา ปวส.1/2 เลขที่ 5</strong><br>เว็บไซต์นี้เป็นใบงานของนักศึกษาเพื่อการเรียน ไม่ใช่เว็บไซต์ทางการของวิทยาลัย</p>
  </div>
</footer>`;

const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
const setMenu = open => {
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
};
btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
});

// แกลเลอรี: ปุ่มกรอง
document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.gallery figure').forEach(f => {
    f.hidden = b.dataset.filter !== 'all' && f.dataset.cat !== b.dataset.filter;
    f.classList.add('in');
  });
}));

// แกลเลอรี: กดรูปเพื่อขยาย (ถ้า JS ไม่ทำงาน ลิงก์จะเปิดไฟล์รูปแทน)
const box = document.querySelector('dialog.lightbox');
if (box) {
  document.querySelectorAll('.gallery a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const img = a.querySelector('img');
    box.querySelector('img').src = a.href;
    box.querySelector('img').alt = img.alt;
    box.querySelector('p').textContent = a.parentElement.querySelector('figcaption').textContent;
    box.showModal();
  }));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
}

// scroll reveal
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('.card, .stat, .gallery figure').forEach(el => {
    el.classList.add('reveal');
    io.observe(el);
  });
}
