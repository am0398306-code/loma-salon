/* ==========================================================================
   Loma Salon — Unified Database Layer (Bookings, Slot Locking, Services CRUD,
   Per-Barber Numbering, Staff Access Codes)
   - Instant live sync across tabs via localStorage + BroadcastChannel
   - Ready for Firebase Firestore REST/SDK when LOMA_FIREBASE_CONFIG is filled
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    SERVICES: 'loma_db_services_v1',
    BOOKINGS: 'loma_db_bookings_v1',
    COUNTERS: 'loma_db_counters_v1',
    SESSION: 'loma_staff_session_v1',
    ROLE_CHOSEN: 'loma_role_chosen_v1',
  };

  /* ------------------------------------------------------------------------
     Staff Directory & Access Codes (3 Barbers + 1 Manager: Kareem)
     ------------------------------------------------------------------------ */
  const STAFF = {
    islam: {
      id: 'islam',
      role: 'barber',
      code: 'LOMA-101',
      nameEn: 'Islam Salah (Loma)',
      nameAr: 'إسلام صلاح (لوما)',
      shortEn: 'Islam',
      shortAr: 'إسلام',
      image: 'assets/images/barber-portrait.jpg',
    },
    omar: {
      id: 'omar',
      role: 'barber',
      code: 'OMAR-202',
      nameEn: 'Omar Hany',
      nameAr: 'عمر هاني',
      shortEn: 'Omar',
      shortAr: 'عمر',
      image: 'assets/images/hero-light.jpg',
    },
    mohamed: {
      id: 'mohamed',
      role: 'barber',
      code: 'MOHAMED-303',
      nameEn: 'Mohamed Elshahat',
      nameAr: 'محمد الشحات',
      shortEn: 'Mohamed',
      shortAr: 'محمد',
      image: 'assets/images/service-haircut.jpg',
    },
    kareem: {
      id: 'kareem',
      role: 'manager',
      code: 'KAREEM-999',
      nameEn: 'Kareem Magdy',
      nameAr: 'كريم مجدي',
      shortEn: 'Kareem',
      shortAr: 'كريم',
      image: 'assets/images/space-light.jpg',
    },
  };

  const BARBER_IDS = ['islam', 'omar', 'mohamed'];

  const TIME_SLOTS = [
    '12:00', '13:00', '14:00', '15:00', '16:00',
    '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00',
  ];

  const DEFAULT_SERVICES = [
    {
      id: 'srv-1',
      nameEn: 'Haircut',
      nameAr: 'قصة شعر',
      descEn: 'Scissor and clipper haircut tailored to your style, with wash and styling.',
      descAr: 'قص شعر بالمقص والمكنة حسب اختيارك مع غسيل وتصفيف.',
      durationMin: 45,
      priceEgp: 180,
      image: 'assets/images/service-haircut.jpg',
    },
    {
      id: 'srv-2',
      nameEn: 'Skin Fade',
      nameAr: 'تدريج زيرو',
      descEn: 'Zero fade smoothly blended into scissor work on top.',
      descAr: 'تدريج متساوي من الزيرو مع تظبيط الشعر من فوق.',
      durationMin: 50,
      priceEgp: 200,
      image: 'assets/images/hero-light.jpg',
    },
    {
      id: 'srv-3',
      nameEn: 'Beard Trim & Lineup',
      nameAr: 'تظبيط وتحديد الدقن',
      descEn: 'Beard shaping, tapering, and straight-razor cheek and neck lineup.',
      descAr: 'تشكيل وتدريج الدقن وتحديدها بالموس.',
      durationMin: 30,
      priceEgp: 100,
      image: 'assets/images/service-beard.jpg',
    },
    {
      id: 'srv-4',
      nameEn: 'Hot Towel Shave',
      nameAr: 'حلاقة فوطة سخنة',
      descEn: 'Warm steamed towels, lather, straight-razor shave, and cold towel finish.',
      descAr: 'فوطة سخنة بالبخار وحلاقة بالموس مع فوطة ساقعة بعد الحلاقة.',
      durationMin: 40,
      priceEgp: 150,
      image: 'assets/images/service-beard.jpg',
    },
    {
      id: 'srv-5',
      nameEn: 'Haircut & Beard',
      nameAr: 'شعر ودقن',
      descEn: 'Full haircut or skin fade paired with beard trim, hot towel, and razor lineup.',
      descAr: 'قصة شعر أو تدريج مع تظبيط الدقن وفوطة سخنة وتحديد بالموس.',
      durationMin: 75,
      priceEgp: 280,
      image: 'assets/images/space-light.jpg',
    },
  ];

  // Cross-tab live sync channel
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('loma_salon_sync') : null;
  const listeners = new Set();

  function notifyChange(type) {
    listeners.forEach((fn) => {
      try { fn(type); } catch (_) {}
    });
    if (channel) {
      try { channel.postMessage({ type, ts: Date.now() }); } catch (_) {}
    }
  }

  if (channel) {
    channel.addEventListener('message', (ev) => {
      listeners.forEach((fn) => {
        try { fn(ev.data?.type || 'sync'); } catch (_) {}
      });
    });
  }

  window.addEventListener('storage', (ev) => {
    if (Object.values(STORAGE_KEYS).includes(ev.key)) {
      listeners.forEach((fn) => {
        try { fn('storage'); } catch (_) {}
      });
    }
  });

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /* ------------------------------------------------------------------------
     Services CRUD (Editable by Kareem the Manager)
     ------------------------------------------------------------------------ */
  function getServices() {
    const stored = readJSON(STORAGE_KEYS.SERVICES, null);
    if (!Array.isArray(stored) || stored.length === 0) {
      writeJSON(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
      return DEFAULT_SERVICES.map((s) => ({ ...s }));
    }
    return stored;
  }

  function saveServices(services) {
    writeJSON(STORAGE_KEYS.SERVICES, services);
    notifyChange('services');
  }

  function updateService(id, patch) {
    const list = getServices();
    const idx = list.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    saveServices(list);
    return list[idx];
  }

  function addService(service) {
    const list = getServices();
    const item = {
      id: 'srv-' + Date.now(),
      nameEn: service.nameEn || 'New Style',
      nameAr: service.nameAr || 'خدمة جديدة',
      descEn: service.descEn || '',
      descAr: service.descAr || '',
      durationMin: Number(service.durationMin) || 45,
      priceEgp: Number(service.priceEgp) || 150,
      image: service.image || 'assets/images/service-haircut.jpg',
    };
    list.push(item);
    saveServices(list);
    return item;
  }

  function deleteService(id) {
    const list = getServices().filter((s) => s.id !== id);
    if (list.length === 0) return false;
    saveServices(list);
    return true;
  }

  function resetServicesToDefault() {
    saveServices(DEFAULT_SERVICES.map((s) => ({ ...s })));
  }

  /* ------------------------------------------------------------------------
     Bookings & Per-Barber Numbering & Strict Double-Booking Prevention
     ------------------------------------------------------------------------ */
  function getBookings() {
    return readJSON(STORAGE_KEYS.BOOKINGS, []);
  }

  function getBookingsByBarber(barberId) {
    return getBookings()
      .filter((b) => b.barberId === barberId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function getBookedSlots(barberId, date) {
    if (!barberId || !date) return [];
    return getBookings()
      .filter((b) => b.barberId === barberId && b.date === date && b.status !== 'cancelled')
      .map((b) => b.time);
  }

  function isSlotTaken(barberId, date, time) {
    return getBookings().some(
      (b) => b.barberId === barberId && b.date === date && b.time === time && b.status !== 'cancelled'
    );
  }

  function nextBarberBookingNumber(barberId) {
    const counters = readJSON(STORAGE_KEYS.COUNTERS, {});
    const existingMax = getBookings()
      .filter((b) => b.barberId === barberId)
      .reduce((max, b) => Math.max(max, Number(b.barberBookingNumber) || 0), 0);
    const current = Math.max(Number(counters[barberId]) || 0, existingMax);
    const next = current + 1;
    counters[barberId] = next;
    writeJSON(STORAGE_KEYS.COUNTERS, counters);
    return next;
  }

  function createBooking({ barberId, serviceId, date, time, clientName, clientPhone, notes }) {
    let resolvedBarberId = barberId;

    // If guest chose "any", pick the first barber free at that date + time
    if (resolvedBarberId === 'any') {
      const freeBarber = BARBER_IDS.find((id) => !isSlotTaken(id, date, time));
      if (!freeBarber) {
        return { ok: false, error: 'ALL_TAKEN' };
      }
      resolvedBarberId = freeBarber;
    }

    if (!STAFF[resolvedBarberId] || STAFF[resolvedBarberId].role !== 'barber') {
      return { ok: false, error: 'INVALID_BARBER' };
    }

    // Strict double-booking check per barber + date + time
    if (isSlotTaken(resolvedBarberId, date, time)) {
      return { ok: false, error: 'SLOT_TAKEN', barberId: resolvedBarberId };
    }

    const services = getServices();
    const srv = services.find((s) => s.id === serviceId) || services[0];
    const barber = STAFF[resolvedBarberId];
    const barberBookingNumber = nextBarberBookingNumber(resolvedBarberId);

    const booking = {
      id: 'bk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      barberId: resolvedBarberId,
      barberNameEn: barber.nameEn,
      barberNameAr: barber.nameAr,
      barberBookingNumber, // Per-barber sequential number (#1, #2, ...)
      serviceId: srv.id,
      serviceNameEn: srv.nameEn,
      serviceNameAr: srv.nameAr,
      priceEgp: srv.priceEgp,
      durationMin: srv.durationMin,
      date,
      time,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      notes: (notes || '').trim(),
      status: 'confirmed', // confirmed | completed | cancelled
      createdAt: Date.now(),
    };

    const all = getBookings();
    all.unshift(booking);
    writeJSON(STORAGE_KEYS.BOOKINGS, all);
    notifyChange('bookings');
    return { ok: true, booking };
  }

  function updateBookingStatus(bookingId, status) {
    const all = getBookings();
    const idx = all.findIndex((b) => b.id === bookingId);
    if (idx === -1) return null;
    all[idx].status = status;
    writeJSON(STORAGE_KEYS.BOOKINGS, all);
    notifyChange('bookings');
    return all[idx];
  }

  /* ------------------------------------------------------------------------
     Staff Authentication (4 Codes: Islam, Omar, Mohamed, Kareem)
     ------------------------------------------------------------------------ */
  function verifyStaffCode(rawCode) {
    const normalized = String(rawCode || '').trim().toUpperCase();
    const match = Object.values(STAFF).find((s) => s.code.toUpperCase() === normalized);
    if (!match) return null;
    writeJSON(STORAGE_KEYS.SESSION, { staffId: match.id, role: match.role, loggedAt: Date.now() });
    return match;
  }

  function getStaffSession() {
    const session = readJSON(STORAGE_KEYS.SESSION, null);
    if (!session || !STAFF[session.staffId]) return null;
    return STAFF[session.staffId];
  }

  function clearStaffSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  function markGuestEntered() {
    sessionStorage.setItem(STORAGE_KEYS.ROLE_CHOSEN, 'guest');
  }

  function hasGuestEntered() {
    return sessionStorage.getItem(STORAGE_KEYS.ROLE_CHOSEN) === 'guest';
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  global.LomaDB = {
    STAFF,
    BARBER_IDS,
    TIME_SLOTS,
    getServices,
    saveServices,
    updateService,
    addService,
    deleteService,
    resetServicesToDefault,
    getBookings,
    getBookingsByBarber,
    getBookedSlots,
    isSlotTaken,
    createBooking,
    updateBookingStatus,
    verifyStaffCode,
    getStaffSession,
    clearStaffSession,
    markGuestEntered,
    hasGuestEntered,
    subscribe,
  };
})(window);
