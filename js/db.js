/* ==========================================================================
   Loma Salon — Hardened Cloud Database Layer (Supabase PostgreSQL RPCs)
   Security:
   - ZERO staff access codes in frontend JS (verified via bcrypt on server)
   - ZERO direct anon reads/writes on bookings table (no client PII leaks)
   - ZERO direct anon writes on services table (Kareem manager-only RPC)
   - Server-side price lookup, anti-spam rate limiting (max 3/phone/day),
     strict Postgres unique slot lock, and atomic per-barber numbering
   - Staff session stored in sessionStorage (auto-clears when tab closes)
   ========================================================================== */

(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://puvpypytenkenbltdchi.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_y3THAeKUTkORtd8F4NRY_A_aPUQHh1j';
  // Paste your Google Apps Script Web App URL here to auto-log every booking (+1 forever) to Google Sheets
  const SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbwsXGNphsnBNMgmZaYSxLKBMoWimSeyqHNxlJLgpcHLvbCU1dc7uPAh5oh_dlT5JC_x0Q/exec';

  const STORAGE_KEYS = {
    SERVICES: 'loma_cloud_services_cache_v3',
    SESSION: 'loma_staff_session_v2',
    ROLE_CHOSEN: 'loma_role_chosen_v1',
  };

  // Public display directory only — NO access codes stored anywhere in client JS!
  const STAFF = {
    islam: {
      id: 'islam',
      role: 'barber',
      nameEn: 'Islam Salah (Loma)',
      nameAr: 'إسلام صلاح (لوما)',
      shortEn: 'Islam',
      shortAr: 'إسلام',
    },
    omar: {
      id: 'omar',
      role: 'barber',
      nameEn: 'Omar Hany',
      nameAr: 'عمر هاني',
      shortEn: 'Omar',
      shortAr: 'عمر',
    },
    mohamed: {
      id: 'mohamed',
      role: 'barber',
      nameEn: 'Mohamed Elshahat',
      nameAr: 'محمد الشحات',
      shortEn: 'Mohamed',
      shortAr: 'محمد',
    },
    kareem: {
      id: 'kareem',
      role: 'manager',
      nameEn: 'Kareem Magdy',
      nameAr: 'كريم مجدي',
      shortEn: 'Kareem',
      shortAr: 'كريم',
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

  const listeners = new Set();

  function readLocal(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeLocal(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  let servicesCache = readLocal(STORAGE_KEYS.SERVICES, DEFAULT_SERVICES);
  if (!Array.isArray(servicesCache) || servicesCache.length === 0) {
    servicesCache = DEFAULT_SERVICES.slice();
  }

  let staffBookingsCache = [];
  let bookedSlotsByDate = {}; // { 'YYYY-MM-DD': Set<'barberId|time'> }

  function notifyChange(type) {
    listeners.forEach((fn) => {
      try { fn(type); } catch (_) {}
    });
  }

  /* ------------------------------------------------------------------------
     Supabase REST & RPC Helper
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

  async function sbRpc(fnName, params = {}) {
    return sbFetch(`rpc/${fnName}`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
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
      serviceId: r.service_id || '',
      serviceNameEn: r.service_name_en,
      serviceNameAr: r.service_name_ar,
      priceEgp: Number(r.price_egp) || 0,
      durationMin: Number(r.duration_min) || 45,
      date: r.booking_date,
      time: r.booking_time,
      clientName: r.client_name,
      clientPhone: r.client_phone || '',
      notes: r.notes || '',
      status: r.status || 'confirmed',
      createdAt: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
    };
  }

  /* ------------------------------------------------------------------------
     Session Helpers (sessionStorage — clears when browser closes)
     ------------------------------------------------------------------------ */
  function readSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeSession(obj) {
    try { sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(obj)); } catch (_) {}
  }

  function getStaffSession() {
    const s = readSession();
    if (!s || !s.staffId || !STAFF[s.staffId] || !s.code) return null;
    return STAFF[s.staffId];
  }

  function getSessionCode() {
    const s = readSession();
    return s && s.code ? s.code : '';
  }

  function clearStaffSession() {
    try { sessionStorage.removeItem(STORAGE_KEYS.SESSION); } catch (_) {}
    staffBookingsCache = [];
  }

  /* ------------------------------------------------------------------------
     Public Services Read + Booked Slots (Zero PII!)
     ------------------------------------------------------------------------ */
  async function syncServices() {
    try {
      const res = await sbFetch('services?select=*&order=sort_order.asc,created_at.asc');
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        servicesCache = res.data.map(mapServiceFromRow);
        writeLocal(STORAGE_KEYS.SERVICES, servicesCache);
        notifyChange('services');
        return true;
      }
    } catch (_) {}
    return false;
  }

  let barberDaysOffCache = [];
  let barberDaysOffSet = new Set();

  async function fetchBarberDaysOff() {
    try {
      const res = await sbRpc('get_barber_days_off', {});
      if (res.ok && Array.isArray(res.data)) {
        barberDaysOffCache = res.data.map((r) => ({
          barberId: r.barber_id,
          offDate: r.off_date,
        }));
        barberDaysOffSet = new Set(barberDaysOffCache.map((d) => `${d.barberId}|${d.offDate}`));
        notifyChange('days_off');
        return barberDaysOffCache.slice();
      }
    } catch (_) {}
    return barberDaysOffCache.slice();
  }

  function isBarberDayOff(barberId, date) {
    if (!barberId || !date) return false;
    return barberDaysOffSet.has(`${barberId}|${date}`);
  }

  function getBarberDaysOff() {
    return barberDaysOffCache.slice();
  }

  async function setBarberDayOff(barberId, date) {
    const code = getSessionCode();
    if (!code || !barberId || !date) return { ok: false, cancelledClients: [] };
    try {
      const res = await sbRpc('manager_set_barber_day_off', {
        p_code: code,
        p_barber_id: barberId,
        p_date: date,
      });
      if (!res.ok) return { ok: false, cancelledClients: [] };
      const cancelledClients = Array.isArray(res.data)
        ? res.data.map((r) => ({
            id: r.id,
            clientName: r.client_name,
            clientPhone: r.client_phone,
            time: r.booking_time,
            serviceNameAr: r.service_name_ar,
            serviceNameEn: r.service_name_en,
          }))
        : [];
      await Promise.all([fetchBarberDaysOff(), syncStaffBookings()]);
      return { ok: true, cancelledClients };
    } catch (_) {
      return { ok: false, cancelledClients: [] };
    }
  }

  async function removeBarberDayOff(barberId, date) {
    const code = getSessionCode();
    if (!code || !barberId || !date) return false;
    try {
      const res = await sbRpc('manager_remove_barber_day_off', {
        p_code: code,
        p_barber_id: barberId,
        p_date: date,
      });
      if (res.ok && res.data === true) {
        await fetchBarberDaysOff();
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function fetchBookedSlots(date) {
    if (!date) return;
    try {
      const [res] = await Promise.all([
        sbRpc('get_booked_slots', { p_date: date }),
        fetchBarberDaysOff(),
      ]);
      if (res.ok && Array.isArray(res.data)) {
        const set = new Set();
        res.data.forEach((row) => set.add(`${row.barber_id}|${row.booking_time}`));
        bookedSlotsByDate[date] = set;
        notifyChange('slots');
      }
    } catch (_) {}
  }

  async function checkLoyaltyStatus(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length < 8) {
      return { completedCount: 0, nextVisitNumber: 1, isNextFree: false };
    }
    try {
      const res = await sbRpc('check_loyalty_status', { p_phone: phone });
      const row = Array.isArray(res.data) ? res.data[0] : res.data;
      if (res.ok && row) {
        return {
          completedCount: Number(row.completed_count) || 0,
          nextVisitNumber: Number(row.next_visit_number) || 1,
          isNextFree: Boolean(row.is_next_free),
        };
      }
    } catch (_) {}
    return { completedCount: 0, nextVisitNumber: 1, isNextFree: false };
  }

  async function fetchManagerLoyalty() {
    const code = getSessionCode();
    if (!code) return [];
    try {
      const res = await sbRpc('get_manager_loyalty', { p_code: code });
      if (res.ok && Array.isArray(res.data)) {
        return res.data.map((r) => ({
          phoneDigits: r.phone_digits,
          clientPhone: r.client_phone,
          clientName: r.client_name,
          completedCount: Number(r.completed_count) || 0,
          totalBookings: Number(r.total_bookings) || 0,
          lastBookingDate: r.last_booking_date,
          daysSinceLast: Number(r.days_since_last) || 0,
          isNextFree: Boolean(r.is_next_free),
        }));
      }
    } catch (_) {}
    return [];
  }

  function isSlotTaken(barberId, date, time) {
    const set = bookedSlotsByDate[date];
    if (!set) return false;
    return set.has(`${barberId}|${time}`);
  }

  /* ------------------------------------------------------------------------
     Guest Booking Creation (Server-Verified RPC)
     ------------------------------------------------------------------------ */
  async function createBooking({ barberId, serviceId, date, time, clientName, clientPhone, notes }) {
    try {
      const res = await sbRpc('create_guest_booking', {
        p_barber_id: barberId,
        p_service_id: serviceId,
        p_date: date,
        p_time: time,
        p_client_name: clientName,
        p_client_phone: clientPhone,
        p_notes: notes || '',
      });

      if (!res.ok) {
        const msg = String(res.data?.message || '');
        const code = String(res.data?.code || '');
        if (res.status === 409 || code === '23505') {
          await fetchBookedSlots(date);
          return { ok: false, error: 'SLOT_TAKEN', barberId };
        }
        if (msg.includes('BARBER_DAY_OFF')) {
          await fetchBookedSlots(date);
          return { ok: false, error: 'BARBER_DAY_OFF', barberId };
        }
        if (msg.includes('ALL_TAKEN')) {
          await fetchBookedSlots(date);
          return { ok: false, error: 'ALL_TAKEN' };
        }
        if (msg.includes('RATE_LIMITED')) {
          return { ok: false, error: 'RATE_LIMITED' };
        }
        if (msg.includes('INVALID_PHONE')) {
          return { ok: false, error: 'INVALID_PHONE' };
        }
        if (msg.includes('INVALID_NAME')) {
          return { ok: false, error: 'INVALID_NAME' };
        }
        return { ok: false, error: 'NETWORK_ERROR' };
      }

      const row = Array.isArray(res.data) ? res.data[0] : res.data;
      if (!row) return { ok: false, error: 'NETWORK_ERROR' };

      const booking = mapBookingFromRow(row);
      if (!bookedSlotsByDate[booking.date]) bookedSlotsByDate[booking.date] = new Set();
      bookedSlotsByDate[booking.date].add(`${booking.barberId}|${booking.time}`);
      notifyChange('slots');

      // Fire-and-forget sync to Google Sheet (+1 lifetime haircuts, no limit)
      if (SHEET_WEBHOOK_URL) {
        try {
          fetch(SHEET_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              clientPhone: clientPhone,
              clientName: booking.clientName,
              barberNameAr: booking.barberNameAr,
              barberNameEn: booking.barberNameEn,
              serviceNameAr: booking.serviceNameAr,
              serviceNameEn: booking.serviceNameEn,
              date: booking.date,
              time: booking.time,
            }),
          }).catch(() => {});
        } catch (_) {}
      }

      return { ok: true, booking };
    } catch (_) {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }

  /* ------------------------------------------------------------------------
     Server-Verified Staff Auth, Bookings Inbox & Manager Service CRUD
     ------------------------------------------------------------------------ */
  async function verifyStaffCode(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (clean.length < 4) return null;
    try {
      const res = await sbRpc('verify_staff_code', { p_code: clean });
      if (!res.ok || !Array.isArray(res.data) || !res.data[0]) return null;
      const row = res.data[0];
      writeSession({ staffId: row.staff_id, role: row.role, code: clean, loggedAt: Date.now() });
      return STAFF[row.staff_id] || null;
    } catch (_) {
      return null;
    }
  }

  async function syncStaffBookings() {
    const code = getSessionCode();
    if (!code) return false;
    try {
      const res = await sbRpc('get_staff_bookings', { p_code: code });
      if (res.ok && Array.isArray(res.data)) {
        staffBookingsCache = res.data.map(mapBookingFromRow);
        notifyChange('bookings');
        return true;
      }
      if (res.status === 401 || res.status === 403 || String(res.data?.code) === '42501') {
        clearStaffSession();
      }
    } catch (_) {}
    return false;
  }

  function parseTimeMinutes(t) {
    const parts = String(t || '').split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) || 0;
    return (isNaN(h) ? 99 : h) * 60 + m;
  }

  function assignTimeQueueNumbers(list) {
    // Sort non-cancelled bookings per barber+date chronologically by time slot
    // (including completed ones so hiding completed clients never shifts remaining #s!)
    const groups = new Map();
    list.forEach((b) => {
      if (b.status === 'cancelled') return;
      const key = `${b.barberId}|${b.date}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(b);
    });

    const rankById = new Map();
    groups.forEach((items) => {
      items
        .sort((a, b) => {
          const diff = parseTimeMinutes(a.time) - parseTimeMinutes(b.time);
          return diff !== 0 ? diff : (a.createdAt - b.createdAt);
        })
        .forEach((item, idx) => {
          rankById.set(item.id, idx + 1);
        });
    });

    return list.map((b) => ({
      ...b,
      barberBookingNumber: rankById.has(b.id) ? rankById.get(b.id) : b.barberBookingNumber,
    }));
  }

  async function fetchManagerBookingsByDate(date) {
    const code = getSessionCode();
    if (!code || !date) return [];
    try {
      const res = await sbRpc('manager_get_bookings_by_date', {
        p_code: code,
        p_date: date,
      });
      if (res.ok && Array.isArray(res.data)) {
        return assignTimeQueueNumbers(res.data.map(mapBookingFromRow))
          .sort((a, b) => {
            const diff = parseTimeMinutes(a.time) - parseTimeMinutes(b.time);
            return diff !== 0 ? diff : (a.createdAt - b.createdAt);
          });
      }
    } catch (_) {}
    return [];
  }

  function getBookings() {
    return assignTimeQueueNumbers(staffBookingsCache)
      .sort((a, b) => {
        const diff = parseTimeMinutes(a.time) - parseTimeMinutes(b.time);
        return diff !== 0 ? diff : (a.createdAt - b.createdAt);
      });
  }

  function getBookingsByBarber(barberId) {
    return assignTimeQueueNumbers(staffBookingsCache.filter((b) => b.barberId === barberId))
      .sort((a, b) => {
        const diff = parseTimeMinutes(a.time) - parseTimeMinutes(b.time);
        return diff !== 0 ? diff : (a.createdAt - b.createdAt);
      });
  }

  async function updateBookingStatus(bookingId, status) {
    const code = getSessionCode();
    if (!code) return null;
    try {
      const res = await sbRpc('staff_update_booking_status', {
        p_code: code,
        p_booking_id: bookingId,
        p_status: status,
      });
      if (res.ok && res.data) {
        const row = Array.isArray(res.data) ? res.data[0] : res.data;
        if (row && row.id) {
          const updated = mapBookingFromRow(row);
          staffBookingsCache = staffBookingsCache.map((b) => (b.id === bookingId ? updated : b));
          if (status === 'cancelled' && bookedSlotsByDate[updated.date]) {
            bookedSlotsByDate[updated.date].delete(`${updated.barberId}|${updated.time}`);
          }
          notifyChange('bookings');
          await syncStaffBookings();
          return updated;
        }
      }
    } catch (_) {}
    return null;
  }

  async function updateService(id, patch) {
    const code = getSessionCode();
    if (!code) return null;
    const existing = servicesCache.find((s) => s.id === id) || {};
    try {
      const res = await sbRpc('manager_upsert_service', {
        p_code: code,
        p_id: id,
        p_name_en: patch.nameEn ?? existing.nameEn ?? 'Service',
        p_name_ar: patch.nameAr ?? existing.nameAr ?? 'خدمة',
        p_desc_en: patch.descEn ?? existing.descEn ?? '',
        p_desc_ar: patch.descAr ?? existing.descAr ?? '',
        p_duration_min: Number(patch.durationMin ?? existing.durationMin ?? 45),
        p_price_egp: Number(patch.priceEgp ?? existing.priceEgp ?? 150),
        p_image: patch.image ?? existing.image ?? 'assets/images/service-haircut.jpg',
      });
      if (res.ok && res.data) {
        const updated = mapServiceFromRow(res.data);
        servicesCache = servicesCache.map((s) => (s.id === id ? updated : s));
        writeLocal(STORAGE_KEYS.SERVICES, servicesCache);
        notifyChange('services');
        return updated;
      }
    } catch (_) {}
    return null;
  }

  async function addService(service) {
    const code = getSessionCode();
    if (!code) return null;
    try {
      const res = await sbRpc('manager_upsert_service', {
        p_code: code,
        p_id: '',
        p_name_en: service.nameEn || 'New Style',
        p_name_ar: service.nameAr || 'خدمة جديدة',
        p_desc_en: service.descEn || '',
        p_desc_ar: service.descAr || '',
        p_duration_min: Number(service.durationMin) || 40,
        p_price_egp: Number(service.priceEgp) || 150,
        p_image: service.image || 'assets/images/service-haircut.jpg',
      });
      if (res.ok && res.data) {
        const created = mapServiceFromRow(res.data);
        servicesCache.push(created);
        writeLocal(STORAGE_KEYS.SERVICES, servicesCache);
        notifyChange('services');
        return created;
      }
    } catch (_) {}
    return null;
  }

  async function deleteService(id) {
    const code = getSessionCode();
    if (!code || servicesCache.length <= 1) return false;
    try {
      const res = await sbRpc('manager_delete_service', { p_code: code, p_id: id });
      if (res.ok && res.data === true) {
        servicesCache = servicesCache.filter((s) => s.id !== id);
        writeLocal(STORAGE_KEYS.SERVICES, servicesCache);
        notifyChange('services');
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function clearAllTestClients() {
    const code = getSessionCode();
    if (!code) return false;
    try {
      const res = await sbRpc('manager_clear_all_bookings', { p_code: code });
      if (!res.ok) return false;
      staffBookingsCache = [];
      bookedSlotsByDate = {};
      notifyChange('bookings');

      if (SHEET_WEBHOOK_URL) {
        try {
          fetch(SHEET_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'clear_all' }),
          }).catch(() => {});
        } catch (_) {}
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function getServices() {
    return servicesCache.slice();
  }

  function markGuestEntered() {
    try { sessionStorage.setItem(STORAGE_KEYS.ROLE_CHOSEN, 'guest'); } catch (_) {}
  }

  function hasGuestEntered() {
    try { return sessionStorage.getItem(STORAGE_KEYS.ROLE_CHOSEN) === 'guest'; } catch (_) { return false; }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  // Initial public services sync + auto-poll for staff pages
  syncServices();
  if (getSessionCode()) syncStaffBookings();

  window.setInterval(() => {
    if (document.hidden) return;
    syncServices();
    if (getSessionCode()) syncStaffBookings();
  }, 5000);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    syncServices();
    if (getSessionCode()) syncStaffBookings();
  });

  function formatTime12h(time24) {
    const parts = String(time24 || '').split(':');
    const h = parseInt(parts[0], 10);
    const m = parts[1] || '00';
    if (isNaN(h)) return String(time24 || '');
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${m} ${suffix}`;
  }

  global.LomaDB = {
    STAFF,
    BARBER_IDS,
    TIME_SLOTS,
    formatTime12h,
    syncServices,
    syncStaffBookings,
    fetchBookedSlots,
    fetchBarberDaysOff,
    isBarberDayOff,
    getBarberDaysOff,
    setBarberDayOff,
    removeBarberDayOff,
    checkLoyaltyStatus,
    fetchManagerLoyalty,
    getServices,
    updateService,
    addService,
    deleteService,
    clearAllTestClients,
    fetchManagerBookingsByDate,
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
