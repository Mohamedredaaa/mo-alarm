/* Mo Alarm — Nocturne Solace Showcase Interactions & Live GitHub Releases Sync */
(function () {
  'use strict';

  const FALLBACK_STATE = {
    tag: 'v1.4.9',
    apkTag: 'v1.4.9',
    apkFileName: 'MoAlarm-v1.4.9.apk',
    sizeMB: '17.8 MB',
    apkUrl: 'https://github.com/Mohamedredaaa/mo-alarm/releases/download/v1.4.9/MoAlarm-v1.4.9.apk',
    ipaTag: 'v1.4.9',
    ipaSizeMB: '24.9 MB',
    ipaUrl: 'https://github.com/Mohamedredaaa/mo-alarm/releases/download/v1.4.9/MoAlarm-iOS-v1.4.9.ipa',
    releaseUrl: 'https://github.com/Mohamedredaaa/mo-alarm/releases/tag/v1.4.9',
    totalDownloads: 0,
    latestDownloads: 0,
    publishedAt: null,
    arBullets: [
      'إصلاح انقطاع الصوت المتقطع، منع كتم الأذان عند انطفاء الشاشة، وتأكيد حركة قلب الهاتف (5 قراءات متتالية).',
      'تحديث تلقائي صامت للموقع الدقيق عند فتح التطبيق وأثناء السفر (بفاصل 3 دقائق مع احترام المدينة اليدوية).',
      'حماية كاملة من تراكم التنبيهات الفائتة بعد إغلاق الهاتف لأيام عبر AlarmStalenessPolicy وإعادة جدولة واحدة موحّدة.',
      'ترقية شاملة لإمكانية الوصول: تباين 8.47:1، مساحات لمس 48dp، الأرقام الجدولية tnum، ودعم الخط الكبير.'
    ],
    enBullets: [
      'Fixed intermittent missing Adhan audio, screen-timeout muting, and added 5-sample Flip-to-Mute debounce + 3.5s audio watchdog.',
      'Automatic foreground & passive travel GPS location updates with parallel Fused/GPS/Network lookup while honoring manual city pins.',
      'Multi-day power-off missed-alarm burst protection (AlarmStalenessPolicy) silently drops historical queues and triggers one clean reschedule.',
      'WCAG AA/AAA accessibility polish: 8.47:1 stop-banner contrast, 48dp touch targets, tabular numerals (tnum), and Large Text wake-up scaling.'
    ]
  };

  let releaseState = Object.assign({}, FALLBACK_STATE);
  let qrPlatform = 'android';
  const htmlEl = document.documentElement;
  const pageMode = htmlEl.dataset.pageMode || 'bilingual';

  function currentLang() {
    return htmlEl.lang === 'en' ? 'en' : 'ar';
  }

  function detectVisitorPlatform() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'ios';
    return 'android';
  }

  /* ==================== INTERACTIVE REAL-APP PHONE STAGE ==================== */
  function initPhoneStage() {
    const tablist = document.querySelector('[data-phone-tablist]');
    const stageImg = document.getElementById('hero-phone-img');
    if (!tablist || !stageImg) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const captionEl = document.getElementById('stage-caption');

    function activateTab(tab) {
      const lang = currentLang();
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
      });
      const nextSrc = (lang === 'en' ? tab.dataset.srcEn : tab.dataset.srcAr) || tab.dataset.srcAr || tab.dataset.srcEn;
      const nextAlt = (lang === 'en' ? tab.dataset.altEn : tab.dataset.altAr) || stageImg.alt;
      if (nextSrc && stageImg.getAttribute('src') !== nextSrc) {
        stageImg.setAttribute('src', nextSrc);
      }
      stageImg.setAttribute('alt', nextAlt);
      if (captionEl) {
        captionEl.textContent = (lang === 'en' ? tab.dataset.captionEn : tab.dataset.captionAr) || '';
      }
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        const isRtl = htmlEl.dir === 'rtl';
        let next = null;
        if (e.key === 'ArrowRight') next = isRtl ? idx - 1 : idx + 1;
        else if (e.key === 'ArrowLeft') next = isRtl ? idx + 1 : idx - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          const wrapped = (next + tabs.length) % tabs.length;
          tabs[wrapped].focus();
          activateTab(tabs[wrapped]);
        }
      });
    });

    window.__refreshPhoneStageCaption = function () {
      const active = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
      if (active) activateTab(active);
    };
  }

  /* ==================== NATIVE <dialog> MODAL + MWG closedby FALLBACK ==================== */
  function initDownloadDialog() {
    const dialog = document.getElementById('download-modal');
    if (!dialog) return;

    const detected = detectVisitorPlatform();
    const androidCard = document.getElementById('dialog-card-android');
    const iosCard = document.getElementById('dialog-card-ios');
    if (androidCard && iosCard) {
      androidCard.classList.toggle('is-recommended', detected === 'android');
      iosCard.classList.toggle('is-recommended', detected === 'ios');
    }

    document.querySelectorAll('[data-open-download]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!dialog.open) dialog.showModal();
      });
    });

    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    // Modern Web Guidance exact fallback for browsers without native dialog closedby="any"
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, el) => {
        const r = el.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }

  /* ==================== QR CODE PLATFORM SWITCHER ==================== */
  function renderQr() {
    const qrImg = document.getElementById('qr-code-img');
    const qrLink = document.getElementById('qr-code-link');
    const qrMeta = document.getElementById('qr-meta-label');
    const btnAnd = document.getElementById('qr-tab-android');
    const btnIos = document.getElementById('qr-tab-ios');
    if (!qrImg || !qrLink) return;

    const url = qrPlatform === 'ios' ? releaseState.ipaUrl : releaseState.apkUrl;
    qrLink.href = url;
    qrImg.src =
      'https://api.qrserver.com/v1/create-qr-code/?size=180x180&bgcolor=080F12&color=E5C158&data=' +
      encodeURIComponent(url);

    if (btnAnd) btnAnd.setAttribute('aria-selected', qrPlatform === 'android' ? 'true' : 'false');
    if (btnIos) btnIos.setAttribute('aria-selected', qrPlatform === 'ios' ? 'true' : 'false');

    if (qrMeta) {
      const isEn = currentLang() === 'en';
      if (qrPlatform === 'ios') {
        qrMeta.textContent = isEn
          ? `iPhone ${releaseState.ipaTag} • ${releaseState.ipaSizeMB} • iOS 17+`
          : `أيفون \u2066${releaseState.ipaTag} • ${releaseState.ipaSizeMB} • iOS 17+\u2069`;
      } else {
        qrMeta.textContent = isEn
          ? `Android ${releaseState.apkTag} • ${releaseState.sizeMB} • Android 8–15`
          : `أندرويد \u2066${releaseState.apkTag} • ${releaseState.sizeMB} • Android 8–15\u2069`;
      }
    }
  }

  function initQrSwitcher() {
    qrPlatform = detectVisitorPlatform();
    const btnAnd = document.getElementById('qr-tab-android');
    const btnIos = document.getElementById('qr-tab-ios');
    if (btnAnd) btnAnd.addEventListener('click', () => { qrPlatform = 'android'; renderQr(); });
    if (btnIos) btnIos.addEventListener('click', () => { qrPlatform = 'ios'; renderQr(); });
    renderQr();
  }

  /* ==================== LIVE GITHUB RELEASES SYNC ==================== */
  function parseReleaseNotes(body) {
    const ar = [];
    const en = [];
    if (!body) return { ar, en };
    let section = null;
    body.split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (/^#{2,4}\s*العربية/.test(line)) { section = 'ar'; return; }
      if (/^#{2,4}\s*English/i.test(line)) { section = 'en'; return; }
      if (/^---/.test(line)) { section = null; return; }
      const m = line.match(/^[-*]\s+(.+)$/);
      if (m && section) {
        const clean = m[1].replace(/\*\*/g, '').replace(/`/g, '').trim();
        if (section === 'ar' && ar.length < 4) ar.push(clean);
        if (section === 'en' && en.length < 4) en.push(clean);
      }
    });
    return { ar, en };
  }

  function renderChangelog() {
    const listEl = document.getElementById('live-changelog-list');
    const dateEl = document.getElementById('live-release-date');
    if (!listEl) return;

    const isEn = currentLang() === 'en';
    const items = isEn
      ? (releaseState.enBullets.length ? releaseState.enBullets : FALLBACK_STATE.enBullets)
      : (releaseState.arBullets.length ? releaseState.arBullets : FALLBACK_STATE.arBullets);

    listEl.textContent = '';
    items.forEach((text) => {
      const li = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'changelog-dot';
      dot.setAttribute('aria-hidden', 'true');
      const span = document.createElement('span');
      span.textContent = text;
      li.appendChild(dot);
      li.appendChild(span);
      listEl.appendChild(li);
    });

    if (dateEl) {
      if (releaseState.publishedAt) {
        const d = new Date(releaseState.publishedAt);
        const formatted = d.toLocaleDateString(isEn ? 'en-US' : 'ar-EG', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        dateEl.textContent = `${releaseState.tag} • ${formatted}`;
      } else {
        dateEl.textContent = releaseState.tag;
      }
    }
  }

  function applyReleaseData(data) {
    releaseState = Object.assign({}, releaseState, data);
    const isEn = currentLang() === 'en';

    document.querySelectorAll('[data-apk-link]').forEach((el) => { el.href = releaseState.apkUrl; });
    document.querySelectorAll('[data-ipa-link]').forEach((el) => { el.href = releaseState.ipaUrl; });
    document.querySelectorAll('[data-release-link]').forEach((el) => { el.href = releaseState.releaseUrl; });
    document.querySelectorAll('[data-version-tag]').forEach((el) => { el.textContent = releaseState.tag; });
    document.querySelectorAll('[data-apk-filename]').forEach((el) => { el.textContent = releaseState.apkFileName; });
    document.querySelectorAll('[data-apk-meta]').forEach((el) => {
      el.textContent = `\u2066${releaseState.apkTag} • ${releaseState.sizeMB} • Android 8–15\u2069`;
    });
    document.querySelectorAll('[data-ipa-meta]').forEach((el) => {
      el.textContent = `\u2066${releaseState.ipaTag} • ${releaseState.ipaSizeMB} • iOS 17+\u2069`;
    });

    const dlCount = Number(releaseState.totalDownloads || 0);
    document.querySelectorAll('[data-downloads-stat]').forEach((el) => {
      if (dlCount > 0) {
        const num = dlCount.toLocaleString(isEn ? 'en-US' : 'ar-EG');
        el.textContent = isEn ? `${num} official downloads` : `${num} تنزيل رسمي`;
      } else {
        el.textContent = isEn ? 'Verified on GitHub Releases' : 'موثّق على GitHub Releases';
      }
    });

    renderChangelog();
    renderQr();
  }

  async function syncGitHubReleases() {
    try {
      const cached = localStorage.getItem('mo_alarm_release_cache_v4');
      if (cached) applyReleaseData(JSON.parse(cached));
    } catch (_) {}

    const next = Object.assign({}, FALLBACK_STATE);
    let fetched = false;
    try {
      const res = await fetch('https://api.github.com/repos/Mohamedredaaa/mo-alarm/releases?per_page=30', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (res.ok) {
        const releases = await res.json();
        if (Array.isArray(releases) && releases.length > 0) {
          const stable = releases.filter((r) => !r.draft && !r.prerelease);
          const pool = stable.length ? stable : releases;
          let total = 0;
          releases.forEach((rel) => {
            if (Array.isArray(rel.assets)) {
              rel.assets.forEach((a) => { total += Number(a.download_count || 0); });
            }
          });
          const head = pool[0];
          if (head && head.tag_name) {
            next.tag = head.tag_name;
            next.publishedAt = head.published_at || null;
            next.releaseUrl = head.html_url || next.releaseUrl;
            const parsed = parseReleaseNotes(head.body || '');
            if (parsed.ar.length) next.arBullets = parsed.ar;
            if (parsed.en.length) next.enBullets = parsed.en;
          }
          const apkRel = pool.find((r) => Array.isArray(r.assets) && r.assets.some((a) => /\.apk$/i.test(a.name || '')));
          if (apkRel) {
            const apk = apkRel.assets.find((a) => /^moalarm-v.+\.apk$/i.test(a.name || '')) ||
              apkRel.assets.find((a) => /\.apk$/i.test(a.name || ''));
            if (apk) {
              next.apkTag = apkRel.tag_name || next.tag;
              next.apkFileName = apk.name || next.apkFileName;
              next.apkUrl = apk.browser_download_url || next.apkUrl;
              if (apk.size) next.sizeMB = (apk.size / (1024 * 1024)).toFixed(1) + ' MB';
            }
          }
          const ipaRel = pool.find((r) => Array.isArray(r.assets) && r.assets.some((a) => /\.ipa$/i.test(a.name || '')));
          if (ipaRel) {
            const ipa = ipaRel.assets.find((a) => /^moalarm-ios-v.+\.ipa$/i.test(a.name || '')) ||
              ipaRel.assets.find((a) => /\.ipa$/i.test(a.name || ''));
            if (ipa) {
              next.ipaTag = ipaRel.tag_name || next.tag;
              next.ipaUrl = ipa.browser_download_url || next.ipaUrl;
              if (ipa.size) next.ipaSizeMB = (ipa.size / (1024 * 1024)).toFixed(1) + ' MB';
            }
          }
          next.totalDownloads = total;
          fetched = true;
        }
      }
    } catch (_) {}

    if (!fetched || next.totalDownloads === 0) {
      try {
        const sRes = await fetch('https://img.shields.io/github/downloads/Mohamedredaaa/mo-alarm/total.json');
        if (sRes.ok) {
          const sData = await sRes.json();
          const count = parseInt(sData.value || sData.message, 10);
          if (!Number.isNaN(count) && count > 0) next.totalDownloads = count;
        }
      } catch (_) {}
    }

    applyReleaseData(next);
    try {
      localStorage.setItem('mo_alarm_release_cache_v4', JSON.stringify(next));
    } catch (_) {}
  }

  /* ==================== SHARE BUTTON ==================== */
  function initShare() {
    document.querySelectorAll('[data-share-btn]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const isEn = currentLang() === 'en';
        const url = 'https://mohamedredaaa.github.io/mo-alarm/';
        const title = isEn ? 'Mo Alarm — Offline Prayer Times & Smart Fajr Alarm' : 'Mo Alarm — مواقيت الصلاة ومنبّه الفجر الذكي';
        const text = isEn
          ? '100% Free & Ad-Free offline prayer times, un-bypassable Fajr wake-up challenges, 292 Adhan voices, and 121 Adhkar for Android & iPhone.'
          : 'تطبيق مجاني بدون إعلانات لمواقيت الصلاة الفلكية أوفلاين، منبّه الفجر بتحديات الاستيقاظ، 292 صوت أذان و121 ذكراً للأندرويد والآيفون.';
        if (navigator.share) {
          try { await navigator.share({ title, text, url }); return; } catch (_) {}
        }
        try {
          await navigator.clipboard.writeText(url);
          const label = btn.querySelector('[data-share-label]');
          if (label) {
            const orig = label.textContent;
            label.textContent = isEn ? 'Link copied' : 'تم نسخ الرابط';
            setTimeout(() => { label.textContent = orig; }, 2200);
          }
        } catch (_) {}
      });
    });
  }

  /* ==================== BILINGUAL AR / EN TOGGLE (ROOT PAGE) ==================== */
  function initLanguageToggle() {
    if (pageMode !== 'bilingual') return;
    const toggleBtn = document.getElementById('lang-toggle');
    if (!toggleBtn || !window.MO_ALARM_I18N) return;

    function applyLang(lang) {
      const dict = window.MO_ALARM_I18N[lang];
      if (!dict) return;
      htmlEl.lang = lang;
      htmlEl.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.title = dict._title;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key] !== undefined) el.textContent = dict[key];
      });
      const label = document.getElementById('lang-toggle-label');
      if (label) label.textContent = lang === 'ar' ? 'English' : 'العربية';
      try { localStorage.setItem('mo_alarm_landing_lang', lang); } catch (_) {}
      if (window.__refreshPhoneStageCaption) window.__refreshPhoneStageCaption();
      applyReleaseData(releaseState);
    }

    toggleBtn.addEventListener('click', () => {
      applyLang(currentLang() === 'ar' ? 'en' : 'ar');
    });

    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    let saved = null;
    try { saved = localStorage.getItem('mo_alarm_landing_lang'); } catch (_) {}
    if (qLang === 'en' || (!qLang && saved === 'en')) {
      applyLang('en');
    }
  }

  /* ==================== MOBILE STICKY BAR ==================== */
  function initMobileSticky() {
    const bar = document.getElementById('mobile-sticky');
    if (!bar) return;
    const onScroll = () => {
      bar.classList.toggle('is-visible', window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  initPhoneStage();
  initDownloadDialog();
  initQrSwitcher();
  initShare();
  initLanguageToggle();
  initMobileSticky();
  syncGitHubReleases();
})();
