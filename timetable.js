/* ==========================================================
   HabitFlow — Mô-đun Thời khóa biểu (lịch học / lịch làm hằng tuần)
   Phong cách Google Calendar: xem Ngày / Tuần / Tháng / Danh sách,
   lặp lại hằng tuần, kéo-thả, đổi thời lượng, xuất .ics.
   Dữ liệu: S.events (mảng) và S.tt (tùy chỉnh) trong localStorage.
   ========================================================== */
(() => {
'use strict';

window.createTimetable = function (C) {
  const { t, icon, esc, uid, pad, dk, pd, addDays, todayKey, isDateKey, clamp, $ } = C;
  const S = () => C.S;

  /* ---------------- i18n ---------------- */
  Object.assign(C.I18N.vi, {
    nav_timetable: 'Thời khóa biểu',
    ttSub: 'Lịch học, lịch làm việc lặp lại hằng tuần',
    ttNewEvent: 'Tạo lịch', ttCustomize: 'Tùy chỉnh',
    tt_day: 'Ngày', tt_week: 'Tuần', tt_month: 'Tháng', tt_agenda: 'Danh sách',
    type_class: 'Lịch học', type_work: 'Đi làm', type_meet: 'Họp', type_sport: 'Thể thao', type_personal: 'Cá nhân', type_other: 'Khác',
    evNew: 'Lịch mới', evEdit: 'Sửa lịch', evTitle: 'Tiêu đề', evTitlePh: 'VD: Toán cao cấp, Ca làm tối…',
    evType: 'Loại lịch', evDate: 'Ngày', evStartFrom: 'Bắt đầu lặp từ ngày', evStart: 'Bắt đầu', evEnd: 'Kết thúc',
    evRepeat: 'Lặp lại', rep_none: 'Không lặp lại', rep_weekly: 'Hàng tuần', rep_biweekly: '2 tuần một lần',
    evDays: 'Vào các thứ', evUntil: 'Lặp đến ngày (tùy chọn)', evLoc: 'Địa điểm / Phòng', evLocPh: 'VD: Phòng A2.301',
    evNotes: 'Ghi chú', evNotesPh: 'Giảng viên, link học online, việc cần chuẩn bị…',
    ttDuplicate: 'Nhân bản', ttDupToast: 'Đã nhân bản lịch',
    needTitle: 'Vui lòng nhập tiêu đề', badTime: 'Giờ kết thúc phải sau giờ bắt đầu',
    evSaved: 'Đã lưu lịch', evDeleted: 'Đã xóa lịch', evMoved: 'Đã cập nhật thời gian',
    scopeEditT: 'Áp dụng thay đổi cho', scopeDelT: 'Xóa lịch lặp lại',
    scopeOne: 'Chỉ buổi này ({0})', scopeFollow: 'Buổi này và các buổi sau', scopeAll: 'Tất cả các buổi',
    delConfirm: 'Xóa lịch "{0}"?',
    ttHint: 'Mẹo: kéo chuột trên ô trống để tạo lịch · kéo khối lịch để di chuyển · kéo mép dưới để đổi giờ kết thúc. Phím tắt: N tạo mới · T hôm nay · ←/→ chuyển trang · D/W/M/L đổi chế độ xem.',
    ttEmpty: 'Chưa có lịch nào. Kéo chuột trên lưới hoặc bấm "Tạo lịch" để thêm lịch học, lịch làm.',
    ttSample: 'Thêm lịch mẫu', ttSampleDone: 'Đã thêm lịch mẫu',
    ttWeekTotal: 'Tổng tuần: {0}',
    ttSettingsT: 'Tùy chỉnh thời khóa biểu', ttStartHour: 'Giờ bắt đầu hiển thị', ttEndHour: 'Giờ kết thúc hiển thị',
    ttRowH: 'Độ cao mỗi giờ', rowS: 'Gọn', rowM: 'Vừa', rowL: 'Rộng',
    ttWeekStart: 'Tuần bắt đầu từ', monday: 'Thứ Hai', sunday: 'Chủ Nhật',
    ttShowWeekend: 'Hiện Thứ 7 và Chủ Nhật', ttShowWeekendD: 'Tắt nếu bạn chỉ có lịch ngày thường',
    ttShowNow: 'Hiện vạch giờ hiện tại', ttDimPast: 'Làm mờ lịch đã qua',
    ttExportIcs: 'Xuất .ics (Google Calendar)', icsDone: 'Đã xuất file .ics',
    ttClear: 'Xóa toàn bộ lịch', ttClearConfirm: 'Xóa TOÀN BỘ lịch trong thời khóa biểu? Không thể hoàn tác.', ttCleared: 'Đã xóa toàn bộ lịch',
    ttDone: 'Xong', ttTodayCard: 'Lịch hôm nay', ttDayCard: 'Lịch ngày {0}', ttOpen: 'Mở thời khóa biểu', ttNoEvents: 'Không có lịch nào',
    ttLive: 'Đang diễn ra', ttMore: '+{0} nữa', ttAgendaEmpty: 'Không có lịch nào trong 30 ngày tới.',
    ttFilterHint: 'Bấm để ẩn/hiện loại lịch', ttDisplay: 'Hiển thị', ttDataT: 'Dữ liệu lịch',
  });
  Object.assign(C.I18N.en, {
    nav_timetable: 'Timetable',
    ttSub: 'Weekly recurring classes and work shifts',
    ttNewEvent: 'New event', ttCustomize: 'Customize',
    tt_day: 'Day', tt_week: 'Week', tt_month: 'Month', tt_agenda: 'Agenda',
    type_class: 'Class', type_work: 'Work', type_meet: 'Meeting', type_sport: 'Sport', type_personal: 'Personal', type_other: 'Other',
    evNew: 'New event', evEdit: 'Edit event', evTitle: 'Title', evTitlePh: 'e.g. Calculus, Evening shift…',
    evType: 'Type', evDate: 'Date', evStartFrom: 'Repeat starting on', evStart: 'Start', evEnd: 'End',
    evRepeat: 'Repeat', rep_none: 'Does not repeat', rep_weekly: 'Weekly', rep_biweekly: 'Every 2 weeks',
    evDays: 'On', evUntil: 'Repeat until (optional)', evLoc: 'Location / Room', evLocPh: 'e.g. Room A2.301',
    evNotes: 'Notes', evNotesPh: 'Lecturer, meeting link, things to prepare…',
    ttDuplicate: 'Duplicate', ttDupToast: 'Event duplicated',
    needTitle: 'Please enter a title', badTime: 'End time must be after start time',
    evSaved: 'Event saved', evDeleted: 'Event deleted', evMoved: 'Time updated',
    scopeEditT: 'Apply changes to', scopeDelT: 'Delete recurring event',
    scopeOne: 'This event only ({0})', scopeFollow: 'This and following events', scopeAll: 'All events',
    delConfirm: 'Delete "{0}"?',
    ttHint: 'Tip: drag on an empty slot to create · drag an event to move it · drag its bottom edge to resize. Shortcuts: N new · T today · ←/→ navigate · D/W/M/L switch view.',
    ttEmpty: 'No events yet. Drag on the grid or press "New event" to add classes and shifts.',
    ttSample: 'Add sample schedule', ttSampleDone: 'Sample schedule added',
    ttWeekTotal: 'Week total: {0}',
    ttSettingsT: 'Customize timetable', ttStartHour: 'Day starts at', ttEndHour: 'Day ends at',
    ttRowH: 'Hour height', rowS: 'Compact', rowM: 'Normal', rowL: 'Large',
    ttWeekStart: 'Week starts on', monday: 'Monday', sunday: 'Sunday',
    ttShowWeekend: 'Show Saturday & Sunday', ttShowWeekendD: 'Turn off if you only have weekday events',
    ttShowNow: 'Show current-time line', ttDimPast: 'Dim past events',
    ttExportIcs: 'Export .ics (Google Calendar)', icsDone: '.ics file exported',
    ttClear: 'Delete all events', ttClearConfirm: 'Delete ALL timetable events? This cannot be undone.', ttCleared: 'All events deleted',
    ttDone: 'Done', ttTodayCard: "Today's schedule", ttDayCard: 'Schedule for {0}', ttOpen: 'Open timetable', ttNoEvents: 'No events',
    ttLive: 'Happening now', ttMore: '+{0} more', ttAgendaEmpty: 'No events in the next 30 days.',
    ttFilterHint: 'Click to show/hide a type', ttDisplay: 'Display', ttDataT: 'Timetable data',
  });

  /* ---------------- Constants & helpers ---------------- */
  const TYPES = [
    { id: 'class', icon: '📘' }, { id: 'work', icon: '💼' }, { id: 'meet', icon: '👥' },
    { id: 'sport', icon: '🏸' }, { id: 'personal', icon: '⭐' }, { id: 'other', icon: '📌' },
  ];
  const typeIcon = id => (TYPES.find(x => x.id === id) || TYPES[5]).icon;
  const EV_COLORS = ['#4f46e5', '#0ea5e9', '#06b6d4', '#10b981', '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#0f766e', '#64748b'];
  const DEF = () => ({ view: 'week', startHour: 6, endHour: 23, hourH: 56, weekStart: 1, showWeekend: true, showNow: true, dimPast: true, hidden: [] });
  const MODES = ['day', 'week', 'month', 'agenda'];
  const SNAP = 15;

  const toMin = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const toHM = m => m >= 1440 ? '23:59' : `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const fmtDur = m => { const h = Math.floor(m / 60), r = m % 60; return h && r ? `${h}h${pad(r)}` : h ? `${h}h` : `${r}m`; };
  const tt = () => S().tt;
  const startOfWeek = d => addDays(d, -((d.getDay() - tt().weekStart + 7) % 7));
  const mondayOf = d => addDays(d, -((d.getDay() + 6) % 7));
  const find = id => S().events.find(e => e.id === id);
  const copy = o => JSON.parse(JSON.stringify(o));

  let cur = todayKey();      // ngày đang xem
  let evDraft = null;        // bản nháp trong form
  let pending = null;        // thao tác chờ chọn phạm vi (buổi này / tất cả)
  let drag = null;           // trạng thái kéo-thả
  let keepScroll = null;

  /* ---------------- Recurrence ---------------- */
  function occursOn(ev, k) {
    if (ev.repeat !== 'weekly') return ev.date === k;
    const d = pd(k);
    if (!ev.days.includes(d.getDay())) return false;
    if (ev.date && k < ev.date) return false;
    if (ev.until && k > ev.until) return false;
    if (ev.exdates && ev.exdates.includes(k)) return false;
    if (ev.interval > 1) {
      const weeks = Math.round((mondayOf(d) - mondayOf(pd(ev.date))) / 6048e5);
      if (weeks % ev.interval) return false;
    }
    return true;
  }
  function eventsOn(k, all) {
    const hid = tt().hidden;
    return S().events
      .filter(ev => (all || !hid.includes(ev.type)) && occursOn(ev, k))
      .map(ev => ({ ev, k, s: toMin(ev.start), e: Math.max(toMin(ev.end), toMin(ev.start) + SNAP) }))
      .sort((a, b) => a.s - b.s || b.e - a.e);
  }
  // Xếp cột cho các lịch chồng giờ
  function layout(items) {
    let cluster = [], ends = [], maxEnd = -1;
    const flush = () => { const n = ends.length; cluster.forEach(it => { it.n = n; }); cluster = []; ends = []; };
    for (const it of items) {
      if (cluster.length && it.s >= maxEnd) flush();
      let c = ends.findIndex(e => e <= it.s);
      if (c < 0) { c = ends.length; ends.push(it.e); } else ends[c] = it.e;
      it.c = c; cluster.push(it); maxEnd = Math.max(maxEnd, it.e);
    }
    flush();
    return items;
  }

  /* ---------------- Navigation ---------------- */
  function shift(dir) {
    const d = pd(cur), m = tt().view;
    if (m === 'day') cur = dk(addDays(d, dir));
    else if (m === 'week') cur = dk(addDays(d, 7 * dir));
    else if (m === 'month') cur = dk(new Date(d.getFullYear(), d.getMonth() + dir, 1));
    else cur = dk(addDays(d, 7 * dir));
    C.render();
  }
  function setMode(m) { if (!MODES.includes(m)) return; tt().view = m; C.save(); C.render(); }
  function gridDates() {
    if (tt().view === 'day') return [cur];
    const s = startOfWeek(pd(cur)), arr = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(s, i);
      if (!tt().showWeekend && (d.getDay() === 0 || d.getDay() === 6)) continue;
      arr.push(dk(d));
    }
    return arr;
  }
  function title() {
    const d = pd(cur), m = tt().view, L = C.locale();
    if (m === 'day') return C.fmtDate(d);
    if (m === 'month') return C.cap(d.toLocaleDateString(L, { month: 'long', year: 'numeric' }));
    if (m === 'agenda') return `${C.fmtShort(d)} – ${C.fmtShort(addDays(d, 29))}, ${addDays(d, 29).getFullYear()}`;
    const s = startOfWeek(d), e = addDays(s, 6);
    return `${C.fmtShort(s)} – ${C.fmtShort(e)}, ${e.getFullYear()}`;
  }

  /* ---------------- Views ---------------- */
  function view() {
    const sc = $('.tt-scroll'); keepScroll = sc ? { top: sc.scrollTop, left: sc.scrollLeft } : null;
    const m = tt().view;
    const body = m === 'month' ? monthHtml() : m === 'agenda' ? agendaHtml() : gridHtml();
    return `
    <div class="page-head">
      <div><h1>${t('nav_timetable')}</h1><p class="muted">${t('ttSub')}</p></div>
      <div class="tt-actions">
        <button class="btn ghost" data-act="ttSettings">${icon('settings')} ${t('ttCustomize')}</button>
        <button class="btn" data-act="ttNew">${icon('plus')} ${t('ttNewEvent')}</button>
      </div>
    </div>
    <div class="tt-toolbar">
      <div class="day-nav">
        <button class="btn ghost sm" data-act="ttToday">${t('today')}</button>
        <button class="icon-btn" data-act="ttPrev" title="←">${icon('left')}</button>
        <button class="icon-btn" data-act="ttNext" title="→">${icon('right')}</button>
        <h2 class="tt-title">${esc(title())}</h2>
      </div>
      <div class="seg">${MODES.map(x => `<button class="${m === x ? 'on' : ''}" data-act="ttMode" data-v="${x}">${t('tt_' + x)}</button>`).join('')}</div>
    </div>
    ${filterHtml()}
    ${!S().events.length ? `<div class="tt-empty card"><span>🗓️</span><p>${t('ttEmpty')}</p><button class="btn ghost sm" data-act="ttSample">${t('ttSample')}</button></div>` : ''}
    ${body}
    <p class="muted sm tt-hint">${t('ttHint')}</p>`;
  }

  // Thanh lọc theo loại + tổng số giờ trong tuần đang xem
  function filterHtml() {
    if (!S().events.length) return '';
    const s = startOfWeek(pd(cur)), sum = {};
    let total = 0;
    for (let i = 0; i < 7; i++) eventsOn(dk(addDays(s, i)), true).forEach(it => {
      sum[it.ev.type] = (sum[it.ev.type] || 0) + (it.e - it.s); total += it.e - it.s;
    });
    const used = TYPES.filter(x => S().events.some(e => e.type === x.id));
    const hid = tt().hidden;
    return `<div class="tt-filter" title="${t('ttFilterHint')}">
      ${used.map(x => `<button class="tt-fchip ${hid.includes(x.id) ? 'off' : ''}" data-act="ttToggleType" data-v="${x.id}">
        <span>${x.icon}</span>${t('type_' + x.id)}${sum[x.id] ? `<b>${fmtDur(sum[x.id])}</b>` : ''}</button>`).join('')}
      ${total ? `<span class="tt-total muted sm">${t('ttWeekTotal', fmtDur(total))}</span>` : ''}
    </div>`;
  }

  function evBlock(it, H, base, endM, past) {
    const ev = it.ev;
    const top = (Math.max(it.s, base) - base) / 60 * H;
    const bot = (Math.min(it.e, endM) - base) / 60 * H;
    if (bot <= 0 || top >= (endM - base) / 60 * H) return '';
    const h = Math.max(bot - top, 18), short = h < 44;
    const w = 100 / it.n, l = it.c * w;
    const time = `${ev.start}–${ev.end}`;
    return `<div class="tt-ev ${short ? 'short' : ''} ${past ? 'past' : ''}" data-id="${ev.id}" data-k="${it.k}"
      style="top:${top}px;height:${h}px;left:calc(${l}% + 2px);width:calc(${w}% - 4px);--ec:${ev.color}"
      title="${esc(ev.title)} · ${time}${ev.location ? ' · ' + esc(ev.location) : ''}">
      <b>${typeIcon(ev.type)} ${esc(ev.title)}</b>${short ? `<span class="tt-ev-time">${ev.start}</span>` : `
      <span class="tt-ev-time">${time}${ev.repeat === 'weekly' ? ' ↻' : ''}</span>
      ${ev.location ? `<span class="tt-ev-loc">📍 ${esc(ev.location)}</span>` : ''}`}
      <i class="tt-rs"></i>
    </div>`;
  }

  function gridHtml() {
    const o = tt(), dates = gridDates(), H = o.hourH, base = o.startHour * 60, endM = o.endHour * 60;
    const tk = todayKey(), nm = nowMin(), names = C.dayNames();
    const minW = o.view === 'day' ? 240 : 104;
    const cols = `56px repeat(${dates.length}, minmax(${minW}px, 1fr))`;
    const width = 56 + dates.length * minW;
    const height = (o.endHour - o.startHour) * H;
    const off = -new Date().getTimezoneOffset() / 60;
    const head = dates.map(k => {
      const d = pd(k), n = eventsOn(k).length;
      return `<button class="tt-dh ${k === tk ? 'today' : ''}" data-act="ttOpenDay" data-k="${k}">
        <small>${names[d.getDay()]}</small><b>${d.getDate()}</b>${n ? `<i>${n}</i>` : ''}</button>`;
    }).join('');
    let labels = '';
    for (let h = o.startHour + 1; h < o.endHour; h++) labels += `<div class="tt-hl" style="top:${(h - o.startHour) * H}px">${pad(h)}:00</div>`;
    const colsHtml = dates.map(k => {
      const d = pd(k), we = d.getDay() === 0 || d.getDay() === 6;
      const items = layout(eventsOn(k));
      const evs = items.map(it => evBlock(it, H, base, endM, o.dimPast && (k < tk || (k === tk && it.e <= nm)))).join('');
      const now = o.showNow && k === tk && nm >= base && nm <= endM ? `<div class="tt-now" style="top:${(nm - base) / 60 * H}px"></div>` : '';
      return `<div class="tt-col ${k === tk ? 'today' : ''} ${we ? 'weekend' : ''}" data-k="${k}">${evs}${now}</div>`;
    }).join('');
    return `<div class="tt-cal card">
      <div class="tt-scroll" style="--hh:${H}px">
        <div class="tt-head" style="grid-template-columns:${cols};min-width:${width}px"><div class="tt-corner">GMT${off >= 0 ? '+' : ''}${off}</div>${head}</div>
        <div class="tt-body" style="grid-template-columns:${cols};min-width:${width}px;height:${height}px">
          <div class="tt-hours">${labels}</div>${colsHtml}
        </div>
      </div>
    </div>`;
  }

  function monthHtml() {
    const c = pd(cur), first = new Date(c.getFullYear(), c.getMonth(), 1);
    const gs = startOfWeek(first), last = new Date(c.getFullYear(), c.getMonth() + 1, 0);
    const weeks = Math.ceil(((last - gs) / 864e5 + 1) / 7);
    const names = C.dayNames(), tk = todayKey();
    const head = Array.from({ length: 7 }, (_, i) => `<div class="tt-mh">${names[(tt().weekStart + i) % 7]}</div>`).join('');
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = addDays(gs, i), k = dk(d), items = eventsOn(k), out = d.getMonth() !== c.getMonth();
      const show = items.slice(0, 3);
      cells += `<div class="tt-mc ${out ? 'out' : ''} ${k === tk ? 'today' : ''}" data-act="ttNewOn" data-k="${k}">
        <button class="tt-mdn" data-act="ttOpenDay" data-k="${k}">${d.getDate()}</button>
        ${show.map(it => `<button class="tt-chip" style="--ec:${it.ev.color}" data-act="ttEdit" data-id="${it.ev.id}" data-k="${k}" title="${esc(it.ev.title)} · ${it.ev.start}–${it.ev.end}"><i></i><span>${it.ev.start}</span> ${esc(it.ev.title)}</button>`).join('')}
        ${items.length > 3 ? `<button class="tt-more" data-act="ttOpenDay" data-k="${k}">${t('ttMore', items.length - 3)}</button>` : ''}
      </div>`;
    }
    return `<div class="tt-month card"><div class="tt-mgrid">${head}${cells}</div></div>`;
  }

  function itemRow(it, k, tk, nm) {
    const ev = it.ev, live = k === tk && it.s <= nm && nm < it.e, past = k < tk || (k === tk && it.e <= nm);
    return `<button class="tt-ag-item ${live ? 'live' : ''} ${past ? 'past' : ''}" style="--ec:${ev.color}" data-act="ttEdit" data-id="${ev.id}" data-k="${k}">
      <i></i><span class="tt-ag-time">${ev.start} – ${ev.end}</span>
      <span class="tt-ag-main"><b>${typeIcon(ev.type)} ${esc(ev.title)}</b>${ev.location ? `<small>📍 ${esc(ev.location)}</small>` : ''}</span>
      ${live ? `<span class="tt-live">${t('ttLive')}</span>` : `<span class="muted sm">${fmtDur(it.e - it.s)}</span>`}
    </button>`;
  }

  function agendaHtml() {
    const tk = todayKey(), nm = nowMin(), start = pd(cur);
    let html = '';
    for (let i = 0; i < 30; i++) {
      const d = addDays(start, i), k = dk(d), items = eventsOn(k);
      if (!items.length) continue;
      html += `<div class="tt-ag-day ${k === tk ? 'today' : ''}">
        <button class="tt-ag-date" data-act="ttOpenDay" data-k="${k}"><b>${d.getDate()}</b><small>${C.cap(d.toLocaleDateString(C.locale(), { weekday: 'short', month: 'short' }))}</small></button>
        <div class="tt-ag-list">${items.map(it => itemRow(it, k, tk, nm)).join('')}</div>
      </div>`;
    }
    return `<div class="tt-agenda card">${html || `<p class="muted">${t('ttAgendaEmpty')}</p>`}</div>`;
  }

  // Thẻ "Lịch hôm nay" hiển thị trong trang Hôm nay
  function todayCard(k) {
    if (!S().events.length) return '';
    const tk = todayKey(), items = eventsOn(k, true);
    return `<section class="card">
      <div class="card-head"><h2>🗓️ ${k === tk ? t('ttTodayCard') : t('ttDayCard', C.fmtShort(pd(k)))}</h2>
        <button class="btn ghost sm" data-act="ttGoDay" data-k="${k}">${t('ttOpen')}</button></div>
      ${items.length ? `<div class="tt-ag-list">${items.map(it => itemRow(it, k, tk, nowMin())).join('')}</div>` : `<p class="muted">${t('ttNoEvents')}</p>`}
    </section>`;
  }

  /* ---------------- Event form ---------------- */
  function formHtml() {
    const d = evDraft, n = C.dayNames(), rec = d.rep !== 'none';
    return `
    <div class="modal-head"><h2>${d.id ? t('evEdit') : t('evNew')}</h2><button class="icon-btn" data-act="closeModal">${icon('x')}</button></div>
    <div class="modal-body">
      <div class="name-row">
        <div class="habit-icon" style="--hc:${d.color}">${typeIcon(d.type)}</div>
        <label class="field"><span>${t('evTitle')}</span><input id="evTitle" maxlength="80" value="${esc(d.title)}" placeholder="${t('evTitlePh')}" autocomplete="off"></label>
      </div>
      <div class="field"><span>${t('evType')}</span>
        <div class="tt-types">${TYPES.map(x => `<button class="chip ${d.type === x.id ? 'on' : ''}" data-act="ttPickType" data-v="${x.id}">${x.icon} ${t('type_' + x.id)}</button>`).join('')}</div>
      </div>
      <div class="field"><span>${t('color')}</span>
        <div class="color-row">${EV_COLORS.map(c => `<button class="swatch ${d.color === c ? 'on' : ''}" style="background:${c}" data-act="ttPickColor" data-v="${c}"></button>`).join('')}</div>
      </div>
      <div class="tt-time-row">
        <label class="field"><span>${rec ? t('evStartFrom') : t('evDate')}</span><input type="date" id="evDate" data-change="evDate" value="${d.date}"></label>
        <label class="field"><span>${t('evStart')}</span><input type="time" id="evStart" data-change="evStart" value="${d.start}" step="300"></label>
        <label class="field"><span>${t('evEnd')}</span><input type="time" id="evEnd" data-change="evEnd" value="${d.end}" step="300"></label>
      </div>
      <label class="field"><span>${t('evRepeat')}</span>
        <select id="evRepeat" data-change="evRepeat">${['none', 'weekly', 'biweekly'].map(r => `<option value="${r}" ${d.rep === r ? 'selected' : ''}>${t('rep_' + r)}</option>`).join('')}</select>
      </label>
      ${rec ? `
      <div class="field"><span>${t('evDays')}</span>
        <div class="days-row">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="day ${d.days.includes(i) ? 'on' : ''}" data-act="ttToggleDay" data-v="${i}">${n[i]}</button>`).join('')}</div>
        <div class="presets">
          <button class="chip" data-act="ttPresetDays" data-v="wd">${t('weekdays')}</button>
          <button class="chip" data-act="ttPresetDays" data-v="all">${t('everyday')}</button>
          <button class="chip" data-act="ttPresetDays" data-v="we">${t('weekends')}</button>
        </div>
      </div>
      <label class="field"><span>${t('evUntil')}</span><input type="date" id="evUntil" data-change="evUntil" value="${d.until || ''}" min="${d.date}"></label>` : ''}
      <label class="field"><span>${t('evLoc')}</span><input id="evLoc" maxlength="80" value="${esc(d.location)}" placeholder="${t('evLocPh')}" autocomplete="off"></label>
      <label class="field"><span>${t('evNotes')}</span><textarea id="evNotes" rows="3" maxlength="1000" placeholder="${t('evNotesPh')}">${esc(d.notes)}</textarea></label>
    </div>
    <div class="modal-foot">
      ${d.id ? `<button class="btn danger" data-act="ttDelete">${icon('trash')} ${t('delete')}</button>
        <button class="btn ghost" data-act="ttDuplicate">${t('ttDuplicate')}</button><span class="tt-spacer"></span>` : ''}
      <button class="btn ghost" data-act="closeModal">${t('cancel')}</button>
      <button class="btn" data-act="ttSave">${t('save')}</button>
    </div>`;
  }
  function refreshForm() {
    const m = $('.modal'); if (!m || !evDraft) return;
    const sc = m.scrollTop; m.innerHTML = formHtml(); m.scrollTop = sc;
  }
  function openForm() { C.openModal(formHtml()); setTimeout(() => $('#evTitle')?.focus(), 30); }

  function openNew(k, s, e) {
    k = isDateKey(k) ? k : cur;
    if (s == null) { const nm = nowMin(); s = k === todayKey() ? Math.min(Math.ceil(nm / 30) * 30, 1380) : 8 * 60; }
    if (e == null) e = Math.min(s + 60, 1440);
    const last = S().events[S().events.length - 1];
    evDraft = {
      title: '', type: 'class', color: last ? last.color : EV_COLORS[0], date: k, start: toHM(s), end: toHM(e),
      rep: 'weekly', days: [pd(k).getDay()], until: '', location: '', notes: '', exdates: [],
    };
    openForm();
  }
  function openEdit(id, occ) {
    const ev = find(id); if (!ev) return;
    evDraft = { ...copy(ev), occ: occ || null, rep: ev.repeat === 'weekly' ? (ev.interval === 2 ? 'biweekly' : 'weekly') : 'none' };
    openForm();
  }
  function draftToEvent(d) {
    const rec = d.rep !== 'none';
    return {
      title: d.title.trim(), type: d.type, color: d.color, start: d.start, end: d.end,
      date: d.date, repeat: rec ? 'weekly' : 'none', interval: d.rep === 'biweekly' ? 2 : 1,
      days: rec ? [...d.days].sort() : [], until: rec ? (d.until || '') : '',
      location: (d.location || '').trim(), notes: d.notes || '',
    };
  }
  function validate(d) {
    if (!(d.title || '').trim()) { C.toast(t('needTitle')); $('#evTitle')?.focus(); return false; }
    if (!isDateKey(d.date)) d.date = todayKey();
    if (toMin(d.end) <= toMin(d.start)) { C.toast(t('badTime')); return false; }
    if (d.rep !== 'none' && !d.days.length) { C.toast(t('needDays')); return false; }
    if (d.until && d.until < d.date) d.until = '';
    return true;
  }

  /* ---------------- Scope dialog (buổi này / tất cả) ---------------- */
  function askScope(p) {
    pending = p;
    const occ = C.fmtShort(pd(p.occ));
    const opts = p.type === 'delete' ? ['one', 'follow', 'all'] : ['one', 'all'];
    C.openModal(`
      <div class="modal-head"><h2>${p.type === 'delete' ? t('scopeDelT') : t('scopeEditT')}</h2><button class="icon-btn" data-act="closeModal">${icon('x')}</button></div>
      <div class="modal-body"><div class="tt-scope">
        ${opts.map(v => `<button class="tt-scope-opt" data-act="ttScope" data-v="${v}">${v === 'one' ? t('scopeOne', occ) : v === 'follow' ? t('scopeFollow') : t('scopeAll')}</button>`).join('')}
      </div></div>
      <div class="modal-foot"><button class="btn ghost" data-act="closeModal">${t('cancel')}</button></div>`);
    $('.modal')?.classList.add('sm');
  }
  function applyScope(v) {
    const p = pending; if (!p) return;
    const ev = find(p.id); if (!ev) { C.closeModal(); return; }
    const ex = () => { ev.exdates = [...new Set([...(ev.exdates || []), p.occ])]; };
    let msg = t('evSaved');
    if (p.type === 'delete') {
      msg = t('evDeleted');
      if (v === 'one') ex();
      else if (v === 'follow') {
        ev.until = dk(addDays(pd(p.occ), -1));
        if (ev.until < ev.date) S().events = S().events.filter(e => e.id !== ev.id);
      } else S().events = S().events.filter(e => e.id !== ev.id);
    } else if (p.type === 'edit') {
      if (v === 'one') { ex(); S().events.push({ ...ev, ...p.data, id: uid(), repeat: 'none', interval: 1, days: [], until: '', exdates: [], date: p.occ }); }
      else Object.assign(ev, p.data);
    } else if (p.type === 'drag') {
      msg = t('evMoved');
      if (v === 'one') { ex(); S().events.push({ ...copy(ev), id: uid(), repeat: 'none', interval: 1, days: [], until: '', exdates: [], date: p.date, start: p.start, end: p.end }); }
      else {
        ev.start = p.start; ev.end = p.end;
        if (p.date !== p.occ) {
          const ow = pd(p.occ).getDay(), nw = pd(p.date).getDay();
          ev.days = [...new Set(ev.days.filter(x => x !== ow).concat(nw))].sort();
          if (p.date < ev.date) ev.date = p.date;
        }
      }
    }
    C.save(); C.closeModal(); C.render(); C.toast(msg);
  }

  /* ---------------- Settings dialog ---------------- */
  function settingsHtml() {
    const o = tt();
    const hours = (a, b, v) => Array.from({ length: b - a + 1 }, (_, i) => a + i).map(h => `<option value="${h}" ${h === v ? 'selected' : ''}>${pad(h)}:00</option>`).join('');
    const sw = (key, label, desc) => `<label class="set-row"><div><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</div>
      <input type="checkbox" data-change="ttSet" data-key="${key}" ${o[key] ? 'checked' : ''}></label>`;
    return `
    <div class="modal-head"><h2>${t('ttSettingsT')}</h2><button class="icon-btn" data-act="closeModal">${icon('x')}</button></div>
    <div class="modal-body">
      <h3 class="tt-sec">${t('ttDisplay')}</h3>
      <div class="two-col">
        <label class="field"><span>${t('ttStartHour')}</span><select data-change="ttSet" data-key="startHour">${hours(0, 12, o.startHour)}</select></label>
        <label class="field"><span>${t('ttEndHour')}</span><select data-change="ttSet" data-key="endHour">${hours(13, 24, o.endHour)}</select></label>
      </div>
      <div class="two-col">
        <div class="field"><span>${t('ttRowH')}</span>
          <div class="seg">${[[40, 'rowS'], [56, 'rowM'], [76, 'rowL']].map(([v, k]) => `<button class="${o.hourH === v ? 'on' : ''}" data-act="ttRowH" data-v="${v}">${t(k)}</button>`).join('')}</div></div>
        <div class="field"><span>${t('ttWeekStart')}</span>
          <div class="seg">${[[1, 'monday'], [0, 'sunday']].map(([v, k]) => `<button class="${o.weekStart === v ? 'on' : ''}" data-act="ttWeekStart" data-v="${v}">${t(k)}</button>`).join('')}</div></div>
      </div>
      ${sw('showWeekend', t('ttShowWeekend'), t('ttShowWeekendD'))}
      ${sw('showNow', t('ttShowNow'))}
      ${sw('dimPast', t('ttDimPast'))}
      <h3 class="tt-sec">${t('ttDataT')}</h3>
      <div class="btn-row">
        <button class="btn ghost" data-act="ttIcs">${icon('download')} ${t('ttExportIcs')}</button>
        <button class="btn danger" data-act="ttClear">${icon('trash')} ${t('ttClear')}</button>
      </div>
    </div>
    <div class="modal-foot"><button class="btn" data-act="closeModal">${t('ttDone')}</button></div>`;
  }
  function openSettings() { C.openModal(settingsHtml()); }
  function refreshSettings() { const m = $('.modal'); if (m && $('.modal [data-change="ttSet"]')) { const sc = m.scrollTop; m.innerHTML = settingsHtml(); m.scrollTop = sc; } }

  /* ---------------- ICS export ---------------- */
  function exportIcs() {
    const ic = s => String(s || '').replace(/\\/g, '\\\\').replace(/[;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
    const stamp = k => k.replace(/-/g, '');
    const tm = hm => hm.replace(':', '') + '00';
    const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const now = new Date(), ds = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HabitFlow//Timetable//VI', 'CALSCALE:GREGORIAN'];
    S().events.forEach(ev => {
      let first = ev.date;
      if (ev.repeat === 'weekly') {
        let d = pd(ev.date), guard = 0;
        while (!occursOn({ ...ev, exdates: [] }, dk(d)) && guard++ < 21) d = addDays(d, 1);
        first = dk(d);
      }
      L.push('BEGIN:VEVENT', `UID:${ev.id}@habitflow.local`, `DTSTAMP:${ds}`,
        `DTSTART:${stamp(first)}T${tm(ev.start)}`, `DTEND:${stamp(first)}T${tm(ev.end)}`, `SUMMARY:${ic(ev.title)}`);
      if (ev.location) L.push(`LOCATION:${ic(ev.location)}`);
      if (ev.notes) L.push(`DESCRIPTION:${ic(ev.notes)}`);
      if (ev.repeat === 'weekly') {
        L.push(`RRULE:FREQ=WEEKLY;INTERVAL=${ev.interval || 1};BYDAY=${ev.days.map(x => BY[x]).join(',')}${ev.until ? `;UNTIL=${stamp(ev.until)}T235959` : ''}`);
        (ev.exdates || []).forEach(x => L.push(`EXDATE:${stamp(x)}T${tm(ev.start)}`));
      }
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    const blob = new Blob([L.join('\r\n')], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `habitflow-timetable-${todayKey()}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    C.toast(t('icsDone'));
  }

  function addSample() {
    const k = dk(startOfWeek(pd(todayKey())));
    const mk = (title, type, color, days, start, end, location) =>
      ({ id: uid(), title, type, color, days, start, end, location, notes: '', date: k, repeat: 'weekly', interval: 1, until: '', exdates: [] });
    const vi = S().settings.lang !== 'en';
    S().events.push(
      mk(vi ? 'Toán cao cấp' : 'Calculus', 'class', '#4f46e5', [1, 3], '07:30', '09:30', 'A2.301'),
      mk(vi ? 'Tiếng Anh' : 'English', 'class', '#0ea5e9', [2, 4], '09:45', '11:15', 'B1.204'),
      mk(vi ? 'Lập trình Web' : 'Web Programming', 'class', '#8b5cf6', [5], '13:00', '16:00', 'Lab C3'),
      mk(vi ? 'Ca làm thêm' : 'Part-time shift', 'work', '#f59e0b', [2, 4, 6], '18:00', '22:00', 'Coffee House'),
      mk(vi ? 'Đá bóng' : 'Football', 'sport', '#10b981', [0], '16:30', '18:00', ''),
    );
    C.save(); C.render(); C.toast(t('ttSampleDone'));
  }

  /* ---------------- Actions (data-act) ---------------- */
  const actions = {
    ttNew: () => openNew(cur),
    ttNewOn: el => openNew(el.dataset.k, 8 * 60, 9 * 60),
    ttEdit: el => openEdit(el.dataset.id, el.dataset.k),
    ttToday: () => { cur = todayKey(); C.render(); },
    ttPrev: () => shift(-1),
    ttNext: () => shift(1),
    ttMode: el => setMode(el.dataset.v),
    ttOpenDay: el => { cur = el.dataset.k; setMode('day'); },
    ttGoDay: el => { cur = el.dataset.k; C.go('timetable'); },
    ttToggleType: el => { const h = tt().hidden, v = el.dataset.v; tt().hidden = h.includes(v) ? h.filter(x => x !== v) : [...h, v]; C.save(); C.render(); },
    ttSample: () => addSample(),
    ttPickType: el => {
      evDraft.type = el.dataset.v;
      if (!evDraft.id && !evDraft.colorTouched) evDraft.color = { class: '#4f46e5', work: '#f59e0b', meet: '#0ea5e9', sport: '#10b981', personal: '#ec4899', other: '#64748b' }[evDraft.type];
      refreshForm();
    },
    ttPickColor: el => { evDraft.color = el.dataset.v; evDraft.colorTouched = true; refreshForm(); },
    ttToggleDay: el => { const v = Number(el.dataset.v); evDraft.days = evDraft.days.includes(v) ? evDraft.days.filter(x => x !== v) : [...evDraft.days, v]; refreshForm(); },
    ttPresetDays: el => { evDraft.days = { all: [0, 1, 2, 3, 4, 5, 6], wd: [1, 2, 3, 4, 5], we: [0, 6] }[el.dataset.v]; refreshForm(); },
    ttSave: () => {
      const d = evDraft; if (!d || !validate(d)) return;
      const data = draftToEvent(d);
      if (d.id) {
        const ev = find(d.id); if (!ev) return;
        if (ev.repeat === 'weekly' && d.occ && occursOn(ev, d.occ)) {
          const evRep = ev.interval === 2 ? 'biweekly' : 'weekly';
          const changed = JSON.stringify(draftToEvent({ ...copy(ev), rep: evRep })) !== JSON.stringify(data);
          if (!changed) { C.closeModal(); return; }
          // Chỉ đổi lặp lại/ngày → áp dụng cho cả chuỗi; còn lại hỏi phạm vi
          const seriesOnly = ['repeat', 'interval', 'days', 'until', 'date'].some(f => JSON.stringify(ev[f]) !== JSON.stringify(data[f]));
          if (!seriesOnly) { const dd = { ...data }; ['repeat', 'interval', 'days', 'until', 'date'].forEach(f => delete dd[f]); askScope({ type: 'edit', id: ev.id, occ: d.occ, data: dd }); return; }
        }
        Object.assign(ev, data);
      } else S().events.push({ ...data, id: uid(), exdates: [] });
      C.save(); C.closeModal(); C.render(); C.toast(t('evSaved'));
    },
    ttDelete: () => {
      const d = evDraft; if (!d || !d.id) return;
      const ev = find(d.id); if (!ev) return;
      if (ev.repeat === 'weekly' && d.occ && occursOn(ev, d.occ)) { askScope({ type: 'delete', id: ev.id, occ: d.occ }); return; }
      if (!confirm(t('delConfirm', ev.title))) return;
      S().events = S().events.filter(e => e.id !== ev.id);
      C.save(); C.closeModal(); C.render(); C.toast(t('evDeleted'));
    },
    ttDuplicate: () => {
      const ev = evDraft && find(evDraft.id); if (!ev) return;
      S().events.push({ ...copy(ev), id: uid(), title: ev.title + (S().settings.lang === 'en' ? ' (copy)' : ' (bản sao)') });
      C.save(); C.closeModal(); C.render(); C.toast(t('ttDupToast'));
    },
    ttScope: el => applyScope(el.dataset.v),
    ttSettings: () => openSettings(),
    ttRowH: el => { tt().hourH = Number(el.dataset.v); C.save(); C.render(); refreshSettings(); },
    ttWeekStart: el => { tt().weekStart = Number(el.dataset.v); C.save(); C.render(); refreshSettings(); },
    ttIcs: () => exportIcs(),
    ttClear: () => {
      if (!confirm(t('ttClearConfirm'))) return;
      S().events = []; C.save(); C.closeModal(); C.render(); C.toast(t('ttCleared'));
    },
  };

  /* ---------------- Input / change / keyboard hooks ---------------- */
  function onInput(el) {
    if (!evDraft) return;
    if (el.id === 'evTitle') evDraft.title = el.value;
    else if (el.id === 'evLoc') evDraft.location = el.value;
    else if (el.id === 'evNotes') evDraft.notes = el.value;
  }
  function onChange(el, c) {
    if (c === 'ttSet') {
      const k = el.dataset.key, o = tt();
      o[k] = el.type === 'checkbox' ? el.checked : Number(el.value);
      if (o.endHour - o.startHour < 4) { if (k === 'startHour') o.endHour = Math.min(24, o.startHour + 4); else o.startHour = Math.max(0, o.endHour - 4); }
      C.save(); C.render(); refreshSettings();
      return;
    }
    if (!evDraft) return;
    if (c === 'evDate' && isDateKey(el.value)) {
      const ow = pd(evDraft.date).getDay();
      evDraft.date = el.value;
      // Lịch mới chỉ có 1 thứ → tự đổi theo ngày đã chọn
      if (!evDraft.id && evDraft.days.length === 1 && evDraft.days[0] === ow) evDraft.days = [pd(el.value).getDay()];
      refreshForm();
    }
    if (c === 'evStart' && el.value) {
      const dur = toMin(evDraft.end) - toMin(evDraft.start);
      evDraft.start = el.value;
      evDraft.end = toHM(Math.min(toMin(el.value) + (dur > 0 ? dur : 60), 1440));
      refreshForm();
    }
    if (c === 'evEnd' && el.value) evDraft.end = el.value;
    if (c === 'evUntil') evDraft.until = isDateKey(el.value) ? el.value : '';
    if (c === 'evRepeat') {
      evDraft.rep = el.value;
      if (el.value !== 'none' && !evDraft.days.length) evDraft.days = [pd(evDraft.date).getDay()];
      refreshForm();
    }
  }
  // Trả về true nếu đã xử lý phím
  function onKey(e) {
    if (evDraft && e.key === 'Enter' && e.target.tagName === 'INPUT' && !['date', 'time'].includes(e.target.type)) { actions.ttSave(); return true; }
    if ($('#modal').innerHTML || e.ctrlKey || e.metaKey || e.altKey) return false;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return false;
    const k = e.key.toLowerCase();
    const map = { n: () => openNew(cur), t: actions.ttToday, arrowleft: () => shift(-1), arrowright: () => shift(1), d: () => setMode('day'), w: () => setMode('week'), m: () => setMode('month'), l: () => setMode('agenda'), a: () => setMode('agenda') };
    if (!map[k]) return false;
    e.preventDefault(); map[k](); return true;
  }
  function onClose() {
    const wasDrag = pending && pending.type === 'drag';
    evDraft = null; pending = null;
    if (wasDrag || $('.tt-ghost')) setTimeout(() => C.render(), 0);
  }

  // Sau mỗi lần render: giữ vị trí cuộn hoặc cuộn tới giờ hiện tại
  function afterRender() {
    const sc = $('.tt-scroll'); if (!sc) return;
    if (keepScroll) { sc.scrollTop = keepScroll.top; sc.scrollLeft = keepScroll.left; return; }
    const o = tt(), dates = gridDates(), tk = todayKey();
    let target = dates.includes(tk) ? nowMin() - 90 : Infinity;
    if (!dates.includes(tk)) dates.forEach(k => { const f = eventsOn(k)[0]; if (f) target = Math.min(target, f.s - 30); });
    if (!isFinite(target)) target = 7 * 60;
    sc.scrollTop = Math.max(0, (target - o.startHour * 60) / 60 * o.hourH);
    const tc = sc.querySelector('.tt-col.today');
    if (tc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, tc.offsetLeft - 60);
  }
  // Cập nhật vạch giờ hiện tại mỗi phút
  setInterval(() => {
    const el = $('.tt-now'); if (!el) return;
    el.style.top = ((nowMin() - tt().startHour * 60) / 60 * tt().hourH) + 'px';
  }, 60000);

  /* ---------------- Drag & drop (pointer events) ---------------- */
  const minAt = (col, y) => {
    const r = col.getBoundingClientRect(), o = tt();
    return clamp(o.startHour * 60 + (y - r.top) / o.hourH * 60, 0, 1440);
  };
  const colAt = x => [...document.querySelectorAll('.tt-col')].find(c => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right; });
  const topOf = m => (m - tt().startHour * 60) / 60 * tt().hourH;

  document.addEventListener('pointerdown', e => {
    if (e.button !== 0 || drag) return;
    const col = e.target.closest('.tt-col'); if (!col) return;
    const evEl = e.target.closest('.tt-ev'), touch = e.pointerType === 'touch';
    if (evEl) {
      const ev = find(evEl.dataset.id); if (!ev) return;
      drag = { kind: e.target.closest('.tt-rs') ? 'resize' : 'move', el: evEl, id: ev.id, occ: evEl.dataset.k, col,
        x0: e.clientX, y0: e.clientY, s: toMin(ev.start), e: toMin(ev.end), moved: false, touch };
      drag.ns = drag.s; drag.ne = drag.e;
    } else {
      const m0 = Math.floor(minAt(col, e.clientY) / 30) * 30;
      drag = { kind: 'create', col, k: col.dataset.k, m0, a: m0, b: Math.min(m0 + 60, 1440), x0: e.clientX, y0: e.clientY, moved: false, touch };
    }
    if (!touch) e.preventDefault();
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (drag.touch) { drag = null; return; }   // để cảm ứng cuộn trang bình thường
    drag.moved = true;
    const o = tt(), dm = Math.round(dy / o.hourH * 60 / SNAP) * SNAP;
    if (drag.kind === 'move') {
      const dur = drag.e - drag.s, ns = clamp(drag.s + dm, 0, 1440 - dur);
      const tc = colAt(e.clientX);
      if (tc && tc !== drag.col) { tc.appendChild(drag.el); drag.col = tc; }
      Object.assign(drag.el.style, { top: topOf(ns) + 'px', left: '2px', width: 'calc(100% - 4px)' });
      drag.el.classList.add('dragging');
      const tl = drag.el.querySelector('.tt-ev-time'); if (tl) tl.textContent = `${toHM(ns)}–${toHM(ns + dur)}`;
      drag.ns = ns; drag.ne = ns + dur;
    } else if (drag.kind === 'resize') {
      const ne = clamp(drag.e + dm, drag.s + SNAP, 1440);
      drag.el.style.height = Math.max(18, topOf(Math.min(ne, o.endHour * 60)) - topOf(Math.max(drag.s, o.startHour * 60))) + 'px';
      drag.el.classList.add('dragging');
      const tl = drag.el.querySelector('.tt-ev-time'); if (tl) tl.textContent = `${toHM(drag.s)}–${toHM(ne)}`;
      drag.ne = ne;
    } else {
      const raw = minAt(drag.col, e.clientY);
      const lo = Math.floor(raw / SNAP) * SNAP, hi = Math.round(raw / SNAP) * SNAP;
      drag.a = Math.min(drag.m0, lo); drag.b = Math.max(drag.m0 + SNAP, hi);
      if (!drag.ghost) { drag.ghost = document.createElement('div'); drag.ghost.className = 'tt-ghost'; drag.col.appendChild(drag.ghost); }
      Object.assign(drag.ghost.style, { top: topOf(drag.a) + 'px', height: (topOf(drag.b) - topOf(drag.a)) + 'px' });
      drag.ghost.textContent = `${toHM(drag.a)} – ${toHM(drag.b)}`;
    }
  });
  document.addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.kind === 'create') { openNew(d.k, d.a, d.b); return; }
    if (!d.moved) { openEdit(d.id, d.occ); return; }
    const ev = find(d.id); if (!ev) return C.render();
    const date = d.col.dataset.k, start = toHM(d.ns), end = toHM(d.ne);
    if (date === d.occ && start === ev.start && end === ev.end) return C.render();
    if (ev.repeat === 'weekly') { askScope({ type: 'drag', id: ev.id, occ: d.occ, date, start, end }); return; }
    ev.date = date; ev.start = start; ev.end = end;
    C.save(); C.render(); C.toast(t('evMoved'));
  });
  document.addEventListener('pointercancel', () => { if (drag) { if (drag.ghost) drag.ghost.remove(); drag = null; } });

  /* ---------------- Data ---------------- */
  function normalize(s) {
    s.tt = Object.assign(DEF(), s.tt || {});
    if (!Array.isArray(s.tt.hidden)) s.tt.hidden = [];
    if (!MODES.includes(s.tt.view)) s.tt.view = 'week';
    s.events = (Array.isArray(s.events) ? s.events : []).filter(e => e && e.id && e.title).map(e => ({
      type: 'other', color: EV_COLORS[0], location: '', notes: '', repeat: 'none', interval: 1,
      days: [], until: '', exdates: [], date: todayKey(), start: '08:00', end: '09:00', ...e,
    }));
    return s;
  }

  return { view, todayCard, actions, onInput, onChange, onKey, onClose, afterRender, normalize, defaults: DEF };
};
})();
