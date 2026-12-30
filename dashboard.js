/* HSEye desktop dashboard — owner reference layout, >=1024px only.
   KPI cards, coloured 5x5 risk matrix, bar chart and a CAPA/actions
   table, mounted by itself at the top of the overview panel.
   Real device data only, zero invented numbers:
     - localStorage 'safety-inspection-v2'  -> .records
     - localStorage 'hseye-modules-v7'      -> 'module:risk' hazards,
       'module:incident' corrective actions (CAPA), risk further actions
   Empty data renders an honest empty state, never sample figures.
   The navy side menu already exists in desktop-sidebar.js; this file
   deliberately adds no navigation. Language follows
   localStorage 'safety-inspection-lang' ('en' = English, else Arabic).
   Pure aggregation/rendering is exported for node tests; mounting only
   runs in a browser. Integration: <script src="dashboard.js"></script>
   after desktop-sidebar.js. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.HSEyeDashboard = api; api.mount(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LS_RECORDS = 'safety-inspection-v2';
  var LS_MODULES = 'hseye-modules-v7';
  var LS_LANG = 'safety-inspection-lang';
  var TABLE_LIMIT = 10;
  var BAR_LIMIT = 8;

  var L = {
    ar: {
      title: 'لوحة المتابعة', source: 'من بيانات هذا الجهاز فقط',
      updated: 'آخر تحديث', total: 'إجمالي السجلات', open: 'مفتوحة',
      openSub: 'تشمل المتأخرة', overdue: 'متأخرة', closed: 'مغلقة',
      closure: 'نسبة الإغلاق', highOpen: 'عالية الخطورة ومفتوحة',
      hazards: 'مخاطر مقيّمة', hazardsSub: 'عالية أو قصوى بعد الضوابط',
      matrix: 'مصفوفة المخاطر 5×5',
      matrixNote: 'الاحتمال × الشدة بعد الضوابط، وقبلها عند غياب التقييم المتبقي',
      likelihood: 'الاحتمال', severity: 'الشدة',
      plotted: 'مخاطر مرسومة', unscored: 'غير مقيّمة وغير مرسومة',
      low: 'منخفضة', medium: 'متوسطة', high: 'عالية', extreme: 'قصوى',
      chart: 'سجلات مفتوحة حسب المجال', other: 'أخرى',
      noCategory: 'بدون مجال',
      table: 'إجراءات CAPA والمتابعة', action: 'الإجراء', from: 'المصدر',
      owner: 'المسؤول', due: 'الموعد', status: 'الحالة', sev: 'الخطورة',
      srcRecord: 'سجل فحص', srcRisk: 'تقييم مخاطر', srcIncident: 'حادث / وشيك',
      stOpen: 'مفتوحة', stProgress: 'قيد التصحيح', stClosed: 'مغلقة',
      stOverdue: 'متأخرة', stDone: 'منجز', stUnknown: '—',
      sevHigh: 'عالية', sevMed: 'متوسطة', sevLow: 'منخفضة',
      moreRows: 'إجراء آخر في شاشة الإجراءات والوحدات',
      emptyAll: 'لا بيانات بعد على هذا الجهاز. صوّر جولة كاميرا أو قيّم بندًا غير مطابق أو احفظ تقييم مخاطر، وستظهر أرقامك الحقيقية هنا.',
      emptyChart: 'لا سجلات مفتوحة بعد، فلا أعمدة لعرضها.',
      emptyMatrix: 'لا مخاطر مقيّمة محفوظة بعد في وحدة تقييم المخاطر.',
      emptyTable: 'لا إجراءات متابعة محفوظة بعد.',
      noOwner: '—', noDue: '—'
    },
    en: {
      title: 'Dashboard', source: 'From this device\u2019s data only',
      updated: 'Updated', total: 'Total records', open: 'Open',
      openSub: 'includes overdue', overdue: 'Overdue', closed: 'Closed',
      closure: 'closure rate', highOpen: 'High severity, still open',
      hazards: 'Scored hazards', hazardsSub: 'high or extreme after controls',
      matrix: 'Risk matrix 5\u00d75',
      matrixNote: 'Likelihood \u00d7 severity after controls; before controls when no residual score is saved',
      likelihood: 'Likelihood', severity: 'Severity',
      plotted: 'hazards plotted', unscored: 'unscored, not plotted',
      low: 'Low', medium: 'Medium', high: 'High', extreme: 'Extreme',
      chart: 'Open records by field', other: 'Other',
      noCategory: 'No field',
      table: 'CAPA and follow-up actions', action: 'Action', from: 'Source',
      owner: 'Owner', due: 'Due', status: 'Status', sev: 'Severity',
      srcRecord: 'Inspection record', srcRisk: 'Risk assessment', srcIncident: 'Incident / near miss',
      stOpen: 'Open', stProgress: 'In progress', stClosed: 'Closed',
      stOverdue: 'Overdue', stDone: 'Done', stUnknown: '—',
      sevHigh: 'High', sevMed: 'Medium', sevLow: 'Low',
      moreRows: 'more action(s) in Actions and Modules',
      emptyAll: 'No data on this device yet. Capture a camera tour, mark an item non-compliant, or save a risk assessment, and your real figures will appear here.',
      emptyChart: 'No open records yet, so there are no bars to show.',
      emptyMatrix: 'No scored hazards saved yet in the risk assessment module.',
      emptyTable: 'No follow-up actions saved yet.',
      noOwner: '—', noDue: '—'
    }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function txt(v) { return String(v == null ? '' : v).trim(); }
  function score15(v) {
    var n = parseInt(v, 10);
    return isNaN(n) || n < 1 || n > 5 ? null : n;
  }
  /* Same bands as modules-logic.js riskBand: <=4 low, <=9 medium,
     <=16 high, above extreme. */
  function band(score) {
    if (score == null) return null;
    if (score <= 4) return 'low';
    if (score <= 9) return 'medium';
    if (score <= 16) return 'high';
    return 'extreme';
  }
  function dueMs(v) {
    if (!v) return null;
    var s = String(v);
    var ms = /^\d{4}-\d{2}-\d{2}$/.test(s)
      ? new Date(s + 'T23:59:59').getTime()
      : new Date(s).getTime();
    return isNaN(ms) ? null : ms;
  }
  function dueLabel(v) {
    var s = txt(v);
    return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : (s || null);
  }

  /* Entries in hseye-modules-v7 are {title, savedAt, data:{...}} lists
     under 'module:<id>' keys; tolerate a bare data object too. */
  function moduleRows(store, id, group) {
    var out = [];
    arr(store && store['module:' + id]).forEach(function (entry) {
      var data = (entry && entry.data) || entry || {};
      arr(data[group]).forEach(function (row) {
        if (row && typeof row === 'object' &&
            Object.keys(row).some(function (k) { return txt(row[k]) !== ''; })) {
          out.push(row);
        }
      });
    });
    return out;
  }

  function recordStatus(r, now) {
    if (r.status === 'مغلقة') return 'closed';
    var ms = dueMs(r.dueAt);
    if (r.escalated || r.status === 'متأخرة' || (ms != null && ms < now)) return 'overdue';
    if (r.status === 'قيد التصحيح') return 'progress';
    return 'open';
  }
  function severityKey(s) {
    if (s === 'عالية' || s === 'high') return 'high';
    if (s === 'متوسطة' || s === 'medium') return 'medium';
    if (s === 'منخفضة' || s === 'low') return 'low';
    return null;
  }

  /* Pure aggregation. records: safety-inspection-v2 .records array.
     modules: parsed hseye-modules-v7 object. nowISO optional (tests). */
  function aggregate(records, modules, nowISO) {
    var now = nowISO ? new Date(nowISO).getTime() : Date.now();
    if (isNaN(now)) now = Date.now();
    var recs = arr(records).filter(function (r) { return r && typeof r === 'object'; });
    var hazards = moduleRows(modules, 'risk', 'hazards');
    var incidentActions = moduleRows(modules, 'incident', 'actions');

    var kpi = {
      total: recs.length, open: 0, overdue: 0, closed: 0,
      closurePct: null, highOpen: 0,
      hazardsTotal: hazards.length, hazardsScored: 0, hazardsHigh: 0
    };
    var byCategory = {}; /* key -> {ar, en, n} open records only */
    var rows = [];

    recs.forEach(function (r) {
      var st = recordStatus(r, now);
      var sev = severityKey(r.severity);
      if (st === 'closed') kpi.closed++;
      else {
        kpi.open++;
        if (st === 'overdue') kpi.overdue++;
        if (sev === 'high') kpi.highOpen++;
        var catAr = txt(r.category) || txt(r.categoryEn);
        var catEn = txt(r.categoryEn) || txt(r.category);
        var key = catAr || '__none';
        if (!byCategory[key]) byCategory[key] = { ar: catAr, en: catEn, n: 0 };
        byCategory[key].n++;
      }
      rows.push({
        title: txt(r.description), source: 'record',
        owner: txt(r.owner), due: dueLabel(r.dueAt), dueMs: dueMs(r.dueAt),
        status: st, severity: sev
      });
    });
    if (kpi.total) kpi.closurePct = Math.round(1000 * kpi.closed / kpi.total) / 10;

    /* 5x5 matrix: residual pair when both saved, else initial pair. */
    var matrix = [];
    for (var li = 0; li < 5; li++) matrix.push([0, 0, 0, 0, 0]);
    var unscored = 0;
    hazards.forEach(function (h) {
      var l = score15(h.resLikelihood), s = score15(h.resSeverity);
      if (l == null || s == null) { l = score15(h.likelihood); s = score15(h.severity); }
      if (l == null || s == null) { unscored++; return; }
      matrix[l - 1][s - 1]++;
      kpi.hazardsScored++;
      if (l * s >= 10) kpi.hazardsHigh++;
    });

    /* CAPA rows from modules. modules.js can copy these into records
       ("send actions to follow-up"); skip a module row already present
       as a record with the same text, owner and due date so nothing
       is counted twice. Risk further actions carry no saved status,
       so their status stays unknown ('—'), never invented. */
    var seen = {};
    rows.forEach(function (r) {
      seen[(r.title + '|' + r.owner + '|' + (r.due || '')).toLowerCase()] = true;
    });
    function pushModuleRow(title, owner, due, status, source) {
      title = txt(title); owner = txt(owner);
      if (!title) return;
      var key = (title + '|' + owner + '|' + (dueLabel(due) || '')).toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var ms = dueMs(due);
      var st = status;
      if (st !== 'done' && st !== 'closed' && ms != null && ms < now) st = 'overdue';
      rows.push({
        title: title, source: source, owner: owner,
        due: dueLabel(due), dueMs: ms, status: st, severity: null
      });
    }
    hazards.forEach(function (h) {
      pushModuleRow(h.action || h.hazard, h.owner, h.due, 'unknown', 'risk');
    });
    incidentActions.forEach(function (a) {
      pushModuleRow(a.action, a.owner, a.due,
        a.status === 'done' ? 'done' : 'open', 'incident');
    });

    var rank = { overdue: 0, open: 1, progress: 1, unknown: 1, done: 2, closed: 2 };
    rows.sort(function (a, b) {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      var ad = a.dueMs == null ? Infinity : a.dueMs;
      var bd = b.dueMs == null ? Infinity : b.dueMs;
      if (ad !== bd) return ad - bd;
      return a.title < b.title ? -1 : a.title > b.title ? 1 : 0;
    });

    var bars = Object.keys(byCategory).map(function (k) { return byCategory[k]; })
      .sort(function (a, b) { return b.n - a.n || (a.ar < b.ar ? -1 : 1); });
    if (bars.length > BAR_LIMIT) {
      var rest = bars.slice(BAR_LIMIT - 1);
      bars = bars.slice(0, BAR_LIMIT - 1);
      bars.push({
        ar: null, en: null, other: true,
        n: rest.reduce(function (sum, b) { return sum + b.n; }, 0)
      });
    }

    return {
      kpi: kpi, matrix: matrix, unscored: unscored, bars: bars,
      rows: rows, rowsShown: rows.slice(0, TABLE_LIMIT),
      rowsMore: Math.max(0, rows.length - TABLE_LIMIT),
      isEmpty: !recs.length && !hazards.length && !rows.length
    };
  }

  function pct(v) { return v == null ? '—' : (v % 1 ? v.toFixed(1) : String(v)) + '%'; }

  function renderHTML(agg, lang, updatedLabel) {
    var t = L[lang === 'en' ? 'en' : 'ar'];
    var en = lang === 'en';
    var k = agg.kpi;
    var h = '';

    h += '<div class="hse-dash-head"><h2>' + esc(t.title) + '</h2>' +
      '<span class="hse-dash-src">' + esc(t.source) +
      (updatedLabel ? ' · ' + esc(t.updated) + ' ' + esc(updatedLabel) : '') +
      '</span></div>';
    if (agg.isEmpty) h += '<p class="hse-dash-empty-all">' + esc(t.emptyAll) + '</p>';

    var cards = [
      [t.total, k.total, '', ''],
      [t.open, k.open, t.openSub, ''],
      [t.overdue, k.overdue, '', ''],
      [t.closed, k.closed, t.closure + ' ' + pct(k.closurePct), ''],
      [t.highOpen, k.highOpen, '', k.highOpen ? ' alert' : ''],
      [t.hazards, k.hazardsScored,
        k.hazardsHigh + ' ' + t.hazardsSub, k.hazardsHigh ? ' warn' : '']
    ];
    h += '<div class="hse-dash-kpis">' + cards.map(function (c) {
      return '<div class="hse-dash-kpi' + c[3] + '"><div class="num">' + c[1] +
        '</div><div class="lbl">' + esc(c[0]) + '</div>' +
        (c[2] ? '<div class="sub">' + esc(c[2]) + '</div>' : '') + '</div>';
    }).join('') + '</div>';

    /* matrix + bars side by side */
    h += '<div class="hse-dash-grid"><div class="hse-dash-card"><h3>' +
      esc(t.matrix) + '</h3><p class="hse-dash-note">' + esc(t.matrixNote) + '</p>';
    h += '<table class="hse-dash-matrix" aria-label="' + esc(t.matrix) + '"><thead><tr>' +
      '<th class="axis">' + esc(t.likelihood) + ' \\ ' + esc(t.severity) + '</th>' +
      [1, 2, 3, 4, 5].map(function (s) { return '<th>' + s + '</th>'; }).join('') +
      '</tr></thead><tbody>';
    for (var l = 5; l >= 1; l--) {
      h += '<tr><th>' + l + '</th>';
      for (var s = 1; s <= 5; s++) {
        var score = l * s, n = agg.matrix[l - 1][s - 1], b = band(score);
        h += '<td class="band-' + b + '" title="' + esc(t.likelihood) + ' ' + l +
          ' × ' + esc(t.severity) + ' ' + s + ' = ' + score + ' (' + esc(t[b]) + ')">' +
          '<span class="cell-score">' + score + '</span>' +
          '<span class="cell-n">' + (n ? n : '·') + '</span></td>';
      }
      h += '</tr>';
    }
    h += '</tbody></table>';
    h += '<div class="hse-dash-legend">' +
      ['low', 'medium', 'high', 'extreme'].map(function (b) {
        return '<span><i class="band-' + b + '"></i>' + esc(t[b]) + '</span>';
      }).join('') + '</div>';
    h += '<p class="hse-dash-note">' + (k.hazardsScored
      ? k.hazardsScored + ' ' + esc(t.plotted) +
        (agg.unscored ? ' · ' + agg.unscored + ' ' + esc(t.unscored) : '')
      : esc(t.emptyMatrix)) + '</p></div>';

    h += '<div class="hse-dash-card"><h3>' + esc(t.chart) + '</h3>';
    if (!agg.bars.length) {
      h += '<p class="hse-dash-empty">' + esc(t.emptyChart) + '</p>';
    } else {
      var max = Math.max.apply(null, agg.bars.map(function (b) { return b.n; }));
      h += '<div class="hse-dash-bars" role="img" aria-label="' + esc(t.chart) + ': ' +
        esc(agg.bars.map(function (b) {
          return (b.other ? t.other : (en ? b.en : b.ar) || t.noCategory) + ' ' + b.n;
        }).join(', ')) + '">' +
        agg.bars.map(function (b) {
          var label = b.other ? t.other : ((en ? b.en : b.ar) || t.noCategory);
          var height = max ? Math.max(4, Math.round(100 * b.n / max)) : 4;
          return '<div class="hse-dash-bar"><span class="bar-n">' + b.n + '</span>' +
            '<span class="bar-col" style="height:' + height + '%"></span>' +
            '<span class="bar-lbl">' + esc(label) + '</span></div>';
        }).join('') + '</div>';
    }
    h += '</div></div>';

    /* CAPA / actions table */
    var stLabel = {
      open: t.stOpen, progress: t.stProgress, closed: t.stClosed,
      overdue: t.stOverdue, done: t.stDone, unknown: t.stUnknown
    };
    var srcLabel = { record: t.srcRecord, risk: t.srcRisk, incident: t.srcIncident };
    var sevLabel = { high: t.sevHigh, medium: t.sevMed, low: t.sevLow };
    h += '<div class="hse-dash-card"><h3>' + esc(t.table) + '</h3>';
    if (!agg.rows.length) {
      h += '<p class="hse-dash-empty">' + esc(t.emptyTable) + '</p>';
    } else {
      h += '<table class="hse-dash-table"><thead><tr><th>' + esc(t.action) +
        '</th><th>' + esc(t.from) + '</th><th>' + esc(t.owner) + '</th><th>' +
        esc(t.due) + '</th><th>' + esc(t.sev) + '</th><th>' + esc(t.status) +
        '</th></tr></thead><tbody>' +
        agg.rowsShown.map(function (r) {
          return '<tr><td class="act">' + esc(r.title || '—') + '</td><td>' +
            esc(srcLabel[r.source] || r.source) + '</td><td>' +
            esc(r.owner || t.noOwner) + '</td><td dir="ltr">' +
            esc(r.due || t.noDue) + '</td><td>' +
            (r.severity ? '<span class="pill sev-' + r.severity + '">' +
              esc(sevLabel[r.severity]) + '</span>' : '—') +
            '</td><td><span class="pill st-' + r.status + '">' +
            esc(stLabel[r.status] || r.status) + '</span></td></tr>';
        }).join('') + '</tbody></table>';
      if (agg.rowsMore) {
        h += '<p class="hse-dash-note">+ ' + agg.rowsMore + ' ' +
          esc(t.moreRows) + '</p>';
      }
    }
    h += '</div>';
    return h;
  }

  var CSS =
    '#hseyeDashboard{display:none}' +
    '@media(min-width:1024px){' +
    '#hseyeDashboard{display:block;margin:0 0 14px}' +
    '#hseyeDashboard.hse-dash-off{display:none!important}' +
    'body.pin-locked #hseyeDashboard{visibility:hidden}' +
    '.hse-dash-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:2px 0 10px}' +
    '.hse-dash-head h2{margin:0;font-size:20px;color:#0B2144}' +
    '.hse-dash-src{font-size:13px;color:#5a6b7f;font-weight:700}' +
    '.hse-dash-empty-all{background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12;' +
    'border-radius:12px;padding:12px 14px;font-size:14.5px;line-height:1.8;margin:0 0 12px}' +
    '.hse-dash-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}' +
    '@media(min-width:1280px){.hse-dash-kpis{grid-template-columns:repeat(6,1fr)}}' +
    '.hse-dash-kpi{background:#f0f7f3;border:1px solid #d9e7e1;border-top:4px solid #15803d;' +
    'border-radius:12px;padding:12px 10px;text-align:center}' +
    '.hse-dash-kpi.alert{border-top-color:#b42318;background:#fdf2f1}' +
    '.hse-dash-kpi.warn{border-top-color:#f97316;background:#fff7ed}' +
    '.hse-dash-kpi .num{font-size:30px;font-weight:900;line-height:1.15;color:#0B2144}' +
    '.hse-dash-kpi.alert .num{color:#b42318}' +
    '.hse-dash-kpi .lbl{font-size:13.5px;font-weight:800;color:#0f2d5b;line-height:1.5}' +
    '.hse-dash-kpi .sub{font-size:12.5px;color:#5a6b7f;font-weight:700;line-height:1.5}' +
    '.hse-dash-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}' +
    '.hse-dash-card{background:#fff;border:1px solid #d9e7e1;border-radius:14px;' +
    'padding:14px 16px;box-shadow:0 1px 2px rgba(10,30,66,.05),0 4px 14px rgba(10,30,66,.06)}' +
    '.hse-dash-card h3{margin:0 0 4px;font-size:16px;color:#0B2144}' +
    '.hse-dash-note{font-size:13px;color:#5a6b7f;line-height:1.7;margin:6px 0 0}' +
    '.hse-dash-empty{font-size:14.5px;color:#5a6b7f;line-height:1.8;margin:10px 0}' +
    '.hse-dash-matrix{border-collapse:separate;border-spacing:3px;width:100%;table-layout:fixed}' +
    '.hse-dash-matrix th{font-size:13px;color:#5a6b7f;font-weight:800;padding:2px}' +
    '.hse-dash-matrix th.axis{font-size:11.5px;line-height:1.4}' +
    '.hse-dash-matrix td{position:relative;height:52px;border-radius:8px;text-align:center;vertical-align:middle}' +
    '.hse-dash-matrix .cell-score{position:absolute;top:3px;inset-inline-start:6px;font-size:11px;font-weight:700;opacity:.65}' +
    '.hse-dash-matrix .cell-n{font-size:20px;font-weight:900}' +
    '.band-low{background:#bbf7d0;color:#14532d}.band-medium{background:#fde68a;color:#713f12}' +
    '.band-high{background:#fdba74;color:#7c2d12}.band-extreme{background:#fca5a5;color:#7f1d1d}' +
    '.hse-dash-legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:13px;font-weight:700;color:#0f2d5b}' +
    '.hse-dash-legend i{display:inline-block;width:14px;height:14px;border-radius:4px;margin-inline-end:5px;vertical-align:-2px}' +
    '.hse-dash-bars{display:flex;align-items:flex-end;gap:10px;height:280px;padding-top:8px}' +
    '.hse-dash-bar{flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column;' +
    'align-items:center;justify-content:flex-end;gap:5px}' +
    '.hse-dash-bar .bar-n{font-size:15px;font-weight:900;color:#0B2144}' +
    '.hse-dash-bar .bar-col{width:min(52px,80%);min-height:6px;border-radius:7px 7px 0 0;' +
    'background:linear-gradient(180deg,#fb923c,#f97316)}' +
    '.hse-dash-bar .bar-lbl{font-size:12.5px;font-weight:700;color:#5a6b7f;line-height:1.45;' +
    'text-align:center;overflow-wrap:anywhere;min-height:36px}' +
    '.hse-dash-table{width:100%;border-collapse:collapse;font-size:14px}' +
    '.hse-dash-table th{text-align:start;color:#5a6b7f;font-size:13px;font-weight:800;' +
    'border-bottom:2px solid #d9e7e1;padding:7px 8px;white-space:nowrap}' +
    '.hse-dash-table td{border-bottom:1px solid #e7f0ea;padding:8px;vertical-align:top;color:#0f2d5b}' +
    '.hse-dash-table td.act{font-weight:700;overflow-wrap:anywhere}' +
    '.hse-dash-table .pill{display:inline-block;border-radius:99px;padding:1px 10px;' +
    'font-size:12.5px;font-weight:800;white-space:nowrap}' +
    '.pill.st-overdue{background:#e8eef2;color:#33475b}.pill.sev-high{background:#fdeceb;color:#b42318}' +
    '.pill.st-open,.pill.sev-medium{background:#fef3c7;color:#92580a}' +
    '.pill.st-progress{background:#ffedd5;color:#c2410c}' +
    '.pill.st-closed,.pill.st-done,.pill.sev-low{background:#e4f4ed;color:#15803d}' +
    '.pill.st-unknown{background:#e8eef2;color:#5a6b7f}' +
    '}' +
    '@media print{#hseyeDashboard{display:none!important}}';

  /* ---------- browser mounting (not run under node) ---------- */
  function mount() {
    if (typeof document === 'undefined' || typeof localStorage === 'undefined') return;
    var rootEl = null, lastSig = null, tries = 0;

    function lang() {
      try { return localStorage.getItem(LS_LANG) === 'en' ? 'en' : 'ar'; }
      catch (e) { return 'ar'; }
    }
    function raw(key) {
      try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
    }
    function parse(s) { try { return JSON.parse(s || '{}'); } catch (e) { return {}; } }
    /* Show on the overview home page only; short-pages sub-pages of
       overview (#/overview/1, /2, ...) keep their own single card. */
    function routeVisible() {
      var m = /^#\/([a-z]+)(?:\/(\d+))?/.exec(location.hash || '');
      if (!m) return true;
      return m[1] === 'overview'; /* short-pages shows it only on the last home page with alerts/account */
    }
    function render(force) {
      if (!rootEl) return;
      rootEl.classList.toggle('hse-dash-off', !routeVisible());
      var sig = raw(LS_RECORDS) + '\n' + raw(LS_MODULES) + '\n' + lang();
      if (!force && sig === lastSig) return;
      lastSig = sig;
      var insp = parse(raw(LS_RECORDS));
      var agg = aggregate(arr(insp.records), parse(raw(LS_MODULES)));
      var now = new Date();
      var pad = function (n) { return String(n).padStart(2, '0'); };
      var stamp = pad(now.getHours()) + ':' + pad(now.getMinutes());
      rootEl.setAttribute('dir', lang() === 'en' ? 'ltr' : 'rtl');
      rootEl.setAttribute('aria-label', lang()==='en'?'Dashboard':'لوحة المتابعة');
      rootEl.innerHTML = renderHTML(agg, lang(), stamp);
    }
    function ensure() {
      var panel = document.querySelector('.panel[data-panel="overview"]');
      if (!panel) {
        if (++tries < 40) setTimeout(ensure, 250);
        return;
      }
      rootEl = document.getElementById('hseyeDashboard');
      if (!rootEl) {
        var style = document.createElement('style');
        style.id = 'hseyeDashboardStyle';
        style.textContent = CSS;
        document.head.appendChild(style);
        /* A plain <section>, not .card: short-pages.js turns direct
           .card children of overview into separate short pages, which
           would hide the dashboard from the home page. */
        rootEl = document.createElement('section');
        rootEl.id = 'hseyeDashboard';
        rootEl.className = 'no-print';
        rootEl.setAttribute('aria-label', lang()==='en'?'Dashboard':'لوحة المتابعة');
        panel.insertBefore(rootEl, panel.firstChild);
      } else if (rootEl.parentNode !== panel) {
        panel.insertBefore(rootEl, panel.firstChild);
      }
      render(true);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ensure);
    } else ensure();

    /* Update on open and on change: returning to overview (hash/panel
       class), another tab writing (storage), language switch, refocus,
       and a light same-tab signature check while visible on desktop
       (same-tab localStorage writes fire no storage event). */
    window.addEventListener('hashchange', function () { render(false); });
    window.addEventListener('storage', function (e) {
      if (!e.key || e.key === LS_RECORDS || e.key === LS_MODULES || e.key === LS_LANG) {
        render(false);
      }
    });
    window.addEventListener('focus', function () { render(false); });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) render(false);
    });
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { render(false); }, 200);
    });
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () { render(false); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      var panelObs = new MutationObserver(function () { render(false); });
      var watchPanel = function () {
        var p = document.querySelector('.panel[data-panel="overview"]');
        if (p) panelObs.observe(p, { attributes: true, attributeFilter: ['class'] });
        else setTimeout(watchPanel, 300);
      };
      watchPanel();
    }
    setInterval(function () {
      if (!document.hidden && window.innerWidth >= 1024) render(false);
    }, 2000);

    api.refresh = function () { ensure(); render(true); };
  }

  var api = {
    aggregate: aggregate, renderHTML: renderHTML, band: band,
    CSS: CSS, mount: mount, refresh: function () {}
  };
  return api;
});
