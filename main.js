/* ── SCROLL REVEAL ── */
const revEls = document.querySelectorAll('.reveal');
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revObs.unobserve(e.target); } });
}, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
revEls.forEach(el => revObs.observe(el));

/* ── NAV SHADOW ── */
window.addEventListener('scroll', () => {
  document.getElementById('mainNav').style.boxShadow =
    window.scrollY > 20 ? '0 4px 32px rgba(4,57,39,0.08)' : 'none';
});

/* ── MOBILE DRAWER ── */
function toggleDrawer() {
  const drawer = document.getElementById('mobileDrawer');
  const burger = document.getElementById('hamburger');
  const isOpen = drawer.classList.contains('open');
  drawer.classList.toggle('open');
  burger.classList.toggle('open');
  document.body.style.overflow = isOpen ? '' : 'hidden';
}
// Close drawer on ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('mobileDrawer').classList.contains('open')) {
    toggleDrawer();
  }
});

/* ── REAL BILINGUAL LANGUAGE SWITCHER (EN / AR) ── */
let _activePortalView = 'calendar';
let _activeBlogCategory = 'all';
let _currentArticleSlug = null;

function setLang(lang) {
  const safeLang = lang === 'ar' ? 'ar' : 'en';
  window._QAA_LANG = safeLang;
  try { localStorage.setItem('qaa_landing_lang', safeLang); } catch (_) {}

  document.documentElement.lang = safeLang;
  document.documentElement.dir  = safeLang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('.lang-btn').forEach(b => {
    const bLang = b.dataset.lang || (b.textContent.trim().toLowerCase().startsWith('en') ? 'en' : 'ar');
    b.classList.toggle('active', bLang === safeLang);
  });

  const dict = (window._QAA_I18N && window._QAA_I18N[safeLang]) || {};
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (k && dict[k] !== undefined) el.textContent = dict[k];
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const k = el.getAttribute('data-i18n-html');
    if (k && dict[k] !== undefined) el.innerHTML = dict[k];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (k && dict[k] !== undefined) el.setAttribute('placeholder', dict[k]);
  });

  // Update all 9 Journal cards in the active language
  const articles = window._QAA_ARTICLES || {};
  const readMoreTxt = dict['blog.read_more'] || (safeLang === 'ar' ? 'اقرأ المقال كاملًا' : 'Read full article');
  document.querySelectorAll('[data-article-id]').forEach(card => {
    const id = card.getAttribute('data-article-id');
    const pack = articles[id] && articles[id][safeLang];
    if (!pack) return;
    const tagEl = card.querySelector('.blog-tag');
    const metaEl = card.querySelector('.blog-meta');
    const titleEl = card.querySelector('h3');
    const pEl = card.querySelector('p');
    const rmEl = card.querySelector('.brm-label');
    if (tagEl) tagEl.textContent = pack.tag;
    if (metaEl) metaEl.textContent = pack.shortMeta || pack.meta;
    if (titleEl) titleEl.textContent = pack.title;
    if (pEl) pEl.textContent = pack.excerpt;
    if (rmEl) rmEl.textContent = readMoreTxt;
  });

  // Refresh Student Portal Showcase caption in active language
  _renderPortalCaption(_activePortalView);

  // Refresh Interactive Architectural Widgets in active language
  if (typeof renderHeroTrack === 'function') renderHeroTrack(_activeHeroTrack);
  if (typeof selectRoadmapStage === 'function') selectRoadmapStage(_activeRoadmapStage);
  if (typeof selectReachHub === 'function') selectReachHub(_activeReachHub);
  if (typeof updateFamilyCalculator === 'function') updateFamilyCalculator();
  if (typeof syncEnrolLanguage === 'function') syncEnrolLanguage();

  // If an article modal is open right now, re-render it live in the new language!
  const modal = document.getElementById('articleModal');
  if (modal && modal.classList.contains('open') && _currentArticleSlug) {
    openArticle(_currentArticleSlug);
  }
}

/* ── PRICING TOGGLE & AUTO-SELECT INTO PLACEMENT ── */
let activePricingSession = '60';
function setPricing(session, btn) {
  activePricingSession = session;
  document.querySelectorAll('.tog-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.path-select').forEach(sel => {
    sel.style.display = sel.dataset.session === session ? 'block' : 'none';
  });
}

function selectPathwayAndScroll(pathNum) {
  const activeSelect = document.querySelector(`.path-select[data-path="${pathNum}"][data-session="${activePricingSession}"]`);
  const chosenPlan = activeSelect ? activeSelect.value : '';
  if (typeof setEnrolIntent === 'function') setEnrolIntent('enrol');
  const durSel = document.getElementById('f_session_duration');
  const planSel = document.getElementById('f_plan');
  if (durSel) {
    durSel.value = activePricingSession;
    syncSessionToPlans(activePricingSession);
    markField(durSel, true);
  }
  if (planSel && chosenPlan) {
    planSel.value = chosenPlan;
    markField(planSel, true);
  }
  // Open Optional Extras briefly so the parent sees their chosen plan pre-selected
  const extrasBody = document.getElementById('enrolExtrasBody');
  if (extrasBody && extrasBody.style.display === 'none' && typeof toggleEnrolExtras === 'function') {
    toggleEnrolExtras();
  }
  const el = document.getElementById('placement');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── JUZ TRACKER STATE (SLIDER IN OPTIONAL EXTRAS, BACKWARD-COMPAT WITH LEGACY JUZ GRID) ── */
let selectedJuz = -1; // -1 = not specified
function onJuzRangeChange(val) {
  const n = parseInt(val, 10);
  selectedJuz = isNaN(n) ? -1 : n;
  const badge = document.getElementById('juzRangeBadge');
  const isAr = window._QAA_LANG === 'ar';
  if (badge) {
    if (selectedJuz < 0) {
      badge.textContent = isAr ? 'غير محدد' : 'Not specified';
    } else if (selectedJuz === 0) {
      badge.textContent = isAr ? '0 جزء (مبتدئ / نور البيان)' : '0 Juz (Beginner / Qa\'ida)';
    } else if (selectedJuz === 30) {
      badge.textContent = isAr ? '30 جزء (حافظ كامل)' : '30 Juz (Complete Hafiz)';
    } else {
      badge.textContent = isAr ? `${selectedJuz} جزء` : `${selectedJuz} Juz`;
    }
  }
}

/* ══════════════════════════════════════
   VALIDATION & SECURITY SANITIZATION HELPERS
══════════════════════════════════════ */
function showErr(id, msg) {
  const el = document.getElementById(id) || document.getElementById('enrolError');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'flex';
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function clearErr(id) {
  const el = document.getElementById(id) || document.getElementById('enrolError');
  if (el) el.style.display = 'none';
}

function markField(el, valid) {
  if (!el) return;
  el.classList.toggle('field-valid', valid);
  el.classList.toggle('field-invalid', !valid);
}

const _CODE_INJECTION_RE = /(<\s*\/?\s*(script|iframe|svg|object|embed|style|img|link|meta)|javascript:|vbscript:|data:text\/html|on(error|load|click|mouseover)\s*=|<\?php|<!doctype|\b(union\s+select|drop\s+table|insert\s+into)\b|https?:\/\/)/i;
const _KEYSMASH_RE = /^(asdf|qwer|zxcv|hjkl|yuio|bnm|fghj|dfgh|jkl|tyui|ghjk|wert|sdfg|xcvb|ضصث|صثق|ثقف|قفع|شسي|سيب|يبل|بلت|لتن|تنم|ئءؤ|ؤرلا)+$/i;

function _hasCodeOrLink(val) {
  return _CODE_INJECTION_RE.test(String(val || ''));
}

function _isGibberishWord(word) {
  const clean = String(word || '').replace(/[-'.\u0640\u064B-\u065F]/g, '');
  if (!clean) return true;
  // Block 3+ identical consecutive chars (e.g. ييي, aaa, ببب)
  if (/(.)\1\1/u.test(clean)) return true;
  // Block mixed Arabic + Latin inside the exact same word (e.g. يبdfdf)
  const hasArabic = /[\u0600-\u06FF]/.test(clean);
  const hasLatin  = /[A-Za-z]/.test(clean);
  if (hasArabic && hasLatin) return true;
  // Block keyboard-smash patterns
  if (_KEYSMASH_RE.test(clean)) return true;
  // Block words >= 3 chars made of only 1 or 2 repeated unique chars (e.g. ييبب, اابب, abab)
  const uniqueChars = new Set([...clean.toLowerCase()]);
  if (clean.length >= 3 && uniqueChars.size <= 2) {
    // Allow rare legitimate short words like "Alaa", "Ezz", "أمل" (3 unique), "علي" (3 unique)
    // Only 2 unique chars in >= 4 letters (ييبب, abab, baba) or 1 unique char in >= 2 letters (بب, aa) is gibberish
    if (uniqueChars.size === 1 && clean.length >= 2) return true;
    if (uniqueChars.size === 2 && clean.length >= 4 && !/^(alaa|baba|mama|nana|tala|lala|sara|hana|maha|nada|rara|آلاء)$/i.test(clean)) return true;
  }
  return false;
}

function checkFullName(el) {
  if (!el) return false;
  const val = el.value.trim().replace(/\s+/g, ' ');
  if (val.length < 5 || val.length > 100) return false;
  if (_hasCodeOrLink(val)) return false;
  // Only human letters (Arabic / Latin / Unicode), spaces, hyphen, apostrophe, dot (no digits or code symbols)
  if (!/^[\p{L}\s'.-]+$/u.test(val)) return false;
  const words = val.split(' ').filter(w => w.replace(/[^a-zA-Z\p{L}]/gu, '').length >= 2);
  if (words.length < 2) return false; // Must enter First + Last name
  if (words.some(_isGibberishWord)) return false;
  return true;
}

function checkGoals(el) {
  if (!el) return false;
  const val = el.value.trim().replace(/\s+/g, ' ');
  if (val.length < 10 || val.length > 2000) return false;
  if (_hasCodeOrLink(val)) return false;
  if (/(.)\1\1\1/u.test(val)) return false;
  const words = val.split(' ').filter(w => /[\p{L}]{2,}/u.test(w));
  if (words.length < 2) return false;
  const validWords = words.filter(w => !_isGibberishWord(w));
  if (validWords.length < 2) return false;
  return true;
}

function checkProfession(el) {
  if (!el) return false;
  const val = el.value.trim().replace(/\s+/g, ' ');
  if (val.length < 3 || val.length > 100) return false;
  if (_hasCodeOrLink(val)) return false;
  if (!/^[\p{L}\s/&'.-]+$/u.test(val)) return false;
  const words = val.split(/[\s/&]+/).filter(Boolean);
  if (words.length === 0) return false;
  if (words.some(_isGibberishWord)) return false;
  // Require at least 3 distinct letters across the whole profession entry (blocks يلب/ييبب-style smash)
  const lettersOnly = val.replace(/[^\p{L}]/gu, '').toLowerCase();
  if (lettersOnly.length < 3 || new Set([...lettersOnly]).size < 3) return false;
  return true;
}

function checkCity(el) {
  if (!el) return false;
  const val = el.value.trim().replace(/\s+/g, ' ');
  if (val.length < 2 || val.length > 80) return false;
  if (_hasCodeOrLink(val)) return false;
  if (!/^[\p{L}\s'.-]+$/u.test(val)) return false;
  const words = val.split(' ').filter(Boolean);
  if (words.some(_isGibberishWord)) return false;
  return true;
}

function checkLongText(el, minChars = 15, minWords = 3) {
  if (!el) return false;
  const val = el.value.trim().replace(/\s+/g, ' ');
  if (val.length < minChars || val.length > 2000) return false;
  if (_hasCodeOrLink(val)) return false;
  if (/(.)\1\1\1/u.test(val)) return false;
  const words = val.split(' ').filter(w => /[\p{L}]{2,}/u.test(w) && !_isGibberishWord(w));
  return words.length >= minWords;
}

function checkInput(el) { return el && el.value.trim() !== '' && !_hasCodeOrLink(el.value); }
function checkSelect(el) { return el && el.value !== ''; }
function checkEmail(el) { return el && /^[^\s@<>]{1,64}@[^\s@<>]{2,255}\.[^\s@<>]{2,}$/.test(el.value.trim()); }
function checkAge(el) { const v = parseInt(el.value, 10); return !isNaN(v) && v >= 4 && v <= 100; }
function checkPhone(el) {
  if (!el) return false;
  const raw = el.value.trim();
  if (!/^[+\d\s().-]+$/.test(raw)) return false;
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return false;
  // Reject all identical digits (e.g. 00000000 or 11111111)
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

/* ════════════════════════════════════════════════════════════════════════
   CONTENT DISARM & RECONSTRUCTION (CDR) + MAGIC-BYTE FILE SECURITY ENGINE
   Prevents disguised executables, scripts, SVG XSS, and polyglot payloads
   ════════════════════════════════════════════════════════════════════════ */
async function _readHeaderBytes(file, len = 64) {
  const slice = file.slice(0, Math.min(len, file.size));
  const buf = await slice.arrayBuffer();
  return new Uint8Array(buf);
}

function _containsDangerousHeader(bytes) {
  if (!bytes || bytes.length < 2) return true;
  // Windows PE executable (MZ), Linux ELF (\x7FELF), Shell script (#!), ZIP/JAR/Office (PK\x03\x04)
  if (bytes[0] === 0x4D && bytes[1] === 0x5A) return true;
  if (bytes[0] === 0x7F && bytes[1] === 0x45 && bytes[2] === 0x4C && bytes[3] === 0x46) return true;
  if (bytes[0] === 0x23 && bytes[1] === 0x21) return true;
  if (bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04) return true;
  // Text-based script / HTML / SVG / PHP signatures
  let ascii = '';
  for (let i = 0; i < bytes.length; i++) ascii += String.fromCharCode(bytes[i]);
  if (/(<!doctype|<html|<svg|<script|<\?php|javascript:)/i.test(ascii)) return true;
  return false;
}

async function _verifyAudioFileSafe(file) {
  const ALLOWED_AUDIO = ['mp3', 'wav', 'm4a', 'webm', 'ogg', 'aac'];
  const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_AUDIO.includes(ext)) {
    return { ok: false, reason: 'Unsupported audio format. Allowed: MP3, WAV, M4A, WEBM, OGG, AAC.' };
  }
  if (file.size < 128 || file.size > MAX_AUDIO_BYTES) {
    return { ok: false, reason: 'Audio file must be between 1 KB and 15 MB.' };
  }
  const b = await _readHeaderBytes(file, 64);
  if (_containsDangerousHeader(b)) {
    return { ok: false, reason: 'File rejected by security scanner: invalid or unsafe audio file header.' };
  }
  const isID3  = b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33; // MP3 ID3
  const isMp3  = b[0] === 0xFF && (b[1] & 0xE0) === 0xE0;         // MP3 / AAC ADTS sync
  const isWav  = b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x41 && b[10] === 0x56 && b[11] === 0x45;
  const isOgg  = b[0] === 0x4F && b[1] === 0x67 && b[2] === 0x67 && b[3] === 0x53;
  const isWebm = b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3;
  const isMp4  = b.length >= 8 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70; // ftyp (m4a/mp4)
  if (!(isID3 || isMp3 || isWav || isOgg || isWebm || isMp4)) {
    return { ok: false, reason: 'Audio signature could not be verified. Please upload a genuine MP3, WAV, M4A, WEBM, OGG, or AAC recording.' };
  }
  return { ok: true };
}

async function _verifyAndSanitizePhoto(file) {
  const ALLOWED_IMAGE = ['jpg', 'jpeg', 'png', 'webp'];
  const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_IMAGE.includes(ext)) {
    return { ok: false, reason: 'Unsupported photo format. Allowed: JPG, JPEG, PNG, or WEBP only (SVG/scripts blocked).' };
  }
  if (file.size < 128 || file.size > MAX_PHOTO_BYTES) {
    return { ok: false, reason: 'Photo file must be under 5 MB.' };
  }
  const b = await _readHeaderBytes(file, 64);
  if (_containsDangerousHeader(b)) {
    return { ok: false, reason: 'Image rejected by security scanner: unsafe or disguised file content.' };
  }
  const isJpeg = b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF;
  const isPng  = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47;
  const isWebp = b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
  if (!(isJpeg || isPng || isWebp)) {
    return { ok: false, reason: 'Photo signature mismatch — file does not appear to be a genuine JPG, PNG, or WEBP image.' };
  }

  // Content Disarm & Reconstruction (CDR): Decode pixels and re-encode via clean <canvas>
  // Strips 100% of EXIF, GPS, comments, steganographic scripts, and polyglot trailing payloads!
  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Invalid image pixels'));
        el.src = objectUrl;
      });
      const maxDim = 1200;
      let w = img.naturalWidth || img.width;
      let h = img.naturalHeight || img.height;
      if (!w || !h || w < 16 || h < 16) {
        return { ok: false, reason: 'Image dimensions are too small or corrupted.' };
      }
      if (w > maxDim || h > maxDim) {
        const scale = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const cleanBlob = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Re-encode failed'))), 'image/jpeg', 0.88);
      });
      return { ok: true, cleanBlob, safeExt: 'jpg', contentType: 'image/jpeg' };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch (_) {
    return { ok: false, reason: 'Could not verify image pixels. Please choose a valid, uncorrupted photo.' };
  }
}

/* ══════════════════════════════════════════════════
   SESSION DURATION → PLAN SYNC
══════════════════════════════════════════════════ */
const PLANS = {
  '60': [
    { value: 'foundation-60-1', label: 'Foundation Path — 1 session/week · $52/mo ($13.00/session)' },
    { value: 'foundation-60-2', label: 'Foundation Path — 2 sessions/week · $96/mo ($12.00/session)' },
    { value: 'fluency-60-3',    label: 'Fluency Path — 3 sessions/week · $126/mo ($10.50/session)' },
    { value: 'fluency-60-4',    label: 'Fluency Path — 4 sessions/week · $152/mo ($9.50/session)' },
    { value: 'fluency-60-5',    label: 'Fluency Path — 5 sessions/week · $170/mo ($8.50/session)' },
  ],
  '30': [
    { value: 'foundation-30-1', label: 'Foundation Path — 1 session/week · $36/mo ($9.00/session)' },
    { value: 'foundation-30-2', label: 'Foundation Path — 2 sessions/week · $64/mo ($8.00/session)' },
    { value: 'fluency-30-3',    label: 'Fluency Path — 3 sessions/week · $87/mo ($7.25/session)' },
    { value: 'fluency-30-4',    label: 'Fluency Path — 4 sessions/week · $104/mo ($6.50/session)' },
    { value: 'fluency-30-5',    label: 'Fluency Path — 5 sessions/week · $120/mo ($6.00/session)' },
  ]
};
function syncSessionToPlans(duration) {
  const sel = document.getElementById('f_plan');
  if (!sel) return;
  sel.innerHTML = '<option value="">Decide after evaluation</option>';
  if (!duration || !PLANS[duration]) return;
  PLANS[duration].forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.value;
    opt.textContent = p.label;
    sel.appendChild(opt);
  });
  sel.classList.remove('field-valid', 'field-invalid');
}

/* ═══════════════════════════════════════════════════════════════════════════
   QUICK INTERACTIVE SPLIT-COLUMN ENROLMENT & FREE EVALUATION ENGINE
═══════════════════════════════════════════════════════════════════════════ */
let _enrolIntent = 'trial';     // 'trial' | 'enrol'
let _enrolWho = 'child';        // 'self' | 'child'
let _enrolTeacherPref = 'No preference';
let _enrolStudents = [{ name: '', age: '', course: 'Not sure yet — please advise' }];
let _enrolLastPct = 33;
let _formLoadedAt = Date.now();
let _humanA = 5;
let _humanB = 7;
let _humanExpected = 12;

const ENROL_COURSES = [
  'Not sure yet — please advise',
  'Foundation Reading (Noor Al-Bayan / Al-Qaida)',
  'Qur\'an Recitation & Tajweed',
  'Qur\'an Memorisation (Hifz & Muraja\'ah)',
  'Arabic Language & Qur\'anic Arabic',
  'Islamic Studies for Kids & Youth',
  'Ijazah Track (Founder\'s Mentorship)'
];

function _escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _isValidLearnerName(raw) {
  const val = String(raw || '').trim().replace(/\s+/g, ' ');
  if (val.length < 2 || val.length > 80) return false;
  if (_hasCodeOrLink(val)) return false;
  if (!/^[\p{L}\s'.-]+$/u.test(val)) return false;
  const words = val.split(' ').filter(Boolean);
  if (words.some(_isGibberishWord)) return false;
  return true;
}

function refreshHumanChallenge() {
  _humanA = Math.floor(Math.random() * 8) + 2; // 2..9
  _humanB = Math.floor(Math.random() * 8) + 2; // 2..9
  _humanExpected = _humanA + _humanB;
  const qEl = document.getElementById('humanMathQuestion');
  if (qEl) qEl.textContent = `${_humanA} + ${_humanB}`;
  const ansEl = document.getElementById('f_human_ans');
  if (ansEl) {
    ansEl.value = '';
    ansEl.classList.remove('field-valid', 'field-invalid');
  }
  updateEnrolProgress();
}

function setEnrolIntent(intent) {
  _enrolIntent = intent === 'enrol' ? 'enrol' : 'trial';
  const tBtn = document.getElementById('intentTrialBtn');
  const eBtn = document.getElementById('intentEnrolBtn');
  if (tBtn) tBtn.classList.toggle('active', _enrolIntent === 'trial');
  if (eBtn) eBtn.classList.toggle('active', _enrolIntent === 'enrol');
  syncEnrolLanguage();
  updateEnrolProgress();
}

function setEnrolWho(who) {
  _enrolWho = who === 'self' ? 'self' : 'child';
  const sBtn = document.getElementById('whoSelfBtn');
  const cBtn = document.getElementById('whoChildBtn');
  if (sBtn) sBtn.classList.toggle('active', _enrolWho === 'self');
  if (cBtn) cBtn.classList.toggle('active', _enrolWho === 'child');
  syncEnrolLanguage();
  renderEnrolStudents();
  updateEnrolProgress();
}

function setTeacherPref(btn) {
  if (!btn) return;
  _enrolTeacherPref = btn.getAttribute('data-pref') || 'No preference';
  document.querySelectorAll('.enrol-pref-pill').forEach(b => b.classList.toggle('active', b === btn));
}

function toggleEnrolExtras() {
  const body = document.getElementById('enrolExtrasBody');
  const icon = document.getElementById('enrolExtrasIcon');
  const toggle = document.getElementById('enrolExtrasToggle');
  if (!body) return;
  const isOpen = body.style.display !== 'none';
  body.style.display = isOpen ? 'none' : 'block';
  if (icon) icon.textContent = isOpen ? '+' : '−';
  if (toggle) toggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
}

function renderEnrolStudents() {
  const list = document.getElementById('enrolStudentsList');
  if (!list) return;
  const isAr = window._QAA_LANG === 'ar';

  list.innerHTML = _enrolStudents.map((stu, idx) => {
    const isSelfPrimary = _enrolWho === 'self' && idx === 0;
    const badgeLabel = isSelfPrimary
      ? (isAr ? 'أنت (الطالب الأساسي)' : 'Self (Primary Learner)')
      : (isAr ? `الطالب ${idx + 1}` : `Student ${idx + 1}`);
    const ageLabel = isSelfPrimary
      ? (isAr ? 'عمرك (سنوات)' : 'Your age (years)')
      : (isAr ? 'عمر الطالب (من 4 سنوات فما فوق)' : 'Student age (4+ years)');
    const nameLabel = isAr ? 'اسم الطالب / الطفل' : 'Student / child name';
    const namePh = isAr ? 'مثال: عمر أحمد' : 'e.g. Omar Ahmad';
    const courseLabel = isAr ? 'المسار المفضّل (اختياري)' : 'Course of interest (optional)';

    const optionsHtml = ENROL_COURSES.map(c =>
      `<option value="${_escHtml(c)}"${stu.course === c ? ' selected' : ''}>${_escHtml(c)}</option>`
    ).join('');

    return (
      `<div class="enrol-student-card" data-stu-idx="${idx}">` +
        `<div class="esc-head">` +
          `<span class="esc-badge">${badgeLabel}</span>` +
          (idx > 0
            ? `<button type="button" class="esc-remove" onclick="removeEnrolStudent(${idx})">${isAr ? '✕ حذف' : '✕ Remove'}</button>`
            : '') +
        `</div>` +
        (isSelfPrimary
          ? `<div class="enrol-row-2">` +
              `<div class="enrol-field" style="margin-bottom:0;">` +
                `<label>${ageLabel} <span class="req-star">*</span></label>` +
                `<input type="number" min="4" max="100" placeholder="e.g. 28" value="${_escHtml(stu.age)}" oninput="updateEnrolStudent(${idx},'age',this.value)">` +
              `</div>` +
              `<div class="enrol-field" style="margin-bottom:0;">` +
                `<label>${courseLabel}</label>` +
                `<select onchange="updateEnrolStudent(${idx},'course',this.value)">${optionsHtml}</select>` +
              `</div>` +
            `</div>`
          : `<div class="enrol-row-2" style="margin-bottom:12px;">` +
              `<div class="enrol-field" style="margin-bottom:0;">` +
                `<label>${nameLabel} <span class="req-star">*</span></label>` +
                `<input type="text" placeholder="${namePh}" value="${_escHtml(stu.name)}" oninput="updateEnrolStudent(${idx},'name',this.value)">` +
              `</div>` +
              `<div class="enrol-field" style="margin-bottom:0;">` +
                `<label>${ageLabel} <span class="req-star">*</span></label>` +
                `<input type="number" min="4" max="100" placeholder="4–100" value="${_escHtml(stu.age)}" oninput="updateEnrolStudent(${idx},'age',this.value)">` +
              `</div>` +
            `</div>` +
            `<div class="enrol-field" style="margin-bottom:0;">` +
              `<label>${courseLabel}</label>` +
              `<select onchange="updateEnrolStudent(${idx},'course',this.value)">${optionsHtml}</select>` +
            `</div>`
        ) +
      `</div>`
    );
  }).join('');

  const sibPill = document.getElementById('enrolSiblingPill');
  if (sibPill) {
    if (_enrolStudents.length >= 2) {
      sibPill.style.display = 'inline-flex';
      sibPill.textContent = isAr
        ? (_enrolStudents.length >= 3 ? '🎉 خصم الإخوة (-10% / -15%) مُفعّل!' : '🎉 خصم الأخ الثاني (-10%) مُفعّل!')
        : (_enrolStudents.length >= 3 ? '🎉 Sibling Discount (-10% / -15%) Unlocked!' : '🎉 2nd Sibling Discount (-10%) Unlocked!');
    } else {
      sibPill.style.display = 'none';
    }
  }
}

function addEnrolStudent() {
  if (_enrolStudents.length >= 6) return;
  _enrolStudents.push({ name: '', age: '', course: 'Not sure yet — please advise' });
  renderEnrolStudents();
  updateEnrolProgress();
}

function removeEnrolStudent(idx) {
  if (_enrolStudents.length <= 1) return;
  _enrolStudents.splice(idx, 1);
  renderEnrolStudents();
  updateEnrolProgress();
}

function updateEnrolStudent(idx, field, val) {
  if (!_enrolStudents[idx]) return;
  _enrolStudents[idx][field] = val;
  updateEnrolProgress();
}

function syncEnrolLanguage() {
  const isAr = window._QAA_LANG === 'ar';
  const kicker = document.getElementById('enrolKicker');
  const title  = document.getElementById('enrolTitle');
  const lead   = document.getElementById('enrolLead');
  const list   = document.getElementById('enrolBenefits');
  const subTxt = document.getElementById('submitEnrolText');
  const subNote = document.getElementById('submitEnrolNote');
  const nameHint = document.getElementById('fNameHint');
  const stuHint  = document.getElementById('studentsHint');

  if (_enrolIntent === 'enrol') {
    if (kicker) kicker.textContent = isAr ? 'التسجيل المباشر' : 'ENROLMENT';
    if (title) title.innerHTML = isAr
      ? 'سجّل معنا <em>اليوم</em> وابدأ رحلتك'
      : 'Enrol With Us <em>Today</em>';
    if (lead) lead.textContent = isAr
      ? 'املأ هذا النموذج السريع وسيتواصل معك فريق القبول خلال يوم عمل واحد لتأكيد الجدول وتفعيل حساب البورتال.'
      : 'Fill in this quick form and our Admissions team will contact you within one working day to confirm your schedule and set up your portal access.';
    if (list) {
      const items = isAr
        ? [
            'ابدأ الحصص فور الاتفاق على الجدول المناسب',
            'معلمون ومعلمات مجازون — حسب اختيارك',
            'توقيت دقيق حسب منطقتك الزمنية دون تعارض',
            'حساب عائلي واحد يجمع جميع أبنائك'
          ]
        : [
            'Start classes as soon as your schedule is agreed',
            'Male or female Ijazah-certified teacher — your choice',
            'Scheduled in your local timezone (US / UK / CA / EU / AU)',
            'One Portal login for the whole family'
          ];
      list.innerHTML = items.map(t => `<li><span class="eb-chk">✓</span><span>${t}</span></li>`).join('');
    }
    if (subTxt) subTxt.textContent = isAr ? 'إرسال طلب التسجيل' : 'Complete enrolment request';
    if (subNote) subNote.textContent = isAr ? 'لا يُطلب بطاقة بنكية الآن · سنتواصل لتأكيد المواعيد' : 'No card required today · We confirm your schedule first';
  } else {
    if (kicker) kicker.textContent = isAr ? 'جلسة تقييم مجانية' : 'FREE PLACEMENT EVALUATION';
    if (title) title.innerHTML = isAr
      ? 'احجز <em>جلسة التقييم المجانية</em> اليوم'
      : 'Sign Up for Your <em>Free Evaluation</em> Today';
    if (lead) lead.textContent = isAr
      ? 'املأ هذا النموذج المختصر خلال 60 ثانية وسيتواصل معك فريق القبول خلال يوم عمل واحد لتنسيق موعد جلسة التقييم الفردية.'
      : 'Fill in this quick 60-second form and our Admissions team will reach out within one working day to confirm your ideal schedule and activate your portal access.';
    if (list) {
      const items = isAr
        ? [
            'جلسة تقييم فردية مباشرة (20–30 دقيقة)',
            'بدون بطاقة بنكية · وبدون أي التزام مسبق',
            'معلمون ومعلمات مجازون — حسب اختيارك',
            'توقيت دقيق حسب منطقتك الزمنية (أمريكا / بريطانيا / كندا / أوروبا)',
            'حساب عائلي واحد لجميع أبنائك داخل البورتال'
          ]
        : [
            '20–30 min 1-on-1 live diagnostic evaluation',
            'No card details required · Zero obligation',
            'Male or female certified Ijazah teacher — your choice',
            'Scheduled in your local timezone (US / UK / CA / EU / AU)',
            'One family login for all your children'
          ];
      list.innerHTML = items.map(t => `<li><span class="eb-chk">✓</span><span>${t}</span></li>`).join('');
    }
    if (subTxt) subTxt.textContent = isAr ? 'اطلب جلسة التقييم المجانية' : 'Request free evaluation';
    if (subNote) subNote.textContent = isAr ? 'التسجيل مجاني · بدون بطاقة بنكية · بدون التزام' : 'Free to register · No card required · No obligation';
  }

  if (nameHint) {
    nameHint.textContent = _enrolWho === 'self'
      ? (isAr ? 'اسمك الكامل كطالب (الاسم الأول واسم العائلة).' : 'Your full name, as the learner.')
      : (isAr ? 'اسم ولي الأمر الذي سنتواصل معه.' : 'The parent or guardian we should speak to.');
  }
  if (stuHint) {
    stuHint.innerHTML = _enrolWho === 'self'
      ? (isAr ? 'أدخل عمرك أولًا، واضغط <strong>+ أضف طالبًا آخر</strong> لإضافة فرد آخر من الأسرة على نفس الحساب.' : 'Your own details first. Tap <strong>+ Add another student</strong> to register a family member on the same account.')
      : (isAr ? 'أدخل بيانات طفلك (من عمر 4 سنوات فما فوق). اضغط <strong>+ أضف طالبًا آخر</strong> لتسجيل الإخوة معًا والاستفادة من خصم العائلة.' : 'Add your child\'s details (age 4+). Tap <strong>+ Add another student</strong> to register siblings on the same family account.');
  }
  onJuzRangeChange(selectedJuz);
  renderEnrolStudents();
  updateEnrolProgress();
}

function updateEnrolProgress() {
  const isAr = window._QAA_LANG === 'ar';
  const nameEl  = document.getElementById('f_name');
  const emailEl = document.getElementById('f_email');
  const waEl    = document.getElementById('f_whatsapp');
  const ctryEl  = document.getElementById('f_country');
  const termsEl = document.getElementById('f_terms');
  const mathEl  = document.getElementById('f_human_ans');

  const contactDone = checkFullName(nameEl) && checkEmail(emailEl) && checkPhone(waEl) && checkSelect(ctryEl);
  const studentsValid = _enrolStudents.length > 0 && _enrolStudents.every((s, idx) => {
    const a = parseInt(s.age, 10);
    const ageOk = !isNaN(a) && a >= 4 && a <= 100;
    const isSelfPrimary = _enrolWho === 'self' && idx === 0;
    const nameOk = isSelfPrimary ? true : _isValidLearnerName(s.name);
    return ageOk && nameOk;
  });
  const mathAns = mathEl ? parseInt(mathEl.value, 10) : NaN;
  const mathOk = mathAns === _humanExpected;
  if (mathEl && mathEl.value.trim() !== '') {
    markField(mathEl, mathOk);
  }
  const finalDone = studentsValid && Boolean(termsEl && termsEl.checked) && mathOk;

  let pct = 33;
  if (contactDone) pct += 33;
  if (finalDone) pct += 34;
  if (pct > 100) pct = 100;

  const ring = document.getElementById('enrolRingFill');
  if (ring) {
    const circ = 163.36;
    ring.style.strokeDashoffset = (circ * (1 - pct / 100)).toFixed(2);
  }
  const pctEl = document.getElementById('enrolPctText');
  if (pctEl) pctEl.textContent = pct + '%';

  const p2 = document.getElementById('emPill2');
  const p3 = document.getElementById('emPill3');
  if (p2) p2.classList.toggle('done', contactDone);
  if (p3) p3.classList.toggle('done', finalDone);

  const stTitle = document.getElementById('enrolStatusTitle');
  const stSub   = document.getElementById('enrolStatusSub');
  const meter   = document.getElementById('enrolMeterCard');
  const subBtn  = document.getElementById('submitEnrolBtn');

  if (pct === 100) {
    if (stTitle) stTitle.textContent = isAr ? '100% جاهز للإرسال — أحسنت!' : '100% Ready — Tap Submit below!';
    if (stSub)   stSub.textContent   = isAr ? 'تم التحقق من كل البيانات وحماية مكافحة السبام.' : 'All details & human check verified. Your seat awaits!';
  } else if (contactDone) {
    if (stTitle) stTitle.textContent = isAr ? 'المرحلة 2 من 3 مكتملة — تبقّى خطوة أخيرة!' : 'Step 2 of 3 Complete — Almost there!';
    if (stSub)   stSub.textContent   = isAr ? 'أكمل عمر الطالب، والموافقة، وسؤال التحقق السريع.' : 'Just add learner age (4+), tick terms & quick math check.';
  } else {
    if (stTitle) stTitle.textContent = isAr ? 'المرحلة 1 من 3 مكتملة — بداية ممتازة!' : 'Step 1 of 3 Complete — Great start!';
    if (stSub)   stSub.textContent   = isAr ? 'أضف بيانات التواصل الآن (أقل من 30 ثانية).' : 'Add your contact details next (~30 seconds left).';
  }

  if (meter) {
    meter.classList.toggle('complete', pct === 100);
    if (pct > _enrolLastPct) {
      meter.classList.remove('pulse-hit');
      void meter.offsetWidth;
      meter.classList.add('pulse-hit');
    }
  }
  if (subBtn) subBtn.classList.toggle('ready-100', pct === 100);
  _enrolLastPct = pct;
}

/* ── SUPABASE CLIENT HELPER ── */
function _waitForSupabase(timeoutMs = 5000) {
  if (window._QAA_SUPABASE) return Promise.resolve(window._QAA_SUPABASE);
  return new Promise(resolve => {
    let settled = false;
    const finish = client => {
      if (settled) return;
      settled = true;
      resolve(client || null);
    };
    const onReady = () => finish(window._QAA_SUPABASE);
    window.addEventListener('qaa-supabase-ready', onReady, { once: true });
    setTimeout(() => {
      window.removeEventListener('qaa-supabase-ready', onReady);
      finish(window._QAA_SUPABASE || null);
    }, timeoutMs);
  });
}

function _generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function _sanitizeFileName(name, fallback) {
  const cleaned = String(name || fallback || 'file')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  return cleaned || fallback || 'file';
}

/* ── STEP 2: CONTACT ── */
// ── Referral code lookup state ──
window._referralState = {
  code:        '',   // uppercased code entered
  partnerId:   '',   // resolved server-side in Supabase
  partnerName: '',   // first name only (privacy-safe)
  valid:       false,
  checked:     false,
};
let _referralDebounce = null;

// Called on every keystroke in the referral input
function onReferralInput(input) {
  const raw  = input.value.trim().toUpperCase();

  // Reset state
  window._referralState = { code:'', partnerId:'', partnerName:'', valid:false, checked:false };
  _setRefUI('idle');

  if (!raw) return; // empty = skip
  if (raw.length < 3) return; // too short, wait

  // Debounce 600ms
  clearTimeout(_referralDebounce);
  _referralDebounce = setTimeout(() => _lookupReferral(raw), 600);
}

// Auto-fill & live-verify ?ref=QAA-XXXXXX from a parent's invitation link
(function initReferralFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const refParam = (params.get('ref') || params.get('referral') || '').trim().toUpperCase();
    if (!refParam || refParam.length < 3) return;
    const input = document.getElementById('f_referral_code');
    if (input) {
      input.value = refParam;
      _lookupReferral(refParam);
    }
  } catch (_) {}
})();

async function _lookupReferral(code) {
  const sb = await _waitForSupabase(3000);
  if (!sb) {
    console.warn('Supabase client not ready yet');
    _setRefUI('idle');
    return;
  }
  _setRefUI('checking');

  try {
    const cleanCode = String(code || '').trim().toUpperCase();
    const { data, error } = await sb.rpc('check_referral_code_public', { p_code: cleanCode });
    if (error) throw error;

    if (data && data.valid) {
      window._referralState = {
        code:        cleanCode,
        partnerId:   '',
        partnerName: data.first_name || '',
        valid:       true,
        checked:     true,
      };
      _setRefUI('valid');
    } else {
      window._referralState = { code: cleanCode, partnerId:'', partnerName:'', valid:false, checked:true };
      _setRefUI('invalid');
    }
  } catch (e) {
    console.error('Referral lookup failed:', e?.message || e);
    window._referralState = { code, partnerId:'', partnerName:'', valid:false, checked:false };
    _setRefUI('idle');
  }
}

function _setRefUI(state) {
  const elCheck   = document.getElementById('ref_checking');
  const elValid   = document.getElementById('ref_valid');
  const elInvalid = document.getElementById('ref_invalid');
  const elBadge   = document.getElementById('ref_badge');
  const elInput   = document.getElementById('f_referral_code');

  // Hide all first
  [elCheck, elValid, elInvalid].forEach(el => { if (el) el.style.display = 'none'; });
  if (elBadge) { elBadge.className = 'referral-badge'; elBadge.textContent = ''; }
  if (elInput) elInput.classList.remove('field-valid', 'field-invalid');

  if (state === 'checking') {
    if (elCheck) elCheck.style.display = 'flex';
  } else if (state === 'valid') {
    if (elValid) elValid.style.display = 'flex';
    if (elInput) elInput.classList.add('field-valid');
    if (elBadge) {
      elBadge.className = 'referral-badge valid';
      const name = window._referralState.partnerName;
      elBadge.textContent = '';
      elBadge.appendChild(document.createTextNode('✓ Valid referral code'));
      if (name) {
        elBadge.appendChild(document.createTextNode(' — referred by '));
        const strong = document.createElement('strong');
        strong.textContent = name;
        elBadge.appendChild(strong);
      }
    }
  } else if (state === 'invalid') {
    if (elInvalid) elInvalid.style.display = 'flex';
    if (elInput) elInput.classList.add('field-invalid');
    if (elBadge) {
      elBadge.className = 'referral-badge invalid';
      elBadge.textContent = '✗ Code not recognised — you can leave it blank to continue';
    }
  }
}

/* ── AUDIO UPLOAD SECURITY CHECK (MAGIC-BYTE VERIFIER) ── */
let audioUploaded = false;
async function markUpload(zoneId, statusId, input) {
  const zone   = document.getElementById(zoneId);
  const status = document.getElementById(statusId);
  if (!input.files || input.files.length === 0) return;
  const file = input.files[0];

  if (status) {
    status.textContent = ' · ⏳ Verifying file safety…';
    status.style.color = '#92400e';
  }

  const check = zoneId === 'audioZone'
    ? await _verifyAudioFileSafe(file)
    : await _verifyAndSanitizePhoto(file);

  if (!check.ok) {
    input.value = '';
    if (status) {
      status.textContent = ' · ✗ ' + check.reason;
      status.style.color = '#c0392b';
    }
    if (zone) {
      zone.classList.remove('zone-valid');
      zone.classList.add('zone-invalid');
    }
    if (zoneId === 'audioZone') audioUploaded = false;
    showErr('enrolError', check.reason);
    return;
  }

  if (status) {
    status.textContent = ' · ✓ ' + file.name + ' (Verified Safe)';
    status.style.color = '#0f7a52';
  }
  if (zone) {
    zone.classList.add('zone-valid');
    zone.classList.remove('zone-invalid');
  }
  if (zoneId === 'audioZone') audioUploaded = true;
  clearErr('enrolError');
}

function resetEnrolForm() {
  const card = document.getElementById('enrolFormCard');
  if (!card) return;
  Array.from(card.children).forEach(ch => {
    if (ch.id === 'formSuccess') ch.style.display = 'none';
    else if (ch.id === 'familyBanner' || ch.id === 'enrolError') ch.style.display = 'none';
    else ch.style.display = '';
  });
  ['f_name', 'f_email', 'f_whatsapp', 'f_country', 'f_referral_code', 'f_goals', 'f_audio'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('field-valid', 'field-invalid'); }
  });
  const terms = document.getElementById('f_terms');
  if (terms) terms.checked = false;
  const juzEl = document.getElementById('f_juz_range');
  if (juzEl) juzEl.value = '-1';
  onJuzRangeChange(-1);
  _enrolStudents = [{ name: '', age: '', course: 'Not sure yet — please advise' }];
  _formLoadedAt = Date.now();
  renderEnrolStudents();
  refreshHumanChallenge();
  updateEnrolProgress();
  const placement = document.getElementById('placement');
  if (placement) placement.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function submitForm() {
  const $ = id => document.getElementById(id);
  const isAr = window._QAA_LANG === 'ar';
  const btn = $('submitEnrolBtn');
  clearErr('enrolError');

  // ── 1. ANTI-SPAM BOT GATE: HONEYPOT + MIN FILL TIME + HUMAN MATH CHECK ──
  const hpVal = ($('f_website_hp')?.value || '').trim();
  if (hpVal !== '') {
    showErr('enrolError', isAr ? 'تعذّر التحقق من الطلب.' : 'Automated submission blocked.');
    return;
  }
  if (Date.now() - _formLoadedAt < 2500) {
    showErr('enrolError', isAr ? 'يُرجى التمهّل ثوانٍ بسيطة ثم إعادة المحاولة.' : 'Please take a moment to review your details before submitting.');
    return;
  }
  const humanInput = $('f_human_ans');
  const humanVal = parseInt((humanInput?.value || '').trim(), 10);
  if (isNaN(humanVal) || humanVal !== _humanExpected) {
    markField(humanInput, false);
    showErr(
      'enrolError',
      isAr
        ? `إجابة سؤال التحقق غير صحيحة. يُرجى حل السؤال الجديد (${_humanA} + ${_humanB}) للتأكيد أنك إنسان.`
        : 'Quick human check answer was incorrect. Please solve the refreshed math question below.'
    );
    refreshHumanChallenge();
    if (humanInput) humanInput.focus();
    return;
  }
  markField(humanInput, true);

  // ── 2. VALIDATE CORE CONTACT & STUDENT DETAILS ──
  const nameEl    = $('f_name');
  const emailEl   = $('f_email');
  const waEl      = $('f_whatsapp');
  const countryEl = $('f_country');
  const termsEl   = $('f_terms');
  const goalsEl   = $('f_goals');
  const errors = [];

  if (!checkFullName(nameEl)) {
    markField(nameEl, false);
    errors.push(isAr ? 'الاسم الكامل (اسمان حقيقيان على الأقل)' : 'Full name (first & last real name)');
  } else markField(nameEl, true);

  if (!checkEmail(emailEl)) {
    markField(emailEl, false);
    errors.push(isAr ? 'بريد إلكتروني صحيح' : 'Valid email address');
  } else markField(emailEl, true);

  if (!checkPhone(waEl)) {
    markField(waEl, false);
    errors.push(isAr ? 'رقم واتساب / هاتف صحيح (8–15 رقمًا مع رمز الدولة)' : 'Valid WhatsApp/Phone with country code (8–15 digits)');
  } else markField(waEl, true);

  if (!checkSelect(countryEl)) {
    markField(countryEl, false);
    errors.push(isAr ? 'الدولة' : 'Country');
  } else markField(countryEl, true);

  let primaryAge = null;
  let anyIjazah = false;
  _enrolStudents.forEach((stu, idx) => {
    const isSelfPrimary = _enrolWho === 'self' && idx === 0;
    const ageNum = parseInt(stu.age, 10);
    const label = isSelfPrimary ? (isAr ? 'عمرك' : 'Your age') : (isAr ? `الطالب ${idx + 1}` : `Student ${idx + 1}`);
    if (isNaN(ageNum) || ageNum < 4 || ageNum > 100) {
      errors.push(isAr ? `${label}: العمر يجب أن يكون من 4 إلى 100 سنة` : `${label}: age must be between 4 and 100`);
    } else if (primaryAge === null) {
      primaryAge = ageNum;
    }
    if (!isSelfPrimary && !_isValidLearnerName(stu.name)) {
      errors.push(isAr ? `${label}: يُرجى كتابة اسم حقيقي واضح` : `${label}: please enter a valid name`);
    }
    if ((stu.course || '').toLowerCase().includes('ijazah')) anyIjazah = true;
  });

  if (goalsEl && goalsEl.value.trim() && _hasCodeOrLink(goalsEl.value)) {
    markField(goalsEl, false);
    errors.push(isAr ? 'الملاحظات تحتوي على رموز أو روابط غير مسموح بها' : 'Notes contain disallowed links or code');
  }

  if (!termsEl || !termsEl.checked) {
    errors.push(isAr ? 'تأكيد السن (16+ أو ولي أمر) والموافقة على الشروط والخصوصية' : 'Age/guardian confirmation & Terms/Privacy checkbox');
  }

  if (errors.length) {
    showErr('enrolError', (isAr ? 'يُرجى استكمال أو تصحيح: ' : 'Please check: ') + errors.join(' · ') + '.');
    return;
  }

  // ── 3. OPTIONAL REFERRAL CODE FINALIZATION ──
  const refInput = $('f_referral_code');
  const refCodeTyped = refInput ? refInput.value.trim().toUpperCase() : '';
  if (refCodeTyped && !window._referralState.checked) {
    clearTimeout(_referralDebounce);
    await _lookupReferral(refCodeTyped);
  }

  // ── 4. SUPABASE CLIENT & OPTIONAL AUDIO VERIFICATION ──
  const sb = await _waitForSupabase(5000);
  if (!sb) {
    showErr('enrolError', isAr ? 'الاتصال غير جاهز بعد. حدّث الصفحة وحاول مرة أخرى.' : 'Connection not ready. Please refresh the page and try again.');
    return;
  }

  const audioFile = $('f_audio')?.files[0] || null;
  if (audioFile) {
    const audioCheck = await _verifyAudioFileSafe(audioFile);
    if (!audioCheck.ok) {
      showErr('enrolError', 'Security check failed: ' + audioCheck.reason);
      return;
    }
  }

  const originalHTML = btn ? btn.innerHTML : '';
  const setStatus = msg => { if (btn) btn.innerHTML = msg; };
  if (btn) btn.disabled = true;

  try {
    setStatus(isAr ? '⏳ جارٍ تجهيز الطلب…' : '⏳ Preparing your application…');
    const applicationId = _generateUuid();

    let audioPath = null;
    let audioName = null;
    if (audioFile) {
      setStatus(isAr ? '⏳ جارٍ رفع التسجيل الصوتي الآمن…' : '⏳ Uploading verified recitation audio…');
      const safeAudio = _sanitizeFileName(audioFile.name, 'recitation.mp3');
      audioPath = `submissions/${applicationId}/audio-${Date.now()}-${safeAudio}`;
      audioName = safeAudio;
      const { error: audioErr } = await sb.storage
        .from('placement-media')
        .upload(audioPath, audioFile, {
          upsert: false,
          contentType: audioFile.type || 'audio/mpeg',
        });
      if (audioErr) throw new Error('Audio upload failed: ' + audioErr.message);
    }

    setStatus(isAr ? '⏳ جارٍ الحفظ بأمان…' : '⏳ Saving application securely…');

    const fullName = nameEl.value.trim();
    const waVal    = waEl.value.trim();
    const durEl    = $('f_session_duration');
    const durLabel = durEl ? (durEl.value === '60' ? '60-Minute Sessions' : durEl.value === '30' ? '30-Minute Sessions' : '') : '';
    const planEl   = $('f_plan');
    const planCode = planEl?.value || '';
    const planLabel = planEl && planEl.selectedIndex > 0 ? (planEl.options[planEl.selectedIndex]?.textContent || planCode) : planCode;

    // Build rich structured summary into p_goals (100% compatible with existing AdminAdmissions & SQL rules!)
    const studentLines = _enrolStudents.map((s, idx) => {
      const isSelfPrimary = _enrolWho === 'self' && idx === 0;
      const nm = isSelfPrimary ? `${fullName} (Self)` : (s.name || `Student ${idx + 1}`).trim();
      return `${idx + 1}) ${nm} · Age ${s.age} · ${s.course || 'Please advise'}`;
    }).join(' ; ');

    const userNotes = (goalsEl?.value || '').trim();
    const composedGoals = [
      `Intent: ${_enrolIntent === 'enrol' ? 'Direct Enrolment' : 'Free Evaluation'}`,
      `Applicant: ${_enrolWho === 'self' ? 'Adult Learner (Self)' : 'Parent / Guardian'}`,
      `Teacher Pref: ${_enrolTeacherPref}`,
      `Students (${_enrolStudents.length}): ${studentLines}`,
      userNotes ? `Notes: ${userNotes}` : ''
    ].filter(Boolean).join(' | ').slice(0, 1950);

    const computedFamilyMode =
      window._familyMode ||
      (_enrolStudents.length >= 2 ? (_enrolWho === 'self' ? 'parent-child' : 'siblings') : null);
    const computedChildrenCount = _enrolStudents.length >= 2 ? _enrolStudents.length : null;

    const { data, error } = await sb.rpc('submit_placement_application', {
      p_application_id:   applicationId,
      p_full_name:        fullName,
      p_age:              primaryAge,
      p_goals:            composedGoals,
      p_profession:       null,
      p_session_duration: durLabel || null,
      p_plan_code:        planCode || null,
      p_plan_label:       planLabel || null,
      p_phone:            waVal,
      p_whatsapp:         waVal,
      p_email:            emailEl.value.trim(),
      p_country:          countryEl.value || null,
      p_city:             null,
      p_timezone:         Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      p_juz_memorised:    selectedJuz >= 0 ? selectedJuz : null,
      p_recitation_level: _enrolStudents[0]?.course || null,
      p_audio_path:       audioPath,
      p_audio_name:       audioName,
      p_photo_path:       null,
      p_photo_name:       null,
      p_ijazah_track:     anyIjazah,
      p_islamic_bg:       null,
      p_hifz_level:       null,
      p_motivation:       null,
      p_family_mode:      computedFamilyMode,
      p_children_count:   computedChildrenCount,
      p_referral_code:    window._referralState?.valid ? window._referralState.code : null,
      p_source:           'landing_page_v2',
    });

    if (error) throw error;

    const refCode = data?.reference_code || '';
    const refEl = $('formSuccessRef');
    if (refEl && refCode) {
      refEl.textContent = (isAr ? 'رقم الطلب المرجعي: ' : 'Reference Code: ') + refCode;
      refEl.style.display = 'inline-block';
    }

    const waBtn = $('formSuccessWa');
    if (waBtn) {
      const waMsg = [
        'Assalamu Alaikum Quraan Arabi Academy,',
        `I just submitted my ${_enrolIntent === 'enrol' ? 'Enrolment' : 'Free Evaluation'} request.`,
        `Name: ${fullName}`,
        `Students: ${_enrolStudents.length}`,
        refCode ? `Reference Code: ${refCode}` : '',
        planLabel ? `Preferred Plan: ${planLabel}` : '',
      ].filter(Boolean).join('\n');
      waBtn.href = 'https://wa.me/201557864122?text=' + encodeURIComponent(waMsg);
    }

    // Show clean success panel inside the card
    const card = $('enrolFormCard');
    if (card) {
      Array.from(card.children).forEach(ch => {
        if (ch.id === 'formSuccess') ch.style.display = 'block';
        else ch.style.display = 'none';
      });
    }
    if (btn) { btn.disabled = false; btn.innerHTML = originalHTML; }
    const succ = $('formSuccess');
    if (succ) succ.scrollIntoView({ behavior: 'smooth', block: 'center' });

  } catch (err) {
    console.error('Supabase submission error:', err);
    if (btn) { btn.disabled = false; btn.innerHTML = originalHTML; }
    const msg = (err && err.message && /rate limit|duplicate|wait/i.test(err.message))
      ? err.message
      : (isAr
          ? '⚠️ تعذّر إرسال الطلب الآن. يُرجى المحاولة مجددًا أو التواصل معنا عبر واتساب (+20 155 786 4122).'
          : '⚠️ Submission failed. Please verify your details and try again, or message us on WhatsApp (+20 155 786 4122).');
    showErr('enrolError', msg);
  }
}

/* ── WHATSAPP TOOLTIP AUTO-DISMISS ── */
setTimeout(() => {
  const t = document.getElementById('waTooltip');
  if (t) { t.style.transition = 'opacity 0.5s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 500); }
}, 6000);

/* ══════════════════════════════════════════════════
   FAMILY MODE — discount section CTAs
══════════════════════════════════════════════════ */
window._familyMode = null;
let _childrenCount = 2;

function activateFamilyMode(mode, desiredCount) {
  window._familyMode = mode;
  const banner = document.getElementById('familyBanner');
  const label  = document.getElementById('familyBannerLabel');
  const desc   = document.getElementById('familyBannerDesc');
  const icon   = document.getElementById('familyBannerIcon');
  const hidEl  = document.getElementById('f_children_count');

  if (banner) banner.style.display = 'block';

  if (mode === 'siblings') {
    const count = Math.max(2, Math.min(6, Number(desiredCount) || 2));
    if (icon)  icon.textContent  = '👧👦';
    if (label) label.textContent = 'Sibling Enrolment — Family Discount';
    if (desc)  desc.textContent  = '2nd child: 10% off · 3rd child+: 15% off/mo — we prepared your student cards below.';
    if (hidEl) hidEl.value = String(count);
    _enrolWho = 'child';
    while (_enrolStudents.length < count) {
      _enrolStudents.push({ name: '', age: '', course: 'Not sure yet — please advise' });
    }
    setEnrolWho('child');
  } else if (mode === 'loyalty') {
    if (icon)  icon.textContent  = '🏅';
    if (label) label.textContent = 'Loyalty Reward Track';
    if (desc)  desc.textContent  = 'Complete 12 consecutive months and receive a permanent 10% loyalty discount automatically.';
  } else {
    if (icon)  icon.textContent  = '🤲';
    if (label) label.textContent = 'Parent & Child Enrolment';
    if (desc)  desc.textContent  = 'Parent plan receives 20% off/month and Child plan receives 15% off/month.';
    _enrolWho = 'self';
    while (_enrolStudents.length < 2) {
      _enrolStudents.push({ name: '', age: '', course: 'Not sure yet — please advise' });
    }
    setEnrolWho('self');
  }
}

function adjustChildren(delta) {
  _childrenCount = Math.max(2, Math.min(10, _childrenCount + delta));
  document.getElementById('f_children_count').value = _childrenCount;
  updateChildrenDisplay();
}

function updateChildrenDisplay() {
  const el = document.getElementById('childrenCount');
  if (el) el.textContent = _childrenCount;
  const note = document.querySelector('#childrenCountWrap > div:last-child');
  if (note) {
    note.textContent = _childrenCount >= 3
      ? '2nd child: 10% off · 3rd child+: 15% off per month'
      : '2nd child: 10% off per month';
  }
}

/* ══════════════════════════════════════════════════
   PORTAL SHOWCASE — Switch Real Student Portal Views
══════════════════════════════════════════════════ */
function _renderPortalCaption(view) {
  const urlEl  = document.getElementById('portalShotUrl');
  const capEl  = document.getElementById('portalShotCaption');
  const isAr   = window._QAA_LANG === 'ar';
  if (view === 'teacher') {
    if (urlEl) urlEl.textContent = isAr
      ? 'أكاديمية قرآن عربي · بوابة الطالب — بطاقة معلمي'
      : 'Quraan Arabi Academy · Student Portal — My Assigned Teacher';
    if (capEl) capEl.innerHTML = isAr
      ? '<strong>بطاقة المعلم المعتمد وخصوصية آمنة:</strong> يطّلع الطالب وولي الأمر على مؤهلات المعلم وتخصصاته وعدد الحصص المكتملة مع تواصل مباشر وآمن مع الإدارة.'
      : '<strong>Certified Teacher Profile &amp; Safe Privacy:</strong> Students and parents view their assigned teacher\'s academic qualifications, specialties, and completed lessons, with direct Administration messaging built right in.';
  } else {
    if (urlEl) urlEl.textContent = isAr
      ? 'أكاديمية قرآن عربي · بوابة الطالب — التقويم والجدول'
      : 'Quraan Arabi Academy · Student Portal — Calendar & Schedule';
    if (capEl) capEl.innerHTML = isAr
      ? '<strong>تقويم شهري تفاعلي:</strong> تابع جميع الحصص المجدولة والمباشرة والمكتملة بنظرة واحدة، مع دخول سريع للفصل وتقارير تفصيلية بعد كل حصة.'
      : '<strong>Monthly Interactive Calendar:</strong> View all scheduled, in-progress, and completed sessions in one glance, with one-click classroom entry and post-lesson reports.';
  }
}

function switchPortalShot(view, btn) {
  _activePortalView = view === 'teacher' ? 'teacher' : 'calendar';
  document.querySelectorAll('.portal-tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const calImg = document.getElementById('portalShotCalendar');
  const tchImg = document.getElementById('portalShotTeacher');
  if (_activePortalView === 'teacher') {
    if (calImg) calImg.classList.remove('active');
    if (tchImg) tchImg.classList.add('active');
  } else {
    if (tchImg) tchImg.classList.remove('active');
    if (calImg) calImg.classList.add('active');
  }
  _renderPortalCaption(_activePortalView);
}

/* ══════════════════════════════════════════════════
   JOURNAL — Category Filter, Bilingual Search & Modal Reader
══════════════════════════════════════════════════ */
function filterBlogCategory(cat, btn) {
  _activeBlogCategory = cat || 'all';
  document.querySelectorAll('.jf-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  filterBlog();
}

function filterBlog(rawQuery) {
  const searchEl = document.getElementById('blogSearch');
  const q = ((rawQuery !== undefined ? rawQuery : (searchEl ? searchEl.value : '')) || '').trim().toLowerCase();
  const grid = document.getElementById('blogGrid');
  const empty = document.getElementById('blogEmpty');
  if (!grid) return;
  const cards = grid.querySelectorAll('.blog-feat, .blog-card');
  let visible = 0;
  cards.forEach(card => {
    const cat = card.dataset.category || 'all';
    const catMatch = _activeBlogCategory === 'all' || cat === _activeBlogCategory;
    const hay = ((card.dataset.search || '') + ' ' + card.textContent).toLowerCase();
    const qMatch = !q || hay.includes(q);
    const match = catMatch && qMatch;
    card.style.display = match ? '' : 'none';
    if (match) visible++;
  });
  if (empty) empty.style.display = visible === 0 ? 'block' : 'none';
}

function openArticle(slug) {
  const articles = window._QAA_ARTICLES || {};
  const entry = articles[slug];
  const lang  = window._QAA_LANG === 'ar' ? 'ar' : 'en';
  const art   = entry && (entry[lang] || entry.en);
  const modal = document.getElementById('articleModal');
  if (!art || !modal) return;

  _currentArticleSlug = slug;
  const card = document.getElementById('amCard');
  if (card) {
    card.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    card.setAttribute('lang', lang);
  }
  document.getElementById('amTag').textContent = art.tag;
  document.getElementById('amMeta').textContent = art.meta;
  document.getElementById('amTitle').textContent = art.title;
  document.getElementById('amBody').innerHTML = art.body;
  const waLink = document.getElementById('amWaLink');
  if (waLink) {
    const waText = lang === 'ar'
      ? 'السلام عليكم! قرأت للتو مقال «' + art.title + '» في مجلة أكاديمية قرآن عربي وأرغب في معرفة المزيد عن برامجكم.'
      : 'Assalamu Alaikum! I just read "' + art.title + '" on Quraan Arabi Academy and would like to learn more about your programs.';
    waLink.href = 'https://wa.me/201557864122?text=' + encodeURIComponent(waText);
  }
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeArticleModal() {
  const modal = document.getElementById('articleModal');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('articleModal');
    if (modal && modal.classList.contains('open')) closeArticleModal();
  }
});

// Language initialization runs at the very bottom after all interactive modules are defined.

/* ── 1-CLICK COPY HELPER FOR OFFICIAL EMAILS & PHONE ── */
function copyContactText(text, btn) {
  const isAr = window._QAA_LANG === 'ar';
  const prev = btn ? btn.textContent : '';
  const showDone = () => {
    if (!btn) return;
    btn.textContent = isAr ? '✓ تم النسخ' : '✓ Copied';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = prev;
      btn.classList.remove('copied');
    }, 2000);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showDone).catch(() => {
      window.prompt(isAr ? 'انسخ النص:' : 'Copy:', text);
    });
  } else {
    window.prompt(isAr ? 'انسخ النص:' : 'Copy:', text);
  }
}


/* ═══════════════════════════════════════════════════════════════════════════
   ARCHITECTURAL INTERACTIVE ENGINES
   (Scroll Bar · Hero Constellation · Hero Telemetry · 4-Stage Roadmap ·
    Global Reach Map · Animated Counters · Family Savings Calculator)
═══════════════════════════════════════════════════════════════════════════ */

/* 1. TOP SCROLL PROGRESS BAR */
(function initScrollProgress() {
  const bar = document.getElementById('scrollProgressBar');
  if (!bar) return;
  const update = () => {
    const h = document.documentElement;
    const max = (h.scrollHeight - h.clientHeight) || 1;
    bar.style.width = Math.min(100, Math.max(0, (window.scrollY / max) * 100)).toFixed(1) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* 2. LIGHTWEIGHT HERO GEOMETRIC CONSTELLATION CANVAS */
(function initHeroCanvas() {
  const canvas = document.getElementById('heroGeoCanvas');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0, height = 0, nodes = [], running = true;
  const mouse = { x: -999, y: -999 };

  const resize = () => {
    const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: 700 };
    width = canvas.width = Math.max(320, Math.floor(rect.width));
    height = canvas.height = Math.max(420, Math.floor(rect.height));
    const count = Math.min(34, Math.max(16, Math.floor(width / 46)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.8 + 1.1
    }));
  };

  const heroEl = canvas.parentElement;
  if (heroEl) {
    heroEl.addEventListener('mousemove', e => {
      const r = heroEl.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    }, { passive: true });
    heroEl.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        running = entries[0] && entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(heroEl);
    }
  }

  window.addEventListener('resize', resize);
  resize();

  const tick = () => {
    if (running) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.strokeStyle = 'rgba(212,175,55,' + ((1 - dist / 145) * 0.22).toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 160) {
          ctx.strokeStyle = 'rgba(246,225,164,' + ((1 - md / 160) * 0.4).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(246,225,164,0.68)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();

/* 3. CURSOR SPOTLIGHT EFFECT ON CARDS */
document.querySelectorAll('.spotlight-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});

/* 4. INTERACTIVE HERO TELEMETRY TRACK SWITCHER */
let _activeHeroTrack = 'tajweed';
const HERO_TRACK_DATA = {
  tajweed: {
    pct: 72,
    en: {
      tag: 'Makharij & Sifaat Precision',
      meta: 'Verified post-lesson report after every class',
      lessons: [
        { ico: '📖', nm: 'Makharij al-Huroof', mt: 'Tajweed · Lesson 3 of 8 · Completed', done: true },
        { ico: '✍️', nm: 'Sifaat al-Huroof', mt: 'Tajweed · Lesson 4 of 8 · Completed', done: true },
        { ico: '🎯', nm: 'Ahkam al-Noon al-Sakinah', mt: 'Tajweed · Module 5 · Up Next', done: false }
      ]
    },
    ar: {
      tag: 'دقّة المخارج والصفات',
      meta: 'تقرير متابعة موثّق يصلك فور نهاية كل حصة',
      lessons: [
        { ico: '📖', nm: 'مخارج الحروف الأساسية', mt: 'التجويد · الدرس 3 من 8 · مكتمل', done: true },
        { ico: '✍️', nm: 'صفات الحروف والتفخيم', mt: 'التجويد · الدرس 4 من 8 · مكتمل', done: true },
        { ico: '🎯', nm: 'أحكام النون الساكنة والتنوين', mt: 'التجويد · الوحدة 5 · التالي', done: false }
      ]
    }
  },
  hifz: {
    pct: 86,
    en: {
      tag: 'Structured Hifz & Muraja\'ah',
      meta: 'New memorisation balanced with daily retention cycles',
      lessons: [
        { ico: '🌙', nm: 'Surah Al-Mulk (1–30)', mt: 'Hifz · Verified Mastery · Completed', done: true },
        { ico: '🔄', nm: 'Juz\' Amma Cumulative Review', mt: 'Muraja\'ah · 98% Accuracy · Completed', done: true },
        { ico: '🌟', nm: 'Surah Al-Qalam (1–20)', mt: 'Hifz · Assigned Target · Up Next', done: false }
      ]
    },
    ar: {
      tag: 'حفظ متقن ومراجعة تراكمية',
      meta: 'توازن دقيق بين الحفظ الجديد والمراجعة القريبة والبعيدة',
      lessons: [
        { ico: '🌙', nm: 'سورة الملك (1–30)', mt: 'حفظ جديد · إتقان موثّق · مكتمل', done: true },
        { ico: '🔄', nm: 'مراجعة شاملة لجزء عمّ', mt: 'مراجعة · دقة 98% · مكتمل', done: true },
        { ico: '🌟', nm: 'سورة القلم (1–20)', mt: 'الحفظ القادم · الهدف التالي', done: false }
      ]
    }
  },
  arabic: {
    pct: 64,
    en: {
      tag: 'Noor Al-Bayan & Qur\'anic Arabic',
      meta: 'From Arabic script to understanding Qur\'anic roots',
      lessons: [
        { ico: '🔤', nm: 'Noor Al-Bayan Vowel Fluency', mt: 'Reading · Stage 2 · Completed', done: true },
        { ico: '🌿', nm: '300 High-Frequency Qur\'anic Roots', mt: 'Vocabulary · Unit 4 · Completed', done: true },
        { ico: '📜', nm: 'Qur\'anic Sentence Structure', mt: 'Grammar · Module 2 · Up Next', done: false }
      ]
    },
    ar: {
      tag: 'نور البيان والعربية القرآنية',
      meta: 'من إتقان الحروف والقرائية إلى فهم جذور ألفاظ القرآن',
      lessons: [
        { ico: '🔤', nm: 'إتقان القراءة بمنهج نور البيان', mt: 'القرائية · المرحلة 2 · مكتمل', done: true },
        { ico: '🌿', nm: 'أكثر 300 جذر قرآني تكرارًا', mt: 'المفردات · الوحدة 4 · مكتمل', done: true },
        { ico: '📜', nm: 'تراكيب الجملة في القرآن الكريم', mt: 'النحو القرآني · الوحدة 2 · التالي', done: false }
      ]
    }
  }
};

function renderHeroTrack(key) {
  const safeKey = HERO_TRACK_DATA[key] ? key : 'tajweed';
  _activeHeroTrack = safeKey;
  const lang = window._QAA_LANG === 'ar' ? 'ar' : 'en';
  const entry = HERO_TRACK_DATA[safeKey];
  const copy = entry[lang] || entry.en;

  document.querySelectorAll('.hcard-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.htrack === safeKey);
  });

  const circumference = 238.76;
  const offset = circumference - (circumference * entry.pct) / 100;
  const arc = document.getElementById('heroRingArc');
  if (arc) arc.style.strokeDashoffset = offset.toFixed(2);
  const ringPct = document.getElementById('heroRingPct');
  if (ringPct) ringPct.textContent = entry.pct + '%';
  const barPct = document.getElementById('heroBarPct');
  if (barPct) barPct.textContent = entry.pct + '%';
  const barFill = document.getElementById('heroBarFill');
  if (barFill) barFill.style.width = entry.pct + '%';
  const tagEl = document.getElementById('heroTrackTag');
  if (tagEl) tagEl.textContent = copy.tag;
  const metaEl = document.getElementById('heroTrackMeta');
  if (metaEl) metaEl.textContent = copy.meta;

  const list = document.getElementById('heroLessonList');
  if (list) {
    list.innerHTML = copy.lessons.map(l => (
      '<div class="lesson-row' + (l.done ? ' done' : '') + '">' +
        '<div class="lesson-ico">' + l.ico + '</div>' +
        '<div class="lesson-info">' +
          '<div class="lesson-nm">' + l.nm + '</div>' +
          '<div class="lesson-mt">' + l.mt + '</div>' +
        '</div>' +
        '<div class="check-circle">' + (l.done ? '✓' : '') + '</div>' +
      '</div>'
    )).join('');
  }
}

function switchHeroTrack(key, btn) {
  renderHeroTrack(key);
  if (btn) btn.blur();
}

/* 5. INTERACTIVE 4-STAGE MASTERY ROADMAP INFOGRAPHIC */
let _activeRoadmapStage = 0;
const ROADMAP_STAGES = [
  {
    en: {
      badge: 'Stage 01 · Diagnostic Architecture',
      title: '20–30 Min Live Diagnostic & Perfect Tutor Match',
      desc: 'We evaluate reading clarity, Makharij articulation, memorisation history, and family schedule — then pair each learner (from age 4+ to adults) with an Ijazah-certified male or female instructor.',
      metrics: [
        { k: 'Ages 4+ to Adults', v: 'Tailored pedagogy' },
        { k: 'Male & Female Tutors', v: '100% Ijazah-certified' },
        { k: '48-Hour Roadmap', v: 'Written study plan' }
      ],
      cta: 'Book Stage 01 Diagnostic ↗',
      next: 'Explore Stage 02 →'
    },
    ar: {
      badge: 'المرحلة 01 · التشخيص الدقيق',
      title: 'جلسة تقييم حيّة (20–30 دقيقة) واختيار المعلم الأنسب',
      desc: 'نُشخّص مستوى القراءة ومخارج الحروف والهدف الدراسي ووقت الأسرة، ثم نُرشّح لكل طالب (من عمر 4 سنوات حتى الكبار) معلمًا أو معلمة مجازة تناسب شخصيته ومستواه.',
      metrics: [
        { k: 'من عمر 4 سنوات للكبار', v: 'منهجية مناسبة للعمر' },
        { k: 'معلمون ومعلمات مجازون', v: 'كفاءة علمية معتمدة' },
        { k: 'خطة مكتوبة خلال 48 ساعة', v: 'مسار واضح منذ اليوم الأول' }
      ],
      cta: 'احجز تقييم المرحلة الأولى ↗',
      next: 'استعرض المرحلة 02 ←'
    },
    svg: '<svg viewBox="0 0 320 220" fill="none">' +
      '<rect x="20" y="24" width="280" height="172" rx="18" fill="rgba(255,255,255,0.06)" stroke="rgba(212,175,55,0.4)" stroke-width="1.4"/>' +
      '<circle cx="90" cy="110" r="44" stroke="#D4AF37" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<circle cx="90" cy="110" r="28" fill="rgba(212,175,55,0.16)" stroke="#f6e1a4" stroke-width="1.5"/>' +
      '<text x="90" y="115" text-anchor="middle" fill="#f6e1a4" font-size="14" font-weight="800">20-30m</text>' +
      '<rect x="154" y="56" width="122" height="20" rx="10" fill="rgba(255,255,255,0.1)"/>' +
      '<rect x="154" y="56" width="96" height="20" rx="10" fill="#D4AF37"/>' +
      '<rect x="154" y="92" width="122" height="20" rx="10" fill="rgba(255,255,255,0.1)"/>' +
      '<rect x="154" y="92" width="112" height="20" rx="10" fill="#34d399"/>' +
      '<rect x="154" y="128" width="122" height="20" rx="10" fill="rgba(255,255,255,0.1)"/>' +
      '<rect x="154" y="128" width="84" height="20" rx="10" fill="#f6e1a4"/>' +
      '<text x="160" y="172" fill="rgba(255,255,255,0.75)" font-size="10.5" font-weight="600">Makharij · Pace · Tutor Match</text>' +
    '</svg>'
  },
  {
    en: {
      badge: 'Stage 02 · Foundation Precision',
      title: 'Noor Al-Bayan, Al-Qaida & Crystal-Clear Articulation',
      desc: 'Build unshakeable Arabic reading fluency from scratch using proven Noor Al-Bayan and Al-Qaida Al-Nooraniyyah methodology alongside our forthcoming proprietary Quraan Arabi curriculum.',
      metrics: [
        { k: 'Noor Al-Bayan & Qaida', v: 'Proven reading system' },
        { k: '30 or 60 Min', v: 'Age-optimized sessions' },
        { k: 'Parent Portal Reports', v: 'After every single class' }
      ],
      cta: 'Explore Foundation Path ↗',
      next: 'Explore Stage 03 →'
    },
    ar: {
      badge: 'المرحلة 02 · التأسيس المتين',
      title: 'نور البيان والقاعدة النورانية وإتقان مخارج الحروف',
      desc: 'تأسيس راسخ للقراءة العربية السليمة من الصفر باستخدام منهجَي نور البيان والقاعدة النورانية بجانب منهج أكاديمية قرآن عربي الخاص في القرائية والتجويد والثقافة الإسلامية.',
      metrics: [
        { k: 'نور البيان والنورانية', v: 'تأسيس علمي مجرّب' },
        { k: 'حصص 30 أو 60 دقيقة', v: 'مرونة تناسب كل عمر' },
        { k: 'تقرير فوري بعد كل حصة', v: 'متابعة كاملة لولي الأمر' }
      ],
      cta: 'ابدأ مسار التأسيس ↗',
      next: 'استعرض المرحلة 03 ←'
    },
    svg: '<svg viewBox="0 0 320 220" fill="none">' +
      '<rect x="26" y="34" width="82" height="152" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(212,175,55,0.45)"/>' +
      '<rect x="119" y="24" width="82" height="162" rx="14" fill="rgba(212,175,55,0.16)" stroke="#D4AF37" stroke-width="1.8"/>' +
      '<rect x="212" y="34" width="82" height="152" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(212,175,55,0.45)"/>' +
      '<text x="67" y="96" text-anchor="middle" fill="#f6e1a4" font-size="26" font-family="Amiri, serif">أ ب ت</text>' +
      '<text x="67" y="132" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">LETTERS</text>' +
      '<text x="160" y="94" text-anchor="middle" fill="#f6e1a4" font-size="28" font-family="Amiri, serif">بِسْمِ</text>' +
      '<text x="160" y="132" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">FLUENCY</text>' +
      '<text x="253" y="96" text-anchor="middle" fill="#34d399" font-size="26" font-family="Amiri, serif">تجويد</text>' +
      '<text x="253" y="132" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">TAJWEED</text>' +
      '<path d="M98 158 H222" stroke="#D4AF37" stroke-width="2" stroke-dasharray="4 4"/>' +
    '</svg>'
  },
  {
    en: {
      badge: 'Stage 03 · Accelerated Fluency & Hifz',
      title: 'Structured Memorisation, Revision & Portal Telemetry',
      desc: 'Commit to 3–5 weekly sessions with balanced Hifz + Muraja\'ah ratios, live 1-on-1 correction, transparent Parent Portal tracking, and serial-numbered milestone certificates.',
      metrics: [
        { k: '3–5× Weekly Pace', v: 'Momentum without burnout' },
        { k: 'Smart Revision Cycles', v: 'Strong long-term retention' },
        { k: 'Verified Certificates', v: 'Unique serial IDs' }
      ],
      cta: 'Explore Fluency Path ↗',
      next: 'Explore Stage 04 →'
    },
    ar: {
      badge: 'المرحلة 03 · الطلاقة والحفظ المتقن',
      title: 'حفظ منظّم ومراجعة ثابتة ومتابعة رقمية بعد كل درس',
      desc: 'التزام بـ 3 إلى 5 حصص أسبوعيًا بتوازن ذكي بين الحفظ الجديد والمراجعة القريبة والبعيدة، مع متابعة فورية من بوابة ولي الأمر وشهادات إنجاز معتمدة برقم تسلسلي.',
      metrics: [
        { k: '3 إلى 5 حصص أسبوعيًا', v: 'تقدّم سريع بلا إرهاق' },
        { k: 'دورة مراجعة منتظمة', v: 'تثبيت طويل الأمد للسور' },
        { k: 'شهادات برقم تسلسلي', v: 'موثّقة وقابلة للطباعة' }
      ],
      cta: 'اكتشف مسار الإتقان ↗',
      next: 'استعرض المرحلة 04 ←'
    },
    svg: '<svg viewBox="0 0 320 220" fill="none">' +
      '<circle cx="160" cy="110" r="76" stroke="rgba(255,255,255,0.12)" stroke-width="14"/>' +
      '<circle cx="160" cy="110" r="76" stroke="#D4AF37" stroke-width="14" stroke-linecap="round" stroke-dasharray="477" stroke-dashoffset="110" transform="rotate(-90 160 110)"/>' +
      '<circle cx="160" cy="110" r="54" stroke="#34d399" stroke-width="6" stroke-dasharray="339" stroke-dashoffset="70" transform="rotate(-90 160 110)"/>' +
      '<text x="160" y="106" text-anchor="middle" fill="#f6e1a4" font-size="24" font-weight="800">30 JUZ</text>' +
      '<text x="160" y="128" text-anchor="middle" fill="rgba(255,255,255,0.8)" font-size="11" font-weight="600">Hifz · Muraja\'ah · Itqan</text>' +
    '</svg>'
  },
  {
    en: {
      badge: 'Stage 04 · Scholarly Transmission',
      title: 'Founder\'s Ijazah Track & Unbroken Sanad Certification',
      desc: 'Direct selective mentorship under Mentor Mohamed Abdul-Maqsoud in Riwayat Hafs \'an \'Asim (expanding to the Seven Qira\'at) — culminating in a formal Ijazah with an unbroken chain to the Prophet ﷺ.',
      metrics: [
        { k: 'Hafs \'an \'Asim', v: '7 Qira\'at expanding' },
        { k: 'Unbroken Sanad', v: 'Direct Founder oversight' },
        { k: 'By Application Only', v: 'Mastery over speed' }
      ],
      cta: 'Apply for Ijazah Track ↗',
      next: 'Back to Stage 01 ↺'
    },
    ar: {
      badge: 'المرحلة 04 · السند المتصل والإجازة',
      title: 'مسار الإجازة بالسند تحت إشراف Mentor Mohamed Abdul-Maqsoud',
      desc: 'إرشاد علمي نخبوي مباشر في رواية حفص عن عاصم (ومستقبلًا القراءات السبع خلال عامين)، يُتوَّج بإجازة قرآنية رسمية بسندٍ متصل إلى النبي ﷺ عند بلوغ الإتقان الكامل.',
      metrics: [
        { k: 'رواية حفص عن عاصم', v: 'والتوسع للقراءات السبع' },
        { k: 'سند متصل معتمد', v: 'إشراف مباشر من المؤسس' },
        { k: 'بالقبول والتقديم فقط', v: 'المعيار هو الإتقان التام' }
      ],
      cta: 'التقديم لمسار الإجازة ↗',
      next: 'العودة للمرحلة 01 ↺'
    },
    svg: '<svg viewBox="0 0 320 220" fill="none">' +
      '<line x1="50" y1="110" x2="270" y2="110" stroke="#D4AF37" stroke-width="2.2" stroke-dasharray="5 4"/>' +
      '<circle cx="64" cy="110" r="18" fill="rgba(212,175,55,0.18)" stroke="#D4AF37" stroke-width="2"/>' +
      '<circle cx="128" cy="110" r="18" fill="rgba(212,175,55,0.22)" stroke="#D4AF37" stroke-width="2"/>' +
      '<circle cx="192" cy="110" r="18" fill="rgba(212,175,55,0.28)" stroke="#D4AF37" stroke-width="2"/>' +
      '<circle cx="256" cy="110" r="26" fill="rgba(212,175,55,0.28)" stroke="#f6e1a4" stroke-width="2.6"/>' +
      '<text x="256" y="116" text-anchor="middle" fill="#f6e1a4" font-size="14" font-weight="800">سند</text>' +
      '<text x="160" y="54" text-anchor="middle" fill="#f6e1a4" font-size="12" font-weight="700">UNBROKEN CHAIN · SANAD</text>' +
      '<text x="160" y="172" text-anchor="middle" fill="rgba(255,255,255,0.78)" font-size="11">Scholarly Trust · Formal Ijazah Seal</text>' +
    '</svg>'
  }
];

function selectRoadmapStage(idx) {
  const safeIdx = Math.max(0, Math.min(ROADMAP_STAGES.length - 1, Number(idx) || 0));
  _activeRoadmapStage = safeIdx;
  const lang = window._QAA_LANG === 'ar' ? 'ar' : 'en';
  const stage = ROADMAP_STAGES[safeIdx];
  const copy = stage[lang] || stage.en;

  const fill = document.getElementById('roadmapRailFill');
  if (fill) fill.style.width = ((safeIdx / (ROADMAP_STAGES.length - 1)) * 100) + '%';

  document.querySelectorAll('.rm-node').forEach(node => {
    const n = Number(node.dataset.stage);
    node.classList.toggle('active', n === safeIdx);
    node.classList.toggle('done', n < safeIdx);
  });

  const vp = document.getElementById('roadmapVisualPane');
  if (vp) vp.innerHTML = stage.svg;
  const badge = document.getElementById('roadmapStageBadge');
  if (badge) badge.textContent = copy.badge;
  const title = document.getElementById('roadmapStageTitle');
  if (title) title.textContent = copy.title;
  const desc = document.getElementById('roadmapStageDesc');
  if (desc) desc.textContent = copy.desc;
  const cta = document.getElementById('roadmapStageCta');
  if (cta) {
    cta.textContent = copy.cta;
    cta.href = safeIdx === 3 ? 'quraanic-transformation.html' : '#placement';
  }
  const nxt = document.getElementById('roadmapNextBtn');
  if (nxt) nxt.textContent = copy.next;

  const metricsEl = document.getElementById('roadmapStageMetrics');
  if (metricsEl) {
    metricsEl.innerHTML = copy.metrics.map(m => (
      '<div class="rm-metric-chip"><strong>' + m.k + '</strong><span>' + m.v + '</span></div>'
    )).join('');
  }
}

function nextRoadmapStage() {
  selectRoadmapStage((_activeRoadmapStage + 1) % ROADMAP_STAGES.length);
}

/* 6. INTERACTIVE GLOBAL REACH TELEMETRY MAP + ANIMATED COUNTERS */
let _activeReachHub = 'cairo';
const REACH_HUBS = {
  cairo: {
    tz: 'Africa/Cairo',
    en: { title: '🇪🇬 Cairo, Egypt — Academy HQ', desc: 'Al-Azhar scholarly roots · Certified male & female Ijazah tutors teaching live 24/7 (excluding Cairo Friday Prayer).' },
    ar: { title: '🇪🇬 القاهرة، مصر — مقر الأكاديمية', desc: 'جذور علمية أزهرية · معلمون ومعلمات مجازون يدرّسون مباشرة 24/7 (ما عدا وقت صلاة الجمعة في مصر).' }
  },
  usa: {
    tz: 'America/New_York',
    en: { title: '🇺🇸 United States (EST · CST · MST · PST)', desc: 'All 4 US time zones auto-synchronized with Cairo across DST shifts — ideal after-school & weekend slots.' },
    ar: { title: '🇺🇸 الولايات المتحدة (4 مناطق زمنية)', desc: 'تغطية شاملة لشرق ووسط وغرب أمريكا بمزامنة تلقائية عند تغيير الساعة الصيفي والشتوي.' }
  },
  uk: {
    tz: 'Europe/London',
    en: { title: '🇬🇧 United Kingdom (London · Manchester · Birmingham)', desc: 'Seamless 1–2 hour difference with Cairo — favourite after-school slots for British Muslim families.' },
    ar: { title: '🇬🇧 المملكة المتحدة (لندن · مانشستر · برمنغهام)', desc: 'فارق توقيت مثالي مع القاهرة (ساعة إلى ساعتين) ومواعيد مسائية مريحة جدًا لأسر بريطانيا.' }
  },
  canada: {
    tz: 'America/Toronto',
    en: { title: '🇨🇦 Canada (Toronto · Ottawa · Calgary · Vancouver)', desc: 'Full bilingual English & Arabic instruction for Canadian children (ages 4+) and adults.' },
    ar: { title: '🇨🇦 كندا (تورنتو · أوتاوا · كالغاري · فانكوفر)', desc: 'برامج ثنائية اللغة بالكامل لأطفال وأسر كندا من عمر 4 سنوات وحتى الكبار.' }
  },
  europe: {
    tz: 'Europe/Berlin',
    en: { title: '🇪🇺 Europe (France · Germany · Netherlands · Scandinavia)', desc: 'Zero-conflict scheduling synced with Central European Time and private Hub-and-Spoke family privacy.' },
    ar: { title: '🇪🇺 أوروبا (فرنسا · ألمانيا · هولندا · الدول الإسكندنافية)', desc: 'مواعيد دقيقة متوافقة مع توقيت وسط أوروبا مع خصوصية كاملة للأسر والمعلمين.' }
  },
  gulf: {
    tz: 'Asia/Riyadh',
    en: { title: '🇸🇦 Gulf & Arab World (KSA · UAE · Kuwait · Qatar · Jordan)', desc: 'Immediate timezone harmony (+0 to +2h from Cairo) with structured Hifz, Tajweed & Ijazah tracks.' },
    ar: { title: '🇸🇦 الخليج والعالم العربي (السعودية · الإمارات · الكويت · قطر · الأردن)', desc: 'توافق زمني شبه تام مع القاهرة وبرامج متكاملة للحفظ والتجويد ومسار الإجازة.' }
  },
  asia: {
    tz: 'Asia/Kuala_Lumpur',
    en: { title: '🇲🇾 Southeast Asia (Malaysia · Singapore)', desc: 'Morning & evening live 1-on-1 sessions tailored to Kuala Lumpur & Singapore school schedules.' },
    ar: { title: '🇲🇾 جنوب شرق آسيا (ماليزيا · سنغافورة)', desc: 'حصص فردية مباشرة صباحية ومسائية متوافقة مع جداول مدارس ماليزيا وسنغافورة.' }
  },
  australia: {
    tz: 'Australia/Sydney',
    en: { title: '🇦🇺 Australia (Sydney · Melbourne)', desc: '24/7 Academy operations mean Australian families enjoy dedicated after-school & morning Fajr slots.' },
    ar: { title: '🇦🇺 أستراليا (سيدني · ملبورن)', desc: 'بفضل عمل الأكاديمية 24/7 تحصل أسر أستراليا على مواعيد مريحة بعد المدرسة أو بعد الفجر.' }
  }
};

function selectReachHub(key) {
  const safeKey = REACH_HUBS[key] ? key : 'cairo';
  _activeReachHub = safeKey;
  const lang = window._QAA_LANG === 'ar' ? 'ar' : 'en';
  const hub = REACH_HUBS[safeKey];
  const copy = hub[lang] || hub.en;

  document.querySelectorAll('.map-hub, .rh-pill').forEach(el => {
    el.classList.toggle('active', el.dataset.hub === safeKey);
  });
  const tEl = document.getElementById('rrTitle');
  const dEl = document.getElementById('rrDesc');
  const cEl = document.getElementById('rrClock');
  if (tEl) tEl.textContent = copy.title;
  if (dEl) dEl.textContent = copy.desc;
  if (cEl) {
    try {
      const nowStr = new Intl.DateTimeFormat('en-US', {
        timeZone: hub.tz, hour: '2-digit', minute: '2-digit', hour12: true
      }).format(new Date());
      cEl.textContent = (lang === 'ar' ? 'الآن: ' : 'Live: ') + nowStr;
    } catch (_) {
      cEl.textContent = '24/7 Live';
    }
  }
}

// Refresh active region live clock every 30s
setInterval(() => {
  if (document.getElementById('rrClock')) selectReachHub(_activeReachHub);
}, 30000);

// Animated scroll count-up for KPI numbers
(function initCountUps() {
  const els = document.querySelectorAll('.count-up[data-target]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      if (isNaN(target)) return;
      obs.unobserve(el);
      const start = performance.now();
      const dur = 1100;
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.35 });
  els.forEach(el => obs.observe(el));
})();

/* 7. INTERACTIVE FAMILY SAVINGS INFOGRAPHIC CALCULATOR */
let _calcMode = 'sib2';
let _calcDur = '60';
let _calcFreq = 2;

const CALC_PRICES = {
  '60': { 1: 52, 2: 96, 3: 126, 4: 152, 5: 170 },
  '30': { 1: 36, 2: 64, 3: 87,  4: 104, 5: 120 }
};

function setCalcMode(mode, btn) {
  _calcMode = mode;
  document.querySelectorAll('.fc-pill').forEach(b => b.classList.toggle('active', b === btn));
  updateFamilyCalculator();
}

function setCalcDur(dur, btn) {
  _calcDur = dur;
  document.querySelectorAll('.fc-dur').forEach(b => b.classList.toggle('active', b === btn));
  updateFamilyCalculator();
}

function setCalcFreq(freq, btn) {
  _calcFreq = Math.max(1, Math.min(5, Number(freq) || 2));
  document.querySelectorAll('.fc-freq').forEach(b => b.classList.toggle('active', b === btn));
  updateFamilyCalculator();
}

function updateFamilyCalculator() {
  const lang = window._QAA_LANG === 'ar' ? 'ar' : 'en';
  const basePerPlan = (CALC_PRICES[_calcDur] && CALC_PRICES[_calcDur][_calcFreq]) || 96;
  const hasRef = Boolean(document.getElementById('fcRefCheck') && document.getElementById('fcRefCheck').checked);

  // Sync frequency button labels for EN/AR
  document.querySelectorAll('.fc-freq').forEach(b => {
    const f = Number(b.dataset.freq);
    b.textContent = lang === 'ar' ? (f + '×/أسبوع') : (f + '×/wk');
  });

  const rows = [];
  let stdTotal = 0;
  let famTotal = 0;

  if (_calcMode === 'sib2') {
    const p1 = basePerPlan;
    const p2 = +(basePerPlan * 0.90).toFixed(2);
    stdTotal = basePerPlan * 2;
    famTotal = p1 + p2;
    rows.push({
      label: lang === 'ar' ? 'الطفل الأول' : '1st Child',
      badge: lang === 'ar' ? 'السعر الأساسي' : 'Standard',
      isStd: true, orig: basePerPlan, final: p1
    });
    rows.push({
      label: lang === 'ar' ? 'الطفل الثاني' : '2nd Child',
      badge: lang === 'ar' ? 'خصم 10%' : '10% OFF',
      isStd: false, orig: basePerPlan, final: p2
    });
  } else if (_calcMode === 'sib3') {
    const p1 = basePerPlan;
    const p2 = +(basePerPlan * 0.90).toFixed(2);
    const p3 = +(basePerPlan * 0.85).toFixed(2);
    stdTotal = basePerPlan * 3;
    famTotal = p1 + p2 + p3;
    rows.push({
      label: lang === 'ar' ? 'الطفل الأول' : '1st Child',
      badge: lang === 'ar' ? 'السعر الأساسي' : 'Standard',
      isStd: true, orig: basePerPlan, final: p1
    });
    rows.push({
      label: lang === 'ar' ? 'الطفل الثاني' : '2nd Child',
      badge: lang === 'ar' ? 'خصم 10%' : '10% OFF',
      isStd: false, orig: basePerPlan, final: p2
    });
    rows.push({
      label: lang === 'ar' ? 'الطفل الثالث' : '3rd Child',
      badge: lang === 'ar' ? 'خصم 15%' : '15% OFF',
      isStd: false, orig: basePerPlan, final: p3
    });
  } else {
    const pParent = +(basePerPlan * 0.80).toFixed(2);
    const pChild  = +(basePerPlan * 0.85).toFixed(2);
    stdTotal = basePerPlan * 2;
    famTotal = pParent + pChild;
    rows.push({
      label: lang === 'ar' ? 'باقة ولي الأمر' : 'Parent Plan',
      badge: lang === 'ar' ? 'خصم 20%' : '20% OFF',
      isStd: false, orig: basePerPlan, final: pParent
    });
    rows.push({
      label: lang === 'ar' ? 'باقة الطفل' : 'Child Plan',
      badge: lang === 'ar' ? 'خصم 15%' : '15% OFF',
      isStd: false, orig: basePerPlan, final: pChild
    });
  }

  const refExtraFirstMonth = hasRef ? +(famTotal * 0.10).toFixed(2) : 0;
  const displayFamPrice = Math.round(famTotal - refExtraFirstMonth);
  const monthlySaved = Math.round(stdTotal - famTotal);
  const firstMonthSaved = Math.round(stdTotal - (famTotal - refExtraFirstMonth));
  const annualSaved = Math.round((stdTotal - famTotal) * 12 + refExtraFirstMonth);
  const ratioPct = Math.max(40, Math.min(100, Math.round(((famTotal - refExtraFirstMonth) / stdTotal) * 100)));

  const fmtUsd = v => '$' + (Number.isInteger(v) ? v : v.toFixed(2).replace(/\.00$/, ''));

  const bdEl = document.getElementById('fcBreakdown');
  if (bdEl) {
    let html = rows.map(r => (
      '<div class="fc-bd-row">' +
        '<div class="fc-bd-left"><strong>' + r.label + '</strong><span class="fc-bd-badge' + (r.isStd ? ' std' : '') + '">' + r.badge + '</span></div>' +
        '<div class="fc-bd-price">' +
          (!r.isStd ? '<span class="fc-bd-strike">' + fmtUsd(r.orig) + '</span>' : '') +
          '<span>' + fmtUsd(r.final) + (lang === 'ar' ? '/شهر' : '/mo') + '</span>' +
        '</div>' +
      '</div>'
    )).join('');
    if (hasRef) {
      html += '<div class="fc-bd-row">' +
        '<div class="fc-bd-left"><strong>' + (lang === 'ar' ? 'مكافأة كود الإحالة (الشهر الأول)' : 'Referral Bonus (1st Month)') + '</strong><span class="fc-bd-badge">-10%</span></div>' +
        '<div class="fc-bd-price" style="color:#0f7a52;">-' + fmtUsd(refExtraFirstMonth) + '</div>' +
      '</div>';
    }
    bdEl.innerHTML = html;
  }

  const stdEl = document.getElementById('fcStdPrice');
  const famEl = document.getElementById('fcFamPrice');
  const barEl = document.getElementById('fcFamBar');
  const saveEl = document.getElementById('fcSaveText');

  if (stdEl) stdEl.textContent = '$' + stdTotal + (lang === 'ar' ? '/شهر' : '/mo');
  if (famEl) famEl.textContent = '$' + displayFamPrice + (lang === 'ar' ? '/شهر' : '/mo');
  if (barEl) barEl.style.width = ratioPct + '%';
  if (saveEl) {
    if (lang === 'ar') {
      saveEl.textContent = 'توفير $' + (hasRef ? firstMonthSaved : monthlySaved) + (hasRef ? ' أول شهر' : '/شهر') + ' · $' + annualSaved + ' سنويًا';
    } else {
      saveEl.textContent = '$' + (hasRef ? firstMonthSaved : monthlySaved) + (hasRef ? ' (1st mo)' : '/mo') + ' · $' + annualSaved + '/year saved';
    }
  }
}

function applyCalculatorToForm() {
  if (_calcMode === 'pc') {
    activateFamilyMode('parent-child', 2);
  } else {
    const targetChildren = _calcMode === 'sib3' ? 3 : 2;
    activateFamilyMode('siblings', targetChildren);
  }
  const durSel = document.getElementById('f_session_duration');
  const planSel = document.getElementById('f_plan');
  const pathPrefix = _calcFreq <= 2 ? 'foundation' : 'fluency';
  const planVal = pathPrefix + '-' + _calcDur + '-' + _calcFreq;
  if (durSel) {
    durSel.value = _calcDur;
    syncSessionToPlans(_calcDur);
    markField(durSel, true);
  }
  if (planSel) {
    planSel.value = planVal;
    markField(planSel, true);
  }
  const extrasBody = document.getElementById('enrolExtrasBody');
  if (extrasBody && extrasBody.style.display === 'none') {
    toggleEnrolExtras();
  }
}

/* 9. VIDEO TESTIMONIALS CAROUSEL & LIGHTBOX (READY WHEN UNHIDDEN) */
let _vtestIdx = 0;
function _vtestVisibleCount() {
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 980) return 2;
  return 3;
}
function _renderVtestCarousel() {
  const track = document.getElementById('vtestTrack');
  const dotsWrap = document.getElementById('vtestDots');
  if (!track) return;
  const cards = track.querySelectorAll('.vtest-card');
  if (!cards.length) return;
  const perView = _vtestVisibleCount();
  const maxIdx = Math.max(0, cards.length - perView);
  if (_vtestIdx > maxIdx) _vtestIdx = 0;
  if (_vtestIdx < 0) _vtestIdx = maxIdx;

  const cardWidth = cards[0].getBoundingClientRect().width;
  const gap = 20;
  const dirSign = document.documentElement.dir === 'rtl' ? 1 : -1;
  if (cardWidth > 0) {
    track.style.transform = `translateX(${dirSign * _vtestIdx * (cardWidth + gap)}px)`;
  }

  if (dotsWrap) {
    const pages = maxIdx + 1;
    dotsWrap.innerHTML = Array.from({ length: pages }, (_, i) =>
      `<button type="button" class="vtest-dot${i === _vtestIdx ? ' active' : ''}" onclick="goToVideoTestimonial(${i})" aria-label="Slide ${i + 1}"></button>`
    ).join('');
  }
}
function moveVideoTestimonials(delta) {
  _vtestIdx += delta;
  _renderVtestCarousel();
}
function goToVideoTestimonial(idx) {
  _vtestIdx = idx;
  _renderVtestCarousel();
}
function _toSafeVideoEmbed(url) {
  const raw = String(url || '').trim();
  if (!raw) return null;
  const ytMatch = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0` };
  }
  if (/^https?:\/\/.+\.(mp4|webm|ogg)(\?.*)?$/i.test(raw) || /^assets\/.+\.(mp4|webm|ogg)$/i.test(raw)) {
    return { type: 'video', src: raw };
  }
  return null;
}
function openVideoTestimonial(card) {
  const modal = document.getElementById('vtestModal');
  const body = document.getElementById('vtestModalBody');
  if (!modal || !body || !card) return;
  const url = card.getAttribute('data-video-url') || '';
  const parsed = _toSafeVideoEmbed(url);
  if (!parsed) {
    body.innerHTML = '<div style="padding:32px;text-align:center;"><p style="color:#f6e1a4;font-weight:700;font-size:16px;margin-bottom:8px;">Video Testimonial Ready</p><p style="color:rgba(246,243,232,0.8);font-size:13.5px;">Add a YouTube link or MP4 file path to <code>data-video-url</code> to play this video here.</p></div>';
  } else if (parsed.type === 'iframe') {
    body.innerHTML = `<iframe src="${parsed.src}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    body.innerHTML = `<video src="${parsed.src}" controls autoplay playsinline></video>`;
  }
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeVideoTestimonial() {
  const modal = document.getElementById('vtestModal');
  const body = document.getElementById('vtestModalBody');
  if (body) body.innerHTML = '';
  if (modal) modal.hidden = true;
  document.body.style.overflow = '';
}
window.addEventListener('resize', _renderVtestCarousel);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const vm = document.getElementById('vtestModal');
    if (vm && !vm.hidden) closeVideoTestimonial();
  }
});

// Initialize Enrolment Form, Anti-Spam Math Gate, Video Carousel & Language cleanly
refreshHumanChallenge();
renderEnrolStudents();
_renderVtestCarousel();

// Initialize saved language preference + all interactive architectural widgets cleanly (zero TDZ)
if (typeof window._QAA_LANG === 'string') {
  setLang(window._QAA_LANG);
} else {
  renderHeroTrack('tajweed');
  selectRoadmapStage(0);
  selectReachHub('cairo');
  updateFamilyCalculator();
  syncEnrolLanguage();
}

/* 8. INTERACTIVE FAQ ACCORDION */
function toggleFaq(btn) {
  const item = btn && btn.closest('.faq-item');
  if (!item) return;
  const willOpen = !item.classList.contains('open');
  document.querySelectorAll('#faq .faq-item').forEach(el => {
    el.classList.remove('open');
    const q = el.querySelector('.faq-q');
    if (q) q.setAttribute('aria-expanded', 'false');
  });
  if (willOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
}
