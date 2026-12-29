/* Mo Alarm — On-Device Astronomical Prayer & WGS-84 Qibla Engine (Web Port)
   Direct 1:1 port of PrayerCalculator.kt (5 authorities + Tahajjud + high-lat rules)
   and QiblaCalculator.kt (Vincenty WGS-84 inverse geodesic formula). */
(function (global) {
  'use strict';

  const SUNRISE_ALTITUDE_DEG = -0.8333;
  const KAABA_LAT = 21.422487;
  const KAABA_LON = 39.826206;
  const WGS84_A = 6378137.0;
  const WGS84_F = 1.0 / 298.257223563;
  const WGS84_B = (1.0 - WGS84_F) * WGS84_A;
  const EARTH_RADIUS_KM = 6371.0088;

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;

  const METHODS = {
    EGYPTIAN: {
      id: 'EGYPTIAN',
      labelAr: 'الهيئة المصرية العامة',
      labelEn: 'Egyptian General Authority',
      fajrAngle: 19.5,
      ishaAngle: 17.5,
      ishaFixedMinutes: null
    },
    UMM_AL_QURA: {
      id: 'UMM_AL_QURA',
      labelAr: 'أم القرى (مكة)',
      labelEn: 'Umm al-Qura (Makkah)',
      fajrAngle: 18.5,
      ishaAngle: 0,
      ishaFixedMinutes: 90
    },
    MUSLIM_WORLD_LEAGUE: {
      id: 'MUSLIM_WORLD_LEAGUE',
      labelAr: 'رابطة العالم الإسلامي',
      labelEn: 'Muslim World League',
      fajrAngle: 18.0,
      ishaAngle: 17.0,
      ishaFixedMinutes: null
    },
    NORTH_AMERICA: {
      id: 'NORTH_AMERICA',
      labelAr: 'ISNA (أمريكا الشمالية)',
      labelEn: 'ISNA (North America)',
      fajrAngle: 15.0,
      ishaAngle: 15.0,
      ishaFixedMinutes: null
    },
    KARACHI: {
      id: 'KARACHI',
      labelAr: 'جامعة العلوم الإسلامية بكراتشي',
      labelEn: 'Univ. of Islamic Sciences, Karachi',
      fajrAngle: 18.0,
      ishaAngle: 18.0,
      ishaFixedMinutes: null
    }
  };

  const CITIES = [
    { id: 'cairo', nameAr: 'القاهرة', nameEn: 'Cairo', countryAr: 'مصر', countryEn: 'Egypt', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', method: 'EGYPTIAN' },
    { id: 'alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria', countryAr: 'مصر', countryEn: 'Egypt', lat: 31.2001, lon: 29.9187, tz: 'Africa/Cairo', method: 'EGYPTIAN' },
    { id: 'mansoura', nameAr: 'المنصورة', nameEn: 'Mansoura', countryAr: 'مصر', countryEn: 'Egypt', lat: 31.0409, lon: 31.3785, tz: 'Africa/Cairo', method: 'EGYPTIAN' },
    { id: 'makkah', nameAr: 'مكة المكرمة', nameEn: 'Makkah', countryAr: 'السعودية', countryEn: 'Saudi Arabia', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh', method: 'UMM_AL_QURA' },
    { id: 'madinah', nameAr: 'المدينة المنورة', nameEn: 'Madinah', countryAr: 'السعودية', countryEn: 'Saudi Arabia', lat: 24.4672, lon: 39.6112, tz: 'Asia/Riyadh', method: 'UMM_AL_QURA' },
    { id: 'riyadh', nameAr: 'الرياض', nameEn: 'Riyadh', countryAr: 'السعودية', countryEn: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh', method: 'UMM_AL_QURA' },
    { id: 'dubai', nameAr: 'دبي', nameEn: 'Dubai', countryAr: 'الإمارات', countryEn: 'UAE', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai', method: 'UMM_AL_QURA' },
    { id: 'kuwait', nameAr: 'الكويت', nameEn: 'Kuwait City', countryAr: 'الكويت', countryEn: 'Kuwait', lat: 29.3759, lon: 47.9774, tz: 'Asia/Kuwait', method: 'UMM_AL_QURA' },
    { id: 'doha', nameAr: 'الدوحة', nameEn: 'Doha', countryAr: 'قطر', countryEn: 'Qatar', lat: 25.2854, lon: 51.5310, tz: 'Asia/Qatar', method: 'UMM_AL_QURA' },
    { id: 'amman', nameAr: 'عمّان', nameEn: 'Amman', countryAr: 'الأردن', countryEn: 'Jordan', lat: 31.9454, lon: 35.9284, tz: 'Asia/Amman', method: 'EGYPTIAN' },
    { id: 'casablanca', nameAr: 'الدار البيضاء', nameEn: 'Casablanca', countryAr: 'المغرب', countryEn: 'Morocco', lat: 33.5731, lon: -7.5898, tz: 'Africa/Casablanca', method: 'MUSLIM_WORLD_LEAGUE' },
    { id: 'istanbul', nameAr: 'إسطنبول', nameEn: 'Istanbul', countryAr: 'تركيا', countryEn: 'Turkey', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul', method: 'MUSLIM_WORLD_LEAGUE' },
    { id: 'karachi', nameAr: 'كراتشي', nameEn: 'Karachi', countryAr: 'باكستان', countryEn: 'Pakistan', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi', method: 'KARACHI' },
    { id: 'jakarta', nameAr: 'جاكرتا', nameEn: 'Jakarta', countryAr: 'إندونيسيا', countryEn: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta', method: 'MUSLIM_WORLD_LEAGUE' },
    { id: 'london', nameAr: 'لندن', nameEn: 'London', countryAr: 'بريطانيا', countryEn: 'UK', lat: 51.5072, lon: -0.1276, tz: 'Europe/London', method: 'MUSLIM_WORLD_LEAGUE' },
    { id: 'paris', nameAr: 'باريس', nameEn: 'Paris', countryAr: 'فرنسا', countryEn: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', method: 'MUSLIM_WORLD_LEAGUE' },
    { id: 'berlin', nameAr: 'برلين', nameEn: 'Berlin', countryAr: 'ألمانيا', countryEn: 'Germany', lat: 52.5200, lon: 13.4050, tz: 'Europe/Berlin', method: 'MUSLIM_WORLD_LEAGUE' },
    { id: 'newyork', nameAr: 'نيويورك', nameEn: 'New York', countryAr: 'أمريكا', countryEn: 'USA', lat: 40.7128, lon: -74.0060, tz: 'America/New_York', method: 'NORTH_AMERICA' },
    { id: 'toronto', nameAr: 'تورونتو', nameEn: 'Toronto', countryAr: 'كندا', countryEn: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto', method: 'NORTH_AMERICA' },
    { id: 'losangeles', nameAr: 'لوس أنجلوس', nameEn: 'Los Angeles', countryAr: 'أمريكا', countryEn: 'USA', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles', method: 'NORTH_AMERICA' }
  ];

  // Timezone-to-city auto-seed map so visitors immediately see realistic local times on first paint
  const TZ_MAP = {
    'Africa/Cairo': 'cairo',
    'Asia/Riyadh': 'riyadh',
    'Asia/Dubai': 'dubai',
    'Asia/Muscat': 'dubai',
    'Asia/Kuwait': 'kuwait',
    'Asia/Qatar': 'doha',
    'Asia/Bahrain': 'doha',
    'Asia/Amman': 'amman',
    'Asia/Beirut': 'amman',
    'Asia/Damascus': 'amman',
    'Asia/Jerusalem': 'amman',
    'Asia/Gaza': 'cairo',
    'Asia/Hebron': 'amman',
    'Africa/Tripoli': 'cairo',
    'Africa/Khartoum': 'cairo',
    'Africa/Casablanca': 'casablanca',
    'Africa/Algiers': 'casablanca',
    'Africa/Tunis': 'casablanca',
    'Europe/Istanbul': 'istanbul',
    'Asia/Istanbul': 'istanbul',
    'Asia/Karachi': 'karachi',
    'Asia/Jakarta': 'jakarta',
    'Asia/Kuala_Lumpur': 'jakarta',
    'Europe/London': 'london',
    'Europe/Dublin': 'london',
    'Europe/Paris': 'paris',
    'Europe/Brussels': 'paris',
    'Europe/Madrid': 'paris',
    'Europe/Amsterdam': 'berlin',
    'Europe/Berlin': 'berlin',
    'Europe/Rome': 'berlin',
    'Europe/Zurich': 'berlin',
    'Europe/Vienna': 'berlin',
    'America/New_York': 'newyork',
    'America/Detroit': 'newyork',
    'America/Toronto': 'toronto',
    'America/Montreal': 'toronto',
    'America/Chicago': 'newyork',
    'America/Los_Angeles': 'losangeles',
    'America/Vancouver': 'losangeles'
  };

  function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
  }

  function julianDay(year, month, day) {
    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
  }

  function sunCoordinates(jd) {
    const d = jd - 2451545.0;
    const g = normalizeAngle(357.529 + 0.98560028 * d);
    const q = normalizeAngle(280.459 + 0.98564736 * d);
    const gRad = g * DEG2RAD;
    const l = normalizeAngle(q + 1.915 * Math.sin(gRad) + 0.020 * Math.sin(2 * gRad));
    const lRad = l * DEG2RAD;
    const e = 23.439 - 0.00000036 * d;
    const eRad = e * DEG2RAD;

    const raHours = (Math.atan2(Math.cos(eRad) * Math.sin(lRad), Math.cos(lRad)) * RAD2DEG) / 15.0;
    const raNorm = ((raHours % 24) + 24) % 24;
    const decDeg = Math.asin(Math.sin(eRad) * Math.sin(lRad)) * RAD2DEG;

    let eqTimeHours = (q / 15.0) - raNorm;
    if (eqTimeHours > 12) eqTimeHours -= 24;
    if (eqTimeHours < -12) eqTimeHours += 24;
    return { declinationDeg: decDeg, eqTimeMinutes: eqTimeHours * 60.0 };
  }

  function hourAngleHours(latDeg, decDeg, altDeg) {
    const latRad = latDeg * DEG2RAD;
    const decRad = decDeg * DEG2RAD;
    const altRad = altDeg * DEG2RAD;
    const cosH = (Math.sin(altRad) - Math.sin(latRad) * Math.sin(decRad)) / (Math.cos(latRad) * Math.cos(decRad));
    if (Number.isNaN(cosH) || cosH < -1 || cosH > 1) return null;
    return (Math.acos(cosH) * RAD2DEG) / 15.0;
  }

  /**
   * Computes exact UTC offset in minutes for an IANA timezone on a specific calendar date.
   */
  function getTimeZoneOffsetMinutes(timeZone, year, month, day) {
    try {
      const utcNoon = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(utcNoon);
      const map = {};
      parts.forEach((p) => { map[p.type] = Number(p.value); });
      const tzAsUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour, map.minute, map.second);
      return Math.round((tzAsUtc - utcNoon.getTime()) / 60000);
    } catch (_) {
      return -new Date(year, month - 1, day, 12, 0, 0).getTimezoneOffset();
    }
  }

  function getLocalYMD(date, timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(date);
      const m = {};
      parts.forEach((p) => { m[p.type] = Number(p.value); });
      return { year: m.year, month: m.month, day: m.day };
    } catch (_) {
      return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
    }
  }

  function shiftYMD(ymd, deltaDays) {
    const dt = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + deltaDays));
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
  }

  function calculateSchedule(location, ymd, options) {
    const safeLat = Math.max(-89.9, Math.min(89.9, Number(location.lat) || 30.0444));
    const safeLon = Math.max(-180, Math.min(180, Number(location.lon) || 31.2357));
    const tz = location.tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
    const method = METHODS[(options && options.methodId) || location.method || 'EGYPTIAN'] || METHODS.EGYPTIAN;
    const asrShadowFactor = (options && options.asrHanafi) ? 2 : 1;

    const tzOffsetMin = getTimeZoneOffsetMinutes(tz, ymd.year, ymd.month, ymd.day);
    const tzOffsetHours = tzOffsetMin / 60.0;
    const dayStartMs = Date.UTC(ymd.year, ymd.month - 1, ymd.day, 0, 0, 0) - tzOffsetMin * 60000;

    const jd = julianDay(ymd.year, ymd.month, ymd.day) - safeLon / (15.0 * 24.0);
    const { declinationDeg, eqTimeMinutes } = sunCoordinates(jd);

    const transitHours = 12.0 + tzOffsetHours - (safeLon / 15.0) - (eqTimeMinutes / 60.0);
    const dhuhrHours = transitHours + (1.0 / 60.0);

    const sunriseDiff = hourAngleHours(safeLat, declinationDeg, SUNRISE_ALTITUDE_DEG) ?? 6.0;
    const sunriseHours = transitHours - sunriseDiff;
    const maghribHours = transitHours + sunriseDiff;
    const nightDuration = (24.0 - maghribHours) + sunriseHours;

    // Fajr with Angle-Based high-latitude guard (matching PrayerCalculator.kt)
    const fajrFromNoon = hourAngleHours(safeLat, declinationDeg, -method.fajrAngle);
    const fajrFromSunriseRaw = fajrFromNoon !== null ? Math.max(0.5, fajrFromNoon - sunriseDiff) : null;
    const maxFajrPortion = Math.max(0.1, Math.min(0.5, method.fajrAngle / 60.0)) * nightDuration;
    const fajrBeforeSunrise = (fajrFromSunriseRaw === null || fajrFromSunriseRaw > maxFajrPortion)
      ? maxFajrPortion
      : fajrFromSunriseRaw;
    const fajrHours = sunriseHours - fajrBeforeSunrise;

    // Tahajjud: Last Third of Night (Maghrib -> Fajr)
    const nightMaghribToFajr = (24.0 - maghribHours) + fajrHours;
    const tahajjudHours = fajrHours - (nightMaghribToFajr / 3.0);

    // Asr
    const latRad = safeLat * DEG2RAD;
    const decRad = declinationDeg * DEG2RAD;
    const cotAngle = asrShadowFactor + Math.tan(Math.abs(latRad - decRad));
    const asrAltDeg = Math.atan(1.0 / cotAngle) * RAD2DEG;
    const asrDiff = hourAngleHours(safeLat, declinationDeg, asrAltDeg) ?? 3.2;
    const asrHours = transitHours + asrDiff;

    // Isha
    let ishaHours;
    if (method.ishaFixedMinutes !== null) {
      ishaHours = maghribHours + (method.ishaFixedMinutes / 60.0);
    } else {
      const ishaFromNoon = hourAngleHours(safeLat, declinationDeg, -method.ishaAngle);
      const ishaAfterMaghribRaw = ishaFromNoon !== null ? Math.max(0.5, ishaFromNoon - sunriseDiff) : null;
      const maxIshaPortion = Math.max(0.1, Math.min(0.5, method.ishaAngle / 60.0)) * nightDuration;
      const ishaAfterMaghrib = (ishaAfterMaghribRaw === null || ishaAfterMaghribRaw > maxIshaPortion)
        ? maxIshaPortion
        : ishaAfterMaghribRaw;
      ishaHours = maghribHours + ishaAfterMaghrib;
    }

    const toMs = (h) => dayStartMs + Math.round(h * 3600) * 1000;
    return {
      ymd,
      tz,
      times: {
        TAHAJJUD: toMs(tahajjudHours),
        FAJR: toMs(fajrHours),
        SUNRISE: toMs(sunriseHours),
        DHUHR: toMs(dhuhrHours),
        ASR: toMs(asrHours),
        MAGHRIB: toMs(maghribHours),
        ISHA: toMs(ishaHours)
      }
    };
  }

  function findNextPrayer(location, nowMs, options) {
    const tz = location.tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
    const todayYmd = getLocalYMD(new Date(nowMs), tz);
    const effectiveNow = nowMs + 2000;

    const yesterdaySchedule = calculateSchedule(location, shiftYMD(todayYmd, -1), options);
    if (yesterdaySchedule.times.ISHA > effectiveNow) {
      return {
        prayer: 'ISHA',
        targetMs: yesterdaySchedule.times.ISHA,
        remainingSeconds: Math.max(1, Math.floor((yesterdaySchedule.times.ISHA - nowMs) / 1000)),
        todaySchedule: calculateSchedule(location, todayYmd, options)
      };
    }

    const todaySchedule = calculateSchedule(location, todayYmd, options);
    const obligatory = ['FAJR', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA'];
    for (let i = 0; i < obligatory.length; i++) {
      const p = obligatory[i];
      if (todaySchedule.times[p] > effectiveNow) {
        return {
          prayer: p,
          targetMs: todaySchedule.times[p],
          remainingSeconds: Math.max(1, Math.floor((todaySchedule.times[p] - nowMs) / 1000)),
          todaySchedule
        };
      }
    }

    const tomorrowSchedule = calculateSchedule(location, shiftYMD(todayYmd, 1), options);
    return {
      prayer: 'FAJR',
      isTomorrow: true,
      targetMs: tomorrowSchedule.times.FAJR,
      remainingSeconds: Math.max(1, Math.floor((tomorrowSchedule.times.FAJR - nowMs) / 1000)),
      todaySchedule
    };
  }

  /* ==================== WGS-84 VINCENTY QIBLA CALCULATOR ==================== */
  function calculateQibla(lat1Deg, lon1Deg) {
    if (Math.abs(lat1Deg - KAABA_LAT) < 1e-5 && Math.abs(lon1Deg - KAABA_LON) < 1e-5) {
      return { bearing: 0, distanceKm: 0, cardinal: 'N' };
    }

    const phi1 = lat1Deg * DEG2RAD;
    const phi2 = KAABA_LAT * DEG2RAD;
    const L = (KAABA_LON - lon1Deg) * DEG2RAD;
    const u1 = Math.atan((1 - WGS84_F) * Math.tan(phi1));
    const u2 = Math.atan((1 - WGS84_F) * Math.tan(phi2));
    const sinU1 = Math.sin(u1), cosU1 = Math.cos(u1);
    const sinU2 = Math.sin(u2), cosU2 = Math.cos(u2);

    let lambda = L;
    let sinSigma = 0, cosSigma = 0, sigma = 0, cosSqAlpha = 0, cos2SigmaM = 0;
    let sinLambda = 0, cosLambda = 0;
    let iter = 40;

    do {
      sinLambda = Math.sin(lambda);
      cosLambda = Math.cos(lambda);
      const t1 = cosU2 * sinLambda;
      const t2 = cosU1 * sinU2 - sinU1 * cosU2 * cosLambda;
      sinSigma = Math.sqrt(t1 * t1 + t2 * t2);
      if (sinSigma === 0) return { bearing: 0, distanceKm: 0, cardinal: 'N' };
      cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
      sigma = Math.atan2(sinSigma, cosSigma);
      const sinAlpha = (cosU1 * cosU2 * sinLambda) / sinSigma;
      cosSqAlpha = 1 - sinAlpha * sinAlpha;
      cos2SigmaM = cosSqAlpha !== 0 ? (cosSigma - (2 * sinU1 * sinU2) / cosSqAlpha) : 0;
      const C = (WGS84_F / 16) * cosSqAlpha * (4 + WGS84_F * (4 - 3 * cosSqAlpha));
      const prev = lambda;
      lambda = L + (1 - C) * WGS84_F * sinAlpha * (
        sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM))
      );
      if (Math.abs(lambda - prev) <= 1e-12) break;
    } while (--iter > 0);

    let bearing;
    let distanceKm;
    if (iter === 0) {
      const y = Math.sin(L);
      const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(L);
      bearing = normalizeAngle(Math.atan2(y, x) * RAD2DEG);
      const dLat = (KAABA_LAT - lat1Deg) * DEG2RAD;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(L / 2) ** 2;
      distanceKm = Math.round(EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    } else {
      const uSq = (cosSqAlpha * (WGS84_A * WGS84_A - WGS84_B * WGS84_B)) / (WGS84_B * WGS84_B);
      const bigA = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
      const bigB = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
      const dSigma = bigB * sinSigma * (
        cos2SigmaM + (bigB / 4) * (
          cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
          (bigB / 6) * cos2SigmaM * (-3 + 4 * sinSigma * sinSigma) * (-3 + 4 * cos2SigmaM * cos2SigmaM)
        )
      );
      distanceKm = Math.round((WGS84_B * bigA * (sigma - dSigma)) / 1000);
      const fwdAz = Math.atan2(cosU2 * sinLambda, cosU1 * sinU2 - sinU1 * cosU2 * cosLambda);
      bearing = normalizeAngle(fwdAz * RAD2DEG);
    }

    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const cardinal = dirs[Math.floor((bearing / 22.5) + 0.5) % 16];
    return { bearing, distanceKm, cardinal };
  }

  function detectDefaultCity() {
    let tz = 'Africa/Cairo';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
    } catch (_) {}
    const mappedId = TZ_MAP[tz];
    if (mappedId) {
      const found = CITIES.find((c) => c.id === mappedId);
      if (found) return Object.assign({}, found, { tz });
    }
    // Nearest city by timezone longitude estimate if visitor is outside TZ_MAP
    const offsetHours = -new Date().getTimezoneOffset() / 60;
    const estLon = offsetHours * 15;
    let best = CITIES[0];
    let bestDist = Infinity;
    CITIES.forEach((c) => {
      const d = Math.abs(c.lon - estLon);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    });
    return Object.assign({}, best, { tz });
  }

  function findNearestCity(lat, lon) {
    let best = CITIES[0];
    let bestDist = Infinity;
    CITIES.forEach((c) => {
      const d = Math.hypot(c.lat - lat, c.lon - lon);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    });
    return { city: best, degDist: bestDist };
  }

  function formatTime(ms, timeZone, isAr) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(new Date(ms));
    } catch (_) {
      const d = new Date(ms);
      const h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      const suf = h >= 12 ? (isAr ? 'م' : 'PM') : (isAr ? 'ص' : 'AM');
      return `${String(h % 12 || 12).padStart(2, '0')}:${m} ${suf}`;
    }
  }

  function formatStatusClock(date, timeZone) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(date);
    } catch (_) {
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
  }

  function formatHijriDate(date, timeZone, isAr) {
    try {
      return new Intl.DateTimeFormat(isAr ? 'ar-SA-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura', {
        timeZone,
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
    } catch (_) {
      return isAr ? 'التقويم الهجري' : 'Hijri Calendar';
    }
  }

  function formatCountdown(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${sec}`;
  }

  function formatCoords(lat, lon) {
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}°${ns}, ${Math.abs(lon).toFixed(4)}°${ew}`;
  }

  global.MoAlarmEngine = {
    METHODS,
    CITIES,
    calculateSchedule,
    findNextPrayer,
    calculateQibla,
    detectDefaultCity,
    findNearestCity,
    formatTime,
    formatStatusClock,
    formatHijriDate,
    formatCountdown,
    formatCoords
  };
})(window);
