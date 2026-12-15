// The wall's clock card and world-clock sheet: the device clock and date,
// with three time zones of the visitor's choosing shown under it and kept
// in localStorage. Every time is computed from the device clock with Intl;
// nothing here reaches the network.

const KEY = 'aigameria.console.zones';
const SLOTS = 3;
const ZONES = [
  { id: 'UTC', label: 'UTC', short: 'UTC' },
  { id: 'Europe/London', label: 'London', short: 'LON' },
  { id: 'Europe/Berlin', label: 'Berlin', short: 'BER' },
  { id: 'Europe/Paris', label: 'Paris', short: 'PAR' },
  { id: 'Europe/Moscow', label: 'Moscow', short: 'MOW' },
  { id: 'Africa/Cairo', label: 'Cairo', short: 'CAI' },
  { id: 'Asia/Dubai', label: 'Dubai', short: 'DXB' },
  { id: 'Asia/Tehran', label: 'Tehran', short: 'THR' },
  { id: 'Asia/Karachi', label: 'Karachi', short: 'KHI' },
  { id: 'Asia/Kolkata', label: 'Kolkata', short: 'DEL' },
  { id: 'Asia/Bangkok', label: 'Bangkok', short: 'BKK' },
  { id: 'Asia/Singapore', label: 'Singapore', short: 'SIN' },
  { id: 'Asia/Shanghai', label: 'Shanghai', short: 'SHA' },
  { id: 'Asia/Seoul', label: 'Seoul', short: 'SEL' },
  { id: 'Asia/Tokyo', label: 'Tokyo', short: 'TYO' },
  { id: 'Australia/Sydney', label: 'Sydney', short: 'SYD' },
  { id: 'Pacific/Auckland', label: 'Auckland', short: 'AKL' },
  { id: 'Pacific/Honolulu', label: 'Honolulu', short: 'HNL' },
  { id: 'America/Anchorage', label: 'Anchorage', short: 'ANC' },
  { id: 'America/Los_Angeles', label: 'Los Angeles', short: 'LAX' },
  { id: 'America/Denver', label: 'Denver', short: 'DEN' },
  { id: 'America/Chicago', label: 'Chicago', short: 'CHI' },
  { id: 'America/Toronto', label: 'Toronto', short: 'TOR' },
  { id: 'America/New_York', label: 'New York', short: 'NYC' },
  { id: 'America/Sao_Paulo', label: 'S\u00e3o Paulo', short: 'SAO' },
];
const DEFAULTS = ['America/New_York', 'Europe/London', 'Asia/Tokyo'];

function zoneById(id) {
  return ZONES.find((zone) => zone.id === id) || ZONES[0];
}

function loadZones() {
  const fallback = DEFAULTS.slice();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    const list = [];
    for (let index = 0; index < SLOTS; index += 1) {
      const id = parsed[index];
      list.push(typeof id === 'string' && ZONES.some((zone) => zone.id === id) ? id : fallback[index]);
    }
    return list;
  } catch (error) {
    return fallback;
  }
}

function saveZones(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (error) {
    /* private mode: the zones simply do not persist */
  }
}

function timeIn(zoneId, date) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: zoneId,
    }).format(date);
  } catch (error) {
    return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  }
}

function dateIn(zoneId, date) {
  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  try {
    return new Intl.DateTimeFormat(undefined, { ...options, timeZone: zoneId }).format(date);
  } catch (error) {
    return new Intl.DateTimeFormat(undefined, options).format(date);
  }
}

export function createWallClock({ root }) {
  let zones = loadZones();
  let open = false;
  let fastTimer = 0;

  const top = root.querySelector('.wall-top');
  const anchor = root.querySelector('.wall-top-actions');

  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'wall-clock';
  card.setAttribute('aria-haspopup', 'dialog');
  card.setAttribute('aria-label', 'Open the world clock');
  card.innerHTML = `
    <span class="wall-clock-main"><span class="wall-clock-time"></span><span class="wall-clock-date"></span></span>
    <span class="wall-clock-zones"></span>`;
  if (top) {
    if (anchor && anchor.parentNode === top) top.insertBefore(card, anchor);
    else top.appendChild(card);
  } else {
    root.appendChild(card);
  }

  const optionsHtml = ZONES.map((zone) => `<option value="${zone.id}">${zone.label} (${zone.short})</option>`).join('');
  const sheet = document.createElement('div');
  sheet.className = 'wall-clock-sheet';
  sheet.hidden = true;
  sheet.innerHTML = `
    <div class="wall-clock-backdrop" data-wc="close"></div>
    <section class="wall-clock-panel" role="dialog" aria-modal="true" aria-label="World clock" tabindex="-1">
      <header class="wc-head">
        <h2>World Clock</h2>
        <button class="wc-close" type="button" data-wc="close" aria-label="Close world clock">Esc</button>
      </header>
      <div class="wc-local">
        <span class="wc-local-time"></span>
        <span class="wc-local-date"></span>
        <em>This device</em>
      </div>
      <ul class="wc-list" role="list">
        ${Array.from({ length: SLOTS })
          .map(
            (_, index) => `<li class="wc-row" data-slot="${index}">
              <select class="wc-select" aria-label="Time zone ${index + 1}">${optionsHtml}</select>
              <span class="wc-zone"><b class="wc-zone-time"></b><em class="wc-zone-date"></em></span>
            </li>`
          )
          .join('')}
      </ul>
      <p class="wc-note">Times come straight from this device's clock. Your three zones stay on this device.</p>
    </section>`;
  root.appendChild(sheet);

  const cardTime = card.querySelector('.wall-clock-time');
  const cardDate = card.querySelector('.wall-clock-date');
  const cardZones = card.querySelector('.wall-clock-zones');
  const panel = sheet.querySelector('.wall-clock-panel');
  const localTimeEl = sheet.querySelector('.wc-local-time');
  const localDateEl = sheet.querySelector('.wc-local-date');
  const rows = Array.from(sheet.querySelectorAll('.wc-row')).map((row) => ({
    select: row.querySelector('.wc-select'),
    time: row.querySelector('.wc-zone-time'),
    date: row.querySelector('.wc-zone-date'),
  }));

  function paint() {
    const now = new Date();
    cardTime.textContent = timeIn(undefined, now);
    cardDate.textContent = dateIn(undefined, now);
    cardZones.innerHTML = zones
      .map((id) => {
        const zone = zoneById(id);
        return `<span class="wall-clock-zone">${zone.short} <b>${timeIn(zone.id, now)}</b></span>`;
      })
      .join('');
    if (!open) return;
    localTimeEl.textContent = timeIn(undefined, now);
    localDateEl.textContent = dateIn(undefined, now);
    rows.forEach((row, index) => {
      const zone = zoneById(zones[index]);
      if (row.select.value !== zone.id) row.select.value = zone.id;
      row.time.textContent = timeIn(zone.id, now);
      row.date.textContent = dateIn(zone.id, now);
    });
  }

  function openSheet() {
    if (open) return;
    open = true;
    sheet.hidden = false;
    paint();
    window.clearInterval(fastTimer);
    fastTimer = window.setInterval(paint, 1000);
    window.setTimeout(() => {
      if (!open) return;
      try {
        panel.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
  }

  function closeSheet() {
    if (!open) return;
    open = false;
    sheet.hidden = true;
    window.clearInterval(fastTimer);
    fastTimer = 0;
  }

  card.addEventListener('click', () => openSheet());
  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    openSheet();
  });

  sheet.addEventListener('click', (event) => {
    const target = event.target;
    if (target && target.closest && target.closest('[data-wc="close"]')) closeSheet();
  });

  rows.forEach((row, index) => {
    row.select.value = zoneById(zones[index]).id;
    row.select.addEventListener('change', () => {
      const next = row.select.value;
      if (!ZONES.some((zone) => zone.id === next)) return;
      zones[index] = next;
      saveZones(zones);
      paint();
    });
  });

  sheet.addEventListener('keydown', (event) => {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSheet();
    }
    event.stopPropagation();
  });

  paint();
  window.setInterval(paint, 15000);

  return { open: openSheet, close: closeSheet, get isOpen() { return open; } };
}
