/* ==========================================================================
   Loma Salon — Live Cloud Database Layer (Supabase PostgreSQL)
   - Syncs bookings & services live across ALL phones, browsers, and devices
   - Bulletproof Postgres unique index prevents double-booking (barber + date + time)
   - Atomic Postgres trigger assigns sequential per-barber booking numbers (#1, #2...)
   - Keeps instant local cache + BroadcastChannel for zero-flicker UI
   ========================================================================== */

(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://puvpypytenkenbltdchi.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_y3THAeKUTkORtd8F4NRY_A_aPUQHh1j';

  const STORAGE_KEYS = {
    SERVICES: 'loma_cloud_services_cache_v2',
    BOOKINGS: 'loma_cloud_bookings_cache_v2',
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
      sortOrder: 1,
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
      sortOrder: 2,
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
      sortOrder: 3,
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
      sortOrder: 4,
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
      sortOrder: 5,
    },
  ];

  /* ------------------------------------------------------------------------
     In-Memory State + Local Cache + Cross-Tab BroadcastChannel
     ------------------------------------------------------------------------ */
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('loma_salon_sync_v2') : null;
  const listeners = new Set();

  function readCache(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  let servicesCache = readCache(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
  if (!Array.isArray(servicesCache) || servicesCache.length === 0) {
    servicesCache = DEFAULT_SERVICES.slice();
  }
  let bookingsCache = readCache(STORAGE_KEYS.BOOKINGS, []);
  if (!Array.isArray(bookingsCache)) bookingsCache = [];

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
      servicesCache = readCache(STORAGE_KEYS.SERVICES, servicesCache);
      bookingsCache = readCache(STORAGE_KEYS.BOOKINGS, bookingsCache);
      listeners.forEach((fn) => {
        try { fn(ev.data?.type || 'sync'); } catch (_) {}
      });
    });
  }

  /* ------------------------------------------------------------------------
     Supabase REST API Helper & Row Mappers
     ------------------------------------------------------------------------ */
  async function sbFetch(path, options = {}) {
    const headers = Object.assign(
      {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
      },
      options.headers || {}
    );
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
    return { ok: res.ok, status: res.status, data };
  }

  function mapServiceFromRow(r) {
    return {
      id: r.id,
      nameEn: r.name_en,
      nameAr: r.name_ar,
      descEn: r.desc_en || '',
      descAr: r.desc_ar || '',
      durationMin: Number(r.duration_min) || 45,
      priceEgp: Number(r.price_egp) || 0,
      image: r.image || 'assets/images/service-haircut.jpg',
      sortOrder: Number(r.sort_order) || 0,
    };
  }

  function mapBookingFromRow(r) {
    return {
      id: r.id,
      barberId: r.barber_id,
      barberNameEn: r.barber_name_en,
      barberNameAr: r.barber_name_ar,
      barberBookingNumber: Number(r.barber_booking_number) || 1,
      serviceId: r.service_id,
      serviceNameEn: r.service_name_en,
      serviceNameAr: r.service_name_ar,
      priceEgp: Number(r.price_egp) || 0,
      durationMin: Number(r.duration_min) || 45,
      date: r.booking_date,
      time: r.booking_time,
      clientName: r.client_name,
      clientPhone: r.client_phone,
      notes: r.notes || '',
      status: r.status || 'confirmed',
      createdAt: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
    };
  }

  /* ------------------------------------------------------------------------
     Cloud Sync (Services + Bookings)
     ------------------------------------------------------------------------ */
  let syncInFlight = null;

  async function syncServices() {
    try {
      const res = await sbFetch('services?select=*&order=sort_order.asc,created_at.asc');
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        servicesCache = res.data.map(mapServiceFromRow);
        writeCache(STORAGE_KEYS.SERVICES, servicesCache);
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function syncBookings() {
    try {
      const res = await sbFetch('bookings?select=*&order=created_at.desc');
      if (res.ok && Array.isArray(res.data)) {
        bookingsCache = res.data.map(mapBookingFromRow);
        writeCache(STORAGE_KEYS.BOOKINGS, bookingsCache);
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function syncAll() {
    if (syncInFlight) return syncInFlight;
    syncInFlight = Promise.all([syncServices(), syncBookings()])
      .then(() => {
        notifyChange('cloud_sync');
      })
      .finally(() => {
        syncInFlight = null;
      });
    return syncInFlight;
  }

  // Initial sync + periodic live refresh (every 5s while tab is visible)
  syncAll();
  window.setInterval(() => {
    if (!document.hidden) syncAll();
  }, 5000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncAll();
  });

  /* ------------------------------------------------------------------------
     Services CRUD (Live to Supabase — Editable by Kareem the Manager)
     ------------------------------------------------------------------------ */
  function getServices() {
    return servicesCache.slice();
  }

  async function updateService(id, patch) {
    const rowPatch = {};
    if (patch.nameEn !== undefined) rowPatch.name_en = patch.nameEn;
    if (patch.nameAr !== undefined) rowPatch.name_ar = patch.nameAr;
    if (patch.descEn !== undefined) rowPatch.desc_en = patch.descEn;
    if (patch.descAr !== undefined) rowPatch.desc_ar = patch.descAr;
    if (patch.durationMin !== undefined) rowPatch.duration_min = Number(patch.durationMin) || 30;
    if (patch.priceEgp !== undefined) rowPatch.price_egp = Number(patch.priceEgp) || 0;

    const res = await sbFetch(`services?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(rowPatch),
    });

    if (res.ok && Array.isArray(res.data) && res.data[0]) {
      const updated = mapServiceFromRow(res.data[0]);
      servicesCache = servicesCache.map((s) => (s.id === id ? updated : s));
      writeCache(STORAGE_KEYS.SERVICES, servicesCache);
      notifyChange('services');
      return updated;
    }
    return null;
  }

  async function addService(service) {
    const newRow = {
      id: 'srv-' + Date.now(),
      name_en: service.nameEn || 'New Style',
      name_ar: service.nameAr || 'خدمة جديدة',
      desc_en: service.descEn || '',
      desc_ar: service.descAr || '',
      duration_min: Number(service.durationMin) || 40,
      price_egp: Number(service.priceEgp) || 150,
      image: service.image || 'assets/images/service-haircut.jpg',
      sort_order: servicesCache.length + 1,
    };

    const res = await sbFetch('services', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(newRow),
    });

    if (res.ok && Array.isArray(res.data) && res.data[0]) {
      const created = mapServiceFromRow(res.data[0]);
      servicesCache.push(created);
      writeCache(STORAGE_KEYS.SERVICES, servicesCache);
      notifyChange('services');
      return created;
    }
    return null;
  }

  async function deleteService(id) {
    if (servicesCache.length <= 1) return false;
    const res = await sbFetch(`services?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      servicesCache = servicesCache.filter((s) => s.id !== id);
      writeCache(STORAGE_KEYS.SERVICES, servicesCache);
      notifyChange('services');
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------------
     Bookings CRUD (Live to Supabase + Postgres Unique Slot Lock + Atomic #N)
     ------------------------------------------------------------------------ */
  function getBookings() {
    return bookingsCache.slice();
  }

  function getBookingsByBarber(barberId) {
    return bookingsCache
      .filter((b) => b.barberId === barberId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function isSlotTaken(barberId, date, time) {
    return bookingsCache.some(
      (b) => b.barberId === barberId && b.date === date && b.time === time && b.status !== 'cancelled'
    );
  }

  async function createBooking({ barberId, serviceId, date, time, clientName, clientPhone, notes }) {
    // Refresh bookings from cloud first so slot check is 100% up to date
    await syncBookings();

    let resolvedBarberId = barberId;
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

    if (isSlotTaken(resolvedBarberId, date, time)) {
      return { ok: false, error: 'SLOT_TAKEN', barberId: resolvedBarberId };
    }

    const srv = servicesCache.find((s) => s.id === serviceId) || servicesCache[0];
    const barber = STAFF[resolvedBarberId];

    const payload = {
      barber_id: resolvedBarberId,
      barber_name_en: barber.nameEn,
      barber_name_ar: barber.nameAr,
      service_id: srv.id,
      service_name_en: srv.nameEn,
      service_name_ar: srv.nameAr,
      price_egp: srv.priceEgp,
      duration_min: srv.durationMin,
      booking_date: date,
      booking_time: time,
      client_name: clientName.trim(),
      client_phone: clientPhone.trim(),
      notes: (notes || '').trim(),
      status: 'confirmed',
    };

    try {
      const res = await sbFetch('bookings', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(payload),
      });

      if (res.status === 409 || (res.data && res.data.code === '23505')) {
        await syncBookings();
        return { ok: false, error: 'SLOT_TAKEN', barberId: resolvedBarberId };
      }

      if (!res.ok || !Array.isArray(res.data) || !res.data[0]) {
        return { ok: false, error: 'NETWORK_ERROR' };
      }

      const booking = mapBookingFromRow(res.data[0]);
      bookingsCache.unshift(booking);
      writeCache(STORAGE_KEYS.BOOKINGS, bookingsCache);
      notifyChange('bookings');
      return { ok: true, booking };
    } catch (_) {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }

  async function updateBookingStatus(bookingId, status) {
    const res = await sbFetch(`bookings?id=eq.${encodeURIComponent(bookingId)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ status }),
    });
    if (res.ok && Array.isArray(res.data) && res.data[0]) {
      const updated = mapBookingFromRow(res.data[0]);
      bookingsCache = bookingsCache.map((b) => (b.id === bookingId ? updated : b));
      writeCache(STORAGE_KEYS.BOOKINGS, bookingsCache);
      notifyChange('bookings');
      return updated;
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     Staff Authentication (4 Codes: Islam, Omar, Mohamed, Kareem)
     ------------------------------------------------------------------------ */
  function verifyStaffCode(rawCode) {
    const normalized = String(rawCode || '').trim().toUpperCase();
    const match = Object.values(STAFF).find((s) => s.code.toUpperCase() === normalized);
    if (!match) return null;
    writeCache(STORAGE_KEYS.SESSION, { staffId: match.id, role: match.role, loggedAt: Date.now() });
    return match;
  }

  function getStaffSession() {
    const session = readCache(STORAGE_KEYS.SESSION, null);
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
    syncAll,
    syncServices,
    syncBookings,
    getServices,
    updateService,
    addService,
    deleteService,
    getBookings,
    getBookingsByBarber,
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
