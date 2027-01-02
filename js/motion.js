/* ==========================================================================
   Loma Salon — Guest Site Motion, Theme, Clean Bilingual i18n,
   Entry Gate (Guest vs. Barber/Manager Code), Dynamic LomaDB Services,
   Strict Per-Barber Slot Lock & Sequential Per-Barber Queue Numbering
   ========================================================================== */

(function () {
  'use strict';

  const DB = window.LomaDB;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  /* ------------------------------------------------------------------------
     Translations (Clean, Understated Modern Egyptian Arabic & English)
     ------------------------------------------------------------------------ */
  const I18N = {
    en: {
      pageTitle: 'Loma Salon — Haircuts, Fades & Beard Care | Suez',
      brandName: 'Loma Salon',
      langBtn: 'عربي',
      navServices: 'Services',
      navCraft: 'Details',
      navSpace: 'The Shop',
      navBarbers: 'Barbers',
      navVisit: 'Visit',
      bookAppointment: 'Book Appointment',
      mobileAddress: 'Al-Zarayir, next to Al-Huda Mosque, Suez — Daily 12:00 PM – 12:00 AM',

      gateTitle: 'Welcome to Loma Salon',
      gateSubtitle: 'Choose how you want to continue',
      gateGuest: 'Continue as Guest',
      gateBarber: 'Barber / Manager Login',
      gateCodeLabel: 'Enter your access code',
      gateSubmit: 'Enter Dashboard',
      gateBack: 'Back',
      gateInvalid: 'Invalid access code. Please check and try again.',

      loyaltyNavLabel: 'Free Cut',
      loyaltyCheckTitle: 'Check Free Haircut',
      loyaltyCheckSub: 'Enter your WhatsApp number to see how many cuts are left for your free 6th cut',
      loyaltyCheckBtn: 'Check Progress',
      loyaltyCheckingBtn: 'Checking...',
      loyaltyBookNowBtn: 'Book Your Free Cut Now',
      ringSubDefault: 'cuts',
      ringSubLeft: (rem) => `${rem} left`,
      ringSubFree: 'FREE!',
      loyaltyMsgZero: 'No haircuts recorded yet — 5 cuts left to unlock your free 6th haircut.',
      loyaltyMsgProgress: (done, rem) => `You completed ${done} of 5 haircuts — only ${rem} left for your free 6th cut!`,
      loyaltyMsgFree: 'Congratulations! You completed 5 haircuts — your next (6th) haircut is FREE (0 EGP)!',

      heroLine1: 'Haircuts,',
      heroLine2: 'fades &',
      heroLine3: 'beard care.',
      heroDesc: 'Loma Salon in Al-Zarayir, Suez. Haircuts, fades, beard trimming, and hot towel shaves by appointment.',
      heroCtaPrimary: 'Book Appointment',
      heroCtaSecondary: 'Services & Prices',
      scrollHint: 'Scroll',

      marquee1: 'Haircuts',
      marquee2: 'Skin Fades',
      marquee3: 'Beard Care',
      marquee4: 'Hot Towel Shaves',
      marquee5: 'Al-Zarayir, Suez',

      servicesTitle: 'Services',
      servicesLead: 'Choose your service and book your time slot directly.',
      bookBtn: 'Book',
      byAppointment: 'By Appointment',
      minUnit: 'min',
      egpUnit: 'EGP',

      craftTitle: 'Attention to detail.',
      craftLead: 'Clean cuts, sterilized tools, and consistent care on every visit.',
      craft1Title: 'Tailored haircuts',
      craft1Text: 'Shaped to fit your hair type and natural growth so it stays neat between visits.',
      craft2Title: 'Beard & towel care',
      craft2Text: 'Warm towels, fresh single-use blades, and clean beard lines.',

      spaceTitle: 'Three chairs.<br />Calm space.',
      spaceText: 'A quiet, bright barbershop in Al-Zarayir, Suez designed for a comfortable appointment.',

      barbersTitle: 'Barbers',
      barbersLead: 'Choose your barber when booking your appointment.',
      barber1Name: 'Islam Salah (Loma)',
      bookWithIslam: 'Book with Islam',
      barber2Name: 'Omar Hany',
      bookWithOmar: 'Book with Omar',
      barber3Name: 'Mohamed Elshahat',
      bookWithMohamed: 'Book with Mohamed',

      stat1: 'Barbers',
      stat2Val: '45 min',
      stat2: 'Per appointment',
      stat3: 'Sterilized tools',

      visitTitle: 'Book your appointment.',
      visitLead: 'Select your service, barber, and preferred time in under a minute.',
      visitCta: 'Book Now',
      whatsappBtn: 'WhatsApp Salon',
      whatsappFab: 'WhatsApp',
      locationFab: 'Location',
      whatsappDirect: 'Chat on WhatsApp',

      locTitle: 'Location',
      locText: 'Al-Zarayir Area, next to Al-Huda Mosque<br />Suez, Egypt',
      hoursTitle: 'Opening Hours',
      hoursText: 'Saturday – Thursday: 12:00 PM – 12:00 AM<br />Friday: 2:00 PM – 1:00 AM',
      contactTitle: 'Contact',
      footerCopy: 'Loma Salon — Al-Zarayir, Suez.',

      drawerTitle: 'Book an Appointment',
      lblService: 'Service',
      lblBarber: 'Barber',
      optBarber1: 'Islam Salah (Loma)',
      optBarber2: 'Omar Hany',
      optBarber3: 'Mohamed Elshahat',
      optBarberAny: 'First Available Barber',
      lblDate: 'Date',
      lblTime: 'Time',
      slotBookedTag: 'Booked',
      slotDayOffTag: 'Day Off',
      lblName: 'Full Name',
      phName: 'Ahmed Tarek',
      lblPhone: 'Phone Number',
      phPhone: 'Please enter your WhatsApp-linked phone number',
      lblNotes: 'Notes (optional)',
      phNotes: 'Any preference for your haircut or beard',
      totalLabel: 'Total',
      freeFifthReason: 'Free (0 EGP) — Your 6th visit loyalty reward after 5 completed haircuts.',
      visitProgressReason: (n) => `Visit ${n} of 6 — After 5 haircuts, your 6th is free.`,
      confirmBtn: 'Confirm Reservation',
      sendingBtn: 'Booking...',
      errMissing: 'Please enter your name, phone number, and preferred date.',
      errInvalidPhone: 'Phone number must be exactly 11 digits.',
      errRateLimited: 'Maximum 3 active bookings per day for this phone number.',
      errNetwork: 'Connection issue. Please check your internet and try again.',
      errSlotTaken: (barberName) => `This time is already booked with ${barberName}. Please choose another time.`,
      errBarberDayOff: (barberName) => `${barberName} is off on this date. Please choose another date or barber.`,
      errAllTaken: 'All barbers are booked at this time. Please choose another time.',
      successTitle: 'Appointment Confirmed',
      successNote: 'Al-Zarayir, next to Al-Huda Mosque, Suez. Please arrive 5 minutes before your time.',
      cancelHint: 'If you want to cancel your booking, message the salon on WhatsApp.',
      bookAnother: 'Book Another Time',
      badgeTpl: (barberShort, num) => `Booking #${num} with ${barberShort}`,
      summaryTpl: (name, service, barber, date, time, num) =>
        `${name} — Your ${service} with ${barber} is confirmed for ${date} at ${time} (Booking #${num} with ${barber}).`,
    },

    ar: {
      pageTitle: 'لوما صالون — حلاقة شعر، تدريج وعناية بالدقن | السويس',
      brandName: 'لوما صالون',
      langBtn: 'EN',
      navServices: 'الخدمات',
      navCraft: 'تفاصيل الشغل',
      navSpace: 'المكان',
      navBarbers: 'الحلاقين',
      navVisit: 'العنوان',
      bookAppointment: 'احجز ميعادك',
      mobileAddress: 'السويس — منطقة الزراير، جنب مسجد الهدى — يومياً 12:00 PM – 12:00 AM',

      gateTitle: 'أهلاً بيك في لوما صالون',
      gateSubtitle: 'اختار طريقة الدخول',
      gateGuest: 'دخول كـ ضيف',
      gateBarber: 'دخول حلاق / إدارة',
      gateCodeLabel: 'ادخل الكود الخاص بيك',
      gateSubmit: 'دخول',
      gateBack: 'رجوع',
      gateInvalid: 'الكود غير صحيح، تأكد منه وحاول تاني.',

      loyaltyNavLabel: 'حلاقتك المجانية',
      loyaltyCheckTitle: 'كشف الحلقات المجانية',
      loyaltyCheckSub: 'ادخل رقم الواتساب عشان تعرف فاضلك كام حلقة على السادسة المجانية',
      loyaltyCheckBtn: 'كشف الرصيد',
      loyaltyCheckingBtn: 'جاري الكشف...',
      loyaltyBookNowBtn: 'احجز حلاقتك المجانية دلوقتي',
      ringSubDefault: 'حلقات',
      ringSubLeft: (rem) => `فاضل ${rem}`,
      ringSubFree: 'مجانية!',
      loyaltyMsgZero: 'لسه مفيش حلقات مسجلة بالرقم ده — فاضلك 5 حلقات وتاخد السادسة مجاناً.',
      loyaltyMsgProgress: (done, rem) => `حالق ${done} من 5 — فاضلك ${rem} حلقات بس وتاخد السادسة مجاناً!`,
      loyaltyMsgFree: 'مبروك! كملت 5 حلقات — حلاقتك الجاية (السادسة) مجاناً (0 ج.م)!',

      heroLine1: 'حلاقة شعر،',
      heroLine2: 'تدريج،',
      heroLine3: 'وعناية بالدقن.',
      heroDesc: 'لوما صالون في منطقة الزراير بالسويس. قص شعر، تدريج، وتحديد دقن بالحجز المسبق.',
      heroCtaPrimary: 'احجز ميعادك',
      heroCtaSecondary: 'الخدمات والأسعار',
      scrollHint: 'لتحت',

      marquee1: 'قص شعر',
      marquee2: 'تدريج زيرو',
      marquee3: 'تحديد دقن',
      marquee4: 'حلاقة فوطة سخنة',
      marquee5: 'الزراير — السويس',

      servicesTitle: 'الخدمات',
      servicesLead: 'اختار الخدمة المناسبة ليك واحجز ميعادك مباشرة.',
      bookBtn: 'احجز',
      byAppointment: 'بالحجز المسبق',
      minUnit: 'دقيقة',
      egpUnit: 'ج.م',

      craftTitle: 'تفاصيل الشغل.',
      craftLead: 'أدوات متعقمة، شغل هادي، واهتمام بكل تفصيلة في كل زيارة.',
      craft1Title: 'قصة مناسبة لشعرك',
      craft1Text: 'قصة مرتبة على طبيعة شعرك عشان تفضل متناسقة معاك لحد الزيارة الجاية.',
      craft2Title: 'عناية بالدقن والبشرة',
      craft2Text: 'فوطة سخنة، شفرات جديدة لكل عميل، وتحديد دقيق للدقن.',

      spaceTitle: 'تلات كراسي.<br />هدوء وراحة.',
      spaceText: 'مكان هادي ومريح في منطقة الزراير بالسويس عشان تاخد ميعادك براحتك.',

      barbersTitle: 'الحلاقين',
      barbersLead: 'اختار الحلاق اللي تحب تحجز معاه.',
      barber1Name: 'إسلام صلاح (لوما)',
      bookWithIslam: 'احجز مع إسلام',
      barber2Name: 'عمر هاني',
      bookWithOmar: 'احجز مع عمر',
      barber3Name: 'محمد الشحات',
      bookWithMohamed: 'احجز مع محمد',

      stat1: 'حلاقين',
      stat2Val: '45 دقيقة',
      stat2: 'مدة الميعاد',
      stat3: 'تعقيم للأدوات',

      visitTitle: 'احجز ميعادك.',
      visitLead: 'اختار الخدمة والحلاق والوقت المناسب ليك في أقل من دقيقة.',
      visitCta: 'احجز دلوقتي',
      whatsappBtn: 'واتساب المحل',
      whatsappFab: 'واتساب',
      locationFab: 'الموقع',
      whatsappDirect: 'تواصل على واتساب',

      locTitle: 'العنوان',
      locText: 'السويس — منطقة الزراير، جنب مسجد الهدى<br />مصر',
      hoursTitle: 'المواعيد',
      hoursText: 'السبت – الخميس: 12:00 PM – 12:00 AM<br />الجمعة: 2:00 PM – 1:00 AM',
      contactTitle: 'التواصل',
      footerCopy: 'لوما صالون — منطقة الزراير، السويس.',

      drawerTitle: 'احجز ميعادك',
      lblService: 'الخدمة',
      lblBarber: 'الحلاق',
      optBarber1: 'إسلام صلاح (لوما)',
      optBarber2: 'عمر هاني',
      optBarber3: 'محمد الشحات',
      optBarberAny: 'أول حلاق متاح',
      lblDate: 'اليوم',
      lblTime: 'الساعة',
      slotBookedTag: 'محجوز',
      slotDayOffTag: 'إجازة',
      lblName: 'الاسم',
      phName: 'أحمد طارق',
      lblPhone: 'رقم الموبايل',
      phPhone: 'برجاء إدخال الرقم المربوط بالواتساب',
      lblNotes: 'ملاحظات (اختياري)',
      phNotes: 'أي ملاحظة خاصة بالقصة أو الدقن',
      totalLabel: 'الإجمالي',
      freeFifthReason: 'مجاناً (0 ج.م) — هديتك في الزيارة السادسة بعد 5 حلقات مكتملة.',
      visitProgressReason: (n) => `دي زيارتك رقم ${n} من 6 — بعد 5 حلقات، السادسة مجاناً.`,
      confirmBtn: 'تأكيد الحجز',
      sendingBtn: 'جاري الحجز...',
      errMissing: 'من فضلك اكتب الاسم ورقم الموبايل واختار اليوم.',
      errInvalidPhone: 'رقم الموبايل لازم يكون مكون من 11 رقم بالظبط.',
      errRateLimited: 'الحد الأقصى 3 حجوزات في نفس اليوم لنفس رقم الموبايل.',
      errNetwork: 'في مشكلة في الاتصال بالإنترنت. حاول تاني.',
      errSlotTaken: (barberName) => `الميعاد ده محجوز بالفعل عند ${barberName}، اختار ميعاد تاني.`,
      errBarberDayOff: (barberName) => `${barberName} في إجازة اليوم ده، اختار يوم تاني أو حلاق تاني.`,
      errAllTaken: 'كل الحلاقين محجوزين في الساعة دي، اختار ميعاد تاني.',
      successTitle: 'تم تأكيد الحجز',
      successNote: 'العنوان: السويس — منطقة الزراير، جنب مسجد الهدى. يرجى الوصول قبل الميعاد بـ 5 دقايق.',
      cancelHint: 'لو حابب تلغي الحجز، كلم المحل على الواتساب.',
      bookAnother: 'حجز ميعاد تاني',
      badgeTpl: (barberShort, num) => `رقم حجزك عند ${barberShort}: #${num}`,
      summaryTpl: (name, service, barber, date, time, num) =>
        `${name} — تم حجز (${service}) مع ${barber} يوم ${date} الساعة ${time}. رقم حجزك عنده هو #${num}.`,
    },
  };

  function getAutoThemeByClock() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'light' : 'dark';
  }

  let currentLang = localStorage.getItem('loma_v3_lang') || 'ar';
  let currentTheme = getAutoThemeByClock();
  let activeServiceIndex = 0;

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     Liquid Wave Helper (reusable for dynamically rendered buttons too)
     ------------------------------------------------------------------------ */
  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function bindLiquidButton(btn) {
    if (!btn || btn.dataset.waveBound) return;
    btn.dataset.waveBound = '1';
    const setOrigin = (e) => {
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty('--wave-x', `${clamp(x, 0, 100).toFixed(1)}%`);
      btn.style.setProperty('--wave-y', `${clamp(y, 0, 100).toFixed(1)}%`);
    };
    btn.addEventListener('pointerenter', setOrigin);
    btn.addEventListener('pointerdown', (e) => {
      setOrigin(e);
      btn.classList.add('is-filling');
      window.setTimeout(() => btn.classList.remove('is-filling'), 650);
    });
  }

  function bindAllLiquidButtons() {
    document.querySelectorAll('.btn, .service-row__book, .barber-card__btn').forEach(bindLiquidButton);
  }

  /* ------------------------------------------------------------------------
     Dynamic Services Rendering from LomaDB (Live Sync with Kareem's Edits!)
     ------------------------------------------------------------------------ */
  const servicesListEl = document.getElementById('servicesList');
  const previewImg = document.getElementById('servicePreviewImg');
  const previewLabel = document.getElementById('servicePreviewLabel');
  const bookingServiceSelect = document.getElementById('bookingService');
  let currentPreviewSrc = previewImg ? previewImg.getAttribute('src') : '';

  function renderServices() {
    if (!DB) return;
    const services = DB.getServices();
    const dict = I18N[currentLang];
    const isAr = currentLang === 'ar';

    if (activeServiceIndex >= services.length) activeServiceIndex = 0;

    // 1. Render main Services section rows
    if (servicesListEl) {
      servicesListEl.innerHTML = '';
      services.forEach((srv, idx) => {
        const name = isAr ? srv.nameAr : srv.nameEn;
        const desc = isAr ? srv.descAr : srv.descEn;
        const numStr = String(idx + 1).padStart(2, '0');

        const row = document.createElement('article');
        row.className = 'service-row' + (idx === activeServiceIndex ? ' is-active' : '');
        row.innerHTML = `
          <div class="service-row__main">
            <span class="service-row__num">${numStr}</span>
            <div class="service-row__info">
              <h3 class="service-row__title"></h3>
              <p class="service-row__desc"></p>
            </div>
          </div>
          <div class="service-row__meta">
            <span class="service-row__duration">${srv.durationMin} ${dict.minUnit}</span>
            <span class="service-row__price">${srv.priceEgp} ${dict.egpUnit}</span>
            <button type="button" class="service-row__book"><span>${dict.bookBtn}</span></button>
          </div>
        `;
        row.querySelector('.service-row__title').textContent = name;
        row.querySelector('.service-row__desc').textContent = desc;

        const bookBtn = row.querySelector('.service-row__book');
        bindLiquidButton(bookBtn);
        bookBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openBooking(srv.id, null);
        });

        const activate = () => {
          activeServiceIndex = idx;
          servicesListEl.querySelectorAll('.service-row').forEach((r) => r.classList.remove('is-active'));
          row.classList.add('is-active');
          if (previewLabel) previewLabel.textContent = name;
          if (previewImg && srv.image && srv.image !== currentPreviewSrc) {
            currentPreviewSrc = srv.image;
            previewImg.classList.add('is-switching');
            window.setTimeout(() => {
              previewImg.setAttribute('src', srv.image);
              previewImg.classList.remove('is-switching');
            }, 140);
          }
        };

        row.addEventListener('mouseenter', activate);
        row.addEventListener('click', activate);
        servicesListEl.appendChild(row);
      });

      const activeSrv = services[activeServiceIndex];
      if (activeSrv && previewLabel) {
        previewLabel.textContent = isAr ? activeSrv.nameAr : activeSrv.nameEn;
      }
    }

    // 2. Render Booking Drawer Service dropdown
    if (bookingServiceSelect) {
      const prevVal = bookingServiceSelect.value;
      bookingServiceSelect.innerHTML = '';
      services.forEach((srv) => {
        const name = isAr ? srv.nameAr : srv.nameEn;
        const opt = document.createElement('option');
        opt.value = srv.id;
        opt.textContent = `${name} — ${srv.durationMin} ${dict.minUnit} — ${srv.priceEgp} ${dict.egpUnit}`;
        bookingServiceSelect.appendChild(opt);
      });
      if (prevVal && services.some((s) => s.id === prevVal)) {
        bookingServiceSelect.value = prevVal;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Theme & Language Controls
     ------------------------------------------------------------------------ */
  const langToggle = document.getElementById('langToggle');

  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
  }

  function syncAutoTheme() {
    applyTheme(getAutoThemeByClock());
  }
  window.setInterval(syncAutoTheme, 60000);

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    const dict = I18N[currentLang];
    const isAr = currentLang === 'ar';

    document.documentElement.setAttribute('lang', currentLang);
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.title = dict.pageTitle;
    localStorage.setItem('loma_v3_lang', currentLang);

    if (langToggle) langToggle.textContent = dict.langBtn;

    const heroImg = document.querySelector('.hero__img');
    if (heroImg) {
      heroImg.setAttribute('src', isAr ? 'assets/images/hero-light.jpg' : 'assets/images/hero-light-en.jpg');
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined && typeof dict[key] === 'string') {
        if (dict[key].includes('<br')) el.innerHTML = dict[key];
        else el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    renderServices();
    renderAvailableTimeSlots();
    updateBookingTotalUI();
    requestAnimationFrame(measureMarquee);
  }

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });
  }

  /* ------------------------------------------------------------------------
     Entry Gate Modal (Guest vs. Barber/Manager Access Code)
     ------------------------------------------------------------------------ */
  const entryGate = document.getElementById('entryGate');
  const gateChoices = document.getElementById('gateChoices');
  const gateCodeForm = document.getElementById('gateCodeForm');
  const staffCodeInput = document.getElementById('staffCodeInput');
  const gateError = document.getElementById('gateError');
  const enterAsGuestBtn = document.getElementById('enterAsGuest');
  const enterAsBarberBtn = document.getElementById('enterAsBarber');
  const gateBackBtn = document.getElementById('gateBackBtn');
  const openGateBtn = document.getElementById('openGateBtn');
  const mobileStaffLoginBtn = document.getElementById('mobileStaffLoginBtn');

  function openEntryGate(showCodeDirectly) {
    if (!entryGate) return;
    if (gateError) gateError.textContent = '';
    if (staffCodeInput) staffCodeInput.value = '';
    if (showCodeDirectly) {
      if (gateChoices) gateChoices.hidden = true;
      if (gateCodeForm) gateCodeForm.hidden = false;
      window.setTimeout(() => staffCodeInput?.focus(), 100);
    } else {
      if (gateChoices) gateChoices.hidden = false;
      if (gateCodeForm) gateCodeForm.hidden = true;
    }
    entryGate.classList.add('is-open');
    entryGate.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeEntryGate() {
    if (!entryGate) return;
    entryGate.classList.remove('is-open');
    entryGate.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  if (enterAsGuestBtn) {
    enterAsGuestBtn.addEventListener('click', () => {
      DB?.markGuestEntered();
      closeEntryGate();
    });
  }

  if (enterAsBarberBtn) {
    enterAsBarberBtn.addEventListener('click', () => {
      if (gateChoices) gateChoices.hidden = true;
      if (gateCodeForm) gateCodeForm.hidden = false;
      if (gateError) gateError.textContent = '';
      staffCodeInput?.focus();
    });
  }

  if (gateBackBtn) {
    gateBackBtn.addEventListener('click', () => {
      if (gateCodeForm) gateCodeForm.hidden = true;
      if (gateChoices) gateChoices.hidden = false;
      if (gateError) gateError.textContent = '';
    });
  }

  if (openGateBtn) {
    openGateBtn.addEventListener('click', () => openEntryGate(false));
  }

  /* ------------------------------------------------------------------------
     Guest Loyalty Progress Ring Checker Modal
     ------------------------------------------------------------------------ */
  const loyaltyCheckModal = document.getElementById('loyaltyCheckModal');
  const openLoyaltyCheckBtn = document.getElementById('openLoyaltyCheckBtn');
  const mobileLoyaltyCheckBtn = document.getElementById('mobileLoyaltyCheckBtn');
  const closeLoyaltyCheckBtn = document.getElementById('closeLoyaltyCheck');
  const loyaltyCheckForm = document.getElementById('loyaltyCheckForm');
  const loyaltyPhoneInput = document.getElementById('loyaltyPhoneInput');
  const loyaltyCheckError = document.getElementById('loyaltyCheckError');
  const loyaltyCheckResult = document.getElementById('loyaltyCheckResult');
  const loyaltyRingWrap = document.getElementById('loyaltyRingWrap');
  const loyaltyRingFill = document.getElementById('loyaltyRingFill');
  const loyaltyRingCount = document.getElementById('loyaltyRingCount');
  const loyaltyRingSub = document.getElementById('loyaltyRingSub');
  const loyaltyBookFreeBtn = document.getElementById('loyaltyBookFreeBtn');
  const RING_CIRCUMFERENCE = 2 * Math.PI * 56; // 351.858

  function setRingProgress(doneCount, isFree) {
    if (!loyaltyRingFill) return;
    const ratio = isFree ? 1 : clamp(doneCount / 5, 0, 1);
    const offset = RING_CIRCUMFERENCE * (1 - ratio);
    loyaltyRingFill.style.strokeDasharray = `${RING_CIRCUMFERENCE.toFixed(2)}`;
    loyaltyRingFill.style.strokeDashoffset = `${offset.toFixed(2)}`;
  }

  function openLoyaltyModal() {
    setMobileMenu(false);
    if (!loyaltyCheckModal) return;
    const dict = I18N[currentLang];
    if (loyaltyCheckError) loyaltyCheckError.textContent = '';
    if (loyaltyCheckResult) loyaltyCheckResult.textContent = dict.loyaltyCheckSub;
    if (loyaltyRingCount) loyaltyRingCount.textContent = '0 / 5';
    if (loyaltyRingSub) loyaltyRingSub.textContent = dict.ringSubDefault;
    if (loyaltyBookFreeBtn) loyaltyBookFreeBtn.hidden = true;
    loyaltyRingWrap?.classList.remove('is-spinning');
    setRingProgress(0, false);

    loyaltyCheckModal.classList.add('is-open');
    loyaltyCheckModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    window.setTimeout(() => loyaltyPhoneInput?.focus(), 120);
  }

  function closeLoyaltyModal() {
    if (!loyaltyCheckModal) return;
    loyaltyCheckModal.classList.remove('is-open');
    loyaltyCheckModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
  }

  if (openLoyaltyCheckBtn) openLoyaltyCheckBtn.addEventListener('click', openLoyaltyModal);
  if (mobileLoyaltyCheckBtn) mobileLoyaltyCheckBtn.addEventListener('click', openLoyaltyModal);
  if (closeLoyaltyCheckBtn) closeLoyaltyCheckBtn.addEventListener('click', closeLoyaltyModal);
  if (loyaltyCheckModal) {
    loyaltyCheckModal.addEventListener('click', (e) => {
      if (e.target === loyaltyCheckModal) closeLoyaltyModal();
    });
  }

  if (loyaltyBookFreeBtn) {
    loyaltyBookFreeBtn.addEventListener('click', async () => {
      const ph = loyaltyPhoneInput?.value.trim() || '';
      closeLoyaltyModal();
      await openBooking(null, null);
      if (bookingPhoneInput && ph) {
        bookingPhoneInput.value = ph;
        refreshLoyaltyForPhone();
      }
    });
  }

  if (loyaltyCheckForm) {
    loyaltyCheckForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!DB) return;
      const dict = I18N[currentLang];
      if (loyaltyCheckError) loyaltyCheckError.textContent = '';

      const rawPhone = loyaltyPhoneInput?.value.trim() || '';
      const digits = rawPhone.replace(/\D/g, '');
      if (digits.length !== 11) {
        if (loyaltyCheckError) loyaltyCheckError.textContent = dict.errInvalidPhone;
        return;
      }

      const submitBtn = document.getElementById('loyaltyCheckSubmit');
      const submitSpan = submitBtn?.querySelector('span');
      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = dict.loyaltyCheckingBtn;

      // Reset arc & spin smoothly while fetching from Supabase
      setRingProgress(0.22, false);
      loyaltyRingWrap?.classList.add('is-spinning');

      const [status] = await Promise.all([
        DB.checkLoyaltyStatus(digits),
        new Promise((r) => setTimeout(r, 700)),
      ]);

      loyaltyRingWrap?.classList.remove('is-spinning');
      if (submitBtn) submitBtn.disabled = false;
      if (submitSpan) submitSpan.textContent = dict.loyaltyCheckBtn;

      const doneInCycle = status.isNextFree ? 5 : (status.completedCount % 6);
      const remaining = Math.max(0, 5 - doneInCycle);

      // Reset to 0 briefly then sweep smoothly clockwise to the exact limit!
      setRingProgress(0, false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setRingProgress(doneInCycle, status.isNextFree);
        });
      });

      if (loyaltyRingCount) loyaltyRingCount.textContent = `${doneInCycle} / 5`;
      if (loyaltyRingSub) {
        loyaltyRingSub.textContent = status.isNextFree
          ? dict.ringSubFree
          : dict.ringSubLeft(remaining);
      }

      if (loyaltyCheckResult) {
        if (status.isNextFree) {
          loyaltyCheckResult.textContent = dict.loyaltyMsgFree;
        } else if (doneInCycle === 0) {
          loyaltyCheckResult.textContent = dict.loyaltyMsgZero;
        } else {
          loyaltyCheckResult.textContent = dict.loyaltyMsgProgress(doneInCycle, remaining);
        }
      }

      if (loyaltyBookFreeBtn) {
        loyaltyBookFreeBtn.hidden = !status.isNextFree;
      }
    });
  }

  if (mobileStaffLoginBtn) {
    mobileStaffLoginBtn.addEventListener('click', () => {
      setMobileMenu(false);
      openEntryGate(true);
    });
  }

  if (gateCodeForm) {
    gateCodeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dict = I18N[currentLang];
      const submitBtn = gateCodeForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      const staff = await DB?.verifyStaffCode(staffCodeInput?.value || '');
      if (submitBtn) submitBtn.disabled = false;
      if (!staff) {
        if (gateError) gateError.textContent = dict.gateInvalid;
        return;
      }
      if (staff.role === 'manager') {
        window.location.href = 'manager.html';
      } else {
        window.location.href = `barber.html?staff=${encodeURIComponent(staff.id)}`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     1. Intro Curtain Reveal
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');
  const heroRevealLines = document.querySelectorAll('[data-hero-reveal]');
  const heroFadeItems = document.querySelectorAll('[data-hero-fade]');

  heroRevealLines.forEach((el, idx) => {
    el.style.transitionDelay = `${0.16 + idx * 0.1}s`;
  });
  heroFadeItems.forEach((el, idx) => {
    el.style.transitionDelay = `${0.46 + idx * 0.1}s`;
  });

  function revealSite() {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    if (preloader) preloader.classList.add('is-done');
  }

  if (prefersReducedMotion || !preloader) {
    revealSite();
  } else {
    requestAnimationFrame(() => {
      if (preloaderBar) preloaderBar.style.transform = 'scaleX(1)';
    });
    window.setTimeout(revealSite, 680);
  }

  /* ------------------------------------------------------------------------
     2. Header & Mobile Menu
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  function setMobileMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileNav.setAttribute('aria-hidden', String(!open));
    mobileNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      setMobileMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  document.querySelectorAll('.mobile-nav__link').forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  /* ------------------------------------------------------------------------
     3. Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll('[data-reveal-lines], [data-reveal-fade], [data-reveal-media]');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     4. Scroll & Marquee Motion Loop
     ------------------------------------------------------------------------ */
  const heroMedia = document.querySelector('[data-hero-parallax]');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  const spaceExpand = document.getElementById('spaceExpand');
  const marqueeTrack = document.getElementById('marqueeTrack');

  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;
  let marqueeOffset = 0;
  let marqueeHalfWidth = 0;

  function measureMarquee() {
    if (!marqueeTrack) return;
    const firstGroup = marqueeTrack.querySelector('.marquee__group');
    if (firstGroup) {
      marqueeHalfWidth = firstGroup.getBoundingClientRect().width;
    }
  }
  window.addEventListener('resize', measureMarquee, { passive: true });

  function tickMotion() {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 40);
    }

    const delta = scrollY - lastScrollY;
    lastScrollY = scrollY;
    scrollVelocity += (delta - scrollVelocity) * 0.12;

    if (!prefersReducedMotion) {
      if (heroMedia && scrollY < vh * 1.4 && window.innerWidth > 768) {
        heroMedia.style.transform = `translate3d(0, ${(scrollY * 0.16).toFixed(2)}px, 0)`;
      } else if (heroMedia && window.innerWidth <= 768) {
        heroMedia.style.transform = 'none';
      }

      if (window.innerWidth > 768) {
        parallaxItems.forEach((img) => {
          const rect = img.parentElement.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > vh + 120) return;
          const speed = parseFloat(img.dataset.parallax) || 0.08;
          const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
          const translateY = progress * -80 * speed * 10;
          img.style.transform = `scale(1.08) translate3d(0, ${clamp(translateY, -40, 40).toFixed(2)}px, 0)`;
        });
      }

      if (spaceExpand && window.innerWidth > 1024) {
        const rect = spaceExpand.getBoundingClientRect();
        const progress = clamp((vh - rect.top) / (vh * 0.72), 0, 1);
        spaceExpand.style.width = `${(90 + progress * 10).toFixed(2)}%`;
      } else if (spaceExpand && window.innerWidth <= 1024) {
        spaceExpand.style.width = '100%';
      }

      if (marqueeTrack && marqueeHalfWidth > 0) {
        const boost = clamp(Math.abs(scrollVelocity) * 0.18, 0, 5);
        marqueeOffset -= 0.6 + boost;
        if (Math.abs(marqueeOffset) >= marqueeHalfWidth) {
          marqueeOffset += marqueeHalfWidth;
        }
        marqueeTrack.style.transform = `translate3d(${marqueeOffset.toFixed(2)}px, 0, 0)`;
      }
    }

    requestAnimationFrame(tickMotion);
  }

  /* ------------------------------------------------------------------------
     5. Magnetic Buttons (Desktop Only)
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Booking Drawer (LomaDB + Double-Booking Lock + Per-Barber Queue #)
     ------------------------------------------------------------------------ */
  const bookingBackdrop = document.getElementById('bookingBackdrop');
  const bookingDrawer = document.getElementById('bookingDrawer');
  const closeBookingBtn = document.getElementById('closeBooking');
  const bookingForm = document.getElementById('bookingForm');
  const bookingBarberSelect = document.getElementById('bookingBarber');
  const bookingDateInput = document.getElementById('bookingDate');
  const bookingTimeSelect = document.getElementById('bookingTime');
  const bookingPhoneInput = document.getElementById('bookingPhone');
  const bookingTotalPrice = document.getElementById('bookingTotalPrice');
  const bookingTotalReason = document.getElementById('bookingTotalReason');
  const bookingError = document.getElementById('bookingError');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingSummary = document.getElementById('bookingSummary');
  const bookingNumberBadge = document.getElementById('bookingNumberBadge');
  const bookingReset = document.getElementById('bookingReset');

  let currentLoyalty = { completedCount: 0, nextVisitNumber: 1, isNextFree: false };
  let loyaltyTimer = null;

  function updateBookingTotalUI() {
    if (!DB || !bookingTotalPrice) return;
    const dict = I18N[currentLang];
    const services = DB.getServices();
    const selectedId = bookingServiceSelect ? bookingServiceSelect.value : '';
    const srv = services.find((s) => s.id === selectedId) || services[0];
    const basePrice = srv ? srv.priceEgp : 0;

    if (currentLoyalty.isNextFree) {
      bookingTotalPrice.textContent = `0 ${dict.egpUnit}`;
      if (bookingTotalReason) {
        bookingTotalReason.textContent = dict.freeFifthReason;
        bookingTotalReason.hidden = false;
      }
    } else {
      bookingTotalPrice.textContent = `${basePrice} ${dict.egpUnit}`;
      if (bookingTotalReason) {
        if (currentLoyalty.completedCount > 0) {
          bookingTotalReason.textContent = dict.visitProgressReason(currentLoyalty.nextVisitNumber);
          bookingTotalReason.hidden = false;
        } else {
          bookingTotalReason.textContent = '';
          bookingTotalReason.hidden = true;
        }
      }
    }
  }

  async function refreshLoyaltyForPhone() {
    if (!DB || !bookingPhoneInput) return;
    currentLoyalty = await DB.checkLoyaltyStatus(bookingPhoneInput.value);
    updateBookingTotalUI();
  }

  if (bookingServiceSelect) {
    bookingServiceSelect.addEventListener('change', updateBookingTotalUI);
  }
  if (bookingPhoneInput) {
    bookingPhoneInput.addEventListener('input', () => {
      window.clearTimeout(loyaltyTimer);
      loyaltyTimer = window.setTimeout(refreshLoyaltyForPhone, 320);
    });
    bookingPhoneInput.addEventListener('blur', refreshLoyaltyForPhone);
  }

  if (bookingDateInput) {
    const today = new Date();
    const fmt = (d) => d.toISOString().split('T')[0];
    bookingDateInput.min = fmt(today);
    bookingDateInput.value = fmt(today);
  }

  function renderAvailableTimeSlots() {
    if (!DB || !bookingTimeSelect) return;
    const dict = I18N[currentLang];
    const barberId = bookingBarberSelect ? bookingBarberSelect.value : 'islam';
    const date = bookingDateInput ? bookingDateInput.value : '';
    const prevSelected = bookingTimeSelect.value;

    bookingTimeSelect.innerHTML = '';
    let firstFreeValue = null;

    const isDayOff = barberId !== 'any' && DB.isBarberDayOff && DB.isBarberDayOff(barberId, date);

    DB.TIME_SLOTS.forEach((slot) => {
      let taken = false;
      if (barberId === 'any') {
        taken = DB.BARBER_IDS.every((id) => DB.isSlotTaken(id, date, slot));
      } else {
        taken = isDayOff || DB.isSlotTaken(barberId, date, slot);
      }

      const opt = document.createElement('option');
      opt.value = slot;
      opt.disabled = taken;
      const label12 = DB.formatTime12h ? DB.formatTime12h(slot) : slot;
      const tag = isDayOff ? dict.slotDayOffTag : dict.slotBookedTag;
      opt.textContent = taken ? `${label12} — ${tag}` : label12;
      bookingTimeSelect.appendChild(opt);

      if (!taken && !firstFreeValue) firstFreeValue = slot;
    });

    // Keep previous selection if still free, otherwise jump to first free slot
    const prevOpt = Array.from(bookingTimeSelect.options).find((o) => o.value === prevSelected && !o.disabled);
    if (prevOpt) {
      bookingTimeSelect.value = prevSelected;
    } else if (firstFreeValue) {
      bookingTimeSelect.value = firstFreeValue;
    }
  }

  if (bookingBarberSelect) bookingBarberSelect.addEventListener('change', renderAvailableTimeSlots);
  if (bookingDateInput) {
    bookingDateInput.addEventListener('change', async () => {
      await DB?.fetchBookedSlots(bookingDateInput.value);
      renderAvailableTimeSlots();
    });
  }

  async function openBooking(presetServiceId, presetBarberId) {
    setMobileMenu(false);
    if (bookingForm && bookingSuccess) {
      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
    }
    if (bookingError) bookingError.textContent = '';

    renderServices();
    if (presetServiceId && bookingServiceSelect) {
      bookingServiceSelect.value = presetServiceId;
    }
    if (presetBarberId && bookingBarberSelect) {
      bookingBarberSelect.value = presetBarberId;
    }
    if (bookingDateInput?.value) {
      await DB?.fetchBookedSlots(bookingDateInput.value);
    }
    renderAvailableTimeSlots();
    updateBookingTotalUI();

    if (bookingBackdrop) {
      bookingBackdrop.classList.add('is-open');
      bookingBackdrop.setAttribute('aria-hidden', 'false');
    }
    if (bookingDrawer) {
      bookingDrawer.classList.add('is-open');
      bookingDrawer.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('drawer-open');
  }

  function closeBooking() {
    if (bookingBackdrop) {
      bookingBackdrop.classList.remove('is-open');
      bookingBackdrop.setAttribute('aria-hidden', 'true');
    }
    if (bookingDrawer) {
      bookingDrawer.classList.remove('is-open');
      bookingDrawer.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('drawer-open');
  }

  document.querySelectorAll('[data-open-booking]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openBooking(trigger.dataset.presetService || null, trigger.dataset.presetBarber || null);
    });
  });

  if (closeBookingBtn) closeBookingBtn.addEventListener('click', closeBooking);
  if (bookingBackdrop) bookingBackdrop.addEventListener('click', closeBooking);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBooking();
      closeLoyaltyModal();
      setMobileMenu(false);
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!DB) return;
      const dict = I18N[currentLang];
      if (bookingError) bookingError.textContent = '';

      const serviceId = bookingServiceSelect ? bookingServiceSelect.value : '';
      const barberId = bookingBarberSelect ? bookingBarberSelect.value : 'islam';
      const date = bookingDateInput ? bookingDateInput.value : '';
      const time = bookingTimeSelect ? bookingTimeSelect.value : '';
      const name = document.getElementById('bookingName')?.value.trim() || '';
      const phone = document.getElementById('bookingPhone')?.value.trim() || '';
      const notes = document.getElementById('bookingNotes')?.value.trim() || '';

      if (!name || !phone || !date || !time) {
        if (bookingError) bookingError.textContent = dict.errMissing;
        return;
      }

      const phoneDigits = phone.replace(/\D/g, '');
      if (phoneDigits.length !== 11) {
        if (bookingError) bookingError.textContent = dict.errInvalidPhone;
        return;
      }

      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const submitSpan = submitBtn ? submitBtn.querySelector('span') : null;
      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = dict.sendingBtn;

      const result = await DB.createBooking({
        barberId,
        serviceId,
        date,
        time,
        clientName: name,
        clientPhone: phone,
        notes,
      });

      if (submitBtn) submitBtn.disabled = false;
      if (submitSpan) submitSpan.textContent = dict.confirmBtn;

      if (!result.ok) {
        if (result.error === 'ALL_TAKEN') {
          if (bookingError) bookingError.textContent = dict.errAllTaken;
        } else if (result.error === 'BARBER_DAY_OFF') {
          const staff = DB.STAFF[result.barberId];
          const bName = currentLang === 'ar' ? staff.nameAr : staff.nameEn;
          if (bookingError) bookingError.textContent = dict.errBarberDayOff(bName);
        } else if (result.error === 'SLOT_TAKEN') {
          const staff = DB.STAFF[result.barberId];
          const bName = currentLang === 'ar' ? staff.nameAr : staff.nameEn;
          if (bookingError) bookingError.textContent = dict.errSlotTaken(bName);
        } else if (result.error === 'RATE_LIMITED') {
          if (bookingError) bookingError.textContent = dict.errRateLimited;
        } else if (result.error === 'INVALID_PHONE') {
          if (bookingError) bookingError.textContent = dict.errInvalidPhone;
        } else {
          if (bookingError) bookingError.textContent = dict.errNetwork;
        }
        renderAvailableTimeSlots();
        return;
      }

      const bk = result.booking;
      const staff = DB.STAFF[bk.barberId];
      const barberDisplay = currentLang === 'ar' ? bk.barberNameAr : bk.barberNameEn;
      const barberShort = currentLang === 'ar' ? staff.shortAr : staff.shortEn;
      const serviceDisplay = currentLang === 'ar' ? bk.serviceNameAr : bk.serviceNameEn;

      if (bookingNumberBadge) {
        bookingNumberBadge.textContent = dict.badgeTpl(barberShort, bk.barberBookingNumber);
      }
      if (bookingSummary) {
        const timeLabel = DB.formatTime12h ? DB.formatTime12h(bk.time) : bk.time;
        const priceNote = bk.priceEgp === 0
          ? (currentLang === 'ar' ? ' — الإجمالي: 0 ج.م (مجاناً — هديتك في الزيارة السادسة!)' : ' — Total: 0 EGP (Free 6th visit reward!)')
          : ` — ${bk.priceEgp} ${dict.egpUnit}`;
        bookingSummary.textContent = dict.summaryTpl(
          bk.clientName,
          serviceDisplay,
          barberDisplay,
          bk.date,
          timeLabel,
          bk.barberBookingNumber
        ) + priceNote;
      }

      bookingForm.hidden = true;
      if (bookingSuccess) bookingSuccess.hidden = false;
      renderAvailableTimeSlots();
    });
  }

  if (bookingReset && bookingForm && bookingSuccess) {
    bookingReset.addEventListener('click', () => {
      bookingForm.reset();
      if (bookingDateInput) {
        bookingDateInput.value = new Date().toISOString().split('T')[0];
      }
      renderServices();
      renderAvailableTimeSlots();
      currentLoyalty = { completedCount: 0, nextVisitNumber: 1, isNextFree: false };
      updateBookingTotalUI();
      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
    });
  }

  // Subscribe to live DB changes (Kareem editing services/prices or new bookings)
  if (DB) {
    DB.subscribe(() => {
      renderServices();
      renderAvailableTimeSlots();
    });
  }

  bindAllLiquidButtons();
  applyTheme(currentTheme);
  applyLanguage(currentLang);
  measureMarquee();
  requestAnimationFrame(tickMotion);
})();
