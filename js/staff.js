/* ==========================================================================
   Loma Salon — Dedicated Staff & Admin Login Portal (staff.html)
   Completely separated from the public Guest site (index.html).
   ========================================================================== */

(function () {
  'use strict';

  const DB = window.LomaDB;
  if (!DB) return;

  const I18N = {
    en: {
      pageTitle: 'Loma Salon — Staff & Admin Portal',
      brandName: 'Loma Salon',
      langBtn: 'عربي',
      portalTitle: 'Staff & Admin Portal',
      portalSub: 'Enter your personal access code to open your dashboard',
      codeLabel: 'Access Code',
      enterBtn: 'Sign In',
      checkingBtn: 'Verifying...',
      invalidCode: 'Invalid access code. Please check and try again.',
    },
    ar: {
      pageTitle: 'لوما صالون — بوابة الإدارة والحلاقين',
      brandName: 'لوما صالون',
      langBtn: 'EN',
      portalTitle: 'بوابة الحلاقين والإدارة',
      portalSub: 'ادخل الكود الخاص بيك للدخول لصفحة حجوزاتك',
      codeLabel: 'الكود الخاص',
      enterBtn: 'دخول',
      checkingBtn: 'جاري التحقق...',
      invalidCode: 'الكود غير صحيح، تأكد منه وحاول تاني.',
    },
  };

  let currentLang = localStorage.getItem('loma_v3_lang') || 'ar';
  let currentTheme = localStorage.getItem('loma_v3_theme') || 'light';

  // If already logged in this session, redirect directly to their dashboard
  const existing = DB.getStaffSession();
  if (existing) {
    if (existing.role === 'manager') {
      window.location.replace('manager.html');
      return;
    }
    window.location.replace(`barber.html?staff=${encodeURIComponent(existing.id)}`);
    return;
  }

  function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }
  function bindLiquid(btn) {
    if (!btn || btn.dataset.waveBound) return;
    btn.dataset.waveBound = '1';
    const setOrigin = (e) => {
      const r = btn.getBoundingClientRect();
      if (!r.width || !r.height) return;
      btn.style.setProperty('--wave-x', `${clamp(((e.clientX - r.left) / r.width) * 100, 0, 100).toFixed(1)}%`);
      btn.style.setProperty('--wave-y', `${clamp(((e.clientY - r.top) / r.height) * 100, 0, 100).toFixed(1)}%`);
    };
    btn.addEventListener('pointerenter', setOrigin);
    btn.addEventListener('pointerdown', (e) => {
      setOrigin(e);
      btn.classList.add('is-filling');
      window.setTimeout(() => btn.classList.remove('is-filling'), 650);
    });
  }

  const langToggle = document.getElementById('langToggle');
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('loma_v3_theme', currentTheme);
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    const dict = I18N[currentLang];
    document.documentElement.setAttribute('lang', currentLang);
    document.documentElement.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
    document.title = dict.pageTitle;
    localStorage.setItem('loma_v3_lang', currentLang);
    if (langToggle) langToggle.textContent = dict.langBtn;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (typeof dict[k] === 'string') el.textContent = dict[k];
    });
  }

  if (langToggle) langToggle.addEventListener('click', () => applyLanguage(currentLang === 'ar' ? 'en' : 'ar'));
  if (themeToggle) themeToggle.addEventListener('click', () => applyTheme(currentTheme === 'light' ? 'dark' : 'light'));

  const form = document.getElementById('staffLoginForm');
  const codeInput = document.getElementById('staffCodeInput');
  const errEl = document.getElementById('staffLoginError');
  const submitBtn = document.getElementById('staffSubmitBtn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dict = I18N[currentLang];
      if (errEl) errEl.textContent = '';

      const span = submitBtn?.querySelector('span');
      if (submitBtn) submitBtn.disabled = true;
      if (span) span.textContent = dict.checkingBtn;

      const staff = await DB.verifyStaffCode(codeInput?.value || '');

      if (submitBtn) submitBtn.disabled = false;
      if (span) span.textContent = dict.enterBtn;

      if (!staff) {
        if (errEl) errEl.textContent = dict.invalidCode;
        return;
      }

      if (staff.role === 'manager') {
        window.location.href = 'manager.html';
      } else {
        window.location.href = `barber.html?staff=${encodeURIComponent(staff.id)}`;
      }
    });
  }

  document.querySelectorAll('.btn').forEach(bindLiquid);
  applyTheme(currentTheme);
  applyLanguage(currentLang);
  codeInput?.focus();
})();
