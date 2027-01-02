/* ==========================================================================
   Loma Salon — Dedicated Barber Bookings Inbox (Islam, Omar, Mohamed)
   - Strict privacy: each barber sees ONLY their own bookings
   - Organized Gmail-style message layout with per-barber booking numbers (#1, #2...)
   ========================================================================== */

(function () {
  'use strict';

  const DB = window.LomaDB;
  if (!DB) return;

  const I18N = {
    en: {
      brandName: 'Loma Salon',
      langBtn: 'عربي',
      guardTitle: 'Barber Access',
      guardSub: 'Enter your access code to view your bookings',
      codeLabel: 'Access Code',
      enterBtn: 'Enter',
      backHome: 'Back to Guest Site',
      invalidCode: 'Invalid code for this barber page.',
      guestSiteBtn: 'Guest Site',
      logoutBtn: 'Sign Out',
      bookingsHeading: (name) => `${name} — Today's Bookings`,
      bookingsSub: (count, todayStr) => `Daily log (${todayStr}) — resets every day at 12:00 AM · ${count} booking(s)`,
      emptyInbox: 'No bookings for today yet. New appointments booked with you will appear here automatically.',
      bookingNum: (n) => `Booking #${n}`,
      subjectTpl: (client, service) => `New Booking — ${client} (${service})`,
      lblClient: 'Client Name',
      lblPhone: 'Phone Number',
      lblService: 'Service',
      lblDate: 'Date',
      lblTime: 'Time',
      lblPrice: 'Price',
      lblNotes: 'Client Notes',
      noNotes: 'No additional notes',
      egp: 'EGP',
      statusConfirmed: 'Confirmed',
      statusCompleted: 'Completed',
      statusCancelled: 'Cancelled',
      markDone: 'Mark Completed',
      cancelBtn: 'Cancel Slot',
      whatsappClient: 'WhatsApp Client',
      receivedAt: 'Received',
    },
    ar: {
      brandName: 'لوما صالون',
      langBtn: 'EN',
      guardTitle: 'دخول الحلاق',
      guardSub: 'ادخل الكود الخاص بيك عشان تشوف حجوزاتك',
      codeLabel: 'الكود الخاص',
      enterBtn: 'دخول',
      backHome: 'الرجوع للموقع',
      invalidCode: 'الكود غير صحيح أو غير مخصص للصفحة دي.',
      guestSiteBtn: 'صفحة العملاء',
      logoutBtn: 'تسجيل خروج',
      bookingsHeading: (name) => `حجوزات ${name} اليوم`,
      bookingsSub: (count, todayStr) => `سجل اليوم (${todayStr}) — بيتجدد تلقائياً كل يوم بعد 12:00 ص · العدد: ${count}`,
      emptyInbox: 'مفيش حجوزات لليوم لسه. أي عميل يحجز معاك هتوصلك رسالته هنا فوراً.',
      bookingNum: (n) => `حجز رقم #${n}`,
      subjectTpl: (client, service) => `رسالة حجز جديد — ${client} (${service})`,
      lblClient: 'اسم العميل',
      lblPhone: 'رقم الموبايل',
      lblService: 'الخدمة',
      lblDate: 'اليوم',
      lblTime: 'الساعة',
      lblPrice: 'السعر',
      lblNotes: 'ملاحظات العميل',
      noNotes: 'لا توجد ملاحظات',
      egp: 'ج.م',
      statusConfirmed: 'مؤكد',
      statusCompleted: 'مكتمل',
      statusCancelled: 'ملغي',
      markDone: 'تمت الحلاقة',
      cancelBtn: 'إلغاء الميعاد',
      whatsappClient: 'واتساب العميل',
      receivedAt: 'وقت الحجز',
    },
  };

  function getAutoThemeByClock() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'light' : 'dark';
  }

  let currentLang = localStorage.getItem('loma_v3_lang') || 'ar';
  let currentTheme = getAutoThemeByClock();

  const params = new URLSearchParams(window.location.search);
  const requestedStaffId = params.get('staff');
  const session = DB.getStaffSession();

  let activeBarberId = requestedStaffId && DB.STAFF[requestedStaffId]?.role === 'barber'
    ? requestedStaffId
    : (session && session.role === 'barber' ? session.id : 'islam');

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

  function isAuthorized() {
    const s = DB.getStaffSession();
    if (!s) return false;
    return s.role === 'manager' || s.id === activeBarberId;
  }

  const guardEl = document.getElementById('barberGuard');
  const guardForm = document.getElementById('guardForm');
  const guardInput = document.getElementById('guardCodeInput');
  const guardError = document.getElementById('guardError');

  function checkAuth() {
    if (isAuthorized()) {
      guardEl?.classList.remove('is-open');
      guardEl?.setAttribute('aria-hidden', 'true');
      return true;
    }
    guardEl?.classList.add('is-open');
    guardEl?.setAttribute('aria-hidden', 'false');
    return false;
  }

  if (guardForm) {
    guardForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = guardForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      const staff = await DB.verifyStaffCode(guardInput?.value || '');
      if (submitBtn) submitBtn.disabled = false;
      if (!staff || (staff.role !== 'manager' && staff.id !== activeBarberId)) {
        if (guardError) guardError.textContent = I18N[currentLang].invalidCode;
        return;
      }
      if (guardError) guardError.textContent = '';
      checkAuth();
      await DB.syncStaffBookings();
      renderInbox();
    });
  }

  const langToggle = document.getElementById('langToggle');
  const logoutBtn = document.getElementById('logoutBtn');

  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
  }
  window.setInterval(() => applyTheme(getAutoThemeByClock()), 60000);

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    const dict = I18N[currentLang];
    document.documentElement.setAttribute('lang', currentLang);
    document.documentElement.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('loma_v3_lang', currentLang);

    if (langToggle) langToggle.textContent = dict.langBtn;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (typeof dict[k] === 'string') el.textContent = dict[k];
    });

    renderInbox();
  }

  if (langToggle) langToggle.addEventListener('click', () => applyLanguage(currentLang === 'ar' ? 'en' : 'ar'));
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      DB.clearStaffSession();
      window.location.href = 'staff.html';
    });
  }

  function formatStatus(status, dict) {
    if (status === 'completed') return dict.statusCompleted;
    if (status === 'cancelled') return dict.statusCancelled;
    return dict.statusConfirmed;
  }

  function cleanPhoneForWa(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.startsWith('01')) return '20' + digits.slice(1);
    return digits;
  }

  function renderInbox() {
    const dict = I18N[currentLang];
    const isAr = currentLang === 'ar';
    const barber = DB.STAFF[activeBarberId];
    const barberName = isAr ? barber.nameAr : barber.nameEn;
    // Hide completed & cancelled bookings from Today's active queue while preserving time-ordered #s!
    const bookings = DB.getBookingsByBarber(activeBarberId)
      .filter((b) => b.status !== 'completed' && b.status !== 'cancelled');

    const titleEl = document.getElementById('barberPageTitle');
    const subEl = document.getElementById('barberPageSub');
    const listEl = document.getElementById('barberInboxList');

    const todayCairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
    document.title = `${dict.brandName} — ${barberName}`;
    if (titleEl) titleEl.textContent = dict.bookingsHeading(barberName);
    if (subEl) subEl.textContent = dict.bookingsSub(bookings.length, todayCairo);
    if (!listEl) return;

    listEl.innerHTML = '';

    if (bookings.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent = dict.emptyInbox;
      listEl.appendChild(empty);
      return;
    }

    bookings.forEach((bk) => {
      const srvName = isAr ? bk.serviceNameAr : bk.serviceNameEn;
      const createdStr = new Date(bk.createdAt).toLocaleString(isAr ? 'ar-EG' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
      const waDigits = cleanPhoneForWa(bk.clientPhone);

      const card = document.createElement('article');
      card.className = 'inbox-card';
      card.innerHTML = `
        <div class="inbox-card__top">
          <div class="inbox-card__subject">
            <span class="inbox-card__num">${dict.bookingNum(bk.barberBookingNumber)}</span>
            <h2 class="inbox-card__title"></h2>
          </div>
          <span class="inbox-card__status">${formatStatus(bk.status, dict)}</span>
        </div>
        <div class="inbox-card__body">
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblClient}</span>
            <span class="inbox-field__val" data-f="client"></span>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblPhone}</span>
            <a class="inbox-field__val" dir="ltr" data-f="phone"></a>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblService}</span>
            <span class="inbox-field__val" data-f="service"></span>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblDate}</span>
            <span class="inbox-field__val" dir="ltr">${bk.date}</span>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblTime}</span>
            <span class="inbox-field__val" dir="ltr">${DB.formatTime12h ? DB.formatTime12h(bk.time) : bk.time}</span>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblPrice}</span>
            <span class="inbox-field__val">${bk.priceEgp} ${dict.egp}</span>
          </div>
        </div>
        <div class="inbox-card__notes">
          <strong>${dict.lblNotes}:</strong> <span data-f="notes"></span>
        </div>
        <div class="inbox-card__foot">
          <span class="inbox-card__time">${dict.receivedAt}: ${createdStr}</span>
          <div class="inbox-card__btns">
            ${waDigits ? `<a class="btn btn--outline btn--sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${waDigits}"><span>${dict.whatsappClient}</span></a>` : ''}
            ${bk.status === 'confirmed' ? `<button type="button" class="btn btn--primary btn--sm" data-action="completed"><span>${dict.markDone}</span></button>` : ''}
            ${bk.status === 'confirmed' ? `<button type="button" class="btn btn--outline btn--sm" data-action="cancelled"><span>${dict.cancelBtn}</span></button>` : ''}
          </div>
        </div>
      `;

      card.querySelector('.inbox-card__title').textContent = dict.subjectTpl(bk.clientName, srvName);
      card.querySelector('[data-f="client"]').textContent = bk.clientName;
      const phoneEl = card.querySelector('[data-f="phone"]');
      phoneEl.textContent = bk.clientPhone;
      phoneEl.href = `tel:${bk.clientPhone}`;
      card.querySelector('[data-f="service"]').textContent = srvName;
      card.querySelector('[data-f="notes"]').textContent = bk.notes || dict.noNotes;

      card.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          await DB.updateBookingStatus(bk.id, btn.dataset.action);
          renderInbox();
        });
      });

      card.querySelectorAll('.btn').forEach(bindLiquid);
      listEl.appendChild(card);
    });
  }

  DB.subscribe(() => {
    if (isAuthorized()) renderInbox();
  });

  document.querySelectorAll('.btn').forEach(bindLiquid);
  applyTheme(currentTheme);
  applyLanguage(currentLang);
  checkAuth();
})();
