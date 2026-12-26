/* ============================================================================
   عماريات العليا — منطق التطبيق التفاعلي (Vanilla JS)
   جميع البيانات تُقرأ من data.js فقط.
   ============================================================================ */
(() => {
  'use strict';

  /* ----------------------------- أدوات مساعدة ----------------------------- */
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);

  const num = (value) => Number(value) || 0;
  const fmtPrice = (value) => new Intl.NumberFormat('en-US').format(num(value));
  const digitsOnly = (value) => String(value ?? '').replace(/\D/g, '');

  const statusLabel = (key) => projectSettings.statuses[key]?.label || key;
  const categoryById = (id) => projectSettings.placeCategories.find((c) => c.id === id);
  const floorById = (id) => buildingFloors.find((f) => f.id === id);
  const unitById = (id) => apartments.find((u) => u.id === id);
  const unitsOnFloor = (floorId) => apartments.filter((u) => u.floorId === floorId);
  const toPositions = (unit) => Array.isArray(unit.unitPosition) ? unit.unitPosition : [unit.unitPosition];

  const STATUS_COLORS = {
    available: '#2d7d5a',
    reserved: '#b67c26',
    sold: '#7d848e'
  };
  const statusColor = (key) => STATUS_COLORS[key] || '#7d848e';

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  const formatDistance = (meters) => meters < 1000
    ? `${Math.round(meters / 10) * 10} م`
    : `${(meters / 1000).toFixed(1)} كم`;

  const placeDistance = (place) => haversineMeters(
    projectCoordinates.lat, projectCoordinates.lng, place.lat, place.lng
  );

  function whatsappUrl(message) {
    return `https://wa.me/${digitsOnly(whatsappNumber)}?text=${encodeURIComponent(message)}`;
  }

  function validPhone(value) {
    const d = digitsOnly(value);
    if (/^966\d{9}$/.test(d)) return true;
    if (/^05\d{8}$/.test(d)) return true;
    return d.length >= 9 && d.length <= 15;
  }

  function toast(message) {
    const stack = qs('#toast-stack');
    if (!stack) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    stack.appendChild(node);
    setTimeout(() => {
      node.classList.add('is-leaving');
      setTimeout(() => node.remove(), 260);
    }, 3400);
  }

  const SPEC_ICONS = {
    area: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    bed: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 12V5m0 4h12v3M4 9V6.5A1.5 1.5 0 0 1 5.5 5h5A1.5 1.5 0 0 1 12 6.5V9M14 12V9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bath: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h12v2a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8Zm2 0V4a2 2 0 0 1 4 0M4 13v1m8-1v1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const CATEGORY_ICONS = {
    shopping: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 7h12l-1 10H5L4 7Zm3 0V5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    education: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="m2.5 7.5 7.5-4 7.5 4-7.5 4-7.5-4Zm3 2.2v4c0 1.4 2 2.8 4.5 2.8s4.5-1.4 4.5-2.8v-4" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    medical: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M8 3h4v5h5v4h-5v5H8v-5H3V8h5V3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    dining: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M5 3v6a2 2 0 0 0 4 0V3M7 11v6M14 3c-1.5 1-2 2.5-2 4.5V10h3v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    parks: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M10 2 4.5 10h3L5 14h10l-2.5-4h3L10 2Zm0 12v4" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    mosques: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M3 16V9c0-2.5 3-4.5 7-4.5S17 6.5 17 9v7H3Zm7-12V3m-5 13h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    roads: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M6 17 8.5 3h3L14 17M10 5v2m0 3v2m0 3v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
  };

  /* ----------------------------- حالة التطبيق ----------------------------- */
  const STORAGE_KEY = 'olaya_alulya_selection_v1';
  const state = {
    floorId: null,
    unitFilter: 'all',
    selectedUnitId: null,
    mapCategory: 'all',
    map: null,
    placeMarkers: new Map(),
    sheetMode: null,
    sheetUnitId: null,
    sheetPlaceId: null,
    sheetTab: 'details',
    sheetReturn: null,
    tourRoomId: null,
    allUnitsFilter: 'all',
    allUnitsQuery: '',
    lastFocused: null
  };

  function saveSelection() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        floorId: state.floorId,
        unitFilter: state.unitFilter,
        selectedUnitId: state.selectedUnitId,
        mapCategory: state.mapCategory
      }));
    } catch (_) { /* التخزين غير متاح في بعض أوضاع المتصفح */ }
  }

  function restoreSelection() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return;
      if (floorById(saved.floorId)) state.floorId = saved.floorId;
      if (['all', 'available', 'reserved', 'sold'].includes(saved.unitFilter)) state.unitFilter = saved.unitFilter;
      if (unitById(saved.selectedUnitId)) state.selectedUnitId = saved.selectedUnitId;
      if (saved.mapCategory === 'all' || categoryById(saved.mapCategory)) state.mapCategory = saved.mapCategory;
    } catch (_) { /* تجاهل البيانات التالفة */ }
  }

  /* ----------------------------- تعبئة البيانات الثابتة ----------------------------- */
  function renderStaticData() {
    qsa('[data-project-name]').forEach((node) => { node.textContent = projectName; });
    document.title = `${projectName} | ${projectSettings.tagline}`;

    qs('#hero-location').textContent = projectSettings.locationLabel;
    qs('#hero-tagline').textContent = projectSettings.tagline;
    qs('#hero-description').textContent = projectDescription;
    qs('#footer-location').textContent = projectSettings.locationLabel;
    qs('#footer-year').textContent = String(new Date().getFullYear());

    const heroImg = qs('#hero-image');
    heroImg.src = projectImages.hero;
    heroImg.addEventListener('error', () => { heroImg.style.display = 'none'; }, { once: true });

    const availableCount = apartments.filter((u) => u.status === 'available').length;
    qs('#hero-stats').innerHTML = `
      <div><dd>${buildingFloors.length}</dd><dt>أدوار المبنى</dt></div>
      <div><dd>${apartments.length}</dd><dt>وحدة سكنية</dt></div>
      <div><dd>${availableCount}</dd><dt>وحدة متاحة</dt></div>
    `;

    qs('#status-legend').innerHTML = Object.values(projectSettings.statuses)
      .map((s) => `<span class="legend-item"><i class="legend-dot ${esc(s.key)}" aria-hidden="true"></i>${esc(s.label)}</span>`)
      .join('');

    qs('#data-notice').textContent = projectSettings.dataNotice;
    qs('#map-notice').textContent = projectSettings.mapNotice;

    qs('#header-wa').href = whatsappUrl(`السلام عليكم، أود الاستفسار عن مشروع ${projectName}`);
    qs('#contact-whatsapp').href = whatsappUrl(`السلام عليكم، أود الاستفسار عن مشروع ${projectName}`);
    qs('#contact-whatsapp-number').textContent = projectSettings.whatsappDisplay;
    qs('#contact-call').href = `tel:${contactPhone}`;
    qs('#contact-phone-number').textContent = projectSettings.whatsappDisplay;
    qs('#brochure-link').href = projectSettings.brochureLink;
    qs('#map-fallback-link').href = projectSettings.googleMapsProjectLink;
  }

  /* ----------------------------- الرسم المعماري التفاعلي SVG ----------------------------- */
  function buildBuildingSVG() {
    const floors = buildingFloors.slice().sort((a, b) => a.number - b.number);
    const W = 380;
    const padX = 52;
    const bldgW = 226;
    const roofH = 40;
    const fh = 78;
    const gap = 8;
    const baseH = 24;
    const H = roofH + floors.length * (fh + gap) + baseH;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="واجهة مبنى ${esc(projectName)} التفاعلية">`;

    // تاج المبنى
    svg += `<rect x="${padX + 26}" y="10" width="${bldgW - 52}" height="7" rx="2" fill="#d6cfc2"/>`;
    svg += `<rect x="${padX - 8}" y="18" width="${bldgW + 16}" height="16" rx="2" fill="#e5dfd4" stroke="#d2cabd"/>`;
    svg += `<text x="${W / 2}" y="30" text-anchor="middle" font-size="9.5" letter-spacing="1.5" fill="#8a8375">${esc(projectName)}</text>`;

    floors.slice().reverse().forEach((floor, visualIdx) => {
      const y = roofH + visualIdx * (fh + gap);
      const units = unitsOnFloor(floor.id);
      const bays = Math.max(1, num(floor.bays) || 4);
      const bayW = (bldgW - 20) / bays;
      const selected = floor.id === state.floorId;
      const availableHere = units.filter((u) => u.status === 'available').length;

      svg += `<g class="floor-group ${selected ? 'is-selected' : ''}" data-floor-id="${esc(floor.id)}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${esc(floor.label)}، ${units.length} وحدة، ${availableHere} متاحة">`;
      svg += `<rect class="floor-body" x="${padX}" y="${y}" width="${bldgW}" height="${fh}" rx="3" fill="#f1ede5" stroke="#ddd7cb" stroke-width="1"/>`;
      svg += `<rect class="floor-outline" x="${padX}" y="${y}" width="${bldgW}" height="${fh}" rx="3" fill="none" stroke="transparent" stroke-width="2"/>`;
      svg += `<rect x="${padX - 4}" y="${y + fh - 5}" width="${bldgW + 8}" height="5" fill="#d5cec1"/>`;

      for (let b = 0; b < bays; b += 1) {
        const x = padX + 10 + b * bayW;
        const winX = x + 6;
        const winW = bayW - 12;
        svg += `<rect class="floor-window" x="${winX.toFixed(1)}" y="${y + 12}" width="${winW.toFixed(1)}" height="35" rx="2" fill="${selected ? '#fbf4e5' : '#e1e7ea'}" stroke="${selected ? '#c6a36a' : '#c8cdd2'}" stroke-width="1"/>`;
        svg += `<line x1="${(winX + winW / 2).toFixed(1)}" y1="${y + 12}" x2="${(winX + winW / 2).toFixed(1)}" y2="${y + 47}" stroke="${selected ? '#c6a36a' : '#c8cdd2'}" stroke-width="0.8"/>`;
        svg += `<line x1="${(winX + 1).toFixed(1)}" y1="${y + 58}" x2="${(winX + winW - 1).toFixed(1)}" y2="${y + 58}" stroke="#c9c1b4" stroke-width="1.3"/>`;
        const unit = units.find((u) => toPositions(u).includes(b + 1));
        if (unit) {
          svg += `<circle cx="${(winX + winW / 2).toFixed(1)}" cy="${y + 65}" r="3.6" fill="${statusColor(unit.status)}" stroke="#fff" stroke-width="0.8"/>`;
        }
      }

      // رقم الدور (يسار) واسمه (يمين) خارج الواجهة لوضوح القراءة
      svg += `<circle cx="24" cy="${y + fh / 2 - 2}" r="15" fill="${selected ? '#b89355' : '#ffffff'}" stroke="${selected ? '#97733c' : '#d8d2c6'}" stroke-width="1.2"/>`;
      svg += `<text x="24" y="${y + fh / 2 + 3}" text-anchor="middle" font-size="15" font-weight="700" fill="${selected ? '#ffffff' : '#6a717a'}">${esc(floor.number)}</text>`;
      svg += `<text class="floor-label" x="${padX + bldgW + 10}" y="${y + fh / 2 + 1}" text-anchor="start" font-size="16" font-weight="600" fill="#5d6570">${esc(floor.shortLabel)}</text>`;
      svg += `<text x="${padX + bldgW + 10}" y="${y + fh / 2 + 20}" text-anchor="start" font-size="11" fill="${availableHere ? statusColor('available') : '#9aa0a8'}">${availableHere ? `${availableHere} متاحة` : 'لا وحدات متاحة'}</text>`;
      svg += `</g>`;
    });

    svg += `<rect x="${padX - 20}" y="${H - baseH + 4}" width="${bldgW + 40}" height="6" rx="2" fill="#c9c2b5"/>`;
    svg += `<rect x="${padX - 30}" y="${H - baseH + 10}" width="${bldgW + 60}" height="3" rx="1" fill="#ded8cd"/>`;
    svg += `</svg>`;
    return svg;
  }

  function renderFloorChips() {
    const wrap = qs('#floor-chips');
    wrap.innerHTML = buildingFloors.slice().sort((a, b) => a.number - b.number)
      .map((floor) => {
        const active = floor.id === state.floorId;
        const count = unitsOnFloor(floor.id).filter((u) => u.status === 'available').length;
        return `<button type="button" class="chip ${active ? 'active' : ''}" role="tab" aria-selected="${active}" data-floor-id="${esc(floor.id)}">${esc(floor.shortLabel)}${count ? `<i class="chip-dot" style="background:${statusColor('available')}" aria-hidden="true"></i>` : ''}</button>`;
      }).join('');
  }

  function renderBuilding() {
    const wrap = qs('#building-svg-wrap');
    wrap.innerHTML = buildBuildingSVG();
    wrap.classList.add('is-ready');
    qs('#building-skeleton').hidden = true;
    renderFloorChips();
  }

  function selectFloor(floorId, { scroll = false } = {}) {
    if (!floorById(floorId)) return;
    state.floorId = floorId;
    state.unitFilter = 'all';
    saveSelection();
    renderBuilding();
    renderUnitsPanel();

    const activeChip = qs(`.floor-chips .chip[data-floor-id="${floorId}"]`);
    if (scroll && activeChip) activeChip.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }

  /* ----------------------------- استعراض شقق الدور ----------------------------- */
  function renderUnitStatusFilters() {
    const units = unitsOnFloor(state.floorId);
    const filters = [
      { key: 'all', label: 'الكل', count: units.length },
      { key: 'available', label: 'متاحة', count: units.filter((u) => u.status === 'available').length },
      { key: 'reserved', label: 'محجوزة', count: units.filter((u) => u.status === 'reserved').length },
      { key: 'sold', label: 'مباعة', count: units.filter((u) => u.status === 'sold').length }
    ];
    qs('#unit-status-filters').innerHTML = filters.map((f) => `
      <button type="button" class="chip ${state.unitFilter === f.key ? 'active' : ''}" data-unit-filter="${f.key}" aria-pressed="${state.unitFilter === f.key}">
        ${esc(f.label)} (${f.count})
      </button>
    `).join('');
  }

  function renderFloorMap() {
    const units = unitsOnFloor(state.floorId).slice().sort((a, b) => Math.min(...toPositions(a)) - Math.min(...toPositions(b)));
    const host = qs('#floor-map');
    if (!units.length) {
      host.innerHTML = '<p class="data-note">لا توجد وحدات موزّعة على هذا الدور.</p>';
      return;
    }
    host.innerHTML = units.map((unit) => {
      const span = toPositions(unit).length > 1 ? ' style="grid-column: span 2"' : '';
      const selected = unit.id === state.selectedUnitId ? ' is-selected' : '';
      return `<button type="button" class="floor-cell${selected}" data-unit-id="${esc(unit.id)}"${span} aria-label="وحدة رقم ${esc(unit.unitNumber)}، ${esc(statusLabel(unit.status))}">
        <i class="cell-status ${esc(unit.status)}" aria-hidden="true"></i>
        <strong>وحدة ${esc(unit.unitNumber)}</strong>
        <small>${unit.area} م² · ${esc(statusLabel(unit.status))}</small>
      </button>`;
    }).join('');
  }

  function unitCardHTML(unit) {
    const floor = floorById(unit.floorId);
    const isAvailable = unit.status === 'available';
    return `<button type="button" class="unit-card ${unit.id === state.selectedUnitId ? 'is-selected' : ''}" data-unit-id="${esc(unit.id)}">
      <div class="unit-card-head">
        <span class="unit-card-title">وحدة رقم ${esc(unit.unitNumber)}</span>
        <span class="badge ${esc(unit.status)}">${esc(statusLabel(unit.status))}</span>
      </div>
      <div class="unit-price">${fmtPrice(unit.price)} <small>${esc(projectSettings.currency)}</small></div>
      <div class="unit-specs">
        <span>${SPEC_ICONS.area}${unit.area} م²</span>
        <span>${SPEC_ICONS.bed}${unit.bedrooms} غرف نوم</span>
        <span>${SPEC_ICONS.bath}${unit.bathrooms} دورات مياه</span>
      </div>
      <div class="unit-card-cta">
        <span class="cta-hint">${isAvailable ? 'اختر هذه الوحدة ←' : 'استعراض التفاصيل ←'}</span>
        <span class="cta-hint ${isAvailable ? '' : 'muted'}">${isAvailable ? esc(floor?.shortLabel || '') : 'غير متاحة لإرسال طلب حجز'}</span>
      </div>
    </button>`;
  }

  function emptyStateHTML(title, text) {
    return `<div class="empty-state">
      <svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect x="5" y="5" width="26" height="26" rx="4" stroke="currentColor" stroke-width="1.5"/><path d="M12 18h12M18 12v12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      <strong>${esc(title)}</strong>
      <p>${esc(text)}</p>
    </div>`;
  }

  function renderQuickUnits() {
    const ordered = apartments.slice().sort((a, b) => {
      const fa = floorById(a.floorId)?.number ?? 0;
      const fb = floorById(b.floorId)?.number ?? 0;
      return fa - fb || Math.min(...toPositions(a)) - Math.min(...toPositions(b));
    });
    qs('#quick-units-row').innerHTML = ordered.map((unit) => `
      <button type="button" class="quick-unit-chip ${unit.id === state.selectedUnitId ? 'is-selected' : ''}"
        data-unit-id="${esc(unit.id)}" aria-label="وحدة رقم ${esc(unit.unitNumber)}، ${esc(statusLabel(unit.status))}">
        <span>${esc(unit.unitNumber)}</span>
        <i class="cell-status ${esc(unit.status)}" aria-hidden="true"></i>
      </button>
    `).join('');
  }

  function syncContactUnit() {
    const select = qs('#contact-unit');
    if (!select) return;
    const unit = unitById(state.selectedUnitId);
    select.value = unit && unit.status === 'available' ? unit.id : '';
  }

  function renderUnitsPanel() {
    const floor = floorById(state.floorId);
    const all = unitsOnFloor(state.floorId);
    const list = state.unitFilter === 'all' ? all : all.filter((u) => u.status === state.unitFilter);
    const available = all.filter((u) => u.status === 'available').length;

    qs('#selected-floor-title').textContent = floor ? floor.label : '—';
    qs('#selected-floor-count').textContent = all.length
      ? `${all.length} وحدة · ${available} متاحة`
      : 'لا توجد وحدات';
    qs('#all-units-btn').innerHTML = `تصفح كل الشقق <span class="count-badge">(${apartments.length})</span>`;

    renderQuickUnits();
    renderUnitStatusFilters();
    renderFloorMap();

    qs('#units-list').innerHTML = list.length
      ? list.map(unitCardHTML).join('')
      : emptyStateHTML(
          'لا توجد وحدات بهذه الحالة في الدور',
          available ? `لكن يتوفر ${available} وحدة متاحة في هذا الدور؛ اختر «الكل» أو «متاحة».` : 'جرّب اختيار دور آخر أو تصفح الوحدات المتاحة في الأدوار الأخرى.'
        );
  }

  /* ----------------------------- Bottom Sheet ----------------------------- */
  function openSheet(html, mode, { backLabel = 'رجوع', onBack = null, onContent = null } = {}) {
    const sheet = qs('#sheet');
    const backdrop = qs('#sheet-backdrop');
    const wasClosed = sheet.hidden;
    if (wasClosed) state.lastFocused = document.activeElement;
    if (state.sheetMode !== mode) sheet.classList.remove('is-fullscreen');
    qs('#sheet-body').innerHTML = html;
    qs('#sheet-body').scrollTop = 0;
    qs('#sheet-back-label').textContent = backLabel;
    qs('#sheet-back').hidden = false;
    sheet.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('sheet-open');
    state.sheetMode = mode;
    state.sheetBack = onBack;
    requestAnimationFrame(() => {
      sheet.classList.add('is-open');
      backdrop.classList.add('is-open');
    });
    if (wasClosed) qs('#sheet-close').focus({ preventScroll: true });
    if (typeof onContent === 'function') onContent();
  }

  function closeSheet() {
    const sheet = qs('#sheet');
    const backdrop = qs('#sheet-backdrop');
    if (sheet.hidden) return;
    sheet.classList.remove('is-open', 'is-fullscreen');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
    state.sheetMode = null;
    state.sheetBack = null;
    state.sheetReturn = null;
    state.sheetTab = 'details';
    state.tourRoomId = null;
    setTimeout(() => {
      if (state.sheetMode === null) {
        sheet.hidden = true;
        backdrop.hidden = true;
        qs('#sheet-body').innerHTML = '';
        if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
          state.lastFocused.focus({ preventScroll: true });
        }
      }
    }, 340);
  }

  function fallbackPlanSVG(unit) {
    const beds = Math.max(1, Math.min(4, num(unit.bedrooms)));
    return `<svg class="plan-svg-fallback" viewBox="0 0 360 230" role="img" aria-label="مخطط توضيحي للوحدة رقم ${esc(unit.unitNumber)}">
      <rect x="10" y="10" width="340" height="210" rx="4" fill="#fbfaf7" stroke="#2d333c" stroke-width="2.5"/>
      <line x1="10" y1="132" x2="230" y2="132" stroke="#2d333c" stroke-width="1.5"/>
      <line x1="230" y1="10" x2="230" y2="220" stroke="#2d333c" stroke-width="1.5"/>
      <line x1="10" y1="72" x2="130" y2="72" stroke="#2d333c" stroke-width="1.5"/>
      <line x1="130" y1="10" x2="130" y2="132" stroke="#2d333c" stroke-width="1.5"/>
      <text x="120" y="60" text-anchor="middle" font-size="12" fill="#5d6570">غرفة النوم 1</text>
      <text x="180" y="60" text-anchor="middle" font-size="12" fill="#5d6570">${beds > 1 ? 'غرفة النوم 2' : 'دورة مياه'}</text>
      <text x="120" y="110" text-anchor="middle" font-size="12" fill="#5d6570">${beds > 2 ? 'غرفة النوم 3' : 'مطبخ'}</text>
      <text x="120" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="#14191f">المعيشة والصالة</text>
      <text x="295" y="80" text-anchor="middle" font-size="12" fill="#5d6570">مطبخ</text>
      <text x="295" y="175" text-anchor="middle" font-size="12" fill="#5d6570">دورات المياه (${unit.bathrooms})</text>
      <text x="180" y="228" text-anchor="middle" font-size="9" fill="#90969e">مخطط توضيحي · المساحة ${unit.area} م²</text>
    </svg>`;
  }

  const UNIT_TABS = [
    { id: 'details', label: 'التفاصيل', icon: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M5 6h6M5 9h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' },
    { id: 'tour', label: 'جولة 360°', icon: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.4"/><ellipse cx="8" cy="8" rx="2.5" ry="5.5" stroke="currentColor" stroke-width="1.2"/><path d="M2.8 8h10.4" stroke="currentColor" stroke-width="1.2"/></svg>' },
    { id: 'plan', label: 'المخطط', icon: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 2.5h11v11h-11zM8 2.5v11M2.5 8h5.5" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>' }
  ];

  function unitTabsHTML(active) {
    return `<div class="sheet-tabs" role="tablist" aria-label="أقسام تفاصيل الوحدة">
      ${UNIT_TABS.map((t) => `<button type="button" role="tab" class="sheet-tab ${t.id === active ? 'active' : ''}" aria-selected="${t.id === active}" data-unit-tab="${t.id}">${t.icon}${esc(t.label)}</button>`).join('')}
    </div>
    <div id="unit-tab-content"></div>`;
  }

  function unitSwitcherHTML(unit) {
    const ordered = apartments.slice().sort((a, b) => {
      const fa = floorById(a.floorId)?.number ?? 0;
      const fb = floorById(b.floorId)?.number ?? 0;
      return fa - fb || Math.min(...toPositions(a)) - Math.min(...toPositions(b));
    });
    const idx = ordered.findIndex((u) => u.id === unit.id);
    const prev = idx > 0 ? ordered[idx - 1] : null;
    const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
    return `<div class="unit-switcher">
      <button type="button" class="unit-switch-btn" data-switch-unit="${esc(prev?.id || '')}" ${prev ? '' : 'disabled'}>→ الوحدة ${esc(prev?.unitNumber || '—')}</button>
      <span class="unit-switcher-label">وحدة ${esc(unit.unitNumber)} من ${ordered.length}</span>
      <button type="button" class="unit-switch-btn" data-switch-unit="${esc(next?.id || '')}" ${next ? '' : 'disabled'}>الوحدة ${esc(next?.unitNumber || '—')} ←</button>
    </div>`;
  }

  function renderDetailsTab(unit) {
    const floor = floorById(unit.floorId);
    const isAvailable = unit.status === 'available';
    const pricePerMeter = fmtPrice(Math.round(num(unit.price) / Math.max(1, num(unit.area))));
    const pos = toPositions(unit).map((p) => `موضع ${p}`).join(' + ');
    return `
      <p class="sheet-kicker">${esc(floor?.label || '')} · ${esc(unit.type)}</p>
      <div class="sheet-title-row">
        <h3 class="sheet-title" id="sheet-title">وحدة رقم ${esc(unit.unitNumber)}</h3>
        <span class="badge ${esc(unit.status)}">${esc(statusLabel(unit.status))}</span>
      </div>
      <div class="sheet-price">${fmtPrice(unit.price)} <small>${esc(projectSettings.currency)}</small></div>
      <p class="sheet-price-sub">سعر المتر التقريبي: ${pricePerMeter} ${esc(projectSettings.currency)} / م²</p>
      <div style="height:16px"></div>
      <div class="sheet-specs">
        <div class="spec-box"><small>المساحة الإجمالية</small><strong>${unit.area} م²</strong></div>
        <div class="spec-box"><small>غرف النوم</small><strong>${unit.bedrooms} غرف</strong></div>
        <div class="spec-box"><small>دورات المياه</small><strong>${unit.bathrooms} دورات</strong></div>
        <div class="spec-box"><small>الدور</small><strong>${esc(floor?.label || '—')}</strong></div>
        <div class="spec-box"><small>نوع الوحدة</small><strong>${esc(unit.type)}</strong></div>
        <div class="spec-box"><small>الموقع في المخطط</small><strong>${esc(pos)}</strong></div>
      </div>
      <p class="sheet-features">✨ ${esc(unit.features || projectSettings.features.join(' | '))}</p>

      <div class="sheet-actions">
        <button class="btn btn-dark btn-block" type="button" data-unit-tab="tour">
          <svg class="tour-cta-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5"/><ellipse cx="10" cy="10" rx="3.2" ry="7.5" stroke="currentColor" stroke-width="1.2"/><path d="M2.7 10h14.6" stroke="currentColor" stroke-width="1.2"/></svg>
          جولة افتراضية 360° داخل الشقة
        </button>
        <button class="btn btn-outline btn-block" type="button" data-unit-tab="plan">عرض المخطط المعماري</button>
        ${isAvailable
          ? `<button class="btn btn-gold btn-block" type="button" data-action="open-interest">أرغب في هذه الشقة</button>`
          : `<p class="sheet-note">هذه الوحدة <strong>${esc(statusLabel(unit.status))}</strong> حالياً، ويمكنك استعراض تفاصيلها والجولة الافتراضية دون إرسال طلب حجز.</p>
             <button class="btn btn-outline btn-block" type="button" data-action="go-contact">استفسر عن الوحدات المتاحة</button>`}
      </div>
      ${unitSwitcherHTML(unit)}
    `;
  }

  function tourRoomsFor(unit) {
    if (unit.virtualTourUrl) {
      return [{ id: 'unit', name: `جولة الوحدة رقم ${unit.unitNumber}`, subtitle: 'جولة افتراضية 360° خاصة بهذه الوحدة', url: unit.virtualTourUrl }];
    }
    return (virtualTourSettings.rooms || []).map((r) => ({ ...r }));
  }

  function renderTourTab(unit) {
    const rooms = tourRoomsFor(unit);
    if (!rooms.length) {
      return `<p class="sheet-note">لا توجد جولة افتراضية متاحة حالياً لهذه الوحدة.</p>${unitSwitcherHTML(unit)}`;
    }
    const room = rooms.find((r) => r.id === state.tourRoomId) || rooms[0];
    state.tourRoomId = room.id;
    return `
      <p class="sheet-kicker">وحدة رقم ${esc(unit.unitNumber)} · ${esc(floorById(unit.floorId)?.label || '')}</p>
      <div class="tour-intro">
        <h3 class="sheet-title" id="sheet-title">جولة افتراضية 360°</h3>
        <span class="tour-provider">${esc(virtualTourSettings.provider)}</span>
      </div>
      <p class="tour-room-title">${esc(room.name)}</p>
      <p class="tour-room-sub">${esc(room.subtitle || '')}</p>

      <div class="tour-stage">
        <div class="tour-loading" id="tour-loading" role="status">
          <span class="spinner spinner-light" aria-hidden="true"></span>
          <span>جاري تحميل الجولة 360°...</span>
        </div>
        <iframe id="tour-frame" class="tour-frame" src="${esc(room.url)}"
          title="جولة افتراضية 360° — ${esc(room.name)}"
          allow="fullscreen; accelerometer; gyroscope; xr-spatial-tracking"
          referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>

      ${rooms.length > 1 ? `<div class="tour-rooms" role="group" aria-label="اختر الغرفة">
        ${rooms.map((r) => `<button type="button" class="tour-room-chip ${r.id === room.id ? 'active' : ''}" data-tour-room="${esc(r.id)}" aria-pressed="${r.id === room.id}">${esc(r.name)}</button>`).join('')}
      </div>` : ''}

      <div class="tour-actions">
        <button type="button" class="btn btn-dark" data-action="expand-tour">تكبير الجولة</button>
        <a class="btn btn-outline" href="${esc(room.url)}" target="_blank" rel="noopener noreferrer">فتح في تبويب جديد</a>
      </div>
      <p class="tour-note">${esc(unit.virtualTourUrl ? 'جولة افتراضية خاصة بهذه الوحدة.' : virtualTourSettings.notice)}</p>
      ${unitSwitcherHTML(unit)}
    `;
  }

  function renderPlanTab(unit) {
    return `
      <p class="sheet-kicker">وحدة رقم ${esc(unit.unitNumber)} · ${esc(floorById(unit.floorId)?.label || '')}</p>
      <h3 class="sheet-title" id="sheet-title">المخطط المعماري</h3>
      <div class="plan-box">
        <div class="plan-box-head"><span>مخطط الشقة</span><small>${unit.area} م² · ${unit.bedrooms} غرف</small></div>
        <div class="plan-image-wrap" id="plan-image-wrap">
          <img id="plan-image" src="${esc(unit.planImage)}" alt="المخطط المعماري للوحدة رقم ${esc(unit.unitNumber)}" loading="lazy" decoding="async">
        </div>
      </div>
      <div class="tour-actions">
        <a class="btn btn-outline" href="${esc(unit.planImage)}" target="_blank" rel="noopener noreferrer">فتح المخطط بحجم كامل</a>
        <button type="button" class="btn btn-dark" data-unit-tab="tour">جولة 360°</button>
      </div>
      ${unitSwitcherHTML(unit)}
    `;
  }

  function bindTourLoading() {
    const frame = qs('#tour-frame');
    const loading = qs('#tour-loading');
    if (!frame || !loading) return;
    const hide = () => loading.classList.add('is-hidden');
    frame.addEventListener('load', hide, { once: true });
    setTimeout(hide, 4500);
  }

  function bindPlanFallback(unit) {
    const img = qs('#plan-image');
    if (!img) return;
    img.addEventListener('error', () => {
      const wrap = qs('#plan-image-wrap');
      if (wrap) wrap.innerHTML = fallbackPlanSVG(unit);
    }, { once: true });
  }

  function renderUnitTab(tab = state.sheetTab) {
    const unit = unitById(state.sheetUnitId);
    const host = qs('#unit-tab-content');
    if (!unit || !host) return;
    state.sheetTab = tab;
    qsa('.sheet-tab').forEach((btn) => {
      const active = btn.dataset.unitTab === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    host.innerHTML = tab === 'tour'
      ? renderTourTab(unit)
      : tab === 'plan' ? renderPlanTab(unit) : renderDetailsTab(unit);
    qs('#sheet-body').scrollTop = 0;
    if (tab === 'tour') bindTourLoading();
    if (tab === 'plan' || tab === 'details') bindPlanFallback(unit);
  }

  function showUnitDetails(unitId, { tab = 'details', fromAllUnits = false } = {}) {
    const unit = unitById(unitId);
    if (!unit) return;
    state.selectedUnitId = unit.id;
    state.sheetUnitId = unit.id;
    state.sheetPlaceId = null;
    state.floorId = unit.floorId;
    state.sheetTab = tab;
    state.sheetReturn = fromAllUnits ? showAllUnitsSheet : null;
    if (!state.tourRoomId) state.tourRoomId = virtualTourSettings.rooms?.[0]?.id || null;
    saveSelection();
    renderBuilding();
    renderUnitsPanel();
    syncContactUnit();

    openSheet(unitTabsHTML(tab), 'unit', {
      backLabel: fromAllUnits ? 'رجوع لكل الشقق' : 'إغلاق',
      onBack: fromAllUnits ? () => showAllUnitsSheet() : closeSheet,
      onContent: () => renderUnitTab(tab)
    });
  }

  function allUnitsFiltered() {
    const q = state.allUnitsQuery.trim();
    return apartments.filter((unit) => {
      if (state.allUnitsFilter !== 'all' && unit.status !== state.allUnitsFilter) return false;
      if (!q) return true;
      const floor = floorById(unit.floorId);
      return unit.unitNumber.includes(q) ||
        (floor?.label || '').includes(q) ||
        (floor?.shortLabel || '').includes(q) ||
        String(unit.area).includes(q);
    }).sort((a, b) => {
      const fa = floorById(a.floorId)?.number ?? 0;
      const fb = floorById(b.floorId)?.number ?? 0;
      return fa - fb || Math.min(...toPositions(a)) - Math.min(...toPositions(b));
    });
  }

  function renderAllUnitsList() {
    const host = qs('#all-units-list');
    if (!host) return;
    const filtered = allUnitsFiltered();
    qs('#all-units-count').textContent = `${filtered.length} وحدة`;
    qsa('[data-all-units-filter]').forEach((btn) => {
      const active = btn.dataset.allUnitsFilter === state.allUnitsFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (!filtered.length) {
      host.innerHTML = emptyStateHTML('لا توجد وحدات مطابقة', 'جرّب رقماً آخر أو اختر حالة مختلفة.');
      return;
    }

    const grouped = buildingFloors.slice().sort((a, b) => a.number - b.number)
      .map((floor) => ({ floor, units: filtered.filter((u) => u.floorId === floor.id) }))
      .filter((g) => g.units.length);

    host.innerHTML = grouped.map(({ floor, units }) => `
      <h4 class="all-units-group-title">${esc(floor.label)}</h4>
      <div class="all-units-list">
        ${units.map((unit) => `<button type="button" class="all-unit-row" data-all-unit-id="${esc(unit.id)}">
          <span class="all-unit-num">${esc(unit.unitNumber)}</span>
          <span class="all-unit-info"><strong>${esc(unit.type)} · ${unit.area} م²</strong><small>${unit.bedrooms} غرف · ${unit.bathrooms} دورات · ${esc(statusLabel(unit.status))}</small></span>
          <span class="all-unit-side"><span class="badge ${esc(unit.status)}">${esc(statusLabel(unit.status))}</span><span class="all-unit-price">${fmtPrice(unit.price)} ${esc(projectSettings.currency)}</span></span>
        </button>`).join('')}
      </div>
    `).join('');
  }

  function showAllUnitsSheet() {
    state.sheetReturn = null;
    const counts = {
      all: apartments.length,
      available: apartments.filter((u) => u.status === 'available').length,
      reserved: apartments.filter((u) => u.status === 'reserved').length,
      sold: apartments.filter((u) => u.status === 'sold').length
    };
    const html = `
      <p class="sheet-kicker">استكشف مباشرة</p>
      <h3 class="sheet-title" id="sheet-title">كل الشقق (${apartments.length} وحدة)</h3>
      <p class="tour-room-sub">اختر أي شقة برقمها لعرض تفاصيلها وجولتها الافتراضية 360° دون المرور بالدور أولاً.</p>
      <input class="all-units-search" id="all-units-search" type="search" dir="rtl"
        placeholder="ابحث برقم الشقة أو اسم الدور..." value="${esc(state.allUnitsQuery)}" aria-label="البحث عن وحدة">
      <div class="unit-status-filters" role="group" aria-label="تصفية كل الوحدات">
        ${[['all', 'الكل'], ['available', 'متاحة'], ['reserved', 'محجوزة'], ['sold', 'مباعة']].map(([key, label]) => `
          <button type="button" class="chip ${state.allUnitsFilter === key ? 'active' : ''}" data-all-units-filter="${key}" aria-pressed="${state.allUnitsFilter === key}">${label} (${counts[key]})</button>
        `).join('')}
      </div>
      <p class="units-kicker" id="all-units-count"></p>
      <div id="all-units-list"></div>
    `;
    openSheet(html, 'all-units', {
      backLabel: 'إغلاق',
      onBack: closeSheet,
      onContent: () => {
        renderAllUnitsList();
        qs('#all-units-search')?.addEventListener('input', (event) => {
          state.allUnitsQuery = event.target.value;
          renderAllUnitsList();
        });
      }
    });
  }

  function showInterestForm(unit) {
    const floor = floorById(unit.floorId);
    state.sheetUnitId = unit.id;
    const fromAllUnits = Boolean(state.sheetReturn);
    const html = `
      <p class="sheet-kicker">نموذج طلب الاهتمام</p>
      <h3 class="sheet-title" id="sheet-title">أرغب في هذه الشقة</h3>
      <div class="sheet-selected-unit">
        <span>الوحدة المختارة:</span>
        <strong>رقم ${esc(unit.unitNumber)} · ${esc(floor?.label || '')}</strong>
      </div>
      <form id="interest-form" novalidate>
        <div class="field">
          <label for="interest-name">الاسم</label>
          <input id="interest-name" name="name" type="text" autocomplete="name" placeholder="اكتب اسمك الكامل" required>
          <span class="field-error" id="interest-name-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="interest-phone">رقم الجوال</label>
          <input id="interest-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05XXXXXXXX" required>
          <span class="field-error" id="interest-phone-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="interest-unit">رقم الشقة المختارة</label>
          <input id="interest-unit" name="unit" type="text" value="${esc(unit.unitNumber)}" readonly>
        </div>
        <button class="btn btn-gold btn-block" type="submit">إرسال طلب الاهتمام عبر واتساب</button>
      </form>
      <p class="form-footnote">تُجهَّز رسالة جاهزة ببياناتك والوحدة المختارة ولا تُرسل إلى أي خادم.</p>
    `;

    openSheet(html, 'unit-interest', {
      backLabel: 'رجوع للتفاصيل',
      onBack: () => showUnitDetails(unit.id, { fromAllUnits }),
      onContent: () => {
        const form = qs('#interest-form');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const name = form.name.value.trim();
          const phone = form.phone.value.trim();
          let ok = true;
          const nameErr = qs('#interest-name-error');
          const phoneErr = qs('#interest-phone-error');
          nameErr.textContent = '';
          phoneErr.textContent = '';
          form.name.removeAttribute('aria-invalid');
          form.phone.removeAttribute('aria-invalid');
          if (name.length < 2) {
            nameErr.textContent = 'يرجى إدخال الاسم الكامل.';
            form.name.setAttribute('aria-invalid', 'true');
            ok = false;
          }
          if (!validPhone(phone)) {
            phoneErr.textContent = 'يرجى إدخال رقم جوال صحيح.';
            form.phone.setAttribute('aria-invalid', 'true');
            ok = false;
          }
          if (!ok) return;

          const message = [
            `السلام عليكم، أرغب في هذه الشقة في مشروع ${projectName}:`,
            `الاسم: ${name}`,
            `رقم الجوال: ${phone}`,
            `رقم الوحدة: ${unit.unitNumber} (${floor?.label || ''})`,
            `المساحة: ${unit.area} م² | السعر: ${fmtPrice(unit.price)} ${projectSettings.currency}`
          ].join('\n');
          window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
          toast('تم تجهيز رسالة الواتساب ببياناتك والوحدة المختارة.');
        });
      }
    });
  }

  /* ----------------------------- الخريطة والمعالم ----------------------------- */
  function placeMarkerIcon(place) {
    const cat = categoryById(place.category);
    const color = cat?.color || '#555';
    return L.divIcon({
      className: '',
      html: `<div class="place-pin" style="background:${esc(color)}">${CATEGORY_ICONS[place.category] || ''}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14]
    });
  }

  function projectMarkerIcon() {
    return L.divIcon({
      className: '',
      html: '<div class="project-pin"><span></span></div>',
      iconSize: [34, 34],
      iconAnchor: [17, 31],
      popupAnchor: [0, -30]
    });
  }

  function directionsUrl(lat, lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }

  // يضيف اسماً قابلاً للقراءة لعلامات Leaflet (عناصر role="button")
  function labelMarker(marker, label) {
    marker.options.title = label;
    marker.on('add', () => {
      const el = marker.getElement();
      if (el) {
        el.setAttribute('title', label);
        el.setAttribute('aria-label', label);
      }
    });
    return marker;
  }

  function showPlaceSheet(placeId) {
    const place = nearbyPlaces.find((p) => p.id === placeId);
    if (!place) return;
    const cat = categoryById(place.category);
    const distance = formatDistance(placeDistance(place));
    const timeText = place.drivingMinutes !== null && place.drivingMinutes !== undefined
      ? `حوالي ${place.drivingMinutes} دقيقة`
      : 'غير متوفر حالياً';

    state.sheetPlaceId = place.id;
    state.sheetReturn = null;
    const html = `
      <p class="sheet-kicker">${esc(cat?.label || 'معلم قريب')}</p>
      <div class="sheet-title-row">
        <h3 class="sheet-title" id="sheet-title">${esc(place.name)}</h3>
        <span class="badge available">${esc(place.type || cat?.short || '')}</span>
      </div>
      <div class="place-sheet-meta">
        <div class="place-meta-row"><span>اسم المكان</span><strong>${esc(place.name)}</strong></div>
        <div class="place-meta-row"><span>نوع المكان</span><strong>${esc(place.type || cat?.label || '')}</strong></div>
        <div class="place-meta-row"><span>المسافة من المشروع</span><strong>${esc(distance)} (خطية)</strong></div>
        <div class="place-meta-row"><span>الوقت التقريبي بالسيارة</span><strong>${esc(timeText)}</strong></div>
      </div>
      <a class="btn btn-dark btn-block" href="${esc(directionsUrl(place.lat, place.lng))}" target="_blank" rel="noopener noreferrer">الاتجاهات على Google Maps</a>
      <p class="form-footnote">المسافة محسوبة من الإحداثيات الحقيقية للمشروع والمعلم (خط مستقيم) وليست مسافة الطريق. بيانات المعلم من OpenStreetMap.</p>
    `;

    openSheet(html, 'place', { backLabel: 'رجوع للخريطة', onBack: closeSheet, onContent: () => {
      if (state.map) {
        state.map.panTo([place.lat, place.lng], { animate: true, duration: .4 });
      }
    }});
  }

  function popupHTML(place) {
    const cat = categoryById(place.category);
    const distance = formatDistance(placeDistance(place));
    return `<div class="popup-card">
      <small>${esc(cat?.label || '')}</small>
      <strong>${esc(place.name)}</strong>
      <div class="popup-dist">المسافة من المشروع: ${esc(distance)} خطياً</div>
      <button type="button" class="popup-btn" data-popup-place="${esc(place.id)}">عرض التفاصيل</button>
    </div>`;
  }

  function renderMapFilters() {
    const categories = [{ id: 'all', label: 'الكل', color: '#b89355' }, ...projectSettings.placeCategories];
    qs('#map-filters').innerHTML = categories.map((cat) => {
      const count = cat.id === 'all' ? nearbyPlaces.length : nearbyPlaces.filter((p) => p.category === cat.id).length;
      const active = state.mapCategory === cat.id;
      return `<button type="button" class="chip ${active ? 'active' : ''}" data-map-category="${esc(cat.id)}" aria-pressed="${active}">
        <i class="chip-dot" style="background:${esc(cat.color)}" aria-hidden="true"></i>${esc(cat.label)} (${count})
      </button>`;
    }).join('');
  }

  function renderPlacesList() {
    const places = nearbyPlaces
      .filter((p) => state.mapCategory === 'all' || p.category === state.mapCategory)
      .map((p) => ({ ...p, distanceM: placeDistance(p) }))
      .sort((a, b) => a.distanceM - b.distanceM);

    qs('#places-count').textContent = `${places.length} معلم`;
    qs('#places-list').innerHTML = places.length
      ? places.map((p) => {
          const cat = categoryById(p.category);
          return `<button type="button" class="place-card" data-place-id="${esc(p.id)}">
            <span class="place-icon" style="background:${esc(cat?.color || '#555')}" aria-hidden="true">${CATEGORY_ICONS[p.category] || ''}</span>
            <span class="place-card-text">
              <strong>${esc(p.name)}</strong>
              <small>${esc(cat?.label || '')} · ${esc(p.type || '')}</small>
            </span>
            <span class="place-dist">${esc(formatDistance(p.distanceM))}</span>
          </button>`;
        }).join('')
      : emptyStateHTML('لا توجد معالم في هذا التصنيف', 'اختر تصنيفاً آخر لاستعراض المعالم القريبة.');
  }

  function applyMapFilter(categoryId) {
    if (categoryId !== 'all' && !categoryById(categoryId)) return;
    state.mapCategory = categoryId;
    saveSelection();
    renderMapFilters();
    renderPlacesList();
    state.placeMarkers.forEach((marker, id) => {
      const place = nearbyPlaces.find((p) => p.id === id);
      const show = categoryId === 'all' || place?.category === categoryId;
      if (state.map) {
        if (show && !state.map.hasLayer(marker)) marker.addTo(state.map);
        if (!show && state.map.hasLayer(marker)) state.map.removeLayer(marker);
      }
    });
    if (state.map) state.map.closePopup();
  }

  function initMap() {
    renderMapFilters();
    renderPlacesList();

    if (typeof L === 'undefined') {
      qs('#map-loading').hidden = true;
      qs('#map-fallback').hidden = false;
      return;
    }

    try {
      const [lat, lng] = [projectCoordinates.lat, projectCoordinates.lng];
      const map = L.map('map', { zoomControl: true, scrollWheelZoom: false })
        .setView([lat, lng], 15);
      state.map = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(map);

      L.circle([lat, lng], {
        radius: 260, color: '#b89355', weight: 1, fillColor: '#b89355', fillOpacity: .09
      }).addTo(map);

      state.projectMarker = labelMarker(
        L.marker([lat, lng], { icon: projectMarkerIcon(), zIndexOffset: 1000, title: `موقع مشروع ${projectName}` }),
        `موقع مشروع ${projectName} — ${projectSettings.locationLabel}`
      ).addTo(map)
        .bindPopup(`<div class="popup-card"><small>موقع المشروع</small><strong>${esc(projectName)}</strong><div class="popup-dist">${esc(projectSettings.locationLabel)}</div><a class="popup-btn" style="display:flex;align-items:center;justify-content:center" href="${esc(directionsUrl(lat, lng))}" target="_blank" rel="noopener noreferrer">الاتجاهات على Google Maps</a></div>`);

      nearbyPlaces.forEach((place) => {
        const cat = categoryById(place.category);
        const marker = labelMarker(
          L.marker([place.lat, place.lng], { icon: placeMarkerIcon(place), title: `${place.name} — ${cat?.label || ''}` }),
          `${place.name} — ${cat?.label || ''}، المسافة من المشروع ${formatDistance(placeDistance(place))}`
        );
        marker.bindPopup(popupHTML(place));
        marker.on('click', () => {
          showPlaceSheet(place.id);
        });
        if (state.mapCategory === 'all' || place.category === state.mapCategory) marker.addTo(map);
        state.placeMarkers.set(place.id, marker);
      });

      map.whenReady(() => {
        const loading = qs('#map-loading');
        loading.classList.add('is-hidden');
        setTimeout(() => { loading.hidden = true; }, 320);
      });
      setTimeout(() => { qs('#map-loading').hidden = true; }, 5000);
    } catch (error) {
      console.error('Map init error:', error);
      qs('#map-loading').hidden = true;
      qs('#map-fallback').hidden = false;
    }
  }

  /* ----------------------------- نموذج التواصل ----------------------------- */
  function initContact() {
    const select = qs('#contact-unit');
    const available = apartments.filter((u) => u.status === 'available')
      .sort((a, b) => buildingFloors.find((f) => f.id === a.floorId)?.number - buildingFloors.find((f) => f.id === b.floorId)?.number);
    select.innerHTML = '<option value="">استفسار عام (بدون وحدة محددة)</option>' + available.map((u) => {
      const floor = floorById(u.floorId);
      return `<option value="${esc(u.id)}">وحدة رقم ${esc(u.unitNumber)} — ${esc(floor?.label || '')} · ${u.area} م²</option>`;
    }).join('');

    if (state.selectedUnitId && unitById(state.selectedUnitId)?.status === 'available') {
      select.value = state.selectedUnitId;
    }

    qs('#callback-btn').addEventListener('click', () => {
      const selected = unitById(select.value);
      const lines = [
        `السلام عليكم، أرغب في طلب معاودة اتصال بخصوص مشروع ${projectName}.`,
        selected ? `الوحدة المهتم بها: رقم ${selected.unitNumber} (${floorById(selected.floorId)?.label || ''})` : ''
      ].filter(Boolean);
      window.open(whatsappUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
      toast('تم تجهيز رسالة طلب معاودة الاتصال على واتساب.');
    });

    qs('#contact-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const unit = unitById(form.unit.value);
      const message = form.message.value.trim();
      const nameErr = qs('#contact-name-error');
      const phoneErr = qs('#contact-phone-error');
      nameErr.textContent = '';
      phoneErr.textContent = '';
      form.name.removeAttribute('aria-invalid');
      form.phone.removeAttribute('aria-invalid');
      let ok = true;

      if (name.length < 2) {
        nameErr.textContent = 'يرجى إدخال الاسم الكامل.';
        form.name.setAttribute('aria-invalid', 'true');
        ok = false;
      }
      if (!validPhone(phone)) {
        phoneErr.textContent = 'يرجى إدخال رقم جوال صحيح.';
        form.phone.setAttribute('aria-invalid', 'true');
        ok = false;
      }
      if (!ok) return;

      const lines = [
        `السلام عليكم، أود التعبير عن اهتمامي بمشروع ${projectName}:`,
        `الاسم: ${name}`,
        `رقم الجوال: ${phone}`,
        unit ? `الوحدة المختارة: رقم ${unit.unitNumber} — ${floorById(unit.floorId)?.label || ''} (${unit.area} م² · ${fmtPrice(unit.price)} ${projectSettings.currency})` : 'الوحدة المختارة: استفسار عام',
        message ? `ملاحظات: ${message}` : ''
      ].filter(Boolean);

      window.open(whatsappUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
      toast('تم تجهيز رسالة اهتمامك على واتساب بنجاح.');
    });
  }

  /* ----------------------------- التنقل والفاعلية ----------------------------- */
  function setActiveNav(id) {
    qsa('[data-nav]').forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === id);
    });
  }

  function initNavigation() {
    const header = qs('#site-header');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    qsa('[data-nav]').forEach((link) => {
      link.addEventListener('click', () => setActiveNav(link.dataset.nav));
    });

    const sections = ['home', 'discover', 'location', 'contact']
      .map((id) => qs(`#${id}`)).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      }, { rootMargin: '-28% 0px -58% 0px', threshold: 0 });
      sections.forEach((section) => observer.observe(section));
    }
  }

  function initSheetControls() {
    qs('#sheet-close').addEventListener('click', closeSheet);
    qs('#sheet-backdrop').addEventListener('click', closeSheet);
    qs('#sheet-back').addEventListener('click', () => {
      if (typeof state.sheetBack === 'function') state.sheetBack();
      else closeSheet();
    });

    document.addEventListener('keydown', (event) => {
      if (!state.sheetMode) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSheet();
        return;
      }
      if (event.key === 'Tab') {
        const focusables = qsa('button:not([hidden]), a[href], input:not([readonly]), select, textarea', qs('#sheet'))
          .filter((node) => node.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initEventDelegation() {
    qs('#building-svg-wrap').addEventListener('click', (event) => {
      const group = event.target.closest('.floor-group');
      if (group) selectFloor(group.dataset.floorId, { scroll: true });
    });
    qs('#building-svg-wrap').addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const group = event.target.closest('.floor-group');
      if (!group) return;
      event.preventDefault();
      selectFloor(group.dataset.floorId, { scroll: true });
    });

    qs('#floor-chips').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-floor-id]');
      if (btn) selectFloor(btn.dataset.floorId);
    });

    qs('#unit-status-filters').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-unit-filter]');
      if (!btn) return;
      state.unitFilter = btn.dataset.unitFilter;
      saveSelection();
      renderUnitsPanel();
    });

    const openUnit = (event) => {
      const btn = event.target.closest('[data-unit-id]');
      if (btn) showUnitDetails(btn.dataset.unitId);
    };
    qs('#units-list').addEventListener('click', openUnit);
    qs('#floor-map').addEventListener('click', openUnit);
    qs('#quick-units-row').addEventListener('click', openUnit);
    qs('#all-units-btn').addEventListener('click', () => showAllUnitsSheet());

    qs('#sheet-body').addEventListener('click', (event) => {
      const tabBtn = event.target.closest('[data-unit-tab]');
      if (tabBtn) {
        renderUnitTab(tabBtn.dataset.unitTab);
        return;
      }

      const roomBtn = event.target.closest('[data-tour-room]');
      if (roomBtn) {
        state.tourRoomId = roomBtn.dataset.tourRoom;
        renderUnitTab('tour');
        return;
      }

      const switchBtn = event.target.closest('[data-switch-unit]');
      if (switchBtn && !switchBtn.disabled && switchBtn.dataset.switchUnit) {
        showUnitDetails(switchBtn.dataset.switchUnit, {
          tab: state.sheetTab,
          fromAllUnits: Boolean(state.sheetReturn)
        });
        return;
      }

      const filterBtn = event.target.closest('[data-all-units-filter]');
      if (filterBtn) {
        state.allUnitsFilter = filterBtn.dataset.allUnitsFilter;
        renderAllUnitsList();
        return;
      }

      const unitRow = event.target.closest('[data-all-unit-id]');
      if (unitRow) {
        showUnitDetails(unitRow.dataset.allUnitId, { fromAllUnits: true });
        return;
      }

      const actionBtn = event.target.closest('[data-action]');
      if (!actionBtn) return;
      const unit = unitById(state.sheetUnitId);
      const action = actionBtn.dataset.action;

      if (action === 'open-interest' && unit && unit.status === 'available') {
        showInterestForm(unit);
      } else if (action === 'go-contact') {
        closeSheet();
        syncContactUnit();
        qs('#contact').scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'expand-tour') {
        const expanded = qs('#sheet').classList.toggle('is-fullscreen');
        actionBtn.textContent = expanded ? 'تصغير الجولة' : 'تكبير الجولة';
        actionBtn.setAttribute('aria-pressed', String(expanded));
      }
    });

    qs('#map-filters').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-map-category]');
      if (btn) applyMapFilter(btn.dataset.mapCategory);
    });

    qs('#places-list').addEventListener('click', (event) => {
      const btn = event.target.closest('[data-place-id]');
      if (btn) showPlaceSheet(btn.dataset.placeId);
    });

    document.addEventListener('click', (event) => {
      const popupBtn = event.target.closest('[data-popup-place]');
      if (popupBtn) showPlaceSheet(popupBtn.dataset.popupPlace);
    });
  }

  function initReveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = qsa('.section-head, .building-panel, .units-panel, .map-shell, .contact-info-card, .contact-form-card');
    targets.forEach((node) => node.classList.add('reveal'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    targets.forEach((node) => observer.observe(node));
  }

  /* ----------------------------- التشغيل ----------------------------- */
  function init() {
    restoreSelection();
    if (!state.floorId) {
      const firstWithAvailable = buildingFloors.slice().sort((a, b) => a.number - b.number)
        .find((f) => unitsOnFloor(f.id).some((u) => u.status === 'available'));
      state.floorId = (firstWithAvailable || buildingFloors[0] || {}).id || null;
    }

    renderStaticData();
    initNavigation();
    initSheetControls();
    initEventDelegation();
    if (state.floorId) {
      renderBuilding();
      renderUnitsPanel();
    }
    initContact();
    initMap();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
