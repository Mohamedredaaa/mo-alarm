<div align="center">

<img src="docs/screenshots/app-icon.png" alt="Mo Alarm App Icon" width="96" />

# Mo Alarm • منبّه الصلاة والفجر

**Dual-Native (Kotlin Jetpack Compose + SwiftUI), 100% Offline-First Islamic Prayer Times, Un-Bypassable Fajr Wake-Up Engine, 292 Adhan Voices, 121 Authentic Adhkar, Qibla Compass & Zero-Ad Worship Suite**

<p>
  <a href="https://github.com/Mohamedredaaa/mo-alarm/releases/latest">
    <img src="https://img.shields.io/github/v/release/Mohamedredaaa/mo-alarm?style=for-the-badge&color=E5C158&labelColor=161D20&label=Release" alt="Latest Release" />
  </a>
  <a href="https://github.com/Mohamedredaaa/mo-alarm/releases">
    <img src="https://img.shields.io/github/downloads/Mohamedredaaa/mo-alarm/total?style=for-the-badge&color=4EDEA3&labelColor=161D20&label=Downloads" alt="Total Downloads" />
  </a>
  <img src="https://img.shields.io/badge/Android-8.0%E2%80%9315%20%7C%20Kotlin%20Compose%20M3-4EDEA3?style=for-the-badge&labelColor=161D20" alt="Android Kotlin Jetpack Compose" />
  <img src="https://img.shields.io/badge/iOS-17%2B%20%7C%20SwiftUI%20%26%20WidgetKit-E5C158?style=for-the-badge&labelColor=161D20" alt="iOS SwiftUI WidgetKit" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20Offline%20%E2%80%A2%20Zero%20Ads-DCE4E8?style=for-the-badge&labelColor=161D20" alt="100% Offline Zero Ads" />
</p>

<p>
  <a href="https://mohamedredaaa.github.io/mo-alarm/"><strong>🌐 Official Landing Page (صفحة التحميل الرسمية)</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/Mohamedredaaa/mo-alarm/releases/download/v1.4.9/MoAlarm-v1.4.9.apk"><strong>⬇️ Download Android APK (<code>v1.4.9</code>)</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/Mohamedredaaa/mo-alarm/releases/download/v1.4.9/MoAlarm-iOS-v1.4.9.ipa"><strong>🍎 Download iPhone IPA (<code>v1.4.9</code>)</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/Mohamedredaaa/mo-alarm/releases"><strong>📦 All Releases</strong></a>
</p>

<br/>

<img src="docs/screenshots/hero-design-showcase.png" alt="Mo Alarm v1.4.9 Real Live Screenshots Showcase" width="100%" />

<sub><em>100% real live <code>v1.4.9</code> captures (zero synthetic mockups) — native Arabic RTL &amp; English LTR running on Android &amp; iOS.</em></sub>

</div>

---

## Executive Summary • نظرة عامة ونقاط القوة

Most prayer apps treat Fajr and daily prayers as ordinary push notifications that OS battery savers silently drop overnight, interrupt worship with ads, and lose accuracy offline. **Mo Alarm** is built from the ground up as a **mission-critical, zero-miss mobile engineering system** crafted for calm pre-dawn legibility (**Nocturne Solace** OLED design system) across **native Android (Kotlin / Jetpack Compose M3)** and **native iOS (Swift 5.10 / SwiftUI / WidgetKit)**.

| Pillar | Shipped Capability in `v1.4.9` |
| :--- | :--- |
| **Dual-Native Architecture** | **`162` Kotlin** modules (Jetpack Compose M3, Hilt DI, Direct-Boot hybrid storage) + **`71` Swift** modules (SwiftUI, WidgetKit, Dynamic Island Live Activities) — native performance with zero cross-platform wrapper overhead. |
| **Zero-Miss Alarm Engine** | Exact OS `AlarmClock` scheduling, `FLAG_RECEIVER_FOREGROUND`, 3.5s audio watchdog, live OS `nextAlarmClock` verification, 5-entry drift diagnostics, and **`AlarmStalenessPolicy`** multi-day power-off burst protection. |
| **Un-Bypassable Fajr Guard** | 4 full-screen lock-screen dismiss challenges (**Slide**, **Math**, **Phone Shake**, **Dhikr**), **Sunrise-guarded Smart Snooze**, post-dismissal **5-minute Awake Check**, and call-aware / debounced Flip-to-Mute controls. |
| **100% Offline & Private** | On-device astronomical calculation (5 global authorities + high-latitude rules + deterministic **Egypt Law 24/2023 DST**), **292 Adhan voices** (offline-cached), **121 vocalized Adhkar**, Qibla compass — **zero ads, zero telemetry, zero accounts**. |
| **Verified Engineering Rigor** | **`210` Android unit tests (`37` suites)** + **`8` iOS XCTest suites**, automated Android & macOS CI pipelines, strict **`≤ 350`-line modular file budget**, SHA-256 certificate-verified OTA updater, and WCAG AA/AAA accessibility (`8.47:1` danger contrast, `≥ 48dp / 44pt` touch targets, `tnum` tabular numerals). |

---

## Live App Gallery • جولة داخل شاشات التطبيق الحقيقية

<div align="center">
<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/01-prayer-dashboard.png" alt="Prayer Schedule Dashboard (Arabic RTL)" width="215" /><br/>
      <sub><b>1. Prayer Dashboard (RTL)</b><br/>المواقيت الفلكية والعدّاد المباشر</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/02-alarms-and-mosque-silent.png" alt="Alarms, Fajr Guard & Daily Presets" width="215" /><br/>
      <sub><b>2. Alarms &amp; Conflict Guard</b><br/>منبّه الفجر وقوالب اليوم بلا تعارض</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/03-fajr-wakeup-challenge.png" alt="Full-Screen Fajr Wake-Up Lock Screen" width="215" /><br/>
      <sub><b>3. Full-Screen Fajr Wake-Up</b><br/>شاشة الاستيقاظ وحارس الشروق</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/04-qibla-and-streak.png" alt="Sanctuary Qibla Compass" width="215" /><br/>
      <sub><b>4. Sensor-Fused Qibla</b><br/>بوصلة القبلة والمسافة لمكة</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/06-adhkar-and-tasbih.png" alt="121 Authentic Adhkar & Hisn Al-Muslim" width="215" /><br/>
      <sub><b>5. 121 Adhkar &amp; Tasbih</b><br/>حصن المسلم والسبحة التفاعلية</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/07-prayer-audio-iqamah.png" alt="Per-Prayer Audio & Iqamah Config Sheet" width="215" /><br/>
      <sub><b>6. Audio &amp; Iqamah Studio</b><br/>٢٩٢ صوت أذان وتحكم الإقامة</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/08-alarm-health-diagnostics.png" alt="100% Alarm Health Diagnostics & OTA" width="215" /><br/>
      <sub><b>7. Alarm Health &amp; OTA</b><br/>تشخيص الجاهزية ١٠٠٪ والتحديث</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/09-english-dashboard-ltr.png" alt="Native English LTR Prayer Dashboard" width="215" /><br/>
      <sub><b>8. Native English LTR Parity</b><br/>دعم كامل للعربية والإنجليزية</sub>
    </td>
  </tr>
</table>
</div>

<br/>

<div align="center">
  <img src="docs/screenshots/feature-deep-dive-showcase.png" alt="Mo Alarm Engineering Depth, Diagnostics, Audio Studio & Bilingual Parity" width="100%" /><br/>
  <sub><b>Engineering Depth:</b> Live OS <code>AlarmClock</code> diagnostics, per-prayer 292-voice audio studio, conflict-free daily alarm presets, and 1:1 Arabic RTL / English LTR parity.</sub>
</div>

---

## Core Strengths & Product Capabilities • أبرز المميزات ونقاط القوة

### 1. Mission-Critical Fajr Wake-Up & Zero-Miss Alarm Architecture
- **Doze-Proof Exact Delivery:** Uses Android `setAlarmClock` with `FLAG_RECEIVER_FOREGROUND`, dedicated `AlarmForegroundService` lifecycle handoff, and live **Alarm Health Diagnostics** showing real OS `nextAlarmClock`, 4 green readiness checks, a 5-entry trigger drift log, and OEM Auto-Launch guidance (Samsung, Xiaomi, Honor/Huawei, Oppo).
- **4 Un-Bypassable Wake-Up Challenges + Sunrise Guard:** Full-screen Adhan across all 5 obligatory prayers with **Slide to Dismiss** (default), **Math Equations**, **Phone Shake**, or **Dhikr Verification**. While a challenge is active, swipe-dismissal, volume keys, and Back navigation are locked out; **Smart Snooze** (`max = 2`) automatically disables itself when close to Sunrise.
- **Multi-Day Power-Off Burst Protection (`AlarmStalenessPolicy`):** If a phone stays powered off for days or experiences an NTP clock jump, historical past-due alarms are silently dropped outside strict safety windows (45m Wake-Up / 20m Adhan / 30m Reminders) and consolidated into a single clean reschedule—never blasting stacked alarms on boot.
- **Resilient Audio Engine:** Serialized main-looper playback with a 3.5s stuck-media watchdog, safe alarm volume floor, local SAF custom audio import with persistent `FileProvider` re-grants, 5-sample debounced **Flip-to-Mute**, and active-call silence protection.

### 2. Design System, Widgets & Native Bilingual Accessibility
<div align="center">
  <img src="docs/screenshots/design-system-and-lockscreen.png" alt="Nocturne Solace Design System, Transparent Lock Screen Grid & Zero-Miss Alarm Architecture" width="100%" /><br/>
  <sub><b>Left:</b> 3-phase live countdown &amp; non-destructive Lock Screen prayer grid • <b>Center:</b> Zero-miss alarm architecture • <b>Right:</b> Nocturne Solace OLED tokens (WCAG AA/AAA)</sub>
</div>

<br/>

<div align="center">
  <img src="docs/screenshots/05-home-widget-bar.png" alt="2x1 Transparent Home Screen Prayer Grid Widget" width="540" /><br/>
  <sub><b>Compact 2×1 Transparent Home Widget</b> — fits cleanly alongside home-screen icons, highlights the upcoming prayer automatically, and updates with zero background polling.</sub>
</div>

- **Nocturne Solace OLED Design Language:** Crafted around deep pre-dawn Obsidian (`#0D1417`), Submerged Surface (`#161D20`), Champagne Gold (`#E5C158`), and Emerald Mint (`#4EDEA3`) for zero eye strain at 4 AM.
- **3-Phase Live Countdown Across Every Surface:** Transitions seamlessly through **Before Adhan → Iqamah Countdown (`الإقامة بعد ...`) → Congregation Window End** across the Hero Dashboard, Home Widget, Lock Screen Notification, Non-Destructive Lock Screen Wallpaper Grid, and iOS **WidgetKit + Dynamic Island Live Activity**.
- **WCAG AA/AAA & Large Text Craft:** Verified `8.47:1` stop-banner contrast, `≥ 48dp` (Android) / `≥ 44pt` (iOS) interactive touch targets, whole-row toggle semantics, localized TalkBack/VoiceOver labels, tabular numerals (`tnum`) to eliminate countdown jitter, and dedicated **Large Text Mode (`1.18×`)** including the wake-up lock screen.

### 3. On-Device `1080×1350` Studio Share Cards Engine
<div align="center">
  <img src="docs/screenshots/share-cards-showcase.png" alt="On-Device 1080x1350 Studio Share Cards Showcase" width="100%" /><br/>
  <sub>Generated 100% on-device at <code>1080×1350</code> (4:5) with zero watermarks — 8 scenic backdrops plus custom gallery photos with automatic luminance &amp; composition placement.</sub>
</div>

- **Bitmap Composition Analyzer:** Pick from **8 built-in scenic presets** (Milky Way Peaks, Dawn Forest, Sunset Sea, Mosque Dusk, Sahara Dunes, Calm Horizon, Moonlit Lake, Green Aurora) or any custom photo from your phone—Mo Alarm analyzes focal luminance zones on-device to automatically place the Ayah, Hadith, or prayer timetable with optimal ink & scrim harmony.

### 4. Complete Offline Worship Suite (292 Adhans • 121 Adhkar • Smart Daily Alarms • Mosque DND)
- **Precision Offline Astronomy & Automatic Travel Location:** Calculates Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha, and Tahajjud locally across **5 authorities** (Egyptian General Authority, Umm al-Qura, MWL, ISNA, Karachi), Shafi'i/Hanafi Asr, high-latitude math, and built-in **Egypt Law 24/2023 Winter/Summer Time**. Parallel Fused/GPS/Network foreground & passive travel detection updates your city and timezone automatically while respecting manual pins.
- **292 Muezzin Adhan Library + Per-Prayer Audio Studio:** Bundled offline classics (Makkah Haram, Fajr Special, Sheikh Raad Al-Kurdi, Sheikh Sabah Fakhri) plus 292 downloadable recordings with automatic CDN fallback, per-prayer volume (`10%–100%`), gradual fade-in, custom phone audio files, automatic Post-Adhan Dua, and customizable Iqamah chimes.
- **121 Vocalized Adhkar & Interactive Tasbih:** 6 authentic Hisn Al-Muslim categories (*Adhan & Mosque*, *Prayer Duas*, *Post-Salah*, *Morning*, *Evening*, *Sleep*) with instant search, favorites, paged tap-to-count reader, milestone double-pulse haptics (`33 / 66 / 99 / 100`), midnight rollover, and customizable Post-Adhan Going-to-Mosque Dua reminders.
- **Independent Jumu'ah Smart Mode, Mosque Auto-Silent & Prayer-Conflict Guard:** Auto-activates Priority DND for daily prayers (`10–60m`) and extended Friday Jumu'ah (`20–90m`) even when weekday silent mode is off; 1-tap daily alarm presets (*Work 7:30 AM*, *Dhuhr Nap*, *Asr Errand*, *Night Review*) automatically warn against overlapping Adhan/Iqamah windows.

---

## System Architecture & Security Hardening • البنية البرمجية والأمان

```mermaid
flowchart TD
    UI["Dual-Native Presentation Layer\nAndroid: Jetpack Compose M3 (Nocturne Solace)\niOS: SwiftUI + WidgetKit + Dynamic Island"]
    VM["State & Coordination\nMainViewModel (@HiltViewModel) • AdhanLibraryController • MainViewModel (iOS)"]
    CORE["Pure Domain & Policy Engines (Unit-Tested)\nPrayerCalculator • CityTimeZoneResolver • AlarmStalenessPolicy\nSmartSnoozePolicy • HardwareMutePolicy • AdhkarCatalog"]
    STORAGE["Direct-Boot Hybrid Persistence\nJetpack DataStore + Device-Protected LocalPrefs (Android)\nApp Group UserDefaults (iOS + WidgetKit)"]
    SYS["OS Scheduling, Audio & Surface Engines\nAlarmClock Scheduler • AlarmForegroundService • SynthesizedTonePlayer\nDndController • WorshipShareCardRenderer • Verified OTA Updater"]

    UI --> VM
    UI --> CORE
    VM --> CORE
    VM --> STORAGE
    VM --> SYS
    SYS --> CORE
    SYS --> STORAGE
```

| Security & Quality Domain | Implementation in Mo Alarm |
| :--- | :--- |
| **Zero Ads, Zero Tracking, Offline-First** | Zero analytics SDKs, zero ad networks, zero cloud accounts. All coordinates, prayer logs, streaks, and Adhkar progress stay strictly on-device. |
| **Hardened In-App OTA Verification** | Enforces official GitHub release host allowlist, `150 MB` cap, `packageName` match, anti-downgrade check, and **SHA-256 signing certificate verification** before invoking install. |
| **Strict Component & Network Isolation** | `usesCleartextTraffic="false"`, `allowBackup="false"`, `exported="false"` on all alarm activities/services/receivers, `FLAG_IMMUTABLE` on all `PendingIntent`s, and strict broadcast action whitelisting. |
| **Automated CI & Modular Guardrails** | Every Kotlin & Swift source file is strictly capped at **`≤ 350` lines** and continuously verified across **210+ unit tests** on automated Linux Android CI and macOS Xcode iOS CI. |

---

## Installation • طريقة التثبيت المجاني (Android & iPhone)

<details open>
<summary><strong>🤖 Android (8.0–15) — Direct One-Tap APK</strong></summary>

1. Download [**`MoAlarm-v1.4.9.apk`**](https://github.com/Mohamedredaaa/mo-alarm/releases/download/v1.4.9/MoAlarm-v1.4.9.apk) directly from GitHub Releases or the [**Official Landing Page**](https://mohamedredaaa.github.io/mo-alarm/).
2. Open the APK file and tap **Install** (allow *"Install unknown apps"* for your browser if prompted; updates install cleanly over older versions without losing data).
3. Follow the built-in 3-step **Alarm Health** setup to grant Notifications, Exact Alarms, Full-Screen Alarm Display, and Unrestricted Battery so Fajr never misses.

</details>

<details>
<summary><strong>🍎 iPhone (iOS 17+) — Free <code>.ipa</code> via Sideloadly / AltStore</strong></summary>

1. Download [**`MoAlarm-iOS-v1.4.9.ipa`**](https://github.com/Mohamedredaaa/mo-alarm/releases/download/v1.4.9/MoAlarm-iOS-v1.4.9.ipa) (compiled automatically by macOS CI).
2. Open [**Sideloadly**](https://sideloadly.io) (Windows / macOS) or [**AltStore / SideStore**](https://altstore.io), connect your iPhone, and drag the `.ipa` file using your free Apple ID.
3. On iPhone, open `Settings → General → VPN & Device Management`, tap **Trust**, and enable `Developer Mode` on iOS 17+.

</details>

---

<div align="center">

**Crafted by [Mohamed Reda Amer](https://github.com/Mohamedredaaa)** • [Official Website](https://mohamedredaaa.github.io/mo-alarm/) • [All Releases](https://github.com/Mohamedredaaa/mo-alarm/releases) • [Contact](mailto:moamer.work@gmail.com)

<sub>Copyright © 2026 Mohamed Reda Amer. All rights reserved. This repository distributes the official free Android APK &amp; iOS IPA releases and landing page for Mo Alarm (see <a href="LICENSE">LICENSE</a>).</sub>

</div>
