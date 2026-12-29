/* ==========================================================================
   Loma Salon — Motion Choreography, Monochrome Light/Dark Theme,
   Clean Egyptian Arabic + English i18n, & 3-Barber Booking Drawer
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // Paste your Web3Forms Access Key from https://web3forms.com below
  const WEB3FORMS_ACCESS_KEY = 'd176d0f0-a900-4f21-a034-884dc4112998';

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
      mobileAddress: 'Al-Zarayir, next to Al-Huda Mosque, Suez — Daily 12:00 – 00:00',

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
      srv1Title: 'Haircut',
      srv1Desc: 'Scissor and clipper haircut tailored to your style, with wash and styling.',
      srv1Dur: '45 min',
      srv1Price: '180 EGP',

      srv2Title: 'Skin Fade',
      srv2Desc: 'Zero fade smoothly blended into scissor work on top.',
      srv2Dur: '50 min',
      srv2Price: '200 EGP',

      srv3Title: 'Beard Trim & Lineup',
      srv3Desc: 'Beard shaping, tapering, and straight-razor cheek and neck lineup.',
      srv3Dur: '30 min',
      srv3Price: '100 EGP',

      srv4Title: 'Hot Towel Shave',
      srv4Desc: 'Warm steamed towels, lather, straight-razor shave, and cold towel finish.',
      srv4Dur: '40 min',
      srv4Price: '150 EGP',

      srv5Title: 'Haircut & Beard',
      srv5Desc: 'Full haircut or skin fade paired with beard trim, hot towel, and razor lineup.',
      srv5Dur: '75 min',
      srv5Price: '280 EGP',

      bookBtn: 'Book',
      byAppointment: 'By Appointment',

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

      locTitle: 'Location',
      locText: 'Al-Zarayir Area, next to Al-Huda Mosque<br />Suez, Egypt',
      hoursTitle: 'Opening Hours',
      hoursText: 'Saturday – Thursday: 12:00 – 00:00<br />Friday: 14:00 – 01:00',
      contactTitle: 'Contact',
      footerCopy: 'Loma Salon — Al-Zarayir, Suez.',

      drawerTitle: 'Book an Appointment',
      lblService: 'Service',
      optSrv1: 'Haircut — 45 min — 180 EGP',
      optSrv2: 'Skin Fade — 50 min — 200 EGP',
      optSrv3: 'Beard Trim & Lineup — 30 min — 100 EGP',
      optSrv4: 'Hot Towel Shave — 40 min — 150 EGP',
      optSrv5: 'Haircut & Beard — 75 min — 280 EGP',
      lblBarber: 'Barber',
      optBarber1: 'Islam Salah (Loma)',
      optBarber2: 'Omar Hany',
      optBarber3: 'Mohamed Elshahat',
      optBarberAny: 'First Available Barber',
      lblDate: 'Date',
      lblTime: 'Time',
      lblName: 'Full Name',
      phName: 'Ahmed Tarek',
      lblPhone: 'Phone Number',
      phPhone: '010 1234 5678',
      lblNotes: 'Notes (optional)',
      phNotes: 'Any preference for your haircut or beard',
      confirmBtn: 'Confirm Reservation',
      sendingBtn: 'Sending...',
      errMissing: 'Please enter your name, phone number, and preferred date.',
      errSend: 'Could not send booking right now. Please try again or call us directly.',
      errNoKey: 'Web3Forms Access Key is not set yet. Paste your key in js/motion.js.',
      successTitle: 'Appointment Confirmed',
      successNote: 'Al-Zarayir, next to Al-Huda Mosque, Suez. Please arrive 5 minutes before your time.',
      bookAnother: 'Book Another Time',
      summaryTpl: (name, service, barber, date, time) =>
        `${name}, your ${service} with ${barber} is booked for ${date} at ${time}.`,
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
      mobileAddress: 'السويس — منطقة الزراير، جنب مسجد الهدى — يومياً 12:00 – 00:00',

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
      srv1Title: 'قصة شعر',
      srv1Desc: 'قص شعر بالمقص والمكنة حسب اختيارك مع غسيل وتصفيف.',
      srv1Dur: '45 دقيقة',
      srv1Price: '180 ج.م',

      srv2Title: 'تدريج زيرو',
      srv2Desc: 'تدريج متساوي من الزيرو مع تظبيط الشعر من فوق.',
      srv2Dur: '50 دقيقة',
      srv2Price: '200 ج.م',

      srv3Title: 'تظبيط وتحديد الدقن',
      srv3Desc: 'تشكيل وتدريج الدقن وتحديدها بالموس.',
      srv3Dur: '30 دقيقة',
      srv3Price: '100 ج.م',

      srv4Title: 'حلاقة فوطة سخنة',
      srv4Desc: 'فوطة سخنة بالبخار وحلاقة بالموس مع فوطة ساقعة بعد الحلاقة.',
      srv4Dur: '40 دقيقة',
      srv4Price: '150 ج.م',

      srv5Title: 'شعر ودقن',
      srv5Desc: 'قصة شعر أو تدريج مع تظبيط الدقن وفوطة سخنة وتحديد بالموس.',
      srv5Dur: '75 دقيقة',
      srv5Price: '280 ج.م',

      bookBtn: 'احجز',
      byAppointment: 'بالحجز المسبق',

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

      locTitle: 'العنوان',
      locText: 'السويس — منطقة الزراير، جنب مسجد الهدى<br />مصر',
      hoursTitle: 'المواعيد',
      hoursText: 'السبت – الخميس: 12:00 – 00:00<br />الجمعة: 14:00 – 01:00',
      contactTitle: 'التواصل',
      footerCopy: 'لوما صالون — منطقة الزراير، السويس.',

      drawerTitle: 'احجز ميعادك',
      lblService: 'الخدمة',
      optSrv1: 'قصة شعر — 45 دقيقة — 180 ج.م',
      optSrv2: 'تدريج زيرو — 50 دقيقة — 200 ج.م',
      optSrv3: 'تظبيط وتحديد الدقن — 30 دقيقة — 100 ج.م',
      optSrv4: 'حلاقة فوطة سخنة — 40 دقيقة — 150 ج.م',
      optSrv5: 'شعر ودقن — 75 دقيقة — 280 ج.م',
      lblBarber: 'الحلاق',
      optBarber1: 'إسلام صلاح (لوما)',
      optBarber2: 'عمر هاني',
      optBarber3: 'محمد الشحات',
      optBarberAny: 'أول حلاق متاح',
      lblDate: 'اليوم',
      lblTime: 'الساعة',
      lblName: 'الاسم',
      phName: 'أحمد طارق',
      lblPhone: 'رقم الموبايل',
      phPhone: '010 1234 5678',
      lblNotes: 'ملاحظات (اختياري)',
      phNotes: 'أي ملاحظة خاصة بالقصة أو الدقن',
      confirmBtn: 'تأكيد الحجز',
      sendingBtn: 'جاري الإرسال...',
      errMissing: 'من فضلك اكتب الاسم ورقم الموبايل واختار اليوم.',
      errSend: 'حصل مشكلة أثناء إرسال الحجز. جرّب تاني أو اتصل بينا مباشرة.',
      errNoKey: 'محتاج تحط Web3Forms Access Key في ملف js/motion.js الأول.',
      successTitle: 'تم تأكيد الحجز',
      successNote: 'العنوان: السويس — منطقة الزراير، جنب مسجد الهدى. يرجى الوصول قبل الميعاد بـ 5 دقايق.',
      bookAnother: 'حجز ميعاد تاني',
      summaryTpl: (name, service, barber, date, time) =>
        `${name} — تم حجز (${service}) مع ${barber} يوم ${date} الساعة ${time}.`,
    },
  };

  // Default to crisp white Light Mode unless user explicitly chose dark in this version
  let currentLang = localStorage.getItem('loma_v3_lang') || 'ar';
  let currentTheme = localStorage.getItem('loma_v3_theme') || 'light';
  let activeServiceKey = 'srv1Title';

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     Theme & Language Controls
     ------------------------------------------------------------------------ */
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
    const isAr = currentLang === 'ar';

    document.documentElement.setAttribute('lang', currentLang);
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.title = dict.pageTitle;
    localStorage.setItem('loma_v3_lang', currentLang);

    if (langToggle) {
      langToggle.textContent = dict.langBtn;
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        if (dict[key].includes('<br')) {
          el.innerHTML = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    const previewLabel = document.getElementById('servicePreviewLabel');
    if (previewLabel && dict[activeServiceKey]) {
      previewLabel.textContent = dict[activeServiceKey];
    }

    requestAnimationFrame(measureMarquee);
  }

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(currentTheme === 'light' ? 'dark' : 'light');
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
    window.setTimeout(revealSite, 700);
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

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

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
     5. Interactive Service Menu Image Switcher
     ------------------------------------------------------------------------ */
  const serviceRows = document.querySelectorAll('[data-service-item]');
  const previewImg = document.getElementById('servicePreviewImg');
  const previewLabel = document.getElementById('servicePreviewLabel');
  let currentPreviewSrc = previewImg ? previewImg.getAttribute('src') : '';

  serviceRows.forEach((row) => {
    const src = row.dataset.image;
    if (src) {
      const preload = new Image();
      preload.src = src;
    }
  });

  function activateServiceRow(row) {
    serviceRows.forEach((r) => r.classList.remove('is-active'));
    row.classList.add('is-active');

    const nextSrc = row.dataset.image;
    const key = row.dataset.serviceKey;
    if (key) {
      activeServiceKey = key;
      if (previewLabel && I18N[currentLang][key]) {
        previewLabel.textContent = I18N[currentLang][key];
      }
    }

    if (previewImg && nextSrc && nextSrc !== currentPreviewSrc) {
      currentPreviewSrc = nextSrc;
      previewImg.classList.add('is-switching');
      window.setTimeout(() => {
        previewImg.setAttribute('src', nextSrc);
        previewImg.classList.remove('is-switching');
      }, 140);
    }
  }

  serviceRows.forEach((row) => {
    row.addEventListener('mouseenter', () => activateServiceRow(row));
    row.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      activateServiceRow(row);
    });
  });

  /* ------------------------------------------------------------------------
     6. Liquid Water-Wave Button Origin + Magnetic Micro-Interaction
     ------------------------------------------------------------------------ */
  const liquidButtons = document.querySelectorAll('.btn, .service-row__book, .barber-card__btn');

  function setWaveOrigin(btn, e) {
    const rect = btn.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    btn.style.setProperty('--wave-x', `${clamp(x, 0, 100).toFixed(1)}%`);
    btn.style.setProperty('--wave-y', `${clamp(y, 0, 100).toFixed(1)}%`);
  }

  liquidButtons.forEach((btn) => {
    btn.addEventListener('pointerenter', (e) => setWaveOrigin(btn, e));
    btn.addEventListener('pointerdown', (e) => {
      setWaveOrigin(btn, e);
      btn.classList.add('is-filling');
      window.setTimeout(() => btn.classList.remove('is-filling'), 650);
    });
  });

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
     7. Slide-Over Booking Drawer (3 Barbers Only)
     ------------------------------------------------------------------------ */
  const bookingBackdrop = document.getElementById('bookingBackdrop');
  const bookingDrawer = document.getElementById('bookingDrawer');
  const closeBookingBtn = document.getElementById('closeBooking');
  const bookingForm = document.getElementById('bookingForm');
  const bookingServiceSelect = document.getElementById('bookingService');
  const bookingBarberSelect = document.getElementById('bookingBarber');
  const bookingDateInput = document.getElementById('bookingDate');
  const bookingError = document.getElementById('bookingError');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingSummary = document.getElementById('bookingSummary');
  const bookingReset = document.getElementById('bookingReset');

  if (bookingDateInput) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const fmt = (d) => d.toISOString().split('T')[0];
    bookingDateInput.min = fmt(today);
    bookingDateInput.value = fmt(tomorrow);
  }

  function openBooking(presetService, presetBarber) {
    setMobileMenu(false);
    if (bookingForm && bookingSuccess) {
      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
    }
    if (bookingError) bookingError.textContent = '';

    if (presetService && bookingServiceSelect) {
      bookingServiceSelect.value = presetService;
    }
    if (presetBarber && bookingBarberSelect) {
      bookingBarberSelect.value = presetBarber;
    }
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
      setMobileMenu(false);
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dict = I18N[currentLang];
      if (bookingError) bookingError.textContent = '';

      const serviceText = bookingServiceSelect
        ? bookingServiceSelect.options[bookingServiceSelect.selectedIndex].textContent.trim()
        : '';
      const serviceShort = serviceText.split('—')[0].trim();
      const barberText = bookingBarberSelect
        ? bookingBarberSelect.options[bookingBarberSelect.selectedIndex].textContent.trim()
        : '';
      const date = bookingDateInput ? bookingDateInput.value : '';
      const time = document.getElementById('bookingTime')?.value || '';
      const name = document.getElementById('bookingName')?.value.trim() || '';
      const phone = document.getElementById('bookingPhone')?.value.trim() || '';
      const notes = document.getElementById('bookingNotes')?.value.trim() || '';

      if (!name || !phone || !date) {
        if (bookingError) bookingError.textContent = dict.errMissing;
        return;
      }

      if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        if (bookingError) bookingError.textContent = dict.errNoKey;
        return;
      }

      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = dict.sendingBtn;
      }

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `New Loma Salon Booking — ${name} (${serviceShort})`,
            from_name: 'Loma Salon Website',
            'Client Name': name,
            'Phone Number': phone,
            Service: serviceText,
            Barber: barberText,
            Date: date,
            Time: time,
            Notes: notes || 'None',
            Branch: 'Al-Zarayir, next to Al-Huda Mosque, Suez',
          }),
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Submission failed');
        }

        if (bookingSummary) {
          bookingSummary.textContent = dict.summaryTpl(name, serviceShort, barberText, date, time);
        }
        bookingForm.hidden = true;
        if (bookingSuccess) bookingSuccess.hidden = false;
      } catch (err) {
        if (bookingError) bookingError.textContent = dict.errSend;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText || dict.confirmBtn;
        }
      }
    });
  }

  if (bookingReset && bookingForm && bookingSuccess) {
    bookingReset.addEventListener('click', () => {
      bookingForm.reset();
      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
    });
  }

  applyTheme(currentTheme);
  applyLanguage(currentLang);
  measureMarquee();
  requestAnimationFrame(tickMotion);
})();
