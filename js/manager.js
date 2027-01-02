/* ==========================================================================
   Loma Salon — Kareem Magdy Manager Dashboard
   - View & manage ALL 3 barbers' bookings (with per-barber numbering)
   - Edit all service/style names (AR & EN), prices, durations, & descriptions
   - Changes sync live to the Guest website immediately
   ========================================================================== */

(function () {
  'use strict';

  const DB = window.LomaDB;
  if (!DB) return;

  const I18N = {
    en: {
      brandName: 'Loma Salon',
      langBtn: 'عربي',
      guardTitle: 'Manager Access',
      guardSub: 'Enter Kareem Magdy manager access code',
      codeLabel: 'Manager Code',
      enterBtn: 'Enter',
      backHome: 'Back to Guest Site',
      invalidCode: 'Invalid manager code.',
      mgrTitle: 'Manager Dashboard — Kareem Magdy',
      mgrSub: (count, todayStr) => `Today's bookings (${todayStr}) — resets at 12:00 AM · ${count} booking(s)`,
      guestSiteBtn: 'Guest Site',
      openSheetBtn: 'Google Sheet',
      clearAllBtn: 'Clear Test Clients',
      clearConfirm: 'Are you sure you want to delete ALL client bookings from the website and Google Sheet?',
      clearDone: 'All test client bookings have been cleared.',
      logoutBtn: 'Sign Out',
      tabBookings: "Today's Bookings",
      tabLoyalty: 'Loyalty (10+ Days)',
      tabServices: 'Edit Styles & Prices',
      tabDaysOff: 'Barber Days Off',
      dayOffBarberLbl: 'Select Barber',
      dayOffDateLbl: 'Select Day Off Date',
      dayOffSubmitBtn: 'Cancel & Lock Bookings',
      dayOffConfirm: (bName, dt) => `Lock all bookings and cancel existing appointments for ${bName} on ${dt}?`,
      dayOffDoneMsg: (bName, dt, cnt) => `Locked ${bName} on ${dt} — ${cnt} booking(s) cancelled.`,
      dayOffCancelledTitle: (bName, dt, cnt) => `Cancelled Clients for ${bName} on ${dt} (${cnt})`,
      dayOffNoClients: 'No clients had booked this barber on that date — the day is now locked for new bookings.',
      dayOffApologyMsg: (dt, bName) => `نعتذر عن إلغاء حجزكم ليوم ${dt} لعدم تواجد ${bName}، وممكن تحجز مع حلاق تاني أو تغير اليوم عن طريق الويب سايت: https://am0398306-code.github.io/loma-salon/`,
      activeDaysOffTitle: 'Currently Locked Days Off',
      noActiveDaysOff: 'No upcoming barber days off right now.',
      unlockDayBtn: 'Re-open Bookings',
      unlockedMsg: 'Bookings re-opened for this barber.',
      lFilterInactive: 'Inactive 10+ Days',
      lFilterAll: 'All Clients',
      selectAllBtn: 'Select All',
      deselectAllBtn: 'Deselect All',
      sendSelectedBtn: 'Send WhatsApp to Selected',
      sendNextBtn: (idx, total, name) => `Next (${idx}/${total}) — WhatsApp ${name}`,
      bulkDoneMsg: 'All selected WhatsApp chats opened.',
      lEmptyInactive: 'No clients have been inactive for more than 10 days right now.',
      lEmptyAll: 'No clients recorded yet.',
      lVisitsBadge: (cnt) => `${cnt % 6} / 6 visits`,
      lFreeNextBadge: 'Next Visit FREE (6th)',
      lCompletedTotal: 'Completed Haircuts',
      lLastVisit: 'Last Booking Date',
      lDaysSince: 'Days Since Last Visit',
      lDaysUnit: (d) => `${d} day(s)`,
      lSendWa: 'Send WhatsApp',
      whatsappClient: 'WhatsApp Client',
      lDefaultMsg: 'وحشتناا , فاضلك حلاقه وتاخد الي بعديها فري',
      filterAll: 'All Barbers',
      filterIslam: 'Islam Salah (Loma)',
      filterOmar: 'Omar Hany',
      filterMohamed: 'Mohamed Elshahat',
      dateFilterBtn: 'Filter',
      dateFilterReset: 'Back to Today',
      dateFilterActive: (dt, cnt) => `Showing all bookings & statuses for ${dt} (${cnt})`,
      dateFilterLoading: 'Loading bookings...',
      emptyForDate: (dt) => `No bookings recorded on ${dt}.`,
      emptyInbox: 'No bookings for today yet.',
      bookingNum: (barberShort, n) => `${barberShort} #${n}`,
      subjectTpl: (client, service) => `New Booking — ${client} (${service})`,
      lblBarber: 'Barber',
      lblClient: 'Client',
      lblPhone: 'Phone',
      lblService: 'Service',
      lblDate: 'Date',
      lblTime: 'Time',
      lblNotes: 'Notes',
      noNotes: 'None',
      egp: 'EGP',
      statusConfirmed: 'Confirmed',
      statusCompleted: 'Completed',
      statusCancelled: 'Cancelled',
      markDone: 'Mark Completed',
      cancelBtn: 'Cancel Slot',
      receivedAt: 'Received',

      addServiceBtn: '+ Add New Style / Service',
      lblNameAr: 'Arabic Name',
      lblNameEn: 'English Name',
      lblPrice: 'Price (EGP)',
      lblDuration: 'Duration (min)',
      lblDescAr: 'Arabic Description',
      lblDescEn: 'English Description',
      saveBtn: 'Save Changes',
      deleteBtn: 'Delete',
      savedMsg: 'Saved and updated on the Guest site.',
      addedMsg: 'New style added.',
      deletedMsg: 'Style deleted.',
    },
    ar: {
      brandName: 'لوما صالون',
      langBtn: 'EN',
      guardTitle: 'دخول المدير',
      guardSub: 'ادخل كود الإدارة الخاص بـ كريم مجدي',
      codeLabel: 'كود الإدارة',
      enterBtn: 'دخول',
      backHome: 'الرجوع للموقع',
      invalidCode: 'كود الإدارة غير صحيح.',
      mgrTitle: 'لوحة الإدارة — كريم مجدي',
      mgrSub: (count, todayStr) => `حجوزات اليوم (${todayStr}) — بتتجدد تلقائياً بعد 12:00 ص · العدد: ${count}`,
      guestSiteBtn: 'صفحة العملاء',
      openSheetBtn: 'فتح Google Sheet',
      clearAllBtn: 'مسح عملاء التجربة',
      clearConfirm: 'متأكد إنك عاوز تمسح كل بيانات وحجوزات العملاء من الموقع والشيت؟',
      clearDone: 'تم مسح كل بيانات وحجوزات العملاء بنجاح.',
      logoutBtn: 'تسجيل خروج',
      tabBookings: 'حجوزات اليوم',
      tabLoyalty: 'نظام الولاء (+10 أيام)',
      tabServices: 'تعديل الخدمات والأسعار',
      tabDaysOff: 'إجازات الحلاقين',
      dayOffBarberLbl: 'اختار الحلاق',
      dayOffDateLbl: 'اختار يوم الإجازة',
      dayOffSubmitBtn: 'إلغاء وقفل الحجوزات',
      dayOffConfirm: (bName, dt) => `متأكد إنك عاوز تقفل الحجز وتلغي كل حجوزات ${bName} ليوم ${dt}؟`,
      dayOffDoneMsg: (bName, dt, cnt) => `تم قفل حجوزات ${bName} ليوم ${dt} — عدد الحجوزات الملغية: ${cnt}`,
      dayOffCancelledTitle: (bName, dt, cnt) => `العملاء اللي اتلغى حجزهم مع ${bName} يوم ${dt} (${cnt})`,
      dayOffNoClients: 'مفيش عملاء كانوا حاجزين في اليوم ده — وتم قفل اليوم ضد أي حجز جديد.',
      dayOffApologyMsg: (dt, bName) => `نعتذر عن إلغاء حجزكم ليوم ${dt} لعدم تواجد ${bName}، وممكن تحجز مع حلاق تاني أو تغير اليوم عن طريق الويب سايت: https://am0398306-code.github.io/loma-salon/`,
      activeDaysOffTitle: 'الأيام المقفولة حالياً',
      noActiveDaysOff: 'مفيش أيام إجازة مقفولة حالياً.',
      unlockDayBtn: 'فتح الحجز تاني',
      unlockedMsg: 'تم فتح الحجز تاني للحلاق ده.',
      lFilterInactive: 'غايبين +10 أيام',
      lFilterAll: 'كل العملاء',
      selectAllBtn: 'اختيار الكل',
      deselectAllBtn: 'إلغاء التحديد',
      sendSelectedBtn: 'إرسال واتساب للمحددين',
      sendNextBtn: (idx, total, name) => `التالي (${idx}/${total}) — واتساب ${name}`,
      bulkDoneMsg: 'تم فتح واتساب لكل العملاء المحددين.',
      lEmptyInactive: 'مفيش عملاء غايبين أكتر من 10 أيام حالياً.',
      lEmptyAll: 'لسه مفيش عملاء مسجلين.',
      lVisitsBadge: (cnt) => `${cnt % 6} / 6 حلقات`,
      lFreeNextBadge: 'الحلقة الجاية مجاناً (السادسة)',
      lCompletedTotal: 'إجمالي الحلقات المكتملة',
      lLastVisit: 'آخر ميعاد حجز',
      lDaysSince: 'بقاله غايب',
      lDaysUnit: (d) => `${d} يوم`,
      lSendWa: 'إرسال واتساب',
      whatsappClient: 'واتساب العميل',
      lDefaultMsg: 'وحشتناا , فاضلك حلاقه وتاخد الي بعديها فري',
      filterAll: 'الكل',
      filterIslam: 'إسلام صلاح (لوما)',
      filterOmar: 'عمر هاني',
      filterMohamed: 'محمد الشحات',
      dateFilterBtn: 'الفلتر',
      dateFilterReset: 'الرجوع لليوم',
      dateFilterActive: (dt, cnt) => `عرض كل حجوزات وحالات يوم ${dt} (${cnt})`,
      dateFilterLoading: 'جاري تحميل حجوزات اليوم...',
      emptyForDate: (dt) => `مفيش حجوزات مسجلة في يوم ${dt}.`,
      emptyInbox: 'مفيش حجوزات لليوم حالياً.',
      bookingNum: (barberShort, n) => `${barberShort} #${n}`,
      subjectTpl: (client, service) => `رسالة حجز — ${client} (${service})`,
      lblBarber: 'الحلاق',
      lblClient: 'العميل',
      lblPhone: 'الموبايل',
      lblService: 'الخدمة',
      lblDate: 'اليوم',
      lblTime: 'الساعة',
      lblNotes: 'ملاحظات',
      noNotes: 'لا توجد ملاحظات',
      egp: 'ج.م',
      statusConfirmed: 'مؤكد',
      statusCompleted: 'مكتمل',
      statusCancelled: 'ملغي',
      markDone: 'تمت الحلاقة',
      cancelBtn: 'إلغاء الميعاد',
      receivedAt: 'وقت الحجز',

      addServiceBtn: '+ إضافة خدمة / ستايل جديد',
      lblNameAr: 'الاسم بالعربي',
      lblNameEn: 'الاسم بالإنجليزي',
      lblPrice: 'السعر (ج.م)',
      lblDuration: 'المدة (دقيقة)',
      lblDescAr: 'الوصف بالعربي',
      lblDescEn: 'الوصف بالإنجليزي',
      saveBtn: 'حفظ التعديلات',
      deleteBtn: 'حذف',
      savedMsg: 'تم الحفظ والتحديث مباشرة على موقع العملاء.',
      addedMsg: 'تمت إضافة خدمة جديدة.',
      deletedMsg: 'تم حذف الخدمة.',
    },
  };

  function getAutoThemeByClock() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'light' : 'dark';
  }

  let currentLang = localStorage.getItem('loma_v3_lang') || 'ar';
  let currentTheme = getAutoThemeByClock();
  let activeFilter = 'all';
  let filteredDate = '';
  let filteredDateBookings = [];
  let activeLoyaltyFilter = 'inactive10';
  let loyaltyCache = [];
  let selectedPhones = new Set();
  let bulkQueue = [];
  let bulkQueueIdx = 0;

  // Barber Days Off state
  let dayOffCancelledCache = [];
  let dayOffContext = { barberId: '', date: '' };
  let dayOffSelectedIds = new Set();
  let dayOffBulkQueue = [];
  let dayOffBulkIdx = 0;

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

  function isManager() {
    const s = DB.getStaffSession();
    return Boolean(s && s.role === 'manager');
  }

  const guardEl = document.getElementById('managerGuard');
  const guardForm = document.getElementById('mgrGuardForm');
  const guardInput = document.getElementById('mgrCodeInput');
  const guardError = document.getElementById('mgrGuardError');

  function checkAuth() {
    if (isManager()) {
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
      if (!staff || staff.role !== 'manager') {
        if (guardError) guardError.textContent = I18N[currentLang].invalidCode;
        return;
      }
      if (guardError) guardError.textContent = '';
      checkAuth();
      await DB.syncStaffBookings();
      renderAll();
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

    renderAll();
  }

  if (langToggle) langToggle.addEventListener('click', () => applyLanguage(currentLang === 'ar' ? 'en' : 'ar'));
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      DB.clearStaffSession();
      window.location.href = 'staff.html';
    });
  }

  const clearAllClientsBtn = document.getElementById('clearAllClientsBtn');
  if (clearAllClientsBtn) {
    clearAllClientsBtn.addEventListener('click', async () => {
      const dict = I18N[currentLang];
      if (!window.confirm(dict.clearConfirm)) return;
      clearAllClientsBtn.disabled = true;
      const ok = await DB.clearAllTestClients();
      clearAllClientsBtn.disabled = false;
      if (ok) {
        loyaltyCache = [];
        selectedPhones.clear();
        bulkQueue = [];
        bulkQueueIdx = 0;
        renderAll();
        window.alert(dict.clearDone);
      }
    });
  }

  // Tabs
  const tabBookings = document.getElementById('tabBookings');
  const tabLoyalty = document.getElementById('tabLoyalty');
  const tabServices = document.getElementById('tabServices');
  const tabDaysOff = document.getElementById('tabDaysOff');
  const panelBookings = document.getElementById('panelBookings');
  const panelLoyalty = document.getElementById('panelLoyalty');
  const panelServices = document.getElementById('panelServices');
  const panelDaysOff = document.getElementById('panelDaysOff');

  function switchTab(tab) {
    tabBookings?.classList.toggle('is-active', tab === 'bookings');
    tabLoyalty?.classList.toggle('is-active', tab === 'loyalty');
    tabServices?.classList.toggle('is-active', tab === 'services');
    tabDaysOff?.classList.toggle('is-active', tab === 'daysoff');
    if (panelBookings) panelBookings.hidden = tab !== 'bookings';
    if (panelLoyalty) panelLoyalty.hidden = tab !== 'loyalty';
    if (panelServices) panelServices.hidden = tab !== 'services';
    if (panelDaysOff) panelDaysOff.hidden = tab !== 'daysoff';
    if (tab === 'loyalty') loadAndRenderLoyalty();
    if (tab === 'daysoff') loadAndRenderDaysOff();
  }

  tabBookings?.addEventListener('click', () => switchTab('bookings'));
  tabLoyalty?.addEventListener('click', () => switchTab('loyalty'));
  tabServices?.addEventListener('click', () => switchTab('services'));
  tabDaysOff?.addEventListener('click', () => switchTab('daysoff'));

  document.querySelectorAll('#loyaltyFilters [data-lfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLoyaltyFilter = btn.dataset.lfilter;
      document.querySelectorAll('#loyaltyFilters [data-lfilter]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderLoyalty();
    });
  });

  function cleanPhoneForWa(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.startsWith('01')) return '20' + digits.slice(1);
    return digits;
  }

  async function loadAndRenderLoyalty() {
    if (!isManager()) return;
    loyaltyCache = await DB.fetchManagerLoyalty();
    renderLoyalty();
  }

  function getVisibleLoyaltyItems() {
    return activeLoyaltyFilter === 'inactive10'
      ? loyaltyCache.filter((c) => c.daysSinceLast > 10)
      : loyaltyCache;
  }

  function updateLoyaltyToolbar() {
    const dict = I18N[currentLang];
    const items = getVisibleLoyaltyItems();
    const selectBtn = document.getElementById('loyaltySelectAllBtn');
    const sendBtn = document.getElementById('loyaltySendSelectedBtn');
    const statusEl = document.getElementById('loyaltyBulkStatus');

    const allSelected = items.length > 0 && items.every((c) => selectedPhones.has(c.phoneDigits));
    if (selectBtn) {
      selectBtn.querySelector('span').textContent = allSelected ? dict.deselectAllBtn : dict.selectAllBtn;
      selectBtn.disabled = items.length === 0;
    }

    const selectedCount = items.filter((c) => selectedPhones.has(c.phoneDigits)).length;
    if (sendBtn) {
      sendBtn.disabled = selectedCount === 0;
      if (bulkQueue.length > 0 && bulkQueueIdx < bulkQueue.length) {
        const nextClient = bulkQueue[bulkQueueIdx];
        sendBtn.querySelector('span').textContent = dict.sendNextBtn(bulkQueueIdx + 1, bulkQueue.length, nextClient.clientName);
      } else {
        sendBtn.querySelector('span').textContent = selectedCount > 0
          ? `${dict.sendSelectedBtn} (${selectedCount})`
          : dict.sendSelectedBtn;
      }
    }
    if (statusEl && bulkQueue.length === 0) statusEl.textContent = '';
  }

  const loyaltySelectAllBtn = document.getElementById('loyaltySelectAllBtn');
  const loyaltySendSelectedBtn = document.getElementById('loyaltySendSelectedBtn');

  if (loyaltySelectAllBtn) {
    loyaltySelectAllBtn.addEventListener('click', () => {
      const items = getVisibleLoyaltyItems();
      const allSelected = items.length > 0 && items.every((c) => selectedPhones.has(c.phoneDigits));
      bulkQueue = [];
      bulkQueueIdx = 0;
      if (allSelected) {
        items.forEach((c) => selectedPhones.delete(c.phoneDigits));
      } else {
        items.forEach((c) => selectedPhones.add(c.phoneDigits));
      }
      renderLoyalty();
    });
  }

  if (loyaltySendSelectedBtn) {
    loyaltySendSelectedBtn.addEventListener('click', () => {
      const dict = I18N[currentLang];
      const items = getVisibleLoyaltyItems().filter((c) => selectedPhones.has(c.phoneDigits));
      if (items.length === 0) return;

      if (bulkQueue.length === 0 || bulkQueueIdx >= bulkQueue.length) {
        bulkQueue = items.slice();
        bulkQueueIdx = 0;
      }

      // Open current selected client in WhatsApp with the exact loyalty message
      const target = bulkQueue[bulkQueueIdx];
      const waDigits = cleanPhoneForWa(target.clientPhone);
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(dict.lDefaultMsg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      bulkQueueIdx += 1;
      const statusEl = document.getElementById('loyaltyBulkStatus');
      if (bulkQueueIdx >= bulkQueue.length) {
        bulkQueue = [];
        bulkQueueIdx = 0;
        if (statusEl) statusEl.textContent = dict.bulkDoneMsg;
      }
      updateLoyaltyToolbar();
    });
  }

  function renderLoyalty() {
    const dict = I18N[currentLang];
    const listEl = document.getElementById('mgrLoyaltyList');
    if (!listEl) return;

    const items = getVisibleLoyaltyItems();
    listEl.innerHTML = '';

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent = activeLoyaltyFilter === 'inactive10' ? dict.lEmptyInactive : dict.lEmptyAll;
      listEl.appendChild(empty);
      updateLoyaltyToolbar();
      return;
    }

    items.forEach((c) => {
      const waDigits = cleanPhoneForWa(c.clientPhone);
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(dict.lDefaultMsg)}`;
      const isChecked = selectedPhones.has(c.phoneDigits);

      const card = document.createElement('article');
      card.className = 'inbox-card';
      card.innerHTML = `
        <div class="inbox-card__top">
          <div class="inbox-card__subject">
            <input type="checkbox" class="loyalty-check" ${isChecked ? 'checked' : ''} aria-label="Select client" />
            <span class="inbox-card__num">${c.isNextFree ? dict.lFreeNextBadge : dict.lVisitsBadge(c.completedCount)}</span>
            <h2 class="inbox-card__title" data-f="name"></h2>
          </div>
          <span class="inbox-card__status">${dict.lDaysUnit(c.daysSinceLast)}</span>
        </div>
        <div class="inbox-card__body">
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblPhone}</span>
            <a class="inbox-field__val" dir="ltr" data-f="phone"></a>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lCompletedTotal}</span>
            <span class="inbox-field__val">${c.completedCount}</span>
          </div>
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lLastVisit}</span>
            <span class="inbox-field__val" dir="ltr">${c.lastBookingDate}</span>
          </div>
        </div>
        <div class="inbox-card__foot">
          <span class="inbox-card__time">${dict.lDaysSince}: ${dict.lDaysUnit(c.daysSinceLast)}</span>
          <div class="inbox-card__btns">
            ${waDigits ? `<a class="btn btn--primary btn--sm" target="_blank" rel="noopener noreferrer" href="${waUrl}"><span>${dict.lSendWa}</span></a>` : ''}
          </div>
        </div>
      `;
      card.querySelector('[data-f="name"]').textContent = c.clientName;
      const ph = card.querySelector('[data-f="phone"]');
      ph.textContent = c.clientPhone;
      ph.href = `tel:${c.clientPhone}`;

      const chk = card.querySelector('.loyalty-check');
      chk.addEventListener('change', () => {
        bulkQueue = [];
        bulkQueueIdx = 0;
        if (chk.checked) selectedPhones.add(c.phoneDigits);
        else selectedPhones.delete(c.phoneDigits);
        updateLoyaltyToolbar();
      });

      card.querySelectorAll('.btn').forEach(bindLiquid);
      listEl.appendChild(card);
    });

    updateLoyaltyToolbar();
  }

  // Calendar Date Filter (any past, present, or future date with all statuses)
  const mgrDateFilterBtn = document.getElementById('mgrDateFilterBtn');
  const mgrDateFilterBar = document.getElementById('mgrDateFilterBar');
  const mgrDateFilterInput = document.getElementById('mgrDateFilterInput');
  const mgrDateResetBtn = document.getElementById('mgrDateResetBtn');
  const mgrDateFilterStatus = document.getElementById('mgrDateFilterStatus');

  async function loadFilteredDate(dateStr) {
    if (!dateStr) return;
    filteredDate = dateStr;
    if (mgrDateFilterStatus) mgrDateFilterStatus.textContent = I18N[currentLang].dateFilterLoading;
    filteredDateBookings = await DB.fetchManagerBookingsByDate(dateStr);
    renderBookings();
  }

  if (mgrDateFilterBtn) {
    mgrDateFilterBtn.addEventListener('click', () => {
      if (!mgrDateFilterBar) return;
      const opening = mgrDateFilterBar.hidden;
      mgrDateFilterBar.hidden = !opening;
      if (opening && mgrDateFilterInput) {
        if (!mgrDateFilterInput.value) {
          mgrDateFilterInput.value = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
        }
        mgrDateFilterInput.focus();
        try { mgrDateFilterInput.showPicker?.(); } catch (_) {}
      }
    });
  }

  if (mgrDateFilterInput) {
    mgrDateFilterInput.addEventListener('change', () => {
      if (mgrDateFilterInput.value) loadFilteredDate(mgrDateFilterInput.value);
    });
  }

  if (mgrDateResetBtn) {
    mgrDateResetBtn.addEventListener('click', () => {
      filteredDate = '';
      filteredDateBookings = [];
      if (mgrDateFilterInput) mgrDateFilterInput.value = '';
      if (mgrDateFilterStatus) mgrDateFilterStatus.textContent = '';
      if (mgrDateFilterBar) mgrDateFilterBar.hidden = true;
      renderBookings();
    });
  }

  // Barber Filter Pills
  document.querySelectorAll('#barberFilters [data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll('#barberFilters [data-filter]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderBookings();
    });
  });

  function formatStatus(status, dict) {
    if (status === 'completed') return dict.statusCompleted;
    if (status === 'cancelled') return dict.statusCancelled;
    return dict.statusConfirmed;
  }

  function renderBookings() {
    const dict = I18N[currentLang];
    const isAr = currentLang === 'ar';
    const isDateFiltered = Boolean(filteredDate);

    // When a specific date is chosen via the Filter calendar, show ALL bookings & their statuses (confirmed/completed/cancelled).
    // In normal Today view, hide completed & cancelled bookings while keeping time-ordered #s!
    const allBookings = isDateFiltered
      ? filteredDateBookings.slice()
      : DB.getBookings().filter((b) => b.status !== 'completed' && b.status !== 'cancelled');

    const filtered = activeFilter === 'all'
      ? allBookings
      : allBookings.filter((b) => b.barberId === activeFilter);

    const todayCairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
    const subEl = document.getElementById('mgrSubtitle');
    if (subEl) {
      subEl.textContent = isDateFiltered
        ? dict.dateFilterActive(filteredDate, allBookings.length)
        : dict.mgrSub(allBookings.length, todayCairo);
    }
    if (mgrDateFilterStatus && isDateFiltered) {
      mgrDateFilterStatus.textContent = dict.dateFilterActive(filteredDate, allBookings.length);
    }

    const listEl = document.getElementById('mgrInboxList');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent = isDateFiltered ? dict.emptyForDate(filteredDate) : dict.emptyInbox;
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((bk) => {
      const staff = DB.STAFF[bk.barberId] || { shortAr: bk.barberNameAr, shortEn: bk.barberNameEn };
      const barberShort = isAr ? staff.shortAr : staff.shortEn;
      const barberFull = isAr ? bk.barberNameAr : bk.barberNameEn;
      const srvName = isAr ? bk.serviceNameAr : bk.serviceNameEn;
      const createdStr = new Date(bk.createdAt).toLocaleString(isAr ? 'ar-EG' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });

      const card = document.createElement('article');
      card.className = 'inbox-card';
      card.innerHTML = `
        <div class="inbox-card__top">
          <div class="inbox-card__subject">
            <span class="inbox-card__num">${dict.bookingNum(barberShort, bk.barberBookingNumber)}</span>
            <h2 class="inbox-card__title"></h2>
          </div>
          <span class="inbox-card__status">${formatStatus(bk.status, dict)}</span>
        </div>
        <div class="inbox-card__body">
          <div class="inbox-field">
            <span class="inbox-field__label">${dict.lblBarber}</span>
            <span class="inbox-field__val" data-f="barber"></span>
          </div>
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
            <span class="inbox-field__val" dir="ltr">${DB.formatTime12h ? DB.formatTime12h(bk.time) : bk.time} (${bk.priceEgp} ${dict.egp})</span>
          </div>
        </div>
        <div class="inbox-card__notes">
          <strong>${dict.lblNotes}:</strong> <span data-f="notes"></span>
        </div>
        <div class="inbox-card__foot">
          <span class="inbox-card__time">${dict.receivedAt}: ${createdStr}</span>
          <div class="inbox-card__btns">
            ${cleanPhoneForWa(bk.clientPhone) ? `<a class="btn btn--outline btn--sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${cleanPhoneForWa(bk.clientPhone)}"><span>${dict.whatsappClient}</span></a>` : ''}
            ${bk.status === 'confirmed' ? `<button type="button" class="btn btn--primary btn--sm" data-action="completed"><span>${dict.markDone}</span></button>` : ''}
            ${bk.status === 'confirmed' ? `<button type="button" class="btn btn--outline btn--sm" data-action="cancelled"><span>${dict.cancelBtn}</span></button>` : ''}
          </div>
        </div>
      `;

      card.querySelector('.inbox-card__title').textContent = dict.subjectTpl(bk.clientName, srvName);
      card.querySelector('[data-f="barber"]').textContent = barberFull;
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
          if (filteredDate) await loadFilteredDate(filteredDate);
          else renderBookings();
        });
      });
      card.querySelectorAll('.btn').forEach(bindLiquid);
      listEl.appendChild(card);
    });
  }

  function showToast(msg) {
    const toast = document.getElementById('mgrToast');
    if (!toast) return;
    toast.textContent = msg;
    window.setTimeout(() => {
      if (toast.textContent === msg) toast.textContent = '';
    }, 3200);
  }

  function renderServicesEditor() {
    const dict = I18N[currentLang];
    const container = document.getElementById('mgrServicesList');
    if (!container) return;
    const services = DB.getServices();
    container.innerHTML = '';

    services.forEach((srv) => {
      const card = document.createElement('div');
      card.className = 'mgr-service-card';
      card.innerHTML = `
        <div class="mgr-service-grid">
          <div class="form-group">
            <label>${dict.lblNameAr}</label>
            <input type="text" data-k="nameAr" />
          </div>
          <div class="form-group">
            <label>${dict.lblNameEn}</label>
            <input type="text" data-k="nameEn" dir="ltr" />
          </div>
          <div class="form-group">
            <label>${dict.lblPrice}</label>
            <input type="number" min="0" step="10" data-k="priceEgp" dir="ltr" />
          </div>
          <div class="form-group">
            <label>${dict.lblDuration}</label>
            <input type="number" min="10" step="5" data-k="durationMin" dir="ltr" />
          </div>
          <div class="form-group">
            <label>${dict.lblDescAr}</label>
            <textarea rows="2" data-k="descAr"></textarea>
          </div>
          <div class="form-group">
            <label>${dict.lblDescEn}</label>
            <textarea rows="2" data-k="descEn" dir="ltr"></textarea>
          </div>
        </div>
        <div class="mgr-service-actions">
          <button type="button" class="btn btn--primary btn--sm" data-save><span>${dict.saveBtn}</span></button>
          ${services.length > 1 ? `<button type="button" class="btn btn--outline btn--sm" data-del><span>${dict.deleteBtn}</span></button>` : ''}
        </div>
      `;

      card.querySelector('[data-k="nameAr"]').value = srv.nameAr;
      card.querySelector('[data-k="nameEn"]').value = srv.nameEn;
      card.querySelector('[data-k="priceEgp"]').value = srv.priceEgp;
      card.querySelector('[data-k="durationMin"]').value = srv.durationMin;
      card.querySelector('[data-k="descAr"]').value = srv.descAr;
      card.querySelector('[data-k="descEn"]').value = srv.descEn;

      const saveBtn = card.querySelector('[data-save]');
      saveBtn.addEventListener('click', async () => {
        saveBtn.disabled = true;
        await DB.updateService(srv.id, {
          nameAr: card.querySelector('[data-k="nameAr"]').value.trim() || srv.nameAr,
          nameEn: card.querySelector('[data-k="nameEn"]').value.trim() || srv.nameEn,
          priceEgp: Number(card.querySelector('[data-k="priceEgp"]').value) || 0,
          durationMin: Number(card.querySelector('[data-k="durationMin"]').value) || 30,
          descAr: card.querySelector('[data-k="descAr"]').value.trim(),
          descEn: card.querySelector('[data-k="descEn"]').value.trim(),
        });
        saveBtn.disabled = false;
        showToast(dict.savedMsg);
      });

      const delBtn = card.querySelector('[data-del]');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          delBtn.disabled = true;
          await DB.deleteService(srv.id);
          renderServicesEditor();
          showToast(dict.deletedMsg);
        });
      }

      card.querySelectorAll('.btn').forEach(bindLiquid);
      container.appendChild(card);
    });
  }

  const addServiceBtn = document.getElementById('addServiceBtn');
  if (addServiceBtn) {
    addServiceBtn.addEventListener('click', async () => {
      addServiceBtn.disabled = true;
      await DB.addService({
        nameAr: 'ستايل جديد',
        nameEn: 'New Style',
        descAr: 'وصف الخدمة هنا.',
        descEn: 'Service description here.',
        priceEgp: 150,
        durationMin: 40,
      });
      addServiceBtn.disabled = false;
      renderServicesEditor();
      showToast(I18N[currentLang].addedMsg);
    });
  }

  /* ------------------------------------------------------------------------
     Panel 4: Barber Days Off (Cancel & Lock + Select All WhatsApp Apology)
     ------------------------------------------------------------------------ */
  const dayOffBarberSelect = document.getElementById('dayOffBarberSelect');
  const dayOffDateInput = document.getElementById('dayOffDateInput');
  const confirmDayOffBtn = document.getElementById('confirmDayOffBtn');
  const dayOffToast = document.getElementById('dayOffToast');
  const dayOffCancelledSection = document.getElementById('dayOffCancelledSection');
  const dayOffCancelledHeading = document.getElementById('dayOffCancelledHeading');
  const dayOffSelectAllBtn = document.getElementById('dayOffSelectAllBtn');
  const dayOffSendSelectedBtn = document.getElementById('dayOffSendSelectedBtn');
  const dayOffBulkStatus = document.getElementById('dayOffBulkStatus');
  const dayOffCancelledList = document.getElementById('dayOffCancelledList');
  const activeDaysOffList = document.getElementById('activeDaysOffList');

  if (dayOffDateInput) {
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400000);
    const fmt = (d) => d.toISOString().split('T')[0];
    dayOffDateInput.min = fmt(today);
    dayOffDateInput.value = fmt(tomorrow);
  }

  function showDayOffToast(msg) {
    if (!dayOffToast) return;
    dayOffToast.textContent = msg;
    window.setTimeout(() => {
      if (dayOffToast.textContent === msg) dayOffToast.textContent = '';
    }, 4500);
  }

  function updateDayOffToolbar() {
    const dict = I18N[currentLang];
    const items = dayOffCancelledCache;
    const allSelected = items.length > 0 && items.every((c) => dayOffSelectedIds.has(c.id));

    if (dayOffSelectAllBtn) {
      dayOffSelectAllBtn.querySelector('span').textContent = allSelected ? dict.deselectAllBtn : dict.selectAllBtn;
      dayOffSelectAllBtn.disabled = items.length === 0;
    }

    const selectedCount = items.filter((c) => dayOffSelectedIds.has(c.id)).length;
    if (dayOffSendSelectedBtn) {
      dayOffSendSelectedBtn.disabled = selectedCount === 0;
      if (dayOffBulkQueue.length > 0 && dayOffBulkIdx < dayOffBulkQueue.length) {
        const nextClient = dayOffBulkQueue[dayOffBulkIdx];
        dayOffSendSelectedBtn.querySelector('span').textContent = dict.sendNextBtn(dayOffBulkIdx + 1, dayOffBulkQueue.length, nextClient.clientName);
      } else {
        dayOffSendSelectedBtn.querySelector('span').textContent = selectedCount > 0
          ? `${dict.sendSelectedBtn} (${selectedCount})`
          : dict.sendSelectedBtn;
      }
    }
    if (dayOffBulkStatus && dayOffBulkQueue.length === 0) dayOffBulkStatus.textContent = '';
  }

  function renderDayOffCancelledList() {
    if (!dayOffCancelledSection || !dayOffCancelledList) return;
    if (!dayOffContext.barberId || !dayOffContext.date) {
      dayOffCancelledSection.hidden = true;
      return;
    }

    const dict = I18N[currentLang];
    const isAr = currentLang === 'ar';
    const staff = DB.STAFF[dayOffContext.barberId] || { nameAr: dayOffContext.barberId, nameEn: dayOffContext.barberId };
    const barberNameDisplay = isAr ? staff.nameAr : staff.nameEn;
    const apologyMsg = dict.dayOffApologyMsg(dayOffContext.date, staff.nameAr);

    dayOffCancelledSection.hidden = false;
    if (dayOffCancelledHeading) {
      dayOffCancelledHeading.textContent = dict.dayOffCancelledTitle(barberNameDisplay, dayOffContext.date, dayOffCancelledCache.length);
    }

    dayOffCancelledList.innerHTML = '';

    if (dayOffCancelledCache.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent = dict.dayOffNoClients;
      dayOffCancelledList.appendChild(empty);
      updateDayOffToolbar();
      return;
    }

    dayOffCancelledCache.forEach((c) => {
      const waDigits = cleanPhoneForWa(c.clientPhone);
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(apologyMsg)}`;
      const isChecked = dayOffSelectedIds.has(c.id);
      const srvName = isAr ? c.serviceNameAr : c.serviceNameEn;
      const timeLabel = DB.formatTime12h ? DB.formatTime12h(c.time) : c.time;

      const card = document.createElement('article');
      card.className = 'inbox-card';
      card.innerHTML = `
        <div class="inbox-card__top">
          <div class="inbox-card__subject">
            <input type="checkbox" class="loyalty-check" ${isChecked ? 'checked' : ''} aria-label="Select client" />
            <span class="inbox-card__num" dir="ltr">${timeLabel}</span>
            <h3 class="inbox-card__title" data-f="name"></h3>
          </div>
          <span class="inbox-card__status">${dict.statusCancelled}</span>
        </div>
        <div class="inbox-card__body">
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
            <span class="inbox-field__val" dir="ltr">${dayOffContext.date}</span>
          </div>
        </div>
        <div class="inbox-card__foot">
          <span class="inbox-card__time" data-f="msgPreview"></span>
          <div class="inbox-card__btns">
            ${waDigits ? `<a class="btn btn--primary btn--sm" target="_blank" rel="noopener noreferrer" href="${waUrl}"><span>${dict.lSendWa}</span></a>` : ''}
          </div>
        </div>
      `;

      card.querySelector('[data-f="name"]').textContent = c.clientName;
      const ph = card.querySelector('[data-f="phone"]');
      ph.textContent = c.clientPhone;
      ph.href = `tel:${c.clientPhone}`;
      card.querySelector('[data-f="service"]').textContent = srvName || '';
      card.querySelector('[data-f="msgPreview"]').textContent = apologyMsg;

      const chk = card.querySelector('.loyalty-check');
      chk.addEventListener('change', () => {
        dayOffBulkQueue = [];
        dayOffBulkIdx = 0;
        if (chk.checked) dayOffSelectedIds.add(c.id);
        else dayOffSelectedIds.delete(c.id);
        updateDayOffToolbar();
      });

      card.querySelectorAll('.btn').forEach(bindLiquid);
      dayOffCancelledList.appendChild(card);
    });

    updateDayOffToolbar();
  }

  if (dayOffSelectAllBtn) {
    dayOffSelectAllBtn.addEventListener('click', () => {
      const items = dayOffCancelledCache;
      const allSelected = items.length > 0 && items.every((c) => dayOffSelectedIds.has(c.id));
      dayOffBulkQueue = [];
      dayOffBulkIdx = 0;
      if (allSelected) {
        dayOffSelectedIds.clear();
      } else {
        items.forEach((c) => dayOffSelectedIds.add(c.id));
      }
      renderDayOffCancelledList();
    });
  }

  if (dayOffSendSelectedBtn) {
    dayOffSendSelectedBtn.addEventListener('click', () => {
      const dict = I18N[currentLang];
      const items = dayOffCancelledCache.filter((c) => dayOffSelectedIds.has(c.id));
      if (items.length === 0) return;

      if (dayOffBulkQueue.length === 0 || dayOffBulkIdx >= dayOffBulkQueue.length) {
        dayOffBulkQueue = items.slice();
        dayOffBulkIdx = 0;
      }

      const staff = DB.STAFF[dayOffContext.barberId] || { nameAr: dayOffContext.barberId };
      const apologyMsg = dict.dayOffApologyMsg(dayOffContext.date, staff.nameAr);
      const target = dayOffBulkQueue[dayOffBulkIdx];
      const waDigits = cleanPhoneForWa(target.clientPhone);
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(apologyMsg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      dayOffBulkIdx += 1;
      if (dayOffBulkIdx >= dayOffBulkQueue.length) {
        dayOffBulkQueue = [];
        dayOffBulkIdx = 0;
        if (dayOffBulkStatus) dayOffBulkStatus.textContent = dict.bulkDoneMsg;
      }
      updateDayOffToolbar();
    });
  }

  if (confirmDayOffBtn) {
    confirmDayOffBtn.addEventListener('click', async () => {
      const dict = I18N[currentLang];
      const isAr = currentLang === 'ar';
      const barberId = dayOffBarberSelect?.value || 'islam';
      const date = dayOffDateInput?.value || '';
      if (!date) return;

      const staff = DB.STAFF[barberId] || { nameAr: barberId, nameEn: barberId };
      const bName = isAr ? staff.nameAr : staff.nameEn;
      if (!window.confirm(dict.dayOffConfirm(bName, date))) return;

      confirmDayOffBtn.disabled = true;
      const res = await DB.setBarberDayOff(barberId, date);
      confirmDayOffBtn.disabled = false;

      if (res.ok) {
        dayOffContext = { barberId, date };
        dayOffCancelledCache = res.cancelledClients || [];
        dayOffSelectedIds = new Set(dayOffCancelledCache.map((c) => c.id));
        dayOffBulkQueue = [];
        dayOffBulkIdx = 0;
        showDayOffToast(dict.dayOffDoneMsg(bName, date, dayOffCancelledCache.length));
        renderDayOffCancelledList();
        renderActiveDaysOff();
        renderBookings();
      }
    });
  }

  async function loadAndRenderDaysOff() {
    if (!isManager()) return;
    await DB.fetchBarberDaysOff();
    renderActiveDaysOff();
    renderDayOffCancelledList();
  }

  function renderActiveDaysOff() {
    if (!activeDaysOffList) return;
    const dict = I18N[currentLang];
    const isAr = currentLang === 'ar';
    const list = DB.getBarberDaysOff ? DB.getBarberDaysOff() : [];
    activeDaysOffList.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent = dict.noActiveDaysOff;
      activeDaysOffList.appendChild(empty);
      return;
    }

    list.forEach((item) => {
      const staff = DB.STAFF[item.barberId] || { nameAr: item.barberId, nameEn: item.barberId };
      const bName = isAr ? staff.nameAr : staff.nameEn;

      const card = document.createElement('article');
      card.className = 'inbox-card';
      card.innerHTML = `
        <div class="inbox-card__top">
          <div class="inbox-card__subject">
            <span class="inbox-card__num" dir="ltr">${item.offDate}</span>
            <h3 class="inbox-card__title" data-f="barber"></h3>
          </div>
          <button type="button" class="btn btn--outline btn--sm" data-unlock><span>${dict.unlockDayBtn}</span></button>
        </div>
      `;
      card.querySelector('[data-f="barber"]').textContent = bName;
      const unlockBtn = card.querySelector('[data-unlock]');
      unlockBtn.addEventListener('click', async () => {
        unlockBtn.disabled = true;
        const ok = await DB.removeBarberDayOff(item.barberId, item.offDate);
        if (ok) {
          showDayOffToast(dict.unlockedMsg);
          renderActiveDaysOff();
        } else {
          unlockBtn.disabled = false;
        }
      });
      bindLiquid(unlockBtn);
      activeDaysOffList.appendChild(card);
    });
  }

  function renderAll() {
    renderBookings();
    renderServicesEditor();
    loadAndRenderLoyalty();
    loadAndRenderDaysOff();
  }

  DB.subscribe((type) => {
    if (!isManager()) return;
    if (type === 'bookings' || type === 'cloud_sync') renderBookings();
  });

  document.querySelectorAll('.btn').forEach(bindLiquid);
  applyTheme(currentTheme);
  applyLanguage(currentLang);
  checkAuth();
})();
