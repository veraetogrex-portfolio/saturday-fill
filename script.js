// VECTOR Studio · Saturday Fill — zero dependencies.
// <section class="vs" data-assets="assets/"></section> becomes the owner's Saturday schedule.
// A booking request is dragged onto the free hours it asks for (or placed with its button),
// confirmed in the popover, and the hours, the utilization ring, revenue and the hall fill up.
// Every number on the screen is counted from BOOKINGS and REQUESTS.
;(() => {
  'use strict';

  const svg = (d, o = {}) => `<svg width="${o.s || 18}" height="${o.s || 18}" viewBox="0 0 24 24" fill="none" stroke="${o.c || 'currentColor'}" stroke-width="${o.w || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const P = {
    overview: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    schedule: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    bookings: '<path d="M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 9h6M9 13h6"/>',
    analytics: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    pricing: '<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.5"/>',
    equipment: '<circle cx="12" cy="9" r="5"/><path d="M12 14v7M8 21h8"/>',
    team: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M16 6.5a3 3 0 0 1 0 5.6M17.5 14.8c1.6.6 2.6 2 3 4.2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
  };
  const NAV = ['overview', 'schedule', 'bookings', 'analytics', 'pricing', 'equipment', 'team', 'settings'];
  const OPEN = 10, CLOSE = 18, HOURS = CLOSE - OPEN, CELL = 71, RING = 2 * Math.PI * 25;

  const HALLS = [
    { id: 'sever', name: 'Sever', img: 'sever.jpg', rate: 40, meta: 'north light · 64 m²' },
    { id: 'loft', name: 'Loft', img: 'loft.jpg', rate: 20, meta: 'brick · 48 m²' },
    { id: 'cyclorama', name: 'Cyclorama', img: 'cyclorama.jpg', rate: 35, meta: 'white cyc · 90 m²' },
  ];
  const mk = ([hall, from, to, who, what, pic]) => ({ hall, from, to, who, what, pic, h: to - from });
  // Saturday, Nov 28 — confirmed: [hall, from, to, client, shoot, photo or initials]
  const BOOKINGS = [
    ['sever', 11, 15, 'Daniel Reyes', 'Lookbook', 'daniel.jpg'],
    ['sever', 17, 18, 'Lev Orlov', 'Headshots', 'LO'],
    ['loft', 10, 15, 'Kvadrat team', 'Catalog', 'KT'],
    ['cyclorama', 10, 13, 'Yuki Tanaka', 'Portraits', 'yuki.jpg'],
    ['cyclorama', 14, 16, 'Omar Haddad', 'Video', 'omar.jpg'],
  ].map(mk);
  // waiting for the owner: the hall and hours each client asked for
  const REQUESTS = [
    ['loft', 15, 18, 'Mira Sokol', 'Product shoot', 'mira.jpg'],
    ['cyclorama', 16, 18, 'Theo Marsh', 'Music video', 'TM'],
  ].map(mk);
  // booked hours of the other days of Nov 23 – 29 (Mon–Fri, Sun); Saturday is counted from the bookings
  const WEEK = [9, 11, 13, 12, 15, null, 22];

  const hall = id => HALLS.find(h => h.id === id);
  const hh = h => `${h}:00`;
  const span = (a, b) => `${hh(a)} – ${hh(b)}`;
  const money = n => `$${n.toLocaleString('en-US')}`;
  const pct = n => `${Math.round(n * 10) / 10}`;
  const price = b => b.h * hall(b.hall).rate;
  const hours = (list, id) => list.filter(b => !id || b.hall === id).reduce((n, b) => n + b.h, 0);
  const TOTAL = HALLS.length * HOURS;

  class SaturdayFill {
    constructor(root) {
      this.root = root;
      const A = this.A = root.dataset.assets || 'assets/';
      this.pic = (b, cls = 'vs-av') => (b.pic.includes('.') ? `<img class="${cls}" src="${A}${b.pic}" alt="">` : cls === 'vs-mini' ? '' : `<span class="vs-ini" aria-hidden="true">${b.pic}</span>`);
      root.innerHTML = `
<img class="vs-bg" src="${A}studio-bg.jpg" alt="">
<div class="vs-tint"></div>
<div class="vs-shell">
  <nav class="vs-side" aria-label="Main">
    <div class="vs-logo"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 6l9 15 9-15" fill="none" stroke="#EEF1F6" stroke-width="2.2" stroke-linejoin="round"/><circle cx="13" cy="9" r="2.6" fill="#45D6C8"/></svg><b>VECTOR</b><span>Studio</span></div>
    <div class="vs-studio"><img src="${A}loft.jpg" alt=""><div><div class="vs-t13">Studio on Fontanka</div><div class="vs-t11">St Petersburg · 3 halls</div></div></div>
    ${NAV.map(n => `<a class="vs-nav${n === 'schedule' ? ' is-on' : ''}" href="#"${n === 'schedule' ? ' aria-current="page"' : ''}>${svg(P[n])}${n[0].toUpperCase() + n.slice(1)}${n === 'bookings' ? '<span class="vs-badge" data-nreq></span>' : ''}</a>`).join('')}
    <div class="vs-week"><div class="vs-week-top"><span>This week</span><span>Nov 23 – 29</span></div>
      <div class="vs-week-n" data-week></div>
      <div class="vs-wbars" aria-hidden="true">${WEEK.map(() => '<i></i>').join('')}</div>
      <div class="vs-wdays" aria-hidden="true">${'MTWTFSS'.split('').map(d => `<span>${d}</span>`).join('')}</div></div>
    <div class="vs-me"><img class="vs-av" src="${A}owner.jpg" alt="" style="width:36px;height:36px"><div><div class="vs-t13">Irina Volkova</div><div class="vs-t11">Owner</div></div></div>
  </nav>
  <main class="vs-main">
    <div class="vs-head">
      <div><h1 class="vs-h1">Schedule</h1><p class="vs-sub">Saturday, Nov 28 · 3 halls · ${hh(OPEN)} – ${hh(CLOSE)}</p></div>
      <div class="vs-tools">
        <div class="vs-pill">${svg(P.left, { s: 16, w: 2, c: '#B4BCCB' })}Sat, Nov 28${svg(P.right, { s: 16, w: 2, c: '#B4BCCB' })}</div>
        <button class="vs-ib" type="button" aria-label="Search">${svg(P.search)}</button>
        <button class="vs-ib" type="button" aria-label="Notifications">${svg(P.bell)}<span class="vs-dot"></span></button>
        <button class="vs-pill" type="button">${svg(P.plus, { s: 16, w: 2 })}New booking</button>
      </div>
    </div>
    <div class="vs-kpis">
      <div class="vs-card vs-kpi is-ring"><div class="vs-ring" aria-hidden="true"><svg width="58" height="58" viewBox="0 0 58 58"><circle class="is-track" cx="29" cy="29" r="25"/><circle class="is-add" cx="29" cy="29" r="25" stroke-dasharray="${RING}" data-ring-add/><circle class="is-val" cx="29" cy="29" r="25" stroke-dasharray="${RING}" data-ring/></svg></div>
        <div><div class="vs-kl">Utilization</div><div class="vs-kv"><span data-k="util"></span><span class="vs-chip" data-k="util-d"></span></div><div class="vs-ks" data-k="util-s"></div></div></div>
      <div class="vs-card vs-kpi"><div class="vs-kl">Booked hours</div><div class="vs-kv"><span data-k="hours"></span><span class="vs-chip" data-k="hours-d"></span></div><div class="vs-ks" data-k="hours-s"></div></div>
      <div class="vs-card vs-kpi"><div class="vs-kl">Revenue</div><div class="vs-kv"><span data-k="rev"></span><span class="vs-chip" data-k="rev-d"></span></div><div class="vs-ks" data-k="rev-s"></div></div>
      <div class="vs-card vs-kpi"><div class="vs-kl">Free hours</div><div class="vs-kv" data-k="free"></div><div class="vs-ks" data-k="free-s"></div></div>
    </div>
    <div class="vs-row2">
      <section class="vs-dense vs-map" aria-label="Saturday hours" data-map style="position:relative">
        <div class="vs-mh"><div class="vs-mt">Saturday hours</div><p class="vs-sub">by hall, 1 cell = 1 hour</p>
          <div class="vs-leg"><span><i class="is-booked"></i>Booked</span><span><i class="is-free"></i>Free</span><span><i class="is-new"></i>New today</span></div></div>
        <div class="vs-axis" aria-hidden="true">${Array.from({ length: HOURS }, (_, i) => `<span>${hh(OPEN + i)}</span>`).join('')}</div>
        ${HALLS.map(h => `<div class="vs-hall" data-row="${h.id}">
          <div class="vs-hl"><img src="${A}${h.img}" alt=""><div><div class="vs-hn">${h.name}</div><div class="vs-hs" data-hs></div></div></div>
          <div class="vs-cells" data-cells></div></div>`).join('')}
        <div class="vs-all"><div class="vs-allh">All halls<small>booked per hour</small></div>
          ${Array.from({ length: HOURS }, (_, i) => `<div class="vs-hr" data-hr="${OPEN + i}"><div class="vs-pips">${'<i></i>'.repeat(HALLS.length)}</div><span></span></div>`).join('')}</div>
        <div class="vs-total"><span data-total></span></div>
        <div class="vs-pop" role="dialog" aria-label="Confirm booking" data-pop></div>
      </section>
      <aside class="vs-card vs-req" aria-label="Booking requests">
        <div class="vs-lh"><div class="vs-mt">Requests</div><span class="vs-badge" data-nreq></span><a href="#">All</a></div>
        ${REQUESTS.map((r, i) => `<div class="vs-rq${i === 0 ? ' is-hot' : ''}" data-rq="${i}">
          <div class="vs-rq-top">${this.pic(r)}<div><div class="vs-rq-n">${r.who}</div><div class="vs-rq-w">${r.what} · ${r.h} h</div></div><span class="vs-grip">${svg(P.grip, { s: 18 })}</span></div>
          <div class="vs-rq-when">${svg(P.schedule, { s: 15, c: '#A9B2C3' })}<b>${hall(r.hall).name}</b>${span(r.from, r.to)}<span>${money(price(r))}</span></div>
          <div class="vs-rq-act"><button class="vs-btn" type="button" data-place>Place in ${hall(r.hall).name}</button><button class="vs-btn" type="button" data-decline>Decline</button></div>
        </div>`).join('')}
        <p class="vs-hint">Drag a request onto its free hours, or press Place.</p>
      </aside>
    </div>
    <div class="vs-halls">${HALLS.map(h => `<div class="vs-card vs-hc" data-hc="${h.id}"><img src="${A}${h.img}" alt="${h.name} hall"><div style="flex:1;min-width:0">
      <div class="vs-hcn">${h.name}</div><div class="vs-hcm">$${h.rate}/h · ${h.meta}</div>
      <div class="vs-bar" aria-hidden="true">${'<i></i>'.repeat(HOURS)}</div><div class="vs-hco" data-hco></div><div class="vs-hco" data-next></div></div></div>`).join('')}</div>
  </main>
</div>
<div class="vs-toast" role="status" data-toast></div>`;
      this.$ = s => root.querySelector(s); this.$$ = s => [...root.querySelectorAll(s)];
      this.$$('[data-rq]').forEach(card => {
        const i = +card.dataset.rq;
        card.addEventListener('pointerdown', e => { if (!e.target.closest('button')) this.grab(i, e); });
        card.querySelector('[data-place]').addEventListener('click', () => this.drop(i));
        card.querySelector('[data-decline]').addEventListener('click', () => this.decline(i));
      });
      this.$('[data-pop]').addEventListener('click', e => { if (e.target.closest('[data-confirm]')) this.confirm(); });
      root.addEventListener('keydown', e => { if (e.key === 'Escape' && this.pending !== null) this.undo(); });
      this.$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
      this.onMove = e => this.drag(e);
      this.onUp = () => this.release();
      this.reset();
    }

    // drag: the card follows the pointer; the free hours it asked for light up and catch it
    grab(i, e) {
      if (this.pending !== null || this.state[i] !== 'waiting') return;
      const card = this.$(`[data-rq="${i}"]`), r = REQUESTS[i];
      this.held = { i, card, x: e.clientX, y: e.clientY, k: this.root.getBoundingClientRect().width / 1440, over: false };
      card.classList.add('is-lifted');
      card.style.transform = 'rotate(-1.5deg) scale(1.03)';
      this.targets(r).forEach((c, k) => { c.classList.add('is-target'); if (!k) c.insertAdjacentHTML('beforeend', `<span class="vs-fits">${r.h} h fits</span>`); });
      document.addEventListener('pointermove', this.onMove);
      document.addEventListener('pointerup', this.onUp);
    }

    drag(e) {
      const H = this.held; if (!H) return;
      H.card.style.transform = `translate(${(e.clientX - H.x) / H.k}px,${(e.clientY - H.y) / H.k}px) rotate(-1.5deg) scale(1.03)`;
      const under = document.elementFromPoint(e.clientX, e.clientY), cells = this.targets(REQUESTS[H.i]);
      H.over = cells.some(c => c === (under && under.closest('.vs-free')));
      cells.forEach(c => c.classList.toggle('is-over', H.over));
    }

    release() {
      const H = this.held; if (!H) return;
      document.removeEventListener('pointermove', this.onMove);
      document.removeEventListener('pointerup', this.onUp);
      this.held = null;
      H.card.classList.remove('is-lifted');
      if (H.over) { this.drop(H.i); return; }
      H.card.style.transform = '';
      this.targets(REQUESTS[H.i]).forEach(c => { c.classList.remove('is-target', 'is-over'); c.querySelector('.vs-fits')?.remove(); });
    }

    targets(r) { return this.$$(`[data-row="${r.hall}"] .vs-free`).filter(c => +c.dataset.t >= r.from && +c.dataset.t < r.to); }

    // the request lands on its hours as a pending booking; the popover asks to confirm it
    drop(i) {
      if (this.pending !== null || this.state[i] !== 'waiting') return;
      this.pending = i; this.state[i] = 'pending';
      this.$(`[data-rq="${i}"]`).classList.add('is-gone');
      this.paint(REQUESTS[i].hall, true);
      this.openPop(i);
    }

    // confirm: the pending hours fill one by one, the ring, hours and revenue count up
    confirm() {
      const i = this.pending; if (i === null) return;
      this.pending = null; this.state[i] = 'confirmed';
      const r = REQUESTS[i], bar = this.$(`[data-bk="r${i}"]`), t = this.$('[data-toast]');
      bar.classList.remove('is-pending', 'is-born');
      bar.querySelectorAll('i').forEach((seg, k) => seg.style.setProperty('--d', `${k * 140}ms`));
      bar.querySelectorAll('.vs-plus').forEach((p, k) => p.style.setProperty('--d', `${k * 140 + 80}ms`));
      bar.querySelector('span').textContent = `${r.who} · new`;
      requestAnimationFrame(() => bar.classList.add('is-new'));
      this.$('[data-pop]').classList.remove('is-on');
      this.$(`[data-rq="${i}"]`).classList.add('is-out');
      t.innerHTML = `${this.pic(r)}<div><b>Booking confirmed</b><div class="vs-bs">${r.who} · ${hall(r.hall).name} ${span(r.from, r.to)}</div></div><span class="vs-ok">${svg(P.check, { s: 12, w: 2.6, c: '#062823' })}</span>`;
      t.classList.add('is-on');
      this.paint(r.hall, false, true);
      this.$(`[data-rq="${(i + 1) % REQUESTS.length}"] [data-place]`)?.focus({ preventScroll: true });
    }

    undo() {
      const i = this.pending; if (i === null) return;
      this.pending = null; this.state[i] = 'waiting';
      const card = this.$(`[data-rq="${i}"]`);
      card.classList.remove('is-gone'); card.style.transform = '';
      this.$('[data-pop]').classList.remove('is-on');
      this.paint(REQUESTS[i].hall);
      card.querySelector('[data-place]').focus();
    }

    decline(i) {
      if (this.state[i] !== 'waiting') return;
      this.state[i] = 'declined';
      this.$(`[data-rq="${i}"]`).classList.add('is-out');
      this.paint();
    }

    openPop(i) {
      const r = REQUESTS[i], pop = this.$('[data-pop]'), map = this.$('[data-map]'), bar = this.$(`[data-bk="r${i}"]`);
      const k = this.root.getBoundingClientRect().width / 1440, m = map.getBoundingClientRect(), b = bar.getBoundingClientRect();
      const n = hours(this.booked(), r.hall) + r.h;
      pop.innerHTML = `<div class="vs-bkrow">${this.pic(r)}<div><div class="vs-bn">${r.who}</div><div class="vs-bs">${r.what} · ${r.h} h</div></div><div class="vs-amt">${money(price(r))}</div></div>
        <div class="vs-pop-l"><span>${hall(r.hall).name} · Sat, Nov 28</span><b>${span(r.from, r.to)}</b></div>
        <div class="vs-pop-l"><span>${hall(r.hall).name} after this</span><b>${n} of ${HOURS} h${n === HOURS ? ' · full' : ''}</b></div>
        <button class="vs-btn is-main" type="button" data-confirm>Confirm booking</button>`;
      const left = Math.min((b.left - m.left) / k, m.width / k - 316);
      Object.assign(pop.style, { left: `${left}px`, top: `${(b.bottom - m.top) / k + 10}px` });
      pop.style.setProperty('--tip', `${Math.max(20, (b.left - m.left) / k - left + 30)}px`);
      requestAnimationFrame(() => { pop.classList.add('is-on'); pop.querySelector('[data-confirm]').focus({ preventScroll: true }); });
    }

    booked() { return [...BOOKINGS, ...REQUESTS.filter((_, i) => this.state[i] === 'confirmed')]; }

    // a hall row: free hours are dashed cells, a booking is one bar with an hour tick per hour
    row(h, born) {
      const list = [...BOOKINGS.map((b, i) => ({ ...b, id: `b${i}` })),
        ...REQUESTS.map((b, i) => ({ ...b, id: `r${i}`, st: this.state[i] })).filter(b => b.st === 'pending' || b.st === 'confirmed')];
      let out = '';
      for (let t = OPEN; t < CLOSE;) {
        const b = list.find(x => x.hall === h.id && x.from === t);
        if (!b) { out += `<div class="vs-free" data-t="${t}"></div>`; t++; continue; }
        const name = b.st === 'pending' ? `${b.who} · pending` : b.st === 'confirmed' ? `${b.who} · new` : b.h === 1 ? b.who.replace(/ (\w)\w*$/, ' $1.') : b.who;
        const cls = b.st === 'pending' ? ` is-pending${born ? ' is-born' : ''}` : b.st === 'confirmed' ? ' is-new' : '';
        out += `<div class="vs-bk${cls}" data-bk="${b.id}" style="width:${b.h * CELL - 6}px">${Array.from({ length: b.h }, (_, k) => `<i style="--d:${born ? k * 90 : 0}ms"><b class="vs-plus">+1 h</b></i>`).join('')}<span>${name}</span><em>${b.h <= 2 ? `${b.from} – ${b.to}` : span(b.from, b.to)}</em>${b.st ? this.pic(b, 'vs-mini') : ''}</div>`;
        t = b.to;
      }
      this.$(`[data-row="${h.id}"] [data-cells]`).innerHTML = out;
    }

    // everything is counted from the confirmed bookings; `fresh` animates what the last confirm added
    paint(onlyRow, born, fresh) {
      const $ = this.$, set = (k, v) => { $(`[data-k="${k}"]`).textContent = v; };
      const now = this.booked(), base = hours(BOOKINGS), n = hours(now);
      const rev0 = BOOKINGS.reduce((s, b) => s + price(b), 0), rev = now.reduce((s, b) => s + price(b), 0);
      const added = REQUESTS.filter((_, i) => this.state[i] === 'confirmed'), lit = {};
      added.forEach(r => { for (let t = r.from; t < r.to; t++) lit[`${r.hall}${t}`] = (t - r.from) * 140; });
      this.root.dataset.filled = added.length > 0;

      if (!fresh) HALLS.forEach(h => { if (!onlyRow || onlyRow === h.id) this.row(h, born); });
      if (fresh) {
        this.count('util', base / TOTAL * 100, n / TOTAL * 100, v => `${pct(v)}%`);
        this.count('hours', base, n, v => `${Math.round(v)} h`);
        this.count('rev', rev0, rev, v => money(Math.round(v)));
      } else { set('util', `${pct(n / TOTAL * 100)}%`); set('hours', `${n} h`); set('rev', money(rev)); }
      set('util-d', added.length ? `+${pct((n - base) / TOTAL * 100)} pp` : '');
      set('util-s', `${n} of ${TOTAL} hours booked`);
      set('hours-d', added.length ? `+${n - base} h` : '');
      set('hours-s', HALLS.map(h => `${h.name} ${hours(now, h.id)}`).join(' · '));
      set('rev-d', added.length ? `+${money(rev - rev0)}` : '');
      set('rev-s', `${now.length} bookings · avg ${money(Math.round(rev / now.length))}`);
      set('free', `${TOTAL - n} h`);
      set('free-s', HALLS.filter(h => hours(now, h.id) < HOURS).map(h => `${h.name} ${HOURS - hours(now, h.id)} h`).join(' · '));
      // the ring: grey for what was already booked, teal for what was added today
      $('[data-ring]').style.strokeDashoffset = RING * (1 - base / TOTAL);
      $('[data-ring-add]').style.strokeDashoffset = RING * (1 - n / TOTAL);

      HALLS.forEach(h => {
        const c = hours(now, h.id), card = $(`[data-hc="${h.id}"]`);
        $(`[data-row="${h.id}"] [data-hs]`).innerHTML = c === HOURS ? `<b>${c} of ${HOURS} h</b> · full` : `${c} of ${HOURS} h`;
        card.querySelectorAll('.vs-bar i').forEach((seg, k) => {
          const t = OPEN + k, bk = now.find(x => x.hall === h.id && x.from <= t && t < x.to);
          seg.className = !bk ? '' : lit[`${h.id}${t}`] !== undefined ? 'new' : 'on';
          seg.style.setProperty('--d', `${lit[`${h.id}${t}`] || 0}ms`);
        });
        card.querySelector('[data-hco]').innerHTML = `<b>${c} of ${HOURS} h</b> · ${c === HOURS ? 'full' : `${HOURS - c} free`}`;
        const free = Array.from({ length: HOURS }, (_, k) => OPEN + k).find(t => !now.some(x => x.hall === h.id && x.from <= t && t < x.to));
        card.querySelector('[data-next]').textContent = free === undefined ? `Booked until ${hh(CLOSE)}` : `Next free ${span(free, free + 1)}`;
      });
      this.$$('[data-hr]').forEach(c => {
        const t = +c.dataset.hr, at = l => l.filter(b => b.from <= t && t < b.to).length, was = at(BOOKINGS), m = at(now);
        const d = Math.max(0, ...HALLS.map(h => lit[`${h.id}${t}`] || 0));
        c.classList.toggle('is-up', m > was);
        c.querySelectorAll('i').forEach((p, k) => { p.className = k < was ? 'on' : k < m ? 'new' : ''; p.style.setProperty('--d', `${d}ms`); });
        c.querySelector('span').textContent = m > was ? `${was} → ${m}` : `${m}/${HALLS.length}`;
      });
      // the week around this Saturday follows it
      const week = WEEK.map(d => (d === null ? n : d)), wn = week.reduce((a, b) => a + b, 0);
      $('[data-week]').innerHTML = `${Math.round(wn / (TOTAL * 7) * 100)}%<span> · ${wn} of ${TOTAL * 7} h</span>`;
      this.$$('.vs-wbars i').forEach((b, k) => { b.style.height = `${week[k] / TOTAL * 100}%`; b.classList.toggle('is-up', WEEK[k] === null && n > base); });
      $('[data-total]').innerHTML = `Total <b>${n} of ${TOTAL} h</b> &nbsp; ${pct(n / TOTAL * 100)}%${added.length ? ` &nbsp; <span class="vs-up">+${n - base} h today</span>` : ''}`;
      const waiting = REQUESTS.filter((_, i) => this.state[i] === 'waiting' || this.state[i] === 'pending').length;
      this.$$('[data-nreq]').forEach(b => { b.textContent = waiting; });
    }

    // a KPI counts up to its new value in step with the hours filling
    count(k, from, to, fmt, ms = 640) {
      const el = this.$(`[data-k="${k}"]`), t0 = performance.now();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(to); return; }
      const step = now => {
        const t = Math.min(1, (now - t0) / ms);
        el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - t, 3)));
        if (t < 1) this.raf[k] = requestAnimationFrame(step);
      };
      el.textContent = fmt(from);
      this.raf[k] = requestAnimationFrame(step);
    }

    reset() {
      Object.values(this.raf || {}).forEach(cancelAnimationFrame);
      if (this.held) this.release();
      this.root.classList.add('is-instant');
      Object.assign(this, { state: REQUESTS.map(() => 'waiting'), pending: null, held: null, raf: {} });
      this.$$('[data-rq]').forEach(c => { c.classList.remove('is-gone', 'is-out', 'is-lifted'); c.style.transform = ''; });
      this.$('[data-pop]').classList.remove('is-on');
      this.$('[data-toast]').classList.remove('is-on');
      this.paint();
      requestAnimationFrame(() => requestAnimationFrame(() => this.root.classList.remove('is-instant')));
    }
  }

  document.querySelectorAll('.vs').forEach(el => { el.saturdayFill = new SaturdayFill(el); });
})();
