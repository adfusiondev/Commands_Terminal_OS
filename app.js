'use strict';

/* ============================================================
   مرجع الطرفية — منطق الواجهة (المرحلة 2)
   البيانات في commands.js (SECTIONS) وتُحمَّل قبل هذا الملف.
   ============================================================ */
(function () {

/* نضع علامة html.electron لتفعيل قواعد السحب وحشوة أزرار النافذة —
   داخل المتصفح تبقى القواعد خاملة فلا تتغير المعاينة */
if (navigator.userAgent.includes('Electron')) {
  document.documentElement.classList.add('electron');
}

/* ============================================================
   2) أدوات مساعدة
   ============================================================ */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* تلوين خفيف للأوامر (اسم الأمر / الخيارات / النصوص) */
function highlightCmd(line) {
  const trimmed = line.trimStart();
  const indent = line.slice(0, line.length - trimmed.length);
  if (!trimmed) return '';
  if (trimmed.startsWith('#')) return `<span class="tok-comment">${escapeHtml(line)}</span>`;

  const tokens = trimmed.split(/(\s+)/);
  let firstCmdDone = false;
  const out = tokens.map((tk) => {
    if (/^\s+$/.test(tk)) return tk;
    if (!firstCmdDone) { firstCmdDone = true; return `<span class="tok-cmd">${escapeHtml(tk)}</span>`; }
    if (/^[-+][a-zA-Z]/.test(tk)) return `<span class="tok-flag">${escapeHtml(tk)}</span>`;
    if (/^["'].*["']$/.test(tk))  return `<span class="tok-str">${escapeHtml(tk)}</span>`;
    if (/^https?:\/\//.test(tk))  return `<span class="tok-url">${escapeHtml(tk)}</span>`;
    return escapeHtml(tk);
  });
  return indent + out.join('');
}

function renderCode(text) {
  return text.split('\n').map(highlightCmd).join('\n');
}

const ICON_COPY  = '<svg class="copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const ICON_CHECK = '<svg class="check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

function codeBlock(text, extraClass = '') {
  return `
  <div class="code-block ${extraClass}">
    <span class="code-lang">sh</span>
    <div class="code-inner">${renderCode(text)}</div>
    <button class="code-copy" data-copy="${escapeHtml(text)}" aria-label="نسخ الأمر" title="نسخ">${ICON_COPY}${ICON_CHECK}</button>
  </div>`;
}

/* ============================================================
   3) بناء الواجهة من البيانات
   ============================================================ */
function buildSidebar() {
  $('#sideNav').innerHTML = SECTIONS.map((sec) => `
    <div class="nav-group" data-section="${sec.id}">
      <div class="nav-group-title">${sec.titleAr} <span class="en">${sec.titleEn}</span></div>
      ${sec.commands.map((c) => `
        <a class="nav-link" href="#cmd-${c.id}" data-target="cmd-${c.id}">
          <span class="dot"></span><span>${escapeHtml(c.name)}</span>
        </a>`).join('')}
    </div>`).join('');
}

function buildToc() {
  $('#tocBody').innerHTML = SECTIONS.map((sec) => `
    <div class="toc-section" data-section="${sec.id}">
      <a class="toc-sec-link" href="#sec-${sec.id}" data-target="sec-${sec.id}">${sec.titleAr}</a>
      <div class="toc-sub" id="tocSub-${sec.id}">
        ${sec.commands.map((c) => `
          <a class="toc-cmd-link" href="#cmd-${c.id}" data-target="cmd-${c.id}">${escapeHtml(c.name)}</a>`).join('')}
      </div>
    </div>`).join('');
}

function buildSections() {
  let total = 0;
  const html = SECTIONS.map((sec) => {
    total += sec.commands.length;
    return `
    <section class="doc-section" id="sec-${sec.id}" data-section="${sec.id}">
      <div class="section-head">
        <span class="num">SECTION ${sec.num}</span>
        <h2 class="section-title">
          <span class="icon">${sec.icon}</span>
          ${sec.titleAr}
        </h2>
        <div class="section-en mono">${sec.titleEn} · ${sec.commands.length} commands</div>
        <p class="section-intro">${sec.intro}</p>
      </div>
      ${sec.commands.map((c) => `
      <article class="cmd" id="cmd-${c.id}" data-name="${escapeHtml((c.name + ' ' + c.desc + ' ' + (c.note || '') + ' ' + c.cmd).toLowerCase())}" data-section="${sec.id}">
        <div class="cmd-head">
          <span class="cmd-name">${escapeHtml(c.name)}</span>
          <span class="cmd-desc">${c.desc}</span>
          <button class="copy-btn" data-copy="${escapeHtml(c.cmd)}">${ICON_COPY}<span>نسخ</span></button>
        </div>
        <div class="cmd-body">
          <p class="cmd-note ${c.warn ? 'warn' : ''}">${c.note}</p>
          ${codeBlock(c.cmd)}
          ${c.example ? `
          <div class="example-wrap">
            <div class="example-label">مثال عملي</div>
            ${codeBlock(c.example, 'mini')}
            ${c.exampleNote ? `<p class="example-note">${c.exampleNote}</p>` : ''}
          </div>` : ''}
        </div>
      </article>`).join('')}
    </section>`;
  }).join('');

  $('#sections').innerHTML = html;

  $('#pageMeta').innerHTML = `
    <span class="meta-chip accent"><b>${total}</b> أمراً جاهزاً للنسخ</span>
    <span class="meta-chip"><b>${SECTIONS.length}</b> أقسام رئيسية</span>
    <span class="meta-chip">شرح <b>عربي</b> · أوامر <b>English</b></span>
    <span class="meta-chip">تحديث <b>2026-08</b></span>`;
}

/* ============================================================
   4) النسخ إلى الحافظة
   ============================================================ */
function copyText(text, btn) {
  const done = () => {
    btn.classList.add('copied');
    const label = btn.querySelector('span');
    if (label) label.textContent = 'تم النسخ ✓';
    setTimeout(() => {
      btn.classList.remove('copied');
      if (label) label.textContent = 'نسخ';
    }, 1600);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
  done();
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  e.preventDefault();
  copyText(btn.getAttribute('data-copy'), btn);
});

/* ============================================================
   5) البحث الفوري
   ============================================================ */
const searchInput = $('#search');
const searchCount = $('#searchCount');
const emptyState  = $('#emptyState');

function applySearch() {
  const q = searchInput.value.trim().toLowerCase();
  let visible = 0;

  $$('.cmd').forEach((card) => {
    const match = !q || card.getAttribute('data-name').includes(q);
    card.style.display = match ? '' : 'none';
    if (match) visible++;
  });

  $$('.doc-section').forEach((sec) => {
    const any = $$('.cmd', sec).some((c) => c.style.display !== 'none');
    sec.style.display = any ? '' : 'none';
  });

  $$('.nav-group').forEach((group) => {
    const sec = $(`#sec-${group.getAttribute('data-section')}`);
    const any = sec && sec.style.display !== 'none';
    group.style.display = any ? '' : 'none';
    $$('.nav-link', group).forEach((link) => {
      const card = $(`#${link.getAttribute('data-target')}`);
      link.style.display = card && card.style.display !== 'none' ? '' : 'none';
    });
  });

  searchCount.classList.toggle('show', !!q);
  if (q) searchCount.textContent = `${visible} نتيجة مطابقة لـ "${searchInput.value.trim()}"`;
  emptyState.classList.toggle('show', !!q && visible === 0);
}

searchInput.addEventListener('input', applySearch);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { searchInput.value = ''; applySearch(); searchInput.blur(); }
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== searchInput &&
      !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    e.preventDefault();
    searchInput.focus();
  }
});

/* ============================================================
   6) تتبّع التمرير (scroll spy) + TOC
   ============================================================ */
function updateSpy() {
  const marker = window.innerHeight * 0.32;
  let activeCmd = null;
  let activeSec = null;

  $$('.doc-section').forEach((sec) => {
    if (sec.style.display === 'none') return;
    if (sec.getBoundingClientRect().top <= marker) activeSec = sec;
  });

  if (activeSec) {
    $$('.cmd', activeSec).forEach((card) => {
      if (card.style.display === 'none') return;
      if (card.getBoundingClientRect().top <= marker) activeCmd = card;
    });
    if (!activeCmd) {
      activeCmd = $$('.cmd', activeSec).find((c) => c.style.display !== 'none') || null;
    }
  }

  $$('.nav-link').forEach((l) => l.classList.toggle('active', !!activeCmd && l.getAttribute('data-target') === activeCmd.id));
  $$('.toc-sec-link').forEach((l) => l.classList.toggle('active', !!activeSec && l.getAttribute('data-target') === activeSec.id));
  $$('.toc-cmd-link').forEach((l) => l.classList.toggle('active', !!activeCmd && l.getAttribute('data-target') === activeCmd.id));
  $$('.toc-sub').forEach((sub) => {
    const secId = sub.id.replace('tocSub-', '');
    sub.classList.toggle('show', !!activeSec && activeSec.id === `sec-${secId}`);
  });

  $('#toTop').classList.toggle('show', window.scrollY > 500);
}

let spyTick = false;
window.addEventListener('scroll', () => {
  if (spyTick) return;
  spyTick = true;
  requestAnimationFrame(() => { updateSpy(); spyTick = false; });
}, { passive: true });

/* تمييز مؤقت للبطاقة عند النقر عليها من القائمة */
document.addEventListener('click', (e) => {
  const link = e.target.closest('.nav-link, .toc-cmd-link');
  if (!link) return;
  const card = $(`#${CSS.escape(link.getAttribute('data-target'))}`);
  if (!card) return;
  card.classList.add('target');
  setTimeout(() => card.classList.remove('target'), 1400);
  closeSidebar();
});

$('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ============================================================
   7) قائمة الجوال
   ============================================================ */
const sidebar  = $('#sidebar');
const backdrop = $('#sidebarBackdrop');
const menuBtn  = $('#menuBtn');

function closeSidebar() {
  sidebar.classList.remove('open');
  backdrop.classList.remove('show');
  menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', () => {
  const open = sidebar.classList.toggle('open');
  backdrop.classList.toggle('show', open);
  menuBtn.setAttribute('aria-expanded', String(open));
});
backdrop.addEventListener('click', closeSidebar);

/* ============================================================
   8) الإقلاع
   ============================================================ */
buildSidebar();
buildToc();
buildSections();
updateSpy();

})();
