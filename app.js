(function () {
  /* =========================================================
     1) İki Durumlu Tema Düğmesi
     ========================================================= */
  const metaCS = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById('themeToggle');
  const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredTheme() {
    try {
      const v = localStorage.getItem('color-scheme');
      return (v === 'light' || v === 'dark') ? v : null;
    } catch {
      return null;
    }
  }

  function applyThemeMeta(stored) {
    if (metaCS) metaCS.content = stored ?? 'light dark';
    if (themeBtn) {
      const renderedDark = stored ? stored === 'dark' : darkMQ.matches;
      const label = renderedDark ? 'Açık temaya geç' : 'Koyu temaya geç';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const stored = getStoredTheme();
      const rendered = stored ?? (darkMQ.matches ? 'dark' : 'light');
      const target = rendered === 'dark' ? 'light' : 'dark';
      const system = darkMQ.matches ? 'dark' : 'light';
      try {
        if (target === system) localStorage.removeItem('color-scheme');
        else localStorage.setItem('color-scheme', target);
      } catch {}
      applyThemeMeta(target === system ? null : target);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') applyThemeMeta(getStoredTheme());
  });
  darkMQ.addEventListener('change', () => applyThemeMeta(getStoredTheme()));
  applyThemeMeta(getStoredTheme());

  /* =========================================================
     2) Ana Sayfa (index.html) Kart İlerlemeleri
     ========================================================= */
  document.querySelectorAll('[data-course-card]').forEach((card) => {
    const c = card.dataset.courseCard;
    const totalS = +card.dataset.totalSifir || 0;
    const totalT = +card.dataset.totalTekrar || 0;
    let st = {};
    let best = null;
    try {
      st = JSON.parse(localStorage.getItem('sc_' + c) || '{}');
      const b = localStorage.getItem('sc_best_' + c);
      if (b !== null && b !== '') best = +b;
    } catch {}
    const doneS = Object.keys(st).filter((k) => k.startsWith('sifir:') && st[k]).length;
    const doneT = Object.keys(st).filter((k) => k.startsWith('tekrar:') && st[k]).length;
    const textEl = card.querySelector('.course-prog-text');
    const barEl = card.querySelector('.bar i');
    if (textEl) {
      const bestText = best !== null ? ` · En iyi deneme: ${best}/100` : '';
      textEl.textContent = `Sıfırdan ${doneS}/${totalS} · Hızlı Tekrar ${doneT}/${totalT}${bestText}`;
    }
    if (barEl) {
      const denom = totalS + totalT;
      barEl.style.width = (denom ? Math.min(100, Math.round(((doneS + doneT) / denom) * 100)) : 0) + '%';
    }
  });

  document.querySelectorAll('[data-set-mode]').forEach((link) => {
    link.addEventListener('click', () => {
      try { localStorage.setItem('sc_mode', link.dataset.setMode); } catch {}
    });
  });

  const course = document.body.dataset.course;
  if (!course) return;

  const courseLabel = course === 'sistem' ? 'Sistem Analizi ve Tasarımı' : 'Veri Tabanı ve Yönetimi';
  const KEY = 'sc_' + course;
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {}
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     3) Tabloları Responsive Sarmalayıcıya Al
     ========================================================= */
  document.querySelectorAll('main table').forEach((tbl, idx) => {
    if (tbl.closest('.table-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    wrap.setAttribute('tabindex', '0');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', `Tablo ${idx + 1}`);
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });

  /* =========================================================
     4) Kod Bloklarına Kopyala Düğmesi
     ========================================================= */
  document.querySelectorAll('main pre').forEach((pre) => {
    if (pre.closest('.code-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Kopyala';
    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.innerText ?? pre.innerText;
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Kopyalandı';
        btn.classList.add('copied');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          btn.textContent = 'Kopyalandı';
          btn.classList.add('copied');
        } catch {
          btn.textContent = 'Seçip kopyala';
        }
        ta.remove();
      }
      setTimeout(() => {
        btn.textContent = 'Kopyala';
        btn.classList.remove('copied');
      }, 1500);
    });
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    wrap.appendChild(btn);
  });

  /* =========================================================
     5) Klasik Sorular: Tüm Cevapları Aç / Kapat
     ========================================================= */
  const klasikSec = document.getElementById('ornek-klasik');
  if (klasikSec) {
    const items = [...klasikSec.querySelectorAll(':scope > details')];
    if (items.length) {
      const bar = document.createElement('div');
      bar.className = 'accordion-bar';
      const toggleAll = document.createElement('button');
      toggleAll.type = 'button';
      toggleAll.className = 'btn';
      toggleAll.setAttribute('aria-expanded', 'false');
      toggleAll.textContent = 'Tüm cevapları aç';

      const syncBtn = () => {
        const allOpen = items.every((d) => d.open);
        toggleAll.setAttribute('aria-expanded', String(allOpen));
        toggleAll.textContent = allOpen ? 'Tüm cevapları kapat' : 'Tüm cevapları aç';
      };

      toggleAll.addEventListener('click', () => {
        const expand = toggleAll.getAttribute('aria-expanded') !== 'true';
        items.forEach((d) => { d.open = expand; });
        syncBtn();
      });
      klasikSec.addEventListener('toggle', (e) => {
        if (items.includes(e.target)) syncBtn();
      }, true);

      bar.appendChild(toggleAll);
      const lead = klasikSec.querySelector('.lead');
      if (lead) lead.after(bar);
      else klasikSec.prepend(bar);
    }
  }

  /* =========================================================
     6) Okuma İlerleme Çubuğu Fallback (Tümünü Gör Modunda)
     ========================================================= */
  const readProg = document.getElementById('readProgress');
  const supportsScrollTimeline =
    window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()');

  if (readProg && (!supportsScrollTimeline || reducedMotion)) {
    const updateReadProg = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      readProg.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateReadProg, { passive: true });
    window.addEventListener('resize', updateReadProg, { passive: true });
    updateReadProg();
  }

  /* =========================================================
     7) Tek Konu Odak Görünümü / Tümünü Gör + TOC + Alt Navigasyon
     ========================================================= */
  const toc = document.getElementById('toc');
  const supportsSTG = window.CSS && CSS.supports && CSS.supports('scroll-target-group', 'auto');
  let spyObserver = null;
  let viewMode = 'single'; // 'single' | 'all'
  try {
    const savedV = localStorage.getItem('sc_view');
    if (savedV === 'all' || savedV === 'single') viewMode = savedV;
  } catch {}
  let activeId = null;

  function currentMode() {
    return document.body.classList.contains('mode-tekrar') ? 'tekrar' : 'sifir';
  }

  function visibleSections() {
    return [...document.querySelectorAll('main section.topic')].filter((s) => {
      const wrap = s.closest('.only-sifir,.only-tekrar');
      if (!wrap) return true;
      return getComputedStyle(wrap).display !== 'none';
    });
  }

  function sectionKey(id) {
    return currentMode() + ':' + id;
  }

  function syncLessonNavStates() {
    const secs = visibleSections();
    secs.forEach((s) => {
      const doneBtn = s.querySelector('.lesson-nav .done-btn');
      if (!doneBtn) return;
      const isDone = !!store[sectionKey(s.id)];
      doneBtn.classList.toggle('is-done', isDone);
      doneBtn.textContent = isDone ? 'Tamamlandı ✓' : 'Tamamlandı olarak işaretle';
      doneBtn.setAttribute('aria-pressed', String(isDone));
    });
  }

  function renderLessonNavs(secs) {
    document.querySelectorAll('.lesson-nav').forEach((n) => n.remove());
    document.querySelectorAll('.lesson-kicker').forEach((k) => k.remove());

    secs.forEach((s, idx) => {
      // Küçük bölüm numarası üst etiketi
      const kicker = document.createElement('div');
      kicker.className = 'lesson-kicker';
      kicker.textContent = `${idx + 1} / ${secs.length} · ${currentMode() === 'tekrar' ? 'Hızlı Tekrar' : 'Sıfırdan'}`;
      s.prepend(kicker);

      // Önceki / Tamamlandı / Sonraki alt çubuğu
      const nav = document.createElement('div');
      nav.className = 'lesson-nav';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn';
      prevBtn.textContent = '← Önceki';
      if (idx === 0) prevBtn.disabled = true;
      else {
        prevBtn.title = secs[idx - 1].dataset.title || '';
        prevBtn.addEventListener('click', () => selectSection(secs[idx - 1].id, true));
      }

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'btn done-btn';
      doneBtn.addEventListener('click', () => {
        const k = sectionKey(s.id);
        store[k] = !store[k];
        save();
        const cb = toc?.querySelector(`input[data-k="${k}"]`);
        if (cb) {
          cb.checked = !!store[k];
          cb.parentElement.classList.toggle('done', !!store[k]);
        }
        updateProg();
        syncLessonNavStates();
      });

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn primary';
      if (idx === secs.length - 1) {
        nextBtn.textContent = 'Bitti';
        nextBtn.disabled = true;
      } else {
        nextBtn.textContent = 'Sonraki →';
        nextBtn.title = secs[idx + 1].dataset.title || '';
        nextBtn.addEventListener('click', () => selectSection(secs[idx + 1].id, true));
      }

      nav.appendChild(prevBtn);
      nav.appendChild(doneBtn);
      nav.appendChild(nextBtn);
      s.appendChild(nav);
    });

    syncLessonNavStates();
  }

  function applyActiveSection(secs) {
    if (!secs.length) return;
    if (!activeId || !secs.some((s) => s.id === activeId)) {
      const hashId = location.hash ? location.hash.slice(1) : '';
      if (hashId && secs.some((s) => s.id === hashId)) {
        activeId = hashId;
      } else {
        const firstIncomplete = secs.find((s) => !store[sectionKey(s.id)]);
        activeId = (firstIncomplete || secs[0]).id;
      }
    }

    secs.forEach((s) => {
      s.classList.toggle('is-active', s.id === activeId);
    });

    if (toc) {
      toc.querySelectorAll('ol li').forEach((li) => {
        const a = li.querySelector('a');
        const active = a && a.getAttribute('href') === `#${activeId}`;
        li.classList.toggle('is-current', !!active);
        if (a) a.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }
  }

  function selectSection(id, scrollTop) {
    const secs = visibleSections();
    if (!secs.some((s) => s.id === id)) return;
    activeId = id;
    if (viewMode === 'single') {
      applyActiveSection(secs);
      if (scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });
      try { history.replaceState(null, '', '#' + id); } catch {}
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    if (toc && window.innerWidth <= 900) {
      toc.classList.remove('open');
      toc.querySelector('.toc-toggle')?.setAttribute('aria-expanded', 'false');
    }
  }

  function syncNativeScrollspyAria() {
    if (!toc || viewMode !== 'all') return;
    const links = toc.querySelectorAll('a');
    let current = null;
    try { current = toc.querySelector('a:target-current'); } catch {}
    links.forEach((a) => {
      const active = a === current;
      a.setAttribute('aria-current', active ? 'true' : 'false');
      a.parentElement.classList.toggle('is-current', active);
    });
  }

  function setupScrollspy(secs) {
    if (spyObserver) {
      spyObserver.disconnect();
      spyObserver = null;
    }
    if (!toc || viewMode !== 'all') return;

    secs.forEach((s) => {
      if (!s.hasAttribute('tabindex')) s.setAttribute('tabindex', '-1');
    });

    if (supportsSTG) {
      syncNativeScrollspyAria();
      return;
    }

    const links = [...toc.querySelectorAll('a')];
    spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((a) => {
          const active = a.getAttribute('href') === `#${id}`;
          a.classList.toggle('target-current', active);
          a.parentElement.classList.toggle('is-current', active);
          a.setAttribute('aria-current', active ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });

    secs.forEach((s) => spyObserver.observe(s));
  }

  if (supportsSTG) {
    document.addEventListener('scrollend', syncNativeScrollspyAria);
  }

  function updateProg() {
    if (!toc) return;
    const all = toc.querySelectorAll('input[type=checkbox]');
    const d = [...all].filter((c) => c.checked).length;
    const pct = all.length ? Math.round((d / all.length) * 100) : 0;
    const progTxt = toc.querySelector('.toc-prog-count');
    const pctEl = toc.querySelector('.toc-pct');
    const bar = toc.querySelector('.bar i');
    const toggleLbl = toc.querySelector('.toc-toggle-label');
    if (progTxt) progTxt.textContent = `${d} / ${all.length} tamamlandı`;
    if (pctEl) pctEl.textContent = `%${pct}`;
    if (bar) bar.style.width = pct + '%';
    if (toggleLbl) toggleLbl.textContent = `Konular (${d}/${all.length})`;
  }

  function applyViewMode(v) {
    viewMode = v === 'all' ? 'all' : 'single';
    document.body.classList.remove('view-single', 'view-all');
    document.body.classList.add('view-' + viewMode);
    try { localStorage.setItem('sc_view', viewMode); } catch {}
    buildToc();
  }

  function buildToc() {
    if (!toc) return;
    const secs = visibleSections();
    const mode = currentMode();
    const wasOpen = toc.classList.contains('open');

    const itemsHtml = secs.map((s) => {
      const k = mode + ':' + s.id;
      const done = !!store[k];
      const title = s.dataset.title || s.querySelector('h2')?.textContent || s.id;
      return `<li class="${done ? 'done' : ''}" data-label="${title.toLowerCase()}">
        <input type="checkbox" data-k="${k}" ${done ? 'checked' : ''} aria-label="${title} tamamlandı">
        <a href="#${s.id}" data-sid="${s.id}">${title}</a>
      </li>`;
    }).join('');

    toc.innerHTML = `
      <button type="button" class="toc-toggle" aria-expanded="${wasOpen}">
        <span class="toc-toggle-label">Konular</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="toc-body">
        <div class="toc-course-name">${courseLabel}</div>
        <div class="toc-prog-row">
          <span class="toc-prog-count">0 / 0 tamamlandı</span>
          <span class="toc-pct">%0</span>
        </div>
        <div class="bar"><i></i></div>
        <input type="search" id="tocSearch" class="toc-search" placeholder="Konu ara..." aria-label="Konu ara">
        <ol>${itemsHtml}</ol>
        <div class="toc-footer">
          <button type="button" class="view-toggle-btn" id="viewModeToggle">
            ${viewMode === 'single' ? 'Tümünü tek sayfada gör' : 'Tek konu görünümüne dön'}
          </button>
        </div>
      </div>`;

    const toggleBtn = toc.querySelector('.toc-toggle');
    toggleBtn.addEventListener('click', () => {
      const open = toc.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });

    toc.querySelectorAll('input[type=checkbox]').forEach((cb) => {
      cb.addEventListener('change', () => {
        store[cb.dataset.k] = cb.checked;
        save();
        cb.parentElement.classList.toggle('done', cb.checked);
        updateProg();
        syncLessonNavStates();
      });
    });

    const search = toc.querySelector('#tocSearch');
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      toc.querySelectorAll('ol li').forEach((li) => {
        li.classList.toggle('hidden', q !== '' && !li.dataset.label.includes(q));
      });
    });

    toc.querySelectorAll('ol a').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        selectSection(a.dataset.sid, true);
      });
    });

    toc.querySelector('#viewModeToggle').addEventListener('click', () => {
      applyViewMode(viewMode === 'single' ? 'all' : 'single');
      if (viewMode === 'single') window.scrollTo({ top: 0, behavior: 'auto' });
    });

    renderLessonNavs(secs);
    updateProg();
    if (viewMode === 'single') {
      if (spyObserver) { spyObserver.disconnect(); spyObserver = null; }
      applyActiveSection(secs);
    } else {
      secs.forEach((s) => s.classList.add('is-active'));
      setupScrollspy(secs);
    }
  }

  /* =========================================================
     8) Mod Seçici (Segmented Control: Sıfırdan | Hızlı Tekrar)
     ========================================================= */
  const segBtns = document.querySelectorAll('[data-mode-btn]');
  function setMode(m) {
    const mode = m === 'tekrar' ? 'tekrar' : 'sifir';
    document.body.classList.remove('mode-sifir', 'mode-tekrar');
    document.body.classList.add('mode-' + mode);
    segBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.modeBtn === mode));
    });
    try { localStorage.setItem('sc_mode', mode); } catch {}
    activeId = null;
    buildToc();
  }
  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      setMode(btn.dataset.modeBtn);
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  });

  /* =========================================================
     9) Dört Modlu Sınav Sistemi: Alıştırma + Slayt + Yazılı + Deneme
     ========================================================= */
  const Q = window.QUIZ || [];
  const SQ = window.SLIDE_QUIZ || [];
  const WQ = window.WRITTEN_QUIZ || [];
  const box = document.getElementById('quiz');

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normTr(s) {
    return String(s ?? '')
      .toLocaleLowerCase('tr')
      .replace(/ı/g, 'i')
      .replace(/ş/g, 's')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function shuffleArr(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickBalancedFrom(list, count) {
    const byTopic = {};
    list.forEach((q, i) => {
      if (!byTopic[q.t]) byTopic[q.t] = [];
      byTopic[q.t].push(i);
    });
    const buckets = Object.values(byTopic).map(shuffleArr);
    const chosen = [];
    let round = 0;
    while (chosen.length < Math.min(count, list.length)) {
      let added = false;
      for (const b of buckets) {
        if (round < b.length && chosen.length < count) {
          chosen.push(b[round]);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
    return shuffleArr(chosen);
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  if (box && Q.length) {
    const EXAM_COUNT = 20;
    const EXAM_SECONDS = 25 * 60;
    const WKEY = 'sc_written_' + course;

    let quizMode = 'practice'; // 'practice' | 'slide' | 'written' | 'exam'

    // Alıştırma (kavram) durumu
    let order = Q.map((_, i) => i);
    let state = {};
    let onlyWrong = false;
    let topicFilter = '';

    // Slayt tarzı (uygulamalı) durumu
    let slideOrder = SQ.map((_, i) => i);
    let slideState = {};
    let slideOnlyWrong = false;
    let slideTopicFilter = '';

    // Yazılı sınav durumu (localStorage'da saklanır)
    let writtenAnswers = {};
    try { writtenAnswers = JSON.parse(localStorage.getItem(WKEY) || '{}'); } catch {}
    let writtenChecked = {};
    let writtenShowModel = {};
    const saveWritten = () => {
      try { localStorage.setItem(WKEY, JSON.stringify(writtenAnswers)); } catch {}
    };

    // Karma deneme sınavı (12 kavram + 8 slayt tarzı)
    let examItems = []; // { q, key }
    let examAnswers = {};
    let examSubmitted = false;
    let timeLeft = EXAM_SECONDS;
    let timerId = null;

    function stopTimer() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }

    function startTimer() {
      stopTimer();
      timerId = setInterval(() => {
        if (quizMode !== 'exam' || examSubmitted) { stopTimer(); return; }
        timeLeft--;
        const tEl = box.querySelector('#qTimer');
        if (tEl) {
          tEl.textContent = formatTime(timeLeft);
          tEl.classList.toggle('low', timeLeft <= 180);
        }
        if (timeLeft <= 0) finishExam();
      }, 1000);
    }

    function tabsHtml() {
      return `
        <div class="quiz-mode-tabs" role="tablist" aria-label="Test modu" style="flex-wrap:wrap">
          <button type="button" role="tab" aria-selected="${quizMode === 'practice'}" class="${quizMode === 'practice' ? 'active' : ''}" data-qm="practice">Alıştırma (${Q.length})</button>
          ${SQ.length ? `<button type="button" role="tab" aria-selected="${quizMode === 'slide'}" class="${quizMode === 'slide' ? 'active' : ''}" data-qm="slide">Slayt Tarzı (${SQ.length})</button>` : ''}
          ${WQ.length ? `<button type="button" role="tab" aria-selected="${quizMode === 'written'}" class="${quizMode === 'written' ? 'active' : ''}" data-qm="written">Yazılı Sınav (${WQ.length})</button>` : ''}
          <button type="button" role="tab" aria-selected="${quizMode === 'exam'}" class="${quizMode === 'exam' ? 'active' : ''}" data-qm="exam">Deneme Sınavı (${EXAM_COUNT} · 25 dk)</button>
        </div>`;
    }

    function evalWritten(q, rawText) {
      const text = normTr(rawText);
      const kws = q.keywords || [];
      let hit = 0;
      const results = kws.map((k) => {
        const ok = k.any.some((term) => text.includes(normTr(term)));
        if (ok) hit++;
        return { label: k.label, ok };
      });
      const pct = kws.length ? Math.round((hit / kws.length) * 100) : 0;
      return { hit, total: kws.length, pct, results };
    }

    function renderWritten() {
      const filledCount = WQ.filter((_, i) => (writtenAnswers[i] || '').trim().length > 0).length;
      const checkedIdx = WQ.map((_, i) => i).filter((i) => writtenChecked[i]);
      const avgPct = checkedIdx.length
        ? Math.round(checkedIdx.reduce((sum, i) => sum + evalWritten(WQ[i], writtenAnswers[i] || '').pct, 0) / checkedIdx.length)
        : 0;

      box.innerHTML = `
        ${tabsHtml()}
        <div class="box" style="margin:0 0 14px"><b>Yazılı Sınav Provası (Klavye ile Cevapla)</b>Her soruya kendi cevabını veya SQL/cebir kodunu yazıp <b>Kontrol Et</b>'e bas. Sistem anahtar kavramları kontrol eder ve örnek çözümü gösterir. Yazdıkların tarayıcında otomatik saklanır.</div>
        <div class="quiz-stats">
          <span>Yazılan: <b>${filledCount} / ${WQ.length}</b></span>
          <span>Kontrol edilen: <b>${checkedIdx.length} / ${WQ.length}</b></span>
          <span class="${avgPct >= 70 ? 'ok' : ''}">Ortalama eşleşme: <b>${checkedIdx.length ? '%' + avgPct : '—'}</b></span>
        </div>
        <div class="quiz-bar"><i style="width:${Math.round((filledCount / WQ.length) * 100)}%"></i></div>
        <div class="quiz-head">
          <button type="button" class="btn primary" id="wCheckAll">Tümünü Kontrol Et</button>
          <button type="button" class="btn" id="wClearAll">Cevapları Temizle</button>
        </div>
        <div id="wList"></div>`;

      bindTabs();

      const wList = box.querySelector('#wList');
      wList.innerHTML = WQ.map((q, i) => {
        const val = writtenAnswers[i] || '';
        const isChecked = !!writtenChecked[i];
        const showModel = isChecked || !!writtenShowModel[i];
        let fbHtml = '';
        if (isChecked || showModel) {
          const ev = isChecked ? evalWritten(q, val) : null;
          fbHtml = `<div class="w-feedback">
            ${ev ? `<div class="w-score-row">Anahtar kavram eşleşmesi: ${ev.hit} / ${ev.total} (%${ev.pct})${ev.pct >= 75 ? ' — Güçlü cevap' : ev.pct >= 50 ? ' — İyi, eksikleri tamamla' : ' — Örnek çözümü inceleyip tekrar dene'}</div>
              <div class="w-checks">${ev.results.map((r) => `<span class="w-chip ${r.ok ? 'ok' : 'miss'}">${r.ok ? '✓' : '·'} ${escHtml(r.label)}</span>`).join('')}</div>` : ''}
            ${showModel ? `<div class="w-model"><b>Örnek Çözüm</b>${q.code ? `<pre><code>${escHtml(q.sample)}</code></pre>` : `<div>${escHtml(q.sample).replace(/\n/g, '<br>')}</div>`}</div>` : ''}
          </div>`;
        }
        return `<div class="q" data-wi="${i}">
          <div class="qt"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="tag">${escHtml(q.t)}</span>${escHtml(q.q)}</div>
          ${q.ctx ? `<div class="q-ctx">${q.ctx}</div>` : ''}
          <textarea class="w-input ${q.code ? 'is-code' : ''}" rows="${q.rows || 3}" data-wi="${i}" placeholder="${escHtml(q.placeholder || 'Cevabını buraya yaz...')}" ${q.code ? 'spellcheck="false"' : ''}>${escHtml(val)}</textarea>
          <div class="w-actions">
            <button type="button" class="btn primary" data-wcheck="${i}">Kontrol Et</button>
            <button type="button" class="btn" data-wmodel="${i}">${writtenShowModel[i] && !isChecked ? 'Örnek Cevabı Gizle' : 'Örnek Cevabı Göster'}</button>
          </div>
          ${fbHtml}
        </div>`;
      }).join('');

      wList.querySelectorAll('textarea[data-wi]').forEach((ta) => {
        ta.addEventListener('input', () => {
          const i = +ta.dataset.wi;
          writtenAnswers[i] = ta.value;
          saveWritten();
          const f = WQ.filter((_, k) => (writtenAnswers[k] || '').trim().length > 0).length;
          const sp = box.querySelector('.quiz-stats b');
          if (sp) sp.textContent = `${f} / ${WQ.length}`;
          const bi = box.querySelector('.quiz-bar i');
          if (bi) bi.style.width = Math.round((f / WQ.length) * 100) + '%';
        });
      });

      wList.querySelectorAll('[data-wcheck]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = +b.dataset.wcheck;
          writtenChecked[i] = true;
          renderWritten();
          box.querySelector(`.q[data-wi="${i}"] .w-feedback`)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
        });
      });

      wList.querySelectorAll('[data-wmodel]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = +b.dataset.wmodel;
          if (writtenChecked[i]) writtenChecked[i] = false;
          writtenShowModel[i] = !writtenShowModel[i];
          renderWritten();
        });
      });

      box.querySelector('#wCheckAll').addEventListener('click', () => {
        WQ.forEach((_, i) => { writtenChecked[i] = true; });
        renderWritten();
      });
      box.querySelector('#wClearAll').addEventListener('click', () => {
        writtenAnswers = {};
        writtenChecked = {};
        writtenShowModel = {};
        saveWritten();
        renderWritten();
      });
    }

    function buildTopicPills(items, getAnswer) {
      const byTopic = {};
      items.forEach((item) => {
        const t = item.q.t;
        if (!byTopic[t]) byTopic[t] = { ok: 0, total: 0 };
        byTopic[t].total++;
        if (getAnswer(item) === item.q.a) byTopic[t].ok++;
      });
      return Object.entries(byTopic)
        .map(([t, v]) => {
          const cls = v.ok === v.total ? 'ok' : v.ok < Math.ceil(v.total * 0.7) ? 'bad' : '';
          return `<span class="topic-pill ${cls}">${escHtml(t)}: ${v.ok}/${v.total}</span>`;
        })
        .join('');
    }

    function renderGoalBlock(score100, items, getAnswer, actionsHtml, extraNote) {
      let msg;
      if (score100 >= 80) {
        msg = '80+ hedefine ulaştın. Sınava güçlü hazırlanmışsın; yanlış yaptığın açıklamaları bir kez daha okuman yeterli.';
      } else if (score100 >= 70) {
        msg = '70–80 barajının üstündesin. Kırmızı görünen konuları Hızlı Tekrar modunda gözden geçirirsen rahatlıkla 80+ yaparsın.';
      } else {
        msg = 'Henüz 70 barajının altındasın. Kırmızı görünen konuları Sıfırdan modunda tekrar okuyup yeni bir deneme çöz.';
      }
      return `
        <h3>Sınav Puanı: ${score100} / 100</h3>
        <div class="goal-bar" aria-label="Puan çubuğu, 70 ve 80 hedef çizgileriyle">
          <i style="width:${score100}%"></i>
          <span class="mark-70" aria-hidden="true"></span>
          <span class="mark-80" aria-hidden="true"></span>
        </div>
        <div class="goal-legend"><span>0</span><span>Hedef: 70 / 80</span><span>100</span></div>
        <p>${msg}${extraNote ? ' ' + extraNote : ''}</p>
        <div class="result-topics">${buildTopicPills(items, getAnswer)}</div>
        <div class="result-actions">${actionsHtml}</div>`;
    }

    function startNewExam() {
      quizMode = 'exam';
      const slideCount = Math.min(8, SQ.length);
      const conceptCount = Math.min(EXAM_COUNT - slideCount, Q.length);
      const cItems = pickBalancedFrom(Q, conceptCount).map((i) => ({ key: 'c_' + i, q: Q[i] }));
      const sItems = pickBalancedFrom(SQ, slideCount).map((i) => ({ key: 's_' + i, q: SQ[i] }));
      examItems = shuffleArr([...cItems, ...sItems]);
      examAnswers = {};
      examSubmitted = false;
      timeLeft = EXAM_SECONDS;
      startTimer();
      render();
    }

    function finishExam() {
      if (examSubmitted) return;
      examSubmitted = true;
      stopTimer();
      const ok = examItems.filter((it) => examAnswers[it.key] === it.q.a).length;
      const score100 = Math.round((ok / examItems.length) * 100);
      try {
        const prev = localStorage.getItem('sc_best_' + course);
        if (prev === null || score100 > +prev) localStorage.setItem('sc_best_' + course, String(score100));
      } catch {}
      render();
      box.querySelector('#qResult')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }

    function renderBank(isSlide) {
      const listData = isSlide ? SQ : Q;
      const curOrder = isSlide ? slideOrder : order;
      const curState = isSlide ? slideState : state;
      const curOnlyWrong = isSlide ? slideOnlyWrong : onlyWrong;
      const curFilter = isSlide ? slideTopicFilter : topicFilter;
      const topics = [...new Set(listData.map((q) => q.t))];

      const wrongCount = curOrder.filter((i) => curState[i] !== undefined && curState[i] !== listData[i].a).length;
      const idx = curOrder.filter((i) => {
        if (curFilter && listData[i].t !== curFilter) return false;
        if (curOnlyWrong && !(curState[i] !== undefined && curState[i] !== listData[i].a)) return false;
        return true;
      });
      const ans = idx.filter((i) => curState[i] !== undefined);
      const ok = ans.filter((i) => curState[i] === listData[i].a).length;
      const bad = ans.length - ok;
      const left = idx.length - ans.length;
      const pct = idx.length ? Math.round((ans.length / idx.length) * 100) : 0;

      box.innerHTML = `
        ${tabsHtml()}
        ${isSlide ? `<div class="box" style="margin:0 0 14px"><b>Slayt Tarzı Uygulamalı Sorular</b>Hocanın ders slaytlarındaki tablolar, sorgular ve vaka senaryolarına birebir paralel hazırlanmış ${SQ.length} soru.</div>` : ''}
        <div class="quiz-stats">
          <span class="ok">Doğru: <b>${ok}</b></span>
          <span class="bad">Yanlış: <b>${bad}</b></span>
          <span>Kalan: <b>${left}</b></span>
          <span>Başarı: <b>${ans.length ? '%' + Math.round((ok / ans.length) * 100) : '—'}</b></span>
        </div>
        <div class="quiz-bar"><i style="width:${pct}%"></i></div>
        <div class="quiz-head">
          <select id="qTopic" aria-label="Konu filtresi">
            <option value="">Tüm konular (${listData.length})</option>
            ${topics.map((t) => `<option ${t === curFilter ? 'selected' : ''}>${escHtml(t)}</option>`).join('')}
          </select>
          <button type="button" class="btn ${curOnlyWrong ? 'active-filter' : ''}" id="qOnlyWrong" ${wrongCount === 0 && !curOnlyWrong ? 'disabled' : ''}>Sadece Yanlışlar (${wrongCount})</button>
          <button type="button" class="btn" id="qShuffle">Karıştır</button>
          <button type="button" class="btn" id="qReset">Sıfırla</button>
        </div>
        <div id="qList"></div>
        <div class="result" id="qResult"></div>`;

      bindTabs();

      const list = box.querySelector('#qList');
      if (!idx.length) {
        list.innerHTML = `<div class="box tip"><b>Tamamlandı</b>Bu filtrede yanlış cevaplanmış soru kalmadı.</div>`;
      } else {
        list.innerHTML = idx.map((i, n) => {
          const q = listData[i];
          const chosen = curState[i];
          const answered = chosen !== undefined;
          return `<div class="q ${answered ? 'answered' : ''}" data-i="${i}">
            <div class="qt"><span class="num">${String(n + 1).padStart(2, '0')}</span><span class="tag">${escHtml(q.t)}</span>${escHtml(q.q)}</div>
            ${q.ctx ? `<div class="q-ctx">${q.ctx}</div>` : ''}
            <div class="opts">${q.o.map((o, j) => {
              let cls = 'opt';
              let markTxt = '';
              if (answered) {
                if (j === q.a) { cls += ' right'; markTxt = '✓'; }
                else if (j === chosen) { cls += ' wrong'; markTxt = '✗'; }
              }
              return `<button type="button" class="${cls}" data-j="${j}">
                <span class="opt-letter">${String.fromCharCode(65 + j)}</span>
                <span class="opt-text">${escHtml(o)}</span>
                <span class="opt-mark" aria-hidden="true">${markTxt}</span>
              </button>`;
            }).join('')}</div>
            <div class="exp">${answered ? (chosen === q.a ? '<b>Doğru.</b> ' : `<b>Yanlış.</b> Doğru cevap: <b>${String.fromCharCode(65 + q.a)}</b>. `) : ''}${escHtml(q.e || '')}</div>
          </div>`;
        }).join('');

        list.querySelectorAll('.q').forEach((el) => {
          const i = +el.dataset.i;
          el.querySelectorAll('.opt').forEach((b) => {
            b.addEventListener('click', () => {
              if (curState[i] !== undefined) return;
              curState[i] = +b.dataset.j;
              renderBank(isSlide);
            });
          });
        });
      }

      const res = box.querySelector('#qResult');
      if (ans.length === idx.length && idx.length > 0 && !curOnlyWrong) {
        const score100 = Math.round((ok / idx.length) * 100);
        const items = idx.map((i) => ({ i, q: listData[i] }));
        res.style.display = 'block';
        res.innerHTML = renderGoalBlock(
          score100, items, (it) => curState[it.i],
          `${bad > 0 ? `<button type="button" class="btn primary" id="rRetryWrong">Yanlışları Tekrar Çöz (${bad})</button>` : ''}
           <button type="button" class="btn" id="rStartExam">20 Soruluk Karma Deneme</button>
           <button type="button" class="btn" id="rRestart">Sıfırla</button>`,
          ''
        );
        res.querySelector('#rRetryWrong')?.addEventListener('click', () => {
          idx.forEach((i) => { if (curState[i] !== listData[i].a) delete curState[i]; });
          const nextOrder = [...idx.filter((i) => curState[i] === undefined), ...idx.filter((i) => curState[i] !== undefined)];
          if (isSlide) { slideOrder = nextOrder; slideOnlyWrong = false; }
          else { order = nextOrder; onlyWrong = false; }
          render();
          box.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        });
        res.querySelector('#rStartExam')?.addEventListener('click', startNewExam);
        res.querySelector('#rRestart')?.addEventListener('click', () => {
          if (isSlide) { slideState = {}; slideOnlyWrong = false; slideOrder = SQ.map((_, i) => i); }
          else { state = {}; onlyWrong = false; order = Q.map((_, i) => i); }
          render();
        });
      }

      box.querySelector('#qTopic').addEventListener('change', (e) => {
        if (isSlide) slideTopicFilter = e.target.value; else topicFilter = e.target.value;
        renderBank(isSlide);
      });
      box.querySelector('#qOnlyWrong').addEventListener('click', () => {
        if (isSlide) slideOnlyWrong = !slideOnlyWrong; else onlyWrong = !onlyWrong;
        renderBank(isSlide);
      });
      box.querySelector('#qShuffle').addEventListener('click', () => {
        if (isSlide) { slideOrder = shuffleArr(slideOrder); slideState = {}; slideOnlyWrong = false; }
        else { order = shuffleArr(order); state = {}; onlyWrong = false; }
        renderBank(isSlide);
      });
      box.querySelector('#qReset').addEventListener('click', () => {
        if (isSlide) { slideOrder = SQ.map((_, i) => i); slideState = {}; slideOnlyWrong = false; }
        else { order = Q.map((_, i) => i); state = {}; onlyWrong = false; }
        renderBank(isSlide);
      });
    }

    function renderExam() {
      const answeredCount = examItems.filter((it) => examAnswers[it.key] !== undefined).length;
      const pct = examItems.length ? Math.round((answeredCount / examItems.length) * 100) : 0;
      const ok = examSubmitted ? examItems.filter((it) => examAnswers[it.key] === it.q.a).length : 0;

      box.innerHTML = `
        ${tabsHtml()}
        <div class="quiz-stats">
          ${examSubmitted
            ? `<span class="ok">Doğru: <b>${ok}</b></span><span class="bad">Yanlış / Boş: <b>${examItems.length - ok}</b></span>`
            : `<span>İşaretlenen: <b>${answeredCount} / ${examItems.length}</b></span><span>Karma deneme: 12 kavram + ${Math.min(8, SQ.length)} slayt tarzı soru.</span>`}
          <span class="timer ${timeLeft <= 180 && !examSubmitted ? 'low' : ''}" id="qTimer">${examSubmitted ? 'Tamamlandı' : formatTime(timeLeft)}</span>
        </div>
        <div class="quiz-bar"><i style="width:${examSubmitted ? 100 : pct}%"></i></div>
        <div id="qList"></div>
        <div class="exam-footer">
          <span style="font-size:13px;color:var(--muted)">${examSubmitted ? 'Çözümler yukarıda açıldı.' : `İşaretlenen: ${answeredCount} / ${examItems.length}`}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${examSubmitted
              ? `<button type="button" class="btn primary" id="eNew">Yeni Deneme</button><button type="button" class="btn" id="eBack">Alıştırmaya Dön</button>`
              : `<button type="button" class="btn primary" id="eSubmit">Sınavı Bitir ve Puanla</button><button type="button" class="btn" id="eNew">Soruları Yenile</button>`}
          </div>
        </div>
        <div class="result" id="qResult" style="display:${examSubmitted ? 'block' : 'none'}"></div>`;

      bindTabs();

      const list = box.querySelector('#qList');
      list.innerHTML = examItems.map((it, n) => {
        const q = it.q;
        const chosen = examAnswers[it.key];
        const isSlideItem = it.key.startsWith('s_');
        return `<div class="q ${examSubmitted ? 'answered' : ''}" data-key="${it.key}">
          <div class="qt"><span class="num">${String(n + 1).padStart(2, '0')}</span><span class="tag">${escHtml(q.t)}</span>${isSlideItem ? '<span class="tag">Slayt</span>' : ''}${escHtml(q.q)}</div>
          ${q.ctx ? `<div class="q-ctx">${q.ctx}</div>` : ''}
          <div class="opts">${q.o.map((o, j) => {
            let cls = 'opt';
            let markTxt = '';
            if (examSubmitted) {
              if (j === q.a) { cls += ' right'; markTxt = '✓'; }
              else if (j === chosen) { cls += ' wrong'; markTxt = '✗'; }
            } else if (j === chosen) {
              cls += ' selected';
            }
            return `<button type="button" class="${cls}" data-j="${j}">
              <span class="opt-letter">${String.fromCharCode(65 + j)}</span>
              <span class="opt-text">${escHtml(o)}</span>
              <span class="opt-mark" aria-hidden="true">${markTxt}</span>
            </button>`;
          }).join('')}</div>
          <div class="exp">${examSubmitted ? (chosen === undefined ? `<b>Boş.</b> Doğru cevap: <b>${String.fromCharCode(65 + q.a)}</b>. ` : chosen === q.a ? '<b>Doğru.</b> ' : `<b>Yanlış.</b> Doğru cevap: <b>${String.fromCharCode(65 + q.a)}</b>. `) : ''}${escHtml(q.e || '')}</div>
        </div>`;
      }).join('');

      if (!examSubmitted) {
        list.querySelectorAll('.q').forEach((el) => {
          const k = el.dataset.key;
          el.querySelectorAll('.opt').forEach((b) => {
            b.addEventListener('click', () => {
              examAnswers[k] = +b.dataset.j;
              el.querySelectorAll('.opt').forEach((x) => x.classList.remove('selected'));
              b.classList.add('selected');
              const c = examItems.filter((it) => examAnswers[it.key] !== undefined).length;
              const statsSpan = box.querySelector('.quiz-stats b');
              if (statsSpan) statsSpan.textContent = `${c} / ${examItems.length}`;
              const footerSpan = box.querySelector('.exam-footer > span');
              if (footerSpan) footerSpan.textContent = `İşaretlenen: ${c} / ${examItems.length}`;
              const barI = box.querySelector('.quiz-bar i');
              if (barI) barI.style.width = Math.round((c / examItems.length) * 100) + '%';
            });
          });
        });
      } else {
        const score100 = Math.round((ok / examItems.length) * 100);
        let bestNote = '';
        try {
          const best = localStorage.getItem('sc_best_' + course);
          if (best !== null) bestNote = `(En yüksek: ${best}/100)`;
        } catch {}
        const res = box.querySelector('#qResult');
        res.innerHTML = renderGoalBlock(
          score100, examItems, (it) => examAnswers[it.key],
          `<button type="button" class="btn primary" id="rNewExam">Yeni Deneme</button>
           <button type="button" class="btn" id="rToPractice">Alıştırmaya Dön</button>`,
          bestNote
        );
        res.querySelector('#rNewExam').addEventListener('click', startNewExam);
        res.querySelector('#rToPractice').addEventListener('click', () => {
          quizMode = 'practice'; stopTimer(); render();
        });
      }

      box.querySelector('#eSubmit')?.addEventListener('click', finishExam);
      box.querySelector('#eNew')?.addEventListener('click', startNewExam);
      box.querySelector('#eBack')?.addEventListener('click', () => {
        quizMode = 'practice'; stopTimer(); render();
      });
    }

    function bindTabs() {
      box.querySelectorAll('[data-qm]').forEach((tab) => {
        tab.addEventListener('click', () => {
          const next = tab.dataset.qm;
          if (next === quizMode) return;
          if (next === 'exam') {
            if (!examItems.length) startNewExam();
            else { quizMode = 'exam'; if (!examSubmitted) startTimer(); render(); }
          } else {
            quizMode = next;
            stopTimer();
            render();
          }
        });
      });
    }

    function render() {
      if (quizMode === 'exam') renderExam();
      else if (quizMode === 'slide') renderBank(true);
      else if (quizMode === 'written') renderWritten();
      else renderBank(false);
    }

    render();
  }

  // Başlangıç modunu ve görünümü uygula
  document.body.classList.add('view-' + viewMode);
  let initialMode = 'sifir';
  try { initialMode = localStorage.getItem('sc_mode') || 'sifir'; } catch {}
  setMode(initialMode);
})();
