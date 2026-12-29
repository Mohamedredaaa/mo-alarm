/* Mo Alarm — Live Interactive In-Phone App Controller
   Runs real on-device astronomy (MoAlarmEngine), real local time, real countdown,
   browser Geolocation + city picker, interactive check-ins, alert mode cycling,
   Fajr Wake-Up Challenge simulator, Adhkar/Tasbih counters, interactive Qibla compass,
   and live calculation method / Asr school switching. */
(function () {
  'use strict';

  const Engine = window.MoAlarmEngine;
  if (!Engine) return;

  const PRAYER_META = [
    { id: 'TAHAJJUD', ar: 'التهجد', en: 'Tahajjud', obligatory: false, defaultMode: 'SILENT' },
    { id: 'FAJR', ar: 'الفجر', en: 'Fajr', obligatory: true, defaultMode: 'WAKE_UP' },
    { id: 'SUNRISE', ar: 'الشروق', en: 'Sunrise', obligatory: false, defaultMode: 'ADHAN' },
    { id: 'DHUHR', ar: 'الظهر', en: 'Dhuhr', obligatory: true, defaultMode: 'ADHAN' },
    { id: 'ASR', ar: 'العصر', en: 'Asr', obligatory: true, defaultMode: 'ADHAN' },
    { id: 'MAGHRIB', ar: 'المغرب', en: 'Maghrib', obligatory: true, defaultMode: 'ADHAN' },
    { id: 'ISHA', ar: 'العشاء', en: 'Isha', obligatory: true, defaultMode: 'ADHAN' }
  ];

  const MODES_ORDER = ['WAKE_UP', 'ADHAN', 'SILENT', 'MUTED'];
  const MODE_LABELS = {
    WAKE_UP: { ar: 'منبّه استيقاظ', en: 'Wake-Up Alarm' },
    ADHAN: { ar: 'أذان بملء الشاشة', en: 'Full-Screen Adhan' },
    SILENT: { ar: 'إشعار صامت', en: 'Silent Banner' },
    MUTED: { ar: 'مكتوم', en: 'Muted' }
  };

  const CHALLENGES = [
    { id: 'SLIDE', ar: 'سحب', en: 'Slide' },
    { id: 'MATH', ar: 'حساب', en: 'Math' },
    { id: 'SHAKE', ar: 'هزّ', en: 'Shake' },
    { id: 'DHIKR', ar: 'ذكر', en: 'Dhikr' }
  ];

  const ADHKAR_ITEMS = [
    {
      id: 'kursi',
      titleAr: 'آية الكرسي',
      titleEn: 'Ayat al-Kursi',
      text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ...',
      target: 1
    },
    {
      id: 'istighfar',
      titleAr: 'سيّد الاستغفار',
      titleEn: 'Sayyid al-Istighfar',
      text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ...',
      target: 1
    },
    {
      id: 'bismillah',
      titleAr: 'التحصين بالله',
      titleEn: 'Morning Protection',
      text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ',
      target: 3
    },
    {
      id: 'tasbih_short',
      titleAr: 'التسبيح والتحميد',
      titleEn: 'Tasbih & Praise',
      text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
      target: 3
    },
    {
      id: 'salawat',
      titleAr: 'الصلاة على النبي ﷺ',
      titleEn: 'Salawat upon the Prophet ﷺ',
      text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
      target: 10
    }
  ];

  const initialCity = Engine.detectDefaultCity();
  const state = {
    city: initialCity,
    methodId: initialCity.method || 'EGYPTIAN',
    asrHanafi: false,
    activeTab: 'prayers',
    adhkarSubTab: 'list',
    prayed: { FAJR: true },
    modes: {},
    fajrEnabled: true,
    challenge: 'MATH',
    tahajjudEnabled: true,
    mosqueSilent: true,
    jumuahSmart: true,
    adhkarCounts: {},
    tasbihCount: 0,
    qiblaHeading: 120,
    gpsStatus: '',
    wakeupOpen: false,
    wakeupSnoozes: 2,
    wakeupMath: null,
    wakeupMathErr: false,
    wakeupProgress: 0,
    cityPickerOpen: false,
    citySearch: ''
  };

  PRAYER_META.forEach((p) => { state.modes[p.id] = p.defaultMode; });
  ADHKAR_ITEMS.forEach((d) => { state.adhkarCounts[d.id] = 0; });

  function isAr() {
    return document.documentElement.lang !== 'en';
  }

  function cityName(c) {
    if (c.customLabel) return c.customLabel;
    return isAr() ? c.nameAr : c.nameEn;
  }

  function modeSvg(mode) {
    if (mode === 'WAKE_UP') {
      return '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/></svg>';
    }
    if (mode === 'ADHAN') {
      return '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    }
    if (mode === 'SILENT') {
      return '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
    }
    return '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }

  function makeMathChallenge() {
    const a = 12 + Math.floor(Math.random() * 19);
    const b = 11 + Math.floor(Math.random() * 18);
    const ans = a + b;
    const opts = [ans, ans - 2, ans + 3].sort(() => Math.random() - 0.5);
    return { a, b, ans, opts };
  }

  function getLiveSnapshot() {
    const now = new Date();
    const nowMs = now.getTime();
    const tz = state.city.tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
    const nextInfo = Engine.findNextPrayer(state.city, nowMs, {
      methodId: state.methodId,
      asrHanafi: state.asrHanafi
    });
    const qibla = Engine.calculateQibla(state.city.lat, state.city.lon);
    return { now, nowMs, tz, nextInfo, qibla };
  }

  /* ==================== TARGETED LIVE CLOCK + COUNTDOWN TICK (1s) ==================== */
  function updateLiveTick() {
    const root = document.getElementById('live-phone-app');
    if (!root) return;
    const snap = getLiveSnapshot();
    const ar = isAr();

    const clockEl = root.querySelector('[data-app-clock]');
    if (clockEl) clockEl.textContent = Engine.formatStatusClock(snap.now, snap.tz);

    const countdownEl = root.querySelector('[data-app-countdown]');
    if (countdownEl) countdownEl.textContent = Engine.formatCountdown(snap.nextInfo.remainingSeconds);

    const nextNameEl = root.querySelector('[data-app-next-name]');
    const nextTimeEl = root.querySelector('[data-app-next-time]');
    const nextMeta = PRAYER_META.find((p) => p.id === snap.nextInfo.prayer) || PRAYER_META[1];
    if (nextNameEl) nextNameEl.textContent = ar ? nextMeta.ar : nextMeta.en;
    if (nextTimeEl) nextTimeEl.textContent = Engine.formatTime(snap.nextInfo.targetMs, snap.tz, ar);

    // Keep Wake-Up Lock Screen clock live if open
    const wakeClock = root.querySelector('[data-wakeup-clock]');
    if (wakeClock) wakeClock.textContent = Engine.formatTime(snap.nowMs, snap.tz, ar);
  }

  /* ==================== RENDER SCREENS ==================== */
  function renderPrayersPanel(root, snap) {
    const ar = isAr();
    const { now, tz, nextInfo } = snap;
    const sched = nextInfo.todaySchedule;

    const cityBtnLabel = root.querySelector('[data-app-city-label]');
    if (cityBtnLabel) cityBtnLabel.textContent = cityName(state.city);

    const hijriEl = root.querySelector('[data-app-hijri]');
    if (hijriEl) {
      hijriEl.textContent = state.gpsStatus || Engine.formatHijriDate(now, tz, ar);
    }

    const nextLabelEl = root.querySelector('[data-app-next-label]');
    if (nextLabelEl) {
      if (nextInfo.isTomorrow) {
        nextLabelEl.textContent = ar ? 'الصلاة القادمة • غداً' : 'NEXT PRAYER • TOMORROW';
      } else {
        nextLabelEl.textContent = ar ? 'الصلاة القادمة' : 'NEXT PRAYER';
      }
    }

    const untilEl = root.querySelector('[data-app-until]');
    if (untilEl) untilEl.textContent = ar ? 'متبقي على الأذان' : 'until Adhan';

    const listHintEl = root.querySelector('[data-app-list-hint]');
    if (listHintEl) {
      const doneCount = ['FAJR', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA'].filter((id) => state.prayed[id]).length;
      listHintEl.textContent = ar
        ? `مواقيت اليوم • تم أداء ${doneCount}/5 صلوات`
        : `Today's schedule • ${doneCount}/5 prayed`;
    }

    const listEl = root.querySelector('[data-app-prayer-list]');
    if (!listEl) return;
    listEl.textContent = '';

    PRAYER_META.forEach((p) => {
      const isNext = nextInfo.prayer === p.id;
      const mode = state.modes[p.id];
      const prayed = Boolean(state.prayed[p.id]);
      const timeStr = Engine.formatTime(sched.times[p.id], tz, ar);

      const row = document.createElement('div');
      row.className = 'p-row' + (isNext ? ' is-next' : '');

      // Check-in button (obligatory) or marker dot
      if (p.obligatory) {
        const chk = document.createElement('button');
        chk.type = 'button';
        chk.className = 'p-check' + (prayed ? ' is-done' : '');
        chk.setAttribute('aria-pressed', prayed ? 'true' : 'false');
        chk.setAttribute('aria-label', ar ? `تسجيل صلاة ${p.ar}` : `Mark ${p.en} prayed`);
        chk.innerHTML = prayed
          ? '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
          : '<span class="p-dot" aria-hidden="true"></span>';
        chk.addEventListener('click', () => {
          state.prayed[p.id] = !state.prayed[p.id];
          renderAll();
        });
        row.appendChild(chk);
      } else {
        const marker = document.createElement('span');
        marker.className = 'p-marker';
        marker.innerHTML = '<span class="p-dot" aria-hidden="true"></span>';
        row.appendChild(marker);
      }

      // Name + mode label
      const info = document.createElement('div');
      info.className = 'p-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'p-name';
      nameEl.textContent = ar ? p.ar : p.en;
      const subEl = document.createElement('div');
      subEl.className = 'p-sub';
      subEl.textContent = ar ? MODE_LABELS[mode].ar : MODE_LABELS[mode].en;
      info.appendChild(nameEl);
      info.appendChild(subEl);
      row.appendChild(info);

      // Exact local time
      const timeEl = document.createElement('span');
      timeEl.className = 'p-time tnum';
      timeEl.dir = 'ltr';
      timeEl.textContent = timeStr;
      row.appendChild(timeEl);

      // 1-tap alert mode cycler
      const modeBtn = document.createElement('button');
      modeBtn.type = 'button';
      modeBtn.className = 'p-mode-btn mode-' + mode.toLowerCase();
      modeBtn.setAttribute('aria-label', ar ? `تبديل تنبيه ${p.ar}` : `Cycle ${p.en} alert mode`);
      modeBtn.innerHTML = modeSvg(mode);
      modeBtn.addEventListener('click', () => {
        const idx = MODES_ORDER.indexOf(state.modes[p.id]);
        state.modes[p.id] = MODES_ORDER[(idx + 1) % MODES_ORDER.length];
        renderAll();
      });
      row.appendChild(modeBtn);

      listEl.appendChild(row);
    });
  }

  function renderAlarmsPanel(root, snap) {
    const ar = isAr();
    const { tz, nextInfo } = snap;
    const sched = nextInfo.todaySchedule;
    const fajrMs = sched.times.FAJR;
    const suhoorMs = fajrMs - 30 * 60000;
    const fajrStr = Engine.formatTime(fajrMs, tz, ar);
    const suhoorStr = Engine.formatTime(suhoorMs, tz, ar);

    const container = root.querySelector('[data-app-alarms-body]');
    if (!container) return;

    const challengeChips = CHALLENGES.map((ch) => {
      const active = state.challenge === ch.id;
      return `<button type="button" class="app-chip${active ? ' is-selected' : ''}" data-pick-challenge="${ch.id}" aria-pressed="${active}">${ar ? ch.ar : ch.en}</button>`;
    }).join('');

    container.innerHTML = `
      <div class="app-card is-highlight">
        <div class="app-card-row">
          <div>
            <div class="app-card-title">${ar ? 'منبّه الفجر الذكي' : 'Fajr Wake-Up Alarm'}</div>
            <div class="app-card-sub tnum">${fajrStr} • ${ar ? 'حارس الشروق مفعّل' : 'Sunrise guard active'}</div>
          </div>
          <button type="button" class="app-switch${state.fajrEnabled ? ' is-on' : ''}" role="switch" aria-checked="${state.fajrEnabled}" data-toggle-state="fajrEnabled" aria-label="${ar ? 'تفعيل منبه الفجر' : 'Toggle Fajr alarm'}">
            <span class="app-switch-thumb"></span>
          </button>
        </div>
        <div class="app-chip-row" role="group" aria-label="${ar ? 'تحدي الإيقاف' : 'Dismiss challenge'}">${challengeChips}</div>
        <button type="button" class="app-test-btn" data-launch-wakeup>
          ${ar ? 'تجربة شاشة منبّه الفجر الآن' : 'Test Fajr Wake-Up Screen'}
        </button>
      </div>

      <div class="app-card">
        <div class="app-card-row">
          <div>
            <div class="app-card-title">${ar ? 'التهجد / السحور' : 'Tahajjud / Suhoor'}</div>
            <div class="app-card-sub tnum">${suhoorStr} • ${ar ? 'قبل الفجر بـ 30 د' : '30m before Fajr'}</div>
          </div>
          <button type="button" class="app-switch${state.tahajjudEnabled ? ' is-on' : ''}" role="switch" aria-checked="${state.tahajjudEnabled}" data-toggle-state="tahajjudEnabled" aria-label="${ar ? 'تفعيل منبه السحور' : 'Toggle Suhoor alarm'}">
            <span class="app-switch-thumb"></span>
          </button>
        </div>
      </div>

      <div class="app-card">
        <div class="app-card-row">
          <div>
            <div class="app-card-title">${ar ? 'صامت المسجد التلقائي' : 'Mosque Auto-Silent'}</div>
            <div class="app-card-sub">${ar ? 'كتم تلقائي 20 د وقت كل صلاة' : 'Auto DND 20m at every Salah'}</div>
          </div>
          <button type="button" class="app-switch${state.mosqueSilent ? ' is-on' : ''}" role="switch" aria-checked="${state.mosqueSilent}" data-toggle-state="mosqueSilent" aria-label="${ar ? 'صامت المسجد' : 'Mosque Auto-Silent'}">
            <span class="app-switch-thumb"></span>
          </button>
        </div>
      </div>

      <div class="app-card">
        <div class="app-card-row">
          <div>
            <div class="app-card-title">${ar ? 'وضع صلاة الجمعة الذكي' : 'Jumu\'ah Smart DND'}</div>
            <div class="app-card-sub">${ar ? 'صامت مستقل 45 د لخطبة الجمعة' : 'Independent 45m Friday Khutbah DND'}</div>
          </div>
          <button type="button" class="app-switch${state.jumuahSmart ? ' is-on' : ''}" role="switch" aria-checked="${state.jumuahSmart}" data-toggle-state="jumuahSmart" aria-label="${ar ? 'وضع الجمعة الذكي' : 'Jumuah Smart DND'}">
            <span class="app-switch-thumb"></span>
          </button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-toggle-state]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggleState;
        state[key] = !state[key];
        renderAll();
      });
    });

    container.querySelectorAll('[data-pick-challenge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.challenge = btn.dataset.pickChallenge;
        renderAll();
      });
    });

    const launchBtn = container.querySelector('[data-launch-wakeup]');
    if (launchBtn) {
      launchBtn.addEventListener('click', () => {
        state.wakeupOpen = true;
        state.wakeupSnoozes = 2;
        state.wakeupProgress = 0;
        state.wakeupMathErr = false;
        state.wakeupMath = makeMathChallenge();
        renderAll();
      });
    }
  }

  function renderAdhkarPanel(root) {
    const ar = isAr();
    const container = root.querySelector('[data-app-adhkar-body]');
    if (!container) return;

    const segHtml = `
      <div class="app-seg" role="group" aria-label="${ar ? 'الأذكار أو السبحة' : 'Adhkar or Tasbih'}">
        <button type="button" class="app-seg-btn${state.adhkarSubTab === 'list' ? ' is-active' : ''}" data-adhkar-sub="list">${ar ? 'حصن المسلم' : 'Adhkar'}</button>
        <button type="button" class="app-seg-btn${state.adhkarSubTab === 'tasbih' ? ' is-active' : ''}" data-adhkar-sub="tasbih">${ar ? 'السبحة التفاعلية' : 'Tasbih'}</button>
      </div>
    `;

    if (state.adhkarSubTab === 'tasbih') {
      const c = state.tasbihCount;
      let phrase = 'سُبْحَانَ اللَّهِ';
      let phraseEn = 'SubhanAllah';
      if (c >= 33 && c < 66) { phrase = 'الْحَمْدُ لِلَّهِ'; phraseEn = 'Alhamdulillah'; }
      else if (c >= 66 && c < 99) { phrase = 'اللَّهُ أَكْبَرُ'; phraseEn = 'Allahu Akbar'; }
      else if (c >= 99) { phrase = 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ'; phraseEn = 'La ilaha illa Allah'; }

      container.innerHTML = segHtml + `
        <div class="tasbih-stage">
          <div class="tasbih-phrase">${ar ? phrase : phraseEn}</div>
          <button type="button" class="tasbih-orb tnum" data-tasbih-tap aria-label="${ar ? 'اضغط للتسبيح' : 'Tap to count'}">
            <span class="tasbih-num">${c}</span>
            <span class="tasbih-cap">${ar ? 'من 100 • اضغط للعد' : 'of 100 • Tap'}</span>
          </button>
          <div class="tasbih-footer">
            <span class="app-card-sub tnum">${ar ? 'المضاعفات: 33 • 66 • 99 • 100' : 'Milestones: 33 • 66 • 99 • 100'}</span>
            <button type="button" class="app-chip" data-tasbih-reset>${ar ? 'تصفير' : 'Reset'}</button>
          </div>
        </div>
      `;

      container.querySelector('[data-tasbih-tap]').addEventListener('click', () => {
        state.tasbihCount = state.tasbihCount >= 100 ? 0 : state.tasbihCount + 1;
        renderAdhkarPanel(root);
      });
      container.querySelector('[data-tasbih-reset]').addEventListener('click', () => {
        state.tasbihCount = 0;
        renderAdhkarPanel(root);
      });
    } else {
      const itemsHtml = ADHKAR_ITEMS.map((item) => {
        const cur = state.adhkarCounts[item.id] || 0;
        const done = cur >= item.target;
        return `
          <button type="button" class="dhikr-btn${done ? ' is-done' : ''}" data-dhikr-id="${item.id}">
            <div class="dhikr-top">
              <span class="dhikr-title">${ar ? item.titleAr : item.titleEn}</span>
              <span class="dhikr-count tnum">${done ? '✓ ' : ''}${cur}/${item.target}</span>
            </div>
            <div class="dhikr-text" dir="rtl">${item.text}</div>
          </button>
        `;
      }).join('');

      container.innerHTML = segHtml + `
        <div class="dhikr-list">${itemsHtml}</div>
        <div class="tasbih-footer">
          <span class="app-card-sub">${ar ? 'اضغط على أي ذكر للعدّ التلقائي' : 'Tap any Dhikr card to count'}</span>
          <button type="button" class="app-chip" data-dhikr-reset>${ar ? 'إعادة' : 'Reset'}</button>
        </div>
      `;

      container.querySelectorAll('[data-dhikr-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.dhikrId;
          const item = ADHKAR_ITEMS.find((x) => x.id === id);
          if (!item) return;
          const cur = state.adhkarCounts[id] || 0;
          state.adhkarCounts[id] = cur >= item.target ? 0 : cur + 1;
          renderAdhkarPanel(root);
        });
      });
      container.querySelector('[data-dhikr-reset]').addEventListener('click', () => {
        ADHKAR_ITEMS.forEach((d) => { state.adhkarCounts[d.id] = 0; });
        renderAdhkarPanel(root);
      });
    }

    container.querySelectorAll('[data-adhkar-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adhkarSubTab = btn.dataset.adhkarSub;
        renderAdhkarPanel(root);
      });
    });
  }

  function renderQiblaPanel(root, snap) {
    const ar = isAr();
    const { qibla } = snap;
    const container = root.querySelector('[data-app-qibla-body]');
    if (!container) return;

    const bearing = Math.round(qibla.bearing * 10) / 10;
    const heading = state.qiblaHeading;
    let delta = ((bearing - heading + 540) % 360) - 180;
    const absDelta = Math.abs(delta);
    const aligned = absDelta <= 5;
    const needleDeg = bearing - heading;

    let turnMsg;
    if (aligned) {
      turnMsg = ar ? '✓ متّجه نحو الكعبة المشرفة' : '✓ Aligned with Kaaba';
    } else if (delta > 0) {
      turnMsg = ar ? `استدر يميناً ${Math.round(absDelta)}°` : `Turn right ${Math.round(absDelta)}°`;
    } else {
      turnMsg = ar ? `استدر يساراً ${Math.round(absDelta)}°` : `Turn left ${Math.round(absDelta)}°`;
    }

    const distStr = qibla.distanceKm.toLocaleString(ar ? 'ar-EG' : 'en-US');

    container.innerHTML = `
      <div class="qibla-loc-card">
        <div class="app-card-title">${cityName(state.city)}</div>
        <div class="app-card-sub tnum" dir="ltr">${Engine.formatCoords(state.city.lat, state.city.lon)}</div>
      </div>

      <div class="qibla-compass-wrap">
        <div class="qibla-dial${aligned ? ' is-aligned' : ''}">
          <svg class="qibla-svg" viewBox="0 0 220 220" aria-hidden="true">
            <circle cx="110" cy="110" r="98" fill="none" stroke="#2f3639" stroke-width="2"/>
            <circle cx="110" cy="110" r="76" fill="none" stroke="#242b2e" stroke-width="1.5" stroke-dasharray="4 6"/>
            <g transform="rotate(${-heading} 110 110)">
              <text x="110" y="28" text-anchor="middle" fill="#ffb4ab" font-size="14" font-weight="700">N</text>
              <text x="196" y="115" text-anchor="middle" fill="#a89f8c" font-size="14" font-weight="600">E</text>
              <text x="110" y="202" text-anchor="middle" fill="#a89f8c" font-size="14" font-weight="600">S</text>
              <text x="24" y="115" text-anchor="middle" fill="#a89f8c" font-size="14" font-weight="600">W</text>
            </g>
            <g transform="rotate(${needleDeg} 110 110)">
              <polygon points="110,30 118,110 102,110" fill="${aligned ? '#4edea3' : '#e5c158'}"/>
              <circle cx="110" cy="110" r="8" fill="#0d1417" stroke="${aligned ? '#4edea3' : '#e5c158'}" stroke-width="3"/>
            </g>
          </svg>
        </div>

        <div class="qibla-status${aligned ? ' is-aligned' : ''} tnum">${turnMsg}</div>

        <label class="qibla-slider-wrap">
          <span class="app-card-sub">${ar ? 'جرّب تدوير الهاتف' : 'Rotate phone heading'}</span>
          <input class="qibla-range" type="range" min="0" max="359" value="${heading}" data-qibla-slider />
        </label>
      </div>

      <div class="qibla-metrics">
        <div class="qibla-stat">
          <span class="app-card-sub">${ar ? 'القبلة' : 'Qibla'}</span>
          <strong class="tnum" dir="ltr">${bearing.toFixed(1)}° ${qibla.cardinal}</strong>
        </div>
        <div class="qibla-stat">
          <span class="app-card-sub">${ar ? 'إلى مكة' : 'To Makkah'}</span>
          <strong class="tnum">${distStr} ${ar ? 'كم' : 'km'}</strong>
        </div>
      </div>
    `;

    const slider = container.querySelector('[data-qibla-slider]');
    if (slider) {
      slider.addEventListener('input', (e) => {
        state.qiblaHeading = Number(e.target.value);
        renderQiblaPanel(root, getLiveSnapshot());
      });
    }
  }

  function renderSettingsPanel(root, snap) {
    const ar = isAr();
    const container = root.querySelector('[data-app-settings-body]');
    if (!container) return;

    const fajrStr = Engine.formatTime(snap.nextInfo.todaySchedule.times.FAJR, snap.tz, ar);
    const methodButtons = Object.values(Engine.METHODS).map((m) => {
      const sel = state.methodId === m.id;
      return `<button type="button" class="method-row${sel ? ' is-selected' : ''}" data-pick-method="${m.id}" aria-pressed="${sel}">
        <span>${ar ? m.labelAr : m.labelEn}</span>
        <span class="method-dot" aria-hidden="true">${sel ? '✓' : ''}</span>
      </button>`;
    }).join('');

    container.innerHTML = `
      <div class="app-card is-emerald">
        <div class="app-card-title">${ar ? 'جاهزية الفجر والأذان 100% ✓' : 'Fajr & Adhan Ready 100% ✓'}</div>
        <div class="app-card-sub tnum">${ar ? `الفجر القادم: ${fajrStr} • AlarmClock` : `Next Fajr: ${fajrStr} • AlarmClock`}</div>
      </div>

      <div class="app-card">
        <div class="app-card-title" style="margin-bottom: 10px;">${ar ? 'هيئة الحساب الفلكي' : 'Calculation Authority'}</div>
        <div class="method-list">${methodButtons}</div>
      </div>

      <div class="app-card">
        <div class="app-card-row">
          <div>
            <div class="app-card-title">${ar ? 'مذهب العصر' : 'Asr School'}</div>
            <div class="app-card-sub">${state.asrHanafi ? (ar ? 'حنفي (ضعف الظل)' : 'Hanafi (2× shadow)') : (ar ? 'الجمهور (شافعي/مالكي/حنبلي)' : 'Standard (Shafi\'i / Maliki)')}</div>
          </div>
          <button type="button" class="app-chip${state.asrHanafi ? ' is-selected' : ''}" data-toggle-asr>${state.asrHanafi ? (ar ? 'حنفي' : 'Hanafi') : (ar ? 'الجمهور' : 'Standard')}</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-pick-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.methodId = btn.dataset.pickMethod;
        renderAll();
      });
    });

    const asrBtn = container.querySelector('[data-toggle-asr]');
    if (asrBtn) {
      asrBtn.addEventListener('click', () => {
        state.asrHanafi = !state.asrHanafi;
        renderAll();
      });
    }
  }

  /* ==================== OVERLAYS: CITY PICKER & FAJR WAKE-UP LOCK SCREEN ==================== */
  function renderOverlays(root, snap) {
    const ar = isAr();

    // 1. City Picker Overlay
    const cityOverlay = root.querySelector('[data-app-city-overlay]');
    if (cityOverlay) {
      cityOverlay.hidden = !state.cityPickerOpen;
      if (state.cityPickerOpen) {
        const q = state.citySearch.trim().toLowerCase();
        const filtered = Engine.CITIES.filter((c) => {
          if (!q) return true;
          return c.nameAr.includes(q) || c.nameEn.toLowerCase().includes(q) || c.countryAr.includes(q) || c.countryEn.toLowerCase().includes(q);
        });
        const items = filtered.map((c) => {
          const active = !state.city.customLabel && state.city.id === c.id;
          return `<button type="button" class="method-row${active ? ' is-selected' : ''}" data-choose-city="${c.id}">
            <span>${ar ? c.nameAr : c.nameEn} • ${ar ? c.countryAr : c.countryEn}</span>
            <span class="method-dot">${active ? '✓' : ''}</span>
          </button>`;
        }).join('');

        cityOverlay.innerHTML = `
          <div class="overlay-head">
            <span class="app-card-title">${ar ? 'اختر موقعك' : 'Select Location'}</span>
            <button type="button" class="app-chip" data-close-city>${ar ? 'إغلاق' : 'Close'}</button>
          </div>
          <button type="button" class="app-test-btn" data-trigger-gps>
            ${ar ? 'تحديد مكاني الحالي بدقة (GPS)' : 'Detect My Exact Location (GPS)'}
          </button>
          <div class="method-list overlay-scroll">${items}</div>
        `;

        cityOverlay.querySelector('[data-close-city]').addEventListener('click', () => {
          state.cityPickerOpen = false;
          renderAll();
        });
        cityOverlay.querySelector('[data-trigger-gps]').addEventListener('click', () => {
          state.cityPickerOpen = false;
          requestRealGpsLocation();
        });
        cityOverlay.querySelectorAll('[data-choose-city]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const found = Engine.CITIES.find((c) => c.id === btn.dataset.chooseCity);
            if (found) {
              state.city = Object.assign({}, found);
              state.methodId = found.method || state.methodId;
              state.gpsStatus = '';
              state.cityPickerOpen = false;
              renderAll();
            }
          });
        });
      }
    }

    // 2. Full-Screen Fajr Wake-Up Challenge Overlay
    const wakeOverlay = root.querySelector('[data-app-wakeup-overlay]');
    if (wakeOverlay) {
      wakeOverlay.hidden = !state.wakeupOpen;
      if (state.wakeupOpen) {
        const nowTime = Engine.formatTime(snap.nowMs, snap.tz, ar);
        const sunriseMs = snap.nextInfo.todaySchedule.times.SUNRISE;
        const minsToSunrise = Math.max(15, Math.round((sunriseMs - snap.nextInfo.todaySchedule.times.FAJR) / 60000));

        let challengeHtml = '';
        if (state.challenge === 'MATH') {
          const m = state.wakeupMath || makeMathChallenge();
          state.wakeupMath = m;
          const btns = m.opts.map((v) => `<button type="button" class="wake-opt tnum" data-math-ans="${v}">${v}</button>`).join('');
          challengeHtml = `
            <div class="wake-challenge-box">
              <div class="app-card-sub">${ar ? 'حل المعادلة لإيقاف المنبّه' : 'Solve to dismiss alarm'}</div>
              <div class="wake-eq tnum" dir="ltr">${m.a} + ${m.b} = ?</div>
              <div class="wake-opts">${btns}</div>
              ${state.wakeupMathErr ? `<div class="wake-err">${ar ? 'حاول مرة أخرى' : 'Try again'}</div>` : ''}
            </div>
          `;
        } else if (state.challenge === 'SHAKE') {
          challengeHtml = `
            <div class="wake-challenge-box">
              <div class="app-card-sub">${ar ? 'اضغط 5 مرات لمحاكاة هزّ الهاتف' : 'Tap 5 times to simulate shaking'}</div>
              <div class="wake-eq tnum">${state.wakeupProgress} / 5</div>
              <button type="button" class="app-test-btn" data-wake-step="5">${ar ? 'هزّ الهاتف' : 'Shake Phone'}</button>
            </div>
          `;
        } else if (state.challenge === 'DHIKR') {
          challengeHtml = `
            <div class="wake-challenge-box">
              <div class="app-card-sub">${ar ? 'اقرأ ذكر الاستيقاظ 3 مرات' : 'Recite waking Dhikr 3 times'}</div>
              <div class="dhikr-text" dir="rtl" style="text-align:center;">الحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ</div>
              <button type="button" class="app-test-btn tnum" data-wake-step="3">${ar ? `تمت القراءة (${state.wakeupProgress}/3)` : `Recited (${state.wakeupProgress}/3)`}</button>
            </div>
          `;
        } else {
          challengeHtml = `
            <div class="wake-challenge-box">
              <div class="app-card-sub">${ar ? 'اضغط مطوّلاً أو اسحب لإيقاف المنبّه' : 'Tap or slide to dismiss alarm'}</div>
              <button type="button" class="app-test-btn" data-wake-dismiss>${ar ? 'إيقاف منبّه الفجر ✓' : 'Dismiss Fajr Alarm ✓'}</button>
            </div>
          `;
        }

        wakeOverlay.innerHTML = `
          <div class="wake-top">
            <div class="wake-prayer-lbl">${ar ? 'صلاة الفجر' : 'Fajr Prayer'}</div>
            <div class="wake-clock tnum" data-wakeup-clock>${nowTime}</div>
            <div class="wake-sunrise-pill tnum">${ar ? `متبقي ${minsToSunrise} دقيقة على الشروق` : `${minsToSunrise} mins until Sunrise`}</div>
          </div>
          ${challengeHtml}
          <div class="wake-footer">
            <button type="button" class="app-chip" data-wake-snooze ${state.wakeupSnoozes <= 0 ? 'disabled' : ''}>
              ${ar ? `غفوة 5 د (متبقي ${state.wakeupSnoozes})` : `Snooze 5m (${state.wakeupSnoozes} left)`}
            </button>
          </div>
        `;

        wakeOverlay.querySelectorAll('[data-math-ans]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (Number(btn.dataset.mathAns) === state.wakeupMath.ans) {
              state.wakeupOpen = false;
              renderAll();
            } else {
              state.wakeupMathErr = true;
              renderOverlays(root, getLiveSnapshot());
            }
          });
        });

        const stepBtn = wakeOverlay.querySelector('[data-wake-step]');
        if (stepBtn) {
          stepBtn.addEventListener('click', () => {
            const target = Number(stepBtn.dataset.wakeStep);
            state.wakeupProgress += 1;
            if (state.wakeupProgress >= target) {
              state.wakeupOpen = false;
              renderAll();
            } else {
              renderOverlays(root, getLiveSnapshot());
            }
          });
        }

        const dismissBtn = wakeOverlay.querySelector('[data-wake-dismiss]');
        if (dismissBtn) {
          dismissBtn.addEventListener('click', () => {
            state.wakeupOpen = false;
            renderAll();
          });
        }

        const snoozeBtn = wakeOverlay.querySelector('[data-wake-snooze]');
        if (snoozeBtn) {
          snoozeBtn.addEventListener('click', () => {
            if (state.wakeupSnoozes > 0) {
              state.wakeupSnoozes -= 1;
              state.wakeupOpen = false;
              renderAll();
            }
          });
        }
      }
    }
  }

  /* ==================== BROWSER GEOLOCATION + REVERSE GEOCODING ==================== */
  function requestRealGpsLocation() {
    const ar = isAr();
    if (!navigator.geolocation) {
      state.gpsStatus = ar ? 'الموقع غير مدعوم — اختر مدينتك' : 'GPS unavailable — pick city';
      renderAll();
      return;
    }

    state.gpsStatus = ar ? 'جارٍ تحديد موقعك...' : 'Detecting location...';
    renderAll();

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || state.city.tz;
        const nearest = Engine.findNearestCity(lat, lon);
        const autoMethod = nearest.city.method || state.methodId;

        state.city = {
          id: 'gps',
          nameAr: nearest.degDist < 1.0 ? nearest.city.nameAr : 'موقعي الحالي',
          nameEn: nearest.degDist < 1.0 ? nearest.city.nameEn : 'My Location',
          countryAr: '',
          countryEn: '',
          lat,
          lon,
          tz: userTz,
          method: autoMethod,
          customLabel: ''
        };
        state.methodId = autoMethod;
        state.gpsStatus = '';
        renderAll();

        // Optional graceful reverse-geocoding for exact district/city name
        try {
          const langHeader = isAr() ? 'ar' : 'en';
          const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&zoom=10&accept-language=${langHeader}`;
          const res = await fetch(url);
          if (res.ok) {
            const json = await res.json();
            const addr = json.address || {};
            const place = addr.city || addr.town || addr.state || addr.county || addr.village;
            if (place) {
              state.city.customLabel = place;
              renderAll();
            }
          }
        } catch (_) {}
      },
      () => {
        state.gpsStatus = ar ? 'اضغط على اسم المدينة لاختيار موقعك' : 'Tap city name to pick location';
        renderAll();
        setTimeout(() => {
          state.gpsStatus = '';
          renderAll();
        }, 3500);
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 180000 }
    );
  }

  /* ==================== TAB MANAGEMENT (WAI-ARIA + MWG TABS) ==================== */
  function syncTabs(root) {
    const ar = isAr();
    const tabLabels = {
      prayers: ar ? 'الصلوات' : 'Prayers',
      alarms: ar ? 'المنبهات' : 'Alarms',
      adhkar: ar ? 'الأذكار' : 'Adhkar',
      qibla: ar ? 'القبلة' : 'Qibla',
      settings: ar ? 'الإعدادات' : 'Settings'
    };

    const tabs = Array.from(root.querySelectorAll('[data-app-tab]'));
    tabs.forEach((btn) => {
      const id = btn.dataset.appTab;
      const selected = id === state.activeTab;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      const lbl = btn.querySelector('[data-app-tab-label]');
      if (lbl && tabLabels[id]) lbl.textContent = tabLabels[id];
    });

    root.querySelectorAll('[data-app-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.appPanel !== state.activeTab;
    });
  }

  function renderAll() {
    const root = document.getElementById('live-phone-app');
    if (!root) return;
    const snap = getLiveSnapshot();
    syncTabs(root);
    renderPrayersPanel(root, snap);
    renderAlarmsPanel(root, snap);
    renderAdhkarPanel(root);
    renderQiblaPanel(root, snap);
    renderSettingsPanel(root, snap);
    renderOverlays(root, snap);
    updateLiveTick();
  }

  function initLivePhone() {
    const root = document.getElementById('live-phone-app');
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll('[data-app-tab]'));
    tabs.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.appTab;
        state.cityPickerOpen = false;
        renderAll();
      });
      btn.addEventListener('keydown', (e) => {
        const isRtl = document.documentElement.dir === 'rtl';
        let next = null;
        if (e.key === 'ArrowRight') next = isRtl ? idx - 1 : idx + 1;
        else if (e.key === 'ArrowLeft') next = isRtl ? idx + 1 : idx - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          const wrapped = (next + tabs.length) % tabs.length;
          state.activeTab = tabs[wrapped].dataset.appTab;
          tabs[wrapped].focus();
          renderAll();
        }
      });
    });

    const cityTrigger = root.querySelector('[data-open-city-picker]');
    if (cityTrigger) {
      cityTrigger.addEventListener('click', () => {
        state.cityPickerOpen = !state.cityPickerOpen;
        renderAll();
      });
    }

    const gpsBtn = root.querySelector('[data-app-gps-btn]');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => requestRealGpsLocation());
    }

    // Re-render automatically if the page's AR/EN toggle switches language
    window.__refreshLivePhoneApp = renderAll;

    renderAll();
    setInterval(updateLiveTick, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLivePhone);
  } else {
    initLivePhone();
  }
})();
