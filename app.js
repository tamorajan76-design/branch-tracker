/* =====================================================================
   Branch Tracker — adidas Originals Alexandria (STADICCA)
   Single-file app logic. Data persists in Supabase (free tier).
   If Supabase is not configured yet, the app offers a browser-only
   preview mode (localStorage) — real multi-device use needs Supabase.
   ===================================================================== */

// ---------- CONFIG: fill these in after creating the Supabase project ----------
const SUPABASE_URL = "https://dcqmhrgaqehybhdzsyzd.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjcW1ocmdhcWVoeWJoZHpzeXpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTI3MTcsImV4cCI6MjExMTgyODcxN30.xG7yhSSZ0HWu5aYRCxdoDe0EfNzYAtMjk2O5MOlmRDA";
// -------------------------------------------------------------------------------

const BRANCH = "adidas Originals Alexandria — STADICCA";
const DAY_NAMES = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const SHIFT_LABEL = { morning:"صباحي", evening:"مسائي", off:"أجازة", leave:"إجازة" };
const SHIFT_TIME  = { morning:"09:00–18:00", evening:"13:00–22:00" };

// بيانات الفريق الحقيقية (تُزرع في قاعدة البيانات عند أول تشغيل إن كانت فارغة)
const SEED_EMPLOYEES = [
  { admin_no:"30710", name:"Tamer Amin",     role:"manager",   day_off:"الأربعاء" },
  { admin_no:"31930", name:"Ahmed Emad",     role:"deputy",    day_off:"الاثنين" },
  { admin_no:"36666", name:"Moatasem Saif",  role:"supervisor",day_off:"السبت"   },
  { admin_no:"38449", name:"Esraa Ahmed",    role:"sales",     day_off:"الأحد"   },
  { admin_no:"31768", name:"Sherif Mostafa", role:"sales",     day_off:"الثلاثاء"},
];
const ROLE_LABEL = { manager:"مدير الفرع", deputy:"نائب المدير", supervisor:"مشرف", sales:"بائع" };

// ترتيب الموظفين كما في ملف WEEKLY_STAFFING_PLAN.XLSX (المدير أولاً، ثم النائب، ثم المشرف، ثم البائعتان)
const EMP_ORDER = ["30710","31930","36666","38449","31768"];
const empRank = e => { const i = EMP_ORDER.indexOf(String(e.admin_no)); return i === -1 ? 999 : i; };
const sortEmployees = list => [...list].sort((a,b) => empRank(a) - empRank(b) || String(a.admin_no).localeCompare(String(b.admin_no)));

// بيانات الشيفتات من ملف WEEKLY_STAFFING_PLAN.XLSX (الأسابيع 14 نوفمبر – 11 ديسمبر 2026)
// النص كما هو مكتوب في الملف حرفياً — بدون تحويل أو تخمين. محمد جابر (31807) مستبعد نهائياً (نُقل لفرع آخر).
const FILE_SHIFTS = {};
FILE_SHIFTS["2026-11-14"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "OFF", "38449": "9:00 TO 6:00", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-11-15"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "01:00 TO 10:00", "38449": "OFF", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-11-16"] = { "30710": "01:00 TO 10:00", "31930": "OFF", "36666": "9:00 TO 6:00", "38449": "01:00 TO 10:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-11-17"] = { "30710": "9:00 TO 6:00", "31930": "01:00 TO 10:01", "36666": "9:00 TO 5:00", "38449": "01:00 TO 10:00", "31768": "OFF" };
FILE_SHIFTS["2026-11-18"] = { "30710": "OFF", "31930": "01:00 TO 10:01", "36666": "01:00 TO 10:00", "38449": "9:00 TO 6:00", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-11-19"] = { "30710": "02:00 TO 11:00", "31930": "9:00 TO 6:00", "36666": "9:00 TO 6:00", "38449": "02:00 TO 11:00", "31768": "02:00 TO 11:00" };
FILE_SHIFTS["2026-11-20"] = { "30710": "02:00 TO 11:00", "31930": "9:00 TO 6:00", "36666": "02:00 TO 11:00", "38449": "02:00 TO 11:00", "31768": "02:00 TO 11:00" };
FILE_SHIFTS["2026-11-21"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "OFF", "38449": "01:00 TO 10:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-11-22"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "01:00 TO 10:00", "38449": "9:00 TO 6:00", "31768": "OFF" };
FILE_SHIFTS["2026-11-23"] = { "30710": "9:00 TO 6:00", "31930": "OFF", "36666": "01:00 TO 10:00", "38449": "9:00 TO 6:00", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-11-24"] = { "30710": "9:00 TO 6:00", "31930": "01:00 TO 10:00", "36666": "9:00 TO 6:00", "38449": "OFF", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-11-25"] = { "30710": "OFF", "31930": "01:00 TO 10:00", "36666": "9:00 TO 6:00", "38449": "01:00 TO 10:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-11-26"] = { "30710": "4:00 TO 1:00", "31930": "9:00 TO 7:00", "36666": "9:00 TO 7:00", "38449": "02:00 TO 12:00", "31768": "3:00 TO 1:00" };
FILE_SHIFTS["2026-11-27"] = { "30710": "4:00 TO 1:00", "31930": "9:00 TO 6:00", "36666": "4:00 TO 1:00", "38449": "03:00 TO 12:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-11-28"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "OFF", "38449": "01:00 TO 10:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-11-29"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "01:00 TO 10:00", "38449": "9:00 TO 6:00", "31768": "OFF" };
FILE_SHIFTS["2026-11-30"] = { "30710": "01:00 TO 10:00", "31930": "OFF", "36666": "9:00 TO 6:00", "38449": "9:00 TO 6:00", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-12-01"] = { "30710": "9:00 TO 6:00", "31930": "01:00 TO 10:00", "36666": "9:00 TO 6:00", "38449": "OFF", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-12-02"] = { "30710": "OFF", "31930": "01:00 TO 10:00", "36666": "9:00 TO 6:00", "38449": "01:00 TO 10:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-12-03"] = { "30710": "02:00 TO 11:00", "31930": "9:00 TO 6:00", "36666": "02:00 TO 11:00", "38449": "9:00 TO 6:00", "31768": "02:00 TO 11:00" };
FILE_SHIFTS["2026-12-04"] = { "30710": "02:00 TO 11:00", "31930": "9:00 TO 6:00", "36666": "02:00 TO 11:00", "38449": "9:00 TO 6:00", "31768": "02:00 TO 11:00" };
FILE_SHIFTS["2026-12-05"] = { "30710": "9:00 TO 6:00", "31930": "OFF", "36666": "01:00 TO 10:00", "38449": "01:00 TO 10:00", "31768": "9:00 TO 6:00" };
FILE_SHIFTS["2026-12-06"] = { "30710": "OFF", "31930": "01:00 TO 10:00", "36666": "9:00 TO 6:00", "38449": "01:00 TO 10:00", "31768": "OFF" };
FILE_SHIFTS["2026-12-07"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "OFF", "38449": "9:00 TO 6:00", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-12-08"] = { "30710": "01:00 TO 10:00", "31930": "9:00 TO 6:00", "36666": "AL", "38449": "9:00 TO 6:00", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-12-09"] = { "30710": "9:00 TO 6:00", "31930": "01:00 TO 10:00", "36666": "AL", "38449": "OFF", "31768": "01:00 TO 10:00" };
FILE_SHIFTS["2026-12-10"] = { "30710": "02:00 TO 11:00", "31930": "9:00 TO 6:00", "36666": "AL", "38449": "9:00 TO 6:00", "31768": "02:00 TO 11:00" };
FILE_SHIFTS["2026-12-11"] = { "30710": "02:00 TO 11:00", "31930": "9:00 TO 6:00", "36666": "AL", "38449": "9:00 TO 6:00", "31768": "02:00 TO 11:00" };

// نص الشيفت من ملف الخطة الأسبوعية لتاريخ وموظف معينين (null إن لم يكن التاريخ داخل أسابيع الملف)
// الخطة المرفوعة من ملف إكسل (UPLOADED_SHIFTS) تتفوق على المضمّنة لنفس التاريخ والموظف،
// والمضمّنة (FILE_SHIFTS) تبقى بديلاً للتواريخ غير المشمولة بخطة مرفوعة.
let UPLOADED_SHIFTS = {};      // { "2026-12-12": { "30710": "9:00 TO 6:00", ... } }
let UPLOADED_PLAN_META = null; // { uploadedAt, fileName, weeks: ["2026-12-12", ...] }
let shiftPlanLoaded = false;    // هل قُرئت الخطة المرفوعة من قاعدة البيانات بعد؟
const fileShift = (adminNo, date) => {
  const up = (UPLOADED_SHIFTS[date] || {})[String(adminNo)];
  if(up) return up;
  return (FILE_SHIFTS[date] || {})[String(adminNo)] || null;
};
// تحميل الخطة المرفوعة المحفوظة (صف shift_plan في جدول settings) — مرة واحدة لكل تحميل صفحة
async function loadShiftPlan(){
  if(shiftPlanLoaded) return;
  shiftPlanLoaded = true;
  try{
    const raw = await db.setting("shift_plan", "");
    if(raw){
      const p = JSON.parse(raw);
      if(p && p.shifts){
        UPLOADED_SHIFTS = p.shifts || {};
        UPLOADED_PLAN_META = { uploadedAt: p.uploadedAt || null, fileName: p.fileName || null, weeks: p.weeks || [] };
      }
    }
  }catch(e){ /* تجاهل — تبقى الخطة المضمّنة */ }
}

// ---------- قراءة ملف خطة الشيفتات الأسبوعية (XLSX) ----------
// صيغة الملف: كتل أسابيع متتالية في نفس الورقة — صف تواريخ (7 تواريخ سبت→جمعة)،
// ثم صفوف موظفين (الاسم | الرقم الإداري | المنصب | شيفت السبت ... شيفت الجمعة)،
// ثم صفوف ملخص MORNING/NIGHT/Full/OFF/TOTAL. تُتجاهل صفوف الموظفين غير الموجودين في التطبيق.
function planCellToISO(v){
  if(v == null || v === "") return null;
  // فحص نوع التاريخ عبر Object.prototype.toString لا instanceof حتى يعمل
  // مع كائنات Date من أي سياق (مثلاً من مكتبة SheetJS) — instanceof يفشل عبر العوالم.
  if(Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v.getTime())) return v.getFullYear() + "-" + String(v.getMonth()+1).padStart(2,"0") + "-" + String(v.getDate()).padStart(2,"0");
  if(typeof v === "number" && v > 20000 && v < 80000){
    // رقم تسلسلي لإكسل (أيام منذ 1899-12-30)
    const ms = Math.round((v - 25569) * 86400 * 1000);
    const d = new Date(ms);
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth()+1).padStart(2,"0") + "-" + String(d.getUTCDate()).padStart(2,"0");
  }
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m) return m[1] + "-" + m[2].padStart(2,"0") + "-" + m[3].padStart(2,"0");
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if(m) return m[3] + "-" + m[2].padStart(2,"0") + "-" + m[1].padStart(2,"0");
  return null;
}
const SUMMARY_ROW_RE = /^(MORNING|NIGHT|FULL|OFF|TOTAL)\b/i;
function parseShiftPlanRows(rows, knownAdminNos){
  // rows: مصفوفة صفوف (كل صف مصفوفة خلايا) من أول ورقة في الملف.
  // تعيد { shifts, weeks, employeesFound, skippedEmployees, days }.
  const known = new Set((knownAdminNos || []).map(String));
  const shifts = {};
  const weekStarts = new Set();
  let skippedEmployees = 0;
  const employeesSeen = new Set();
  const isWeekRow = r => {
    const dates = [];
    for(let c = 0; c < r.length && dates.length < 7; c++){
      const iso = planCellToISO(r[c]);
      if(iso) dates.push(iso);
    }
    return dates.length === 7 && dates.every((d, idx) => idx === 0 || d === addDays(dates[0], idx)) ? dates : null;
  };
  let i = 0;
  while(i < rows.length){
    const dates = isWeekRow(rows[i] || []);
    if(!dates){ i++; continue; }
    weekStarts.add(dates[0]);
    i++;
    // صفوف الموظفين حتى صف فارغ أو صف ملخص أو صف تواريخ جديد
    while(i < rows.length){
      const r = rows[i] || [];
      if(!r.some(c => String(c ?? "").trim() !== "")) break; // صف فارغ
      if(SUMMARY_ROW_RE.test(String(r[0] ?? "").trim())) break;
      if(isWeekRow(r)) break;
      const adminNo = String(r[1] ?? "").trim();
      if(!adminNo){ i++; continue; }
      if(!known.has(adminNo)){ skippedEmployees++; i++; continue; }
      employeesSeen.add(adminNo);
      for(let k = 0; k < 7; k++){
        const txt = String(r[3 + k] ?? "").trim();
        if(!txt) continue;
        (shifts[dates[k]] = shifts[dates[k]] || {})[adminNo] = txt;
      }
      i++;
    }
  }
  return { shifts, weeks: [...weekStarts].sort(), employeesFound: employeesSeen.size,
           skippedEmployees, days: Object.keys(shifts).length };
}
// شارة عرض نص الشيفت من الملف: OFF رمادي، AL إجازة سنوية، وقت الشيفت أزرق
function fileShiftBadge(txt){
  if(txt === "OFF") return '<span class="badge b-gray">OFF — أجازة</span>';
  if(txt === "AL") return '<span class="badge b-ret">AL — إجازة سنوية</span>';
  return `<span class="badge b-info" dir="ltr">${esc(txt)}</span>`;
}

// ============================== STORE LAYER =================================
let MODE = "setup";           // 'supabase' | 'local' | 'setup'
let sb = null;                // Supabase client

const LS_KEY = "bt_data_v1";
function lsLoad(){
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || null; } catch(e){ return null; }
}
function lsSave(data){ localStorage.setItem(LS_KEY, JSON.stringify(data)); }
function lsInit(){
  let d = lsLoad();
  if(!d){
    d = { employees:[], tasks:[], daily_checks:[], shifts:[],
          sales_days:[], leaves:[], settings:[] };
    lsSave(d);
  }
  return d;
}
const uid = () => "id_" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);

const db = {
  async all(table, filters){
    if(MODE === "supabase"){
      let q = sb.from(table).select("*");
      if(filters) for(const k in filters) q = q.eq(k, filters[k]);
      const { data, error } = await q;
      if(error) throw error;
      return data || [];
    }
    const d = lsInit();
    let rows = d[table] || [];
    if(filters) rows = rows.filter(r => Object.keys(filters).every(k => String(r[k]) === String(filters[k])));
    return rows;
  },
  async insert(table, row){
    if(MODE === "supabase"){
      const { data, error } = await sb.from(table).insert(row).select().single();
      if(error) throw error;
      return data;
    }
    const d = lsInit();
    const r = { id: uid(), created_at: new Date().toISOString(), ...row };
    d[table].push(r); lsSave(d);
    return r;
  },
  async update(table, id, patch){
    if(MODE === "supabase"){
      const { data, error } = await sb.from(table).update(patch).eq("id", id).select().single();
      if(error) throw error;
      return data;
    }
    const d = lsInit();
    const r = (d[table] || []).find(x => x.id === id);
    if(r){ Object.assign(r, patch); lsSave(d); }
    return r;
  },
  async remove(table, id){
    if(MODE === "supabase"){
      const { error } = await sb.from(table).delete().eq("id", id);
      if(error) throw error;
    } else {
      const d = lsInit();
      d[table] = (d[table] || []).filter(x => x.id !== id); lsSave(d);
    }
  },
  // upsert by a set of conflict columns (used for shifts + daily_checks)
  async upsert(table, row, conflictCols){
    if(MODE === "supabase"){
      const { data, error } = await sb.from(table)
        .upsert(row, { onConflict: conflictCols.join(",") }).select().single();
      if(error) throw error;
      return data;
    }
    const d = lsInit();
    const rows = d[table] || [];
    const i = rows.findIndex(x => conflictCols.every(c => String(x[c]) === String(row[c])));
    if(i >= 0){ Object.assign(rows[i], row); lsSave(d); return rows[i]; }
    const r = { id: uid(), created_at: new Date().toISOString(), ...row };
    rows.push(r); lsSave(d); return r;
  },
  async setting(key, fallback){
    const rows = await this.all("settings", { setting_key: key });
    if(rows.length) return rows[0].value;
    return fallback;
  },
  async setSetting(key, value){
    // جدول settings مفتاحه الأساسي setting_key وليس فيه عمود id —
    // لذلك التحديث لا يتم عبر db.update (الذي يطابق بـ id) بل بـ upsert على setting_key،
    // وإلا فشل حفظ أي هدف/خطة موجودة أصلاً بصمت (كان هذا سبب تعطل تعديل التارجت).
    return this.upsert("settings", { setting_key: key, value: String(value) }, ["setting_key"]);
  },
  async removeWhere(table, filters){
    // حذف بلا عمود id (مثل جدول settings الذي مفتاحه setting_key)
    if(MODE === "supabase"){
      let q = sb.from(table).delete();
      for(const k in filters) q = q.eq(k, filters[k]);
      const { error } = await q;
      if(error) throw error;
    } else {
      const d = lsInit();
      d[table] = (d[table] || []).filter(r => !Object.keys(filters).every(k => String(r[k]) === String(filters[k])));
      lsSave(d);
    }
  }
};

// ============================== HELPERS =====================================
const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// تواريخ آمنة للمنطقة الزمنية: كل الحسابات على UTC.
// (النسخة السابقة كانت تخلط التوقيت المحلي مع toISOString() فكانت addDays تعيد نفس اليوم
//  في توقيت القاهرة UTC+2 — فتتجمد حلقات التقارير ويبدأ الأسبوع من الجمعة بدل السبت)
const parseDay = s => { const [y,m,d] = String(s).split("-").map(Number); return new Date(Date.UTC(y, (m || 1) - 1, d || 1)); };
const dayStr = x => x.toISOString().slice(0,10);
const todayStr = (d) => { if(d) return dayStr(parseDay(d)); const n = new Date(); return n.getFullYear() + "-" + String(n.getMonth()+1).padStart(2,"0") + "-" + String(n.getDate()).padStart(2,"0"); };
const fmtDate = s => { if(!s) return "—"; const d = parseDay(s); return DAY_NAMES[d.getUTCDay()] + " " + d.getUTCDate() + "/" + (d.getUTCMonth()+1); };
const fmtMoney = n => Number(n || 0).toLocaleString("en-US");
const monthKey = d => (d || todayStr()).slice(0,7);
const MONTH_NAMES_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const fmtMonth = mk => { const [y,m] = String(mk).split("-"); return (MONTH_NAMES_AR[Number(m)-1] || "") + " " + y; };
// أسابيع الملف من السبت إلى الجمعة — بداية الأسبوع = السبت
const weekStart = d => { const x = parseDay(d || todayStr()); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 1) % 7)); return dayStr(x); };
const addDays = (s, n) => { const x = parseDay(s); x.setUTCDate(x.getUTCDate() + n); return dayStr(x); };

async function sha256hex(str){
  try{
    if(window.crypto && crypto.subtle){
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,"0")).join("");
    }
  }catch(e){}
  // fallback ضعيف — يعمل فقط عند فتح الملف مباشرة بدون https
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for(let i=0;i<str.length;i++){ const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  return "fb_" + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
}
const hashPassword = (adminNo, pw) => sha256hex(adminNo + ":" + pw);

function downloadCSV(filename, rows){
  const head = rows[0] || [];
  const csv = "\uFEFF" + rows.map(r => r.map(c => '"' + String(c ?? "").replace(/"/g,'""') + '"').join(",")).join("\n");
  const blob = new Blob([csv], { type:"text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function showMsg(el, text, kind){
  el.innerHTML = text ? `<div class="${kind || "note"}">${esc(text)}</div>` : "";
}
function compressPhoto(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 800, scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================== AUTH ========================================
let currentUser = null;
let pendingFirstLogin = null; // employee row awaiting password setup

function showView(id){
  ["view-setup","view-login","view-app"].forEach(v => $("#" + v).classList.toggle("hidden", v !== id));
  $("#userbar").classList.toggle("hidden", id !== "view-app");
}
function setSession(emp){
  currentUser = emp;
  sessionStorage.setItem("bt_session", emp.id);
  $("#whoami").textContent = emp.name + " • " + ROLE_LABEL[emp.role] + " • " + emp.admin_no;
  enterApp();
}
function enterApp(){
  showView("view-app");
  const isMgr = currentUser.role === "manager";
  $("#mgr-view").classList.toggle("hidden", !isMgr);
  $("#emp-view").classList.toggle("hidden", isMgr);
  renderCurrent();
}
async function restoreSession(){
  const id = sessionStorage.getItem("bt_session");
  if(!id) return false;
  const rows = await db.all("employees", { id });
  // استخدم setSession (لا تعييناً مباشراً لـ currentUser) حتى يُملأ الشريط العلوي
  // بالاسم والدور ويمر الدخول المستعاد بنفس مسار الدخول اليدوي تماماً —
  // وإلا بقي #whoami فارغاً، ولو تغيّر منطق الدخول لاحقاً فقد يُعامل المدير بلا دور.
  if(rows.length){ setSession(rows[0]); return true; }
  sessionStorage.removeItem("bt_session");
  return false;
}
function doLogout(){
  currentUser = null;
  sessionStorage.removeItem("bt_session");
  showView("view-login");
}

// ============================== SEED ========================================
async function ensureSeed(){
  const emps = await db.all("employees");
  if(emps.length === 0){
    for(const e of SEED_EMPLOYEES){
      try { await db.upsert("employees", { ...e, password_hash: null }, ["admin_no"]); }
      catch(err){ await db.insert("employees", { ...e, password_hash: null }); }
    }
  }
  // ملاحظة: لا يُزرع أي تارجت افتراضي — التارجت يضيفه المدير ويعدّله ويمسحه بنفسه من الصفحة.
}

// ============================== TABS ========================================
function bindTabs(containerId, onSwitch){
  const box = $("#" + containerId);
  box.addEventListener("click", e => {
    const b = e.target.closest(".tab"); if(!b) return;
    box.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    b.classList.add("active");
    const view = b.closest("#emp-view, #mgr-view");
    view.querySelectorAll(".tabpanel").forEach(p => p.classList.add("hidden"));
    $("#" + b.dataset.tab).classList.remove("hidden");
    if(onSwitch) onSwitch(b.dataset.tab);
  });
}
function activeTab(viewId){
  const el = $("#" + viewId + " .tab.active");
  return el ? el.dataset.tab : null;
}
async function renderCurrent(){
  if(!currentUser) return;
  if(currentUser.role === "manager"){
    const t = activeTab("mgr-view") || "mgr-dash";
    ({ "mgr-dash": renderMgrDash, "mgr-assign": renderAssign, "mgr-shifts": renderShifts,
       "mgr-sales": renderSales, "mgr-team": renderTeam,
       "mgr-reports": renderReports })[t]?.();
  } else {
    const t = activeTab("emp-view") || "emp-tasks";
    ({ "emp-tasks": renderEmpToday, "emp-assigned": renderEmpAssigned,
       "emp-schedule": renderEmpSchedule, "emp-evals": renderEmpEvals })[t]?.();
  }
}

// ============================== SHARED QUERIES ==============================
async function getEmployees(){ return sortEmployees(await db.all("employees")); }
async function getTasksFor(empId, date){
  const all = await db.all("tasks", { employee_id: empId });
  return all.filter(t => t.is_recurring || t.due_date === date || (t.due_date && t.due_date < date));
}
async function getCheck(taskId, empId, date){
  const rows = await db.all("daily_checks", { task_id: taskId, employee_id: empId, check_date: date });
  return rows[0] || null;
}
async function empStats(emp, from, to){
  const tasks = await db.all("tasks", { employee_id: emp.id });
  const checks = (await db.all("daily_checks", { employee_id: emp.id }))
    .filter(c => c.check_date >= from && c.check_date <= to);
  const recurring = tasks.filter(t => t.is_recurring).length;
  const oneOff = tasks.filter(t => !t.is_recurring && t.due_date >= from && t.due_date <= to).length;
  let workDays = 0;
  const leaves = await db.all("leaves", { employee_id: emp.id });
  const leaveSet = new Set(leaves.map(l => l.leave_date));
  // حارس: حد أقصى 366 يوماً حتى لا تتجمد الصفحة لو جاءت فترة غير صالحة
  for(let d = from, guard = 0; d <= to && guard <= 366; d = addDays(d, 1), guard++){
    const dn = DAY_NAMES[parseDay(d).getUTCDay()];
    if(dn !== emp.day_off && !leaveSet.has(d)) workDays++;
  }
  const expected = oneOff + recurring * workDays;
  const approved = checks.filter(c => c.status === "approved").length;
  const submitted = checks.filter(c => c.status === "submitted").length;
  const rated = checks.filter(c => c.status === "approved" && c.quality_rating);
  const avgQ = rated.length ? (rated.reduce((s,c) => s + c.quality_rating, 0) / rated.length) : null;
  return { expected, approved, submitted, avgQ, checks: checks.length };
}

// ============================== EMPLOYEE VIEW ===============================
function taskCard(t, check, opts){
  const isMgr = !!opts?.manager;
  const due = t.is_recurring ? "مهمة يومية متكررة" : ("التنفيذ: " + fmtDate(t.due_date) + (t.due_time ? " • " + t.due_time : ""));
  const prio = t.priority === "high" ? '<span class="badge b-high">مهمة</span>'
             : t.priority === "low" ? '<span class="badge b-low">عادية</span>'
             : '<span class="badge b-med">متوسطة</span>';
  const overdue = !t.is_recurring && t.due_date && t.due_date < todayStr() && (!check || check.status !== "approved");
  let statusHtml = "";
  if(!check) statusHtml = overdue ? '<span class="badge b-ret">متأخرة</span>' : '<span class="badge b-gray">لم تُنفذ بعد</span>';
  else if(check.status === "submitted") statusHtml = '<span class="badge b-wait">بانتظار المراجعة</span>';
  else if(check.status === "approved") statusHtml = '<span class="badge b-done">معتمدة ✓</span>' + (check.quality_rating ? ` <span class="stars">${"★".repeat(check.quality_rating)}${"☆".repeat(5-check.quality_rating)}</span>` : "");
  else if(check.status === "returned") statusHtml = '<span class="badge b-ret">أُرجعت — راجع ملاحظة المدير</span>';

  let acts = "";
  if(!isMgr && (!check || check.status === "returned")){
    acts = `<div class="acts">
      ${t.requires_photo ? `<label style="flex:1;min-width:160px">صورة الإثبات (مطلوبة)<input type="file" accept="image/*" data-photo-for="${t.id}"></label>` : ""}
      <button class="btn small" data-submit-task="${t.id}">${check ? "إعادة التنفيذ" : "تنفيذ المهمة"}</button>
    </div>`;
  }
  const note = (check && check.status === "returned" && check.manager_note)
    ? `<div class="note" style="margin-top:8px">ملاحظة المدير: ${esc(check.manager_note)}</div>` : "";
  const photo = (check && check.photo_url)
    ? `<img class="photo" src="${check.photo_url}" alt="صورة الإثبات">` : "";
  return `<div class="task" data-task="${t.id}">
    <div class="t">${esc(t.title)} ${prio} ${t.requires_photo ? '<span class="badge b-info">صورة إثبات</span>' : ""}</div>
    <div class="m">${due}${t.details ? " — " + esc(t.details) : ""}</div>
    <div style="margin-top:6px">${statusHtml}</div>
    ${note}${photo}${acts}
  </div>`;
}

async function renderEmpToday(){
  const today = todayStr();
  $("#emp-tasks-date").textContent = fmtDate(today) + " • " + BRANCH;
  const tasks = await getTasksFor(currentUser.id, today);
  const box = $("#emp-today-list");
  if(!tasks.length){ box.innerHTML = `<div class="note">لا توجد مهام لك اليوم بعد. سيظهر هنا ما يوزعه عليك المدير.</div>`; return; }
  let html = "";
  for(const t of tasks){
    const date = t.is_recurring ? today : t.due_date;
    const check = await getCheck(t.id, currentUser.id, date);
    html += taskCard(t, check, {});
  }
  box.innerHTML = html;
}

async function renderEmpAssigned(){
  const tasks = (await db.all("tasks", { employee_id: currentUser.id }))
    .sort((a,b) => (b.due_date || "9999").localeCompare(a.due_date || "9999"));
  const box = $("#emp-assigned-list");
  if(!tasks.length){ box.innerHTML = `<div class="note">لا توجد مهام موزعة عليك بعد.</div>`; return; }
  let html = "";
  for(const t of tasks){
    const date = t.is_recurring ? todayStr() : t.due_date;
    const check = t.is_recurring ? await getCheck(t.id, currentUser.id, todayStr())
                                  : await getCheck(t.id, currentUser.id, t.due_date);
    html += taskCard(t, check, {});
  }
  box.innerHTML = html;
}

async function renderEmpSchedule(){
  await loadShiftPlan();
  const ws = weekStart();
  const table = $("#emp-schedule-table");
  const shifts = await ensureWeekShifts(ws);
  const mine = shifts.filter(s => s.employee_id === currentUser.id);
  let html = "<tr><th>اليوم</th><th>الشيفت</th><th>الوقت</th></tr>";
  for(let i = 0; i < 7; i++){
    const d = addDays(ws, i);
    const pd = parseDay(d);
    const dn = DAY_NAMES[pd.getUTCDay()];
    const dayCell = `${dn} ${pd.getUTCDate()}/${pd.getUTCMonth()+1}`;
    const f = fileShift(currentUser.admin_no, d);
    if(f){
      html += `<tr><td>${dayCell}</td><td>${fileShiftBadge(f)}</td><td>من ملف الخطة</td></tr>`;
      continue;
    }
    const s = mine.find(x => x.shift_date === d);
    const type = s ? s.shift_type : "morning";
    html += `<tr><td>${dayCell}</td>
      <td>${SHIFT_LABEL[type] || type}</td><td>${SHIFT_TIME[type] || "—"}</td></tr>`;
  }
  table.innerHTML = html;
}

async function renderEmpEvals(){
  const from = monthKey() + "-01";
  const to = todayStr();
  const st = await empStats(currentUser, from, to);
  const sales = (await db.all("sales_days", { employee_id: currentUser.id }))
    .filter(s => s.sale_date >= from && s.sale_date <= to);
  const net = sales.reduce((s,x) => s + Number(x.net_amount || 0), 0);
  $("#emp-eval-kpis").innerHTML = `
    <div class="kpi"><div class="n">${st.expected ? Math.round(st.approved / st.expected * 100) : 0}%</div><div class="l">إنجاز هذا الشهر</div></div>
    <div class="kpi"><div class="n">${st.approved}/${st.expected}</div><div class="l">مهام معتمدة</div></div>
    <div class="kpi"><div class="n">${st.avgQ ? st.avgQ.toFixed(1) + " / 5" : "—"}</div><div class="l">متوسط تقييم الجودة</div></div>
    <div class="kpi"><div class="n">${fmtMoney(net)}</div><div class="l">مبيعاتك (جنيه)</div></div>`;
  const checks = (await db.all("daily_checks", { employee_id: currentUser.id }))
    .filter(c => c.status === "approved" && c.check_date >= from)
    .sort((a,b) => b.check_date.localeCompare(a.check_date)).slice(0, 20);
  const tasks = await db.all("tasks", { employee_id: currentUser.id });
  const tmap = Object.fromEntries(tasks.map(t => [t.id, t]));
  $("#emp-eval-list").innerHTML = checks.length
    ? checks.map(c => `<div class="task"><div class="t">${esc(tmap[c.task_id]?.title || "مهمة")}</div>
        <div class="m">${fmtDate(c.check_date)} • <span class="stars">${"★".repeat(c.quality_rating || 0)}${"☆".repeat(5 - (c.quality_rating || 0))}</span>
        ${c.manager_note ? " • " + esc(c.manager_note) : ""}</div></div>`).join("")
    : `<div class="note">لا توجد تقييمات معتمدة لك بعد هذا الشهر.</div>`;
}

// submit task (employee) — delegated click handler
document.addEventListener("click", async e => {
  const btn = e.target.closest("[data-submit-task]");
  if(!btn) return;
  const taskId = btn.dataset.submitTask;
  const card = btn.closest(".task");
  const tasks = await db.all("tasks", { id: taskId });
  const t = tasks[0]; if(!t) return;
  const date = t.is_recurring ? todayStr() : t.due_date;
  let photoData = null;
  if(t.requires_photo){
    const fileInput = card.querySelector(`[data-photo-for="${taskId}"]`);
    const file = fileInput && fileInput.files[0];
    if(!file){ alert("هذه المهمة تتطلب صورة إثبات — التقط صورة أو اخترها أولاً."); return; }
    try { photoData = await compressPhoto(file); }
    catch(err){ alert("تعذر قراءة الصورة، حاول مرة أخرى."); return; }
  }
  btn.disabled = true;
  const existing = await getCheck(taskId, currentUser.id, date);
  const payload = { task_id: taskId, employee_id: currentUser.id, check_date: date,
    status: "submitted", submitted_at: new Date().toISOString(),
    ...(photoData ? { photo_url: photoData } : {}) };
  if(existing) await db.update("daily_checks", existing.id, payload);
  else await db.upsert("daily_checks", payload, ["task_id","employee_id","check_date"]);
  await renderCurrent();
});

// ============================== MANAGER: DASHBOARD ==========================
async function renderMgrDash(){
  const today = todayStr();
  $("#mgr-dash-date").textContent = fmtDate(today) + " • " + BRANCH;
  const emps = await getEmployees();
  const nonMgr = emps.filter(e => e.role !== "manager");
  // جلبتان متوازيتان بدل عشرات الطلبات المتتالية (كانت تجمّد الصفحة على الشبكات البطيئة)
  const [allTasks, allChecks] = await Promise.all([db.all("tasks"), db.all("daily_checks")]);
  const checkOf = (taskId, empId, date) =>
    allChecks.find(c => c.task_id === taskId && c.employee_id === empId && c.check_date === date) || null;
  let total = 0, approved = 0, submitted = 0, returned = 0;
  const per = [];
  for(const emp of nonMgr){
    const tasks = allTasks.filter(t => t.employee_id === emp.id)
      .filter(t => t.is_recurring || t.due_date === today || (t.due_date && t.due_date < today));
    let ap = 0, sub = 0, ret = 0;
    const remaining = [];
    for(const t of tasks){
      const date = t.is_recurring ? today : t.due_date;
      const c = checkOf(t.id, emp.id, date);
      if(c?.status === "approved") ap++;
      else if(c?.status === "submitted") sub++;
      else if(c?.status === "returned"){ ret++; remaining.push(t); }
      else remaining.push(t);
    }
    total += tasks.length; approved += ap; submitted += sub; returned += ret;
    per.push({ emp, total: tasks.length, approved: ap, remaining });
  }
  const pct = total ? Math.round(approved / total * 100) : 0;
  $("#ring-pct").textContent = pct + "%";
  $("#ring-fg").style.strokeDashoffset = String(326.7 * (1 - pct / 100));
  $("#mgr-dash-kpis").innerHTML = `
    <div class="kpi"><div class="n">${total}</div><div class="l">مهام اليوم</div></div>
    <div class="kpi"><div class="n">${approved}</div><div class="l">معتمدة</div></div>
    <div class="kpi"><div class="n">${submitted}</div><div class="l">بانتظار المراجعة</div></div>
    <div class="kpi"><div class="n">${returned}</div><div class="l">مُرجعة</div></div>`;
  const sorted = [...per].sort((a,b) => (b.total ? b.approved/b.total : 0) - (a.total ? a.approved/a.total : 0) || empRank(a.emp) - empRank(b.emp));
  $("#mgr-ranking").innerHTML = sorted.map((p,i) =>
    `<div class="task"><div class="t">${i+1}. ${esc(p.emp.name)} — ${ROLE_LABEL[p.emp.role]}</div>
     <div class="m">${p.approved} من ${p.total} مهام • ${p.total ? Math.round(p.approved/p.total*100) : 0}%</div>
     <div class="progress" style="margin-top:8px"><i style="width:${p.total ? p.approved/p.total*100 : 0}%"></i></div></div>`).join("")
    || `<div class="note">لا يوجد موظفون بعد.</div>`;
  $("#mgr-remaining").innerHTML = per.map(p =>
    p.remaining.length ? `<div class="task"><div class="t">${esc(p.emp.name)}</div>
      <div class="m">${p.remaining.map(t => esc(t.title)).join(" • ")}</div></div>` : ""
  ).join("") || `<div class="note">لا توجد مهام متبقية اليوم 🎉</div>`;
  await renderReviewQueue();
}

async function renderReviewQueue(){
  const checks = (await db.all("daily_checks", { status: "submitted" }))
    .sort((a,b) => (a.submitted_at || "").localeCompare(b.submitted_at || ""));
  const emps = await getEmployees();
  const emap = Object.fromEntries(emps.map(e => [e.id, e]));
  const allTasks = await db.all("tasks");
  const tmap = Object.fromEntries(allTasks.map(t => [t.id, t]));
  const box = $("#mgr-review");
  if(!checks.length){ box.innerHTML = `<div class="note">لا توجد مهام بانتظار المراجعة.</div>`; return; }
  box.innerHTML = checks.map(c => {
    const t = tmap[c.task_id];
    return `<div class="task">
      <div class="t">${esc(emap[c.employee_id]?.name || "?")} — ${esc(t?.title || "مهمة")}</div>
      <div class="m">${fmtDate(c.check_date)} • أُرسلت ${c.submitted_at ? new Date(c.submitted_at).toLocaleString("ar-EG") : ""}</div>
      ${c.photo_url ? `<img class="photo" src="${c.photo_url}" alt="صورة الإثبات">` : ""}
      <div class="acts" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center">
        <label style="margin:0">الجودة من 5
          <select id="q-${c.id}" style="width:70px;display:inline-block">
            <option value="5">5</option><option value="4">4</option><option value="3">3</option>
            <option value="2">2</option><option value="1">1</option>
          </select>
        </label>
        <input id="n-${c.id}" placeholder="ملاحظة (اختياري)" style="flex:1;min-width:140px">
        <button class="btn small" data-review="approved" data-id="${c.id}">اعتماد ✓</button>
        <button class="btn danger small" data-review="returned" data-id="${c.id}">إرجاع</button>
        <button class="btn ghost small" data-del-check="${c.id}">حذف التنفيذ</button>
      </div>
    </div>`;
  }).join("");
}

document.addEventListener("click", async e => {
  const btn = e.target.closest("[data-review]");
  if(!btn) return;
  const id = btn.dataset.id;
  const verdict = btn.dataset.review;
  const note = ($("#n-" + id)?.value || "").trim();
  const q = Number($("#q-" + id)?.value || 5);
  btn.disabled = true;
  await db.update("daily_checks", id, {
    status: verdict,
    manager_note: note || null,
    quality_rating: verdict === "approved" ? q : null,
    reviewed_at: new Date().toISOString()
  });
  await renderCurrent();
});
document.addEventListener("click", async e => {
  const del = e.target.closest("[data-del-check]");
  if(!del) return;
  if(!currentUser || currentUser.role !== "manager") return;
  if(!confirm("حذف هذا التنفيذ نهائياً؟ ستعود المهمة إلى «لم تُنفذ بعد».")) return;
  await db.remove("daily_checks", del.dataset.delCheck);
  await renderCurrent();
});

// ============================== MANAGER: ASSIGN =============================
async function renderAssign(){
  const emps = await getEmployees();
  const keepTaskEmp = $("#task-emp").value;
  $("#task-emp").innerHTML = emps.filter(e => e.role !== "manager")
    .map(e => `<option value="${e.id}">${esc(e.name)} — ${ROLE_LABEL[e.role]}</option>`).join("");
  if(keepTaskEmp) $("#task-emp").value = keepTaskEmp;
  if(!editingTaskId) $("#task-date").value = todayStr();
  const tasks = (await db.all("tasks")).sort((a,b) => (b.created_at || "").localeCompare(a.created_at || "")).slice(0, 30);
  const emap = Object.fromEntries(emps.map(e => [e.id, e]));
  $("#mgr-tasks-list").innerHTML = tasks.length ? tasks.map(t =>
    `<div class="task"><div class="t">${esc(t.title)} ${t.is_recurring ? '<span class="badge b-info">يومية متكررة</span>' : ""}</div>
     <div class="m">${esc(emap[t.employee_id]?.name || "?")} • ${t.is_recurring ? "كل يوم" : fmtDate(t.due_date) + (t.due_time ? " • " + t.due_time : "")}
     • ${t.priority === "high" ? "مهمة" : t.priority === "low" ? "عادية" : "متوسطة"}${t.requires_photo ? " • صورة إثبات" : ""}</div>
     <div class="acts"><button class="btn small" data-edit-task="${t.id}">تعديل</button>
     <button class="btn danger small" data-del-task="${t.id}">حذف</button></div></div>`).join("")
    : `<div class="note">لم توزع أي مهام بعد.</div>`;
}
let editingTaskId = null; // تعديل مهمة موزعة (المدير فقط) — null يعني توزيع جديد
function resetTaskForm(){
  editingTaskId = null;
  $("#btn-task-submit").textContent = "توزيع المهمة";
  $("#btn-task-cancel").classList.add("hidden");
}
document.addEventListener("click", async e => {
  const edit = e.target.closest("[data-edit-task]");
  if(edit){
    if(!currentUser || currentUser.role !== "manager") return;
    const rows = await db.all("tasks", { id: edit.dataset.editTask });
    const t = rows[0]; if(!t) return;
    editingTaskId = t.id;
    $("#task-emp").value = t.employee_id || "";
    $("#task-title").value = t.title || "";
    $("#task-details").value = t.details || "";
    $("#task-date").value = t.due_date || todayStr();
    $("#task-time").value = t.due_time || "";
    $("#task-prio").value = t.priority || "medium";
    $("#task-photo").checked = !!t.requires_photo;
    $("#task-recurring").checked = !!t.is_recurring;
    $("#btn-task-submit").textContent = "حفظ التعديل";
    $("#btn-task-cancel").classList.remove("hidden");
    $("#form-task").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const b = e.target.closest("[data-del-task]");
  if(!b) return;
  if(!currentUser || currentUser.role !== "manager") return;
  if(!confirm("حذف هذه المهمة نهائياً؟")) return;
  await db.remove("tasks", b.dataset.delTask);
  await renderCurrent();
});
$("#form-task").addEventListener("submit", async e => {
  e.preventDefault();
  const recurring = $("#task-recurring").checked;
  const payload = {
    employee_id: $("#task-emp").value,
    title: $("#task-title").value.trim(),
    details: $("#task-details").value.trim() || null,
    due_date: recurring ? null : $("#task-date").value,
    due_time: $("#task-time").value || null,
    priority: $("#task-prio").value,
    requires_photo: $("#task-photo").checked,
    is_recurring: recurring
  };
  if(editingTaskId){
    await db.update("tasks", editingTaskId, payload);
    alert("تم حفظ التعديل.");
  } else {
    await db.insert("tasks", { ...payload, created_by: currentUser.id });
    alert("تم توزيع المهمة.");
  }
  e.target.reset();
  $("#task-date").value = todayStr();
  resetTaskForm();
  await renderAssign();
});
$("#btn-task-cancel").addEventListener("click", () => {
  $("#form-task").reset();
  $("#task-date").value = todayStr();
  resetTaskForm();
});

// ============================== SHIFTS ======================================
async function ensureRangeShifts(from, to){
  const emps = await getEmployees();
  const existing = await db.all("shifts");
  const have = new Set(existing.map(s => s.employee_id + "|" + s.shift_date));
  const leaves = await db.all("leaves");
  const leaveSet = new Set(leaves.map(l => l.employee_id + "|" + l.leave_date));
  for(const emp of emps){
    // حارس: حد أقصى 62 يوماً في الفترة
    for(let d = from, guard = 0; d <= to && guard < 62; d = addDays(d, 1), guard++){
      const key = emp.id + "|" + d;
      if(have.has(key)) continue;
      if(fileShift(emp.admin_no, d)) continue; // أيام الملف تعرض نصها مباشرة ولا تُنشأ لها صفوف
      const dn = DAY_NAMES[parseDay(d).getUTCDay()];
      const type = leaveSet.has(key) ? "leave" : (dn === emp.day_off ? "off" : "morning");
      try { await db.insert("shifts", { employee_id: emp.id, shift_date: d, shift_type: type }); }
      catch(err){ /* تجاهل التكرار */ }
    }
  }
  return db.all("shifts");
}
// توافق: جدول الموظف يعرض أسبوعاً واحداً (السبت–الجمعة)
async function ensureWeekShifts(ws){ return ensureRangeShifts(ws, addDays(ws, 6)); }
let shiftsFrom = null, shiftsTo = null; // الفترة المعروضة (افتراضياً: الأسبوع الحالي من السبت إلى الجمعة)
function currentWeekRange(){
  const ws = weekStart();
  return { from: ws, to: addDays(ws, 6) };
}
async function renderShifts(){
  await loadShiftPlan();
  renderShiftPlanStatus();
  if(!shiftsFrom || !shiftsTo){ const r = currentWeekRange(); shiftsFrom = r.from; shiftsTo = r.to; }
  let from = shiftsFrom, to = shiftsTo;
  if(from > to){ const t = from; from = to; to = t; shiftsFrom = from; shiftsTo = to; }
  // حد أقصى 31 يوماً في العرض
  const days = [];
  for(let d = from; d <= to && days.length < 31; d = addDays(d, 1)) days.push(d);
  const capped = addDays(from, 31) <= to;
  const shifts = await ensureRangeShifts(from, days[days.length - 1]);
  $("#shifts-from").value = from;
  $("#shifts-to").value = to;
  const emps = await getEmployees();
  let html = "<tr><th>الموظف</th>";
  for(const d of days){
    const pd = parseDay(d);
    html += `<th>${DAY_NAMES[pd.getUTCDay()]}<br><small>${pd.getUTCDate()}/${pd.getUTCMonth()+1}</small></th>`;
  }
  html += "</tr>";
  if(capped) html += `<tr><td colspan="${days.length + 1}" style="color:var(--muted)">الفترة المختارة طويلة — يُعرض أول 31 يوماً فقط.</td></tr>`;
  for(const emp of emps){
    html += `<tr><td><b>${esc(emp.name)}</b><br><small>${ROLE_LABEL[emp.role]}</small></td>`;
    for(const d of days){
      const f = fileShift(emp.admin_no, d);
      if(f){
        html += `<td class="shiftcell" data-file="1" data-emp="${emp.id}" data-date="${d}">${fileShiftBadge(f)}</td>`;
        continue;
      }
      const s = shifts.find(x => x.employee_id === emp.id && x.shift_date === d);
      const type = s ? s.shift_type : "morning";
      const cls = type === "off" ? "b-gray" : type === "leave" ? "b-ret" : type === "evening" ? "b-med" : "b-done";
      html += `<td class="shiftcell" data-shift-id="${s?.id || ""}" data-emp="${emp.id}" data-date="${d}" data-type="${type}">
        <span class="badge ${cls}">${SHIFT_LABEL[type]}</span></td>`;
    }
    html += "</tr>";
  }
  $("#mgr-shifts-table").innerHTML = html;
  const leaves = (await db.all("leaves")).sort((a,b) => b.leave_date.localeCompare(a.leave_date)).slice(0, 20);
  const emap = Object.fromEntries(emps.map(e => [e.id, e]));
  $("#leaves-list").innerHTML = leaves.length ? leaves.map(l =>
    `<div class="task"><div class="t">${esc(emap[l.employee_id]?.name || "?")} — ${fmtDate(l.leave_date)}</div>
     <div class="m">${esc(l.reason || "")}</div>
     <div class="acts"><button class="btn small" data-edit-leave="${l.id}">تعديل</button>
     <button class="btn danger small" data-del-leave="${l.id}">إلغاء الإجازة</button></div></div>`).join("")
    : `<div class="note">لا توجد إجازات مسجلة.</div>`;
  const le = $("#leave-emp");
  const keepLeaveEmp = le.value;
  le.innerHTML = emps.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  if(keepLeaveEmp) le.value = keepLeaveEmp;
}
document.addEventListener("click", async e => {
  const cell = e.target.closest(".shiftcell");
  if(cell){
    if(!currentUser || currentUser.role !== "manager") return;
    if(cell.dataset.file){ alert("شيفت هذا اليوم من ملف خطة العمل الأسبوعية (14 نوفمبر – 11 ديسمبر) ولا يُعدَّل من هنا."); return; }
    const type = cell.dataset.type;
    if(type === "leave"){ alert("هذا اليوم إجازة مسجلة — ألغِ الإجازة من القائمة أدناه لتعديل الشيفت."); return; }
    const next = type === "morning" ? "evening" : type === "evening" ? "off" : "morning";
    const id = cell.dataset.shiftId;
    if(id) await db.update("shifts", id, { shift_type: next });
    else await db.upsert("shifts", { employee_id: cell.dataset.emp, shift_date: cell.dataset.date, shift_type: next }, ["employee_id","shift_date"]);
    await renderShifts();
    return;
  }
  const editL = e.target.closest("[data-edit-leave]");
  if(editL){
    if(!currentUser || currentUser.role !== "manager") return;
    const rows = await db.all("leaves", { id: editL.dataset.editLeave });
    const l = rows[0]; if(!l) return;
    editingLeaveId = l.id;
    editingLeaveOrig = { employee_id: l.employee_id, leave_date: l.leave_date };
    $("#leave-emp").value = l.employee_id || "";
    $("#leave-date").value = l.leave_date || "";
    $("#leave-reason").value = l.reason || "";
    $("#btn-leave-submit").textContent = "حفظ التعديل";
    $("#btn-leave-cancel").classList.remove("hidden");
    $("#form-leave").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const del = e.target.closest("[data-del-leave]");
  if(del){
    if(!currentUser || currentUser.role !== "manager") return;
    if(!confirm("إلغاء هذه الإجازة؟")) return;
    await db.remove("leaves", del.dataset.delLeave);
    await renderShifts();
  }
});
$("#shifts-from").addEventListener("change", e => {
  if(e.target.value){ shiftsFrom = e.target.value; if(shiftsTo && shiftsFrom > shiftsTo) shiftsTo = shiftsFrom; }
  renderShifts();
});
$("#shifts-to").addEventListener("change", e => {
  if(e.target.value){ shiftsTo = e.target.value; if(shiftsFrom && shiftsTo < shiftsFrom) shiftsFrom = shiftsTo; }
  renderShifts();
});
$("#shifts-prev").addEventListener("click", () => { shiftsFrom = addDays(shiftsFrom, -7); shiftsTo = addDays(shiftsTo, -7); renderShifts(); });
$("#shifts-next").addEventListener("click", () => { shiftsFrom = addDays(shiftsFrom, 7); shiftsTo = addDays(shiftsTo, 7); renderShifts(); });
$("#shifts-current").addEventListener("click", () => { const r = currentWeekRange(); shiftsFrom = r.from; shiftsTo = r.to; renderShifts(); });

// ===== رفع ملف خطة الشيفتات الأسبوعية (المدير فقط) =====
// تُحفظ الخطة المرفوعة في صف shift_plan بجدول settings (نص JSON) فتظهر لكل المستخدمين
// وعلى كل الأجهزة، وتتفوق على الخطة المضمّنة لنفس التاريخ والموظف.
// لا حاجة لجدول جديد في Supabase.
function renderShiftPlanStatus(){
  const el = $("#shift-plan-status");
  if(!el) return;
  if(el.innerHTML.trim() !== "") return; // لا تمسح رسالة نجاح/خطأ حديثة
  if(UPLOADED_PLAN_META && UPLOADED_PLAN_META.weeks && UPLOADED_PLAN_META.weeks.length){
    const w = UPLOADED_PLAN_META.weeks;
    const when = UPLOADED_PLAN_META.uploadedAt ? new Date(UPLOADED_PLAN_META.uploadedAt).toLocaleString("ar-EG") : "";
    el.innerHTML = `<div class="note">آخر خطة مرفوعة: ${esc(UPLOADED_PLAN_META.fileName || "")} — ${w.length} ${w.length === 1 ? "أسبوع" : "أسابيع"} (من ${fmtDate(w[0])} إلى ${fmtDate(addDays(w[w.length-1], 6))})${when ? " • رُفعت " + esc(when) : ""}.</div>`;
  } else {
    el.innerHTML = `<div class="note">لم يتم رفع ملف خطة بعد — تُعرض خطة 14 نوفمبر – 11 ديسمبر 2026 المضمّنة. ارفع ملف الأسبوع الجديد لتحديث الشيفتات.</div>`;
  }
}
function loadXLSXLib(){
  if(window.XLSX) return Promise.resolve(true);
  if(loadXLSXLib._p) return loadXLSXLib._p;
  loadXLSXLib._p = new Promise(res => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    s.onload = () => res(!!window.XLSX);
    s.onerror = () => res(false);
    document.head.appendChild(s);
  });
  return loadXLSXLib._p;
}
async function handleShiftPlanUpload(){
  if(!currentUser || currentUser.role !== "manager") return;
  const input = $("#shift-plan-file");
  const status = $("#shift-plan-status");
  const file = input.files && input.files[0];
  if(!file){ status.innerHTML = `<div class="err">اختر ملف خطة الشيفتات (.xlsx) أولاً.</div>`; return; }
  const btn = $("#btn-shift-plan-upload");
  btn.disabled = true;
  status.innerHTML = `<div class="note"><span class="spin"></span>جارٍ قراءة الملف…</div>`;
  try{
    const ok = await loadXLSXLib();
    if(!ok) throw new Error("تعذّر تحميل مكتبة قراءة ملفات الإكسل — تأكد من الاتصال بالإنترنت وحاول مجدداً.");
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    if(!ws) throw new Error("الملف بلا أوراق — تأكد أنه ملف إكسل صالح.");
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: true });
    const emps = await getEmployees();
    const parsed = parseShiftPlanRows(rows, emps.map(e => e.admin_no));
    if(!parsed.weeks.length || !parsed.employeesFound){
      throw new Error("تعذّرت قراءة الملف — تأكد أنه ملف خطة الشيفتات الأسبوعية بنفس صيغة الملف الحالي (صف تواريخ، وصفوف موظفين برقم إداري وأوقات شيفت لكل يوم).");
    }
    // دمج مع الخطة المرفوعة السابقة (الملف الجديد يتفوق على القديم لنفس التاريخ والموظف)
    const merged = JSON.parse(JSON.stringify(UPLOADED_SHIFTS || {}));
    for(const d in parsed.shifts){ merged[d] = { ...(merged[d] || {}), ...parsed.shifts[d] }; }
    const weeks = [...new Set([...(UPLOADED_PLAN_META?.weeks || []), ...parsed.weeks])].sort();
    const meta = { uploadedAt: new Date().toISOString(), fileName: file.name, weeks };
    await db.setSetting("shift_plan", JSON.stringify({ ...meta, shifts: merged }));
    UPLOADED_SHIFTS = merged;
    UPLOADED_PLAN_META = meta;
    const rangeTxt = "من " + fmtDate(parsed.weeks[0]) + " إلى " + fmtDate(addDays(parsed.weeks[parsed.weeks.length-1], 6));
    status.innerHTML = `<div class="ok">تم رفع الخطة وتطبيقها ✓ — ${parsed.weeks.length} ${parsed.weeks.length === 1 ? "أسبوع" : "أسابيع"} (${rangeTxt})، ${parsed.days} يوم، ${parsed.employeesFound} موظفين.${parsed.skippedEmployees ? " تم تجاهل " + parsed.skippedEmployees + " صف لموظفين غير موجودين في التطبيق." : ""}</div>`;
    input.value = "";
    await renderShifts();
  }catch(err){
    status.innerHTML = `<div class="err">${esc(err.message || err)}</div>`;
  }finally{
    btn.disabled = false;
  }
}
$("#btn-shift-plan-upload").addEventListener("click", handleShiftPlanUpload);
// ضغطتان على خانة شيفت يدوية تعيدها للوضع الافتراضي (حذف التعديل اليدوي) — للمدير فقط
document.addEventListener("dblclick", async e => {
  const cell = e.target.closest(".shiftcell");
  if(!cell) return;
  if(!currentUser || currentUser.role !== "manager") return;
  if(cell.dataset.file) return; // شيفتات الملف لا تُعدَّل
  if(cell.dataset.type === "leave") return; // الإجازة تُلغى من قائمة الإجازات
  const emps = await getEmployees();
  const emp = emps.find(x => x.id === cell.dataset.emp);
  const dn = emp ? DAY_NAMES[parseDay(cell.dataset.date).getUTCDay()] : null;
  const def = emp && dn === emp.day_off ? "off" : "morning";
  const id = cell.dataset.shiftId;
  if(id) await db.update("shifts", id, { shift_type: def });
  else await db.upsert("shifts", { employee_id: cell.dataset.emp, shift_date: cell.dataset.date, shift_type: def }, ["employee_id","shift_date"]);
  await renderShifts();
});
let editingLeaveId = null; // تعديل إجازة (المدير فقط) — null يعني تسجيل جديد
let editingLeaveOrig = null; // {employee_id, leave_date} قبل التعديل — لإعادة شيفت اليوم القديم
function resetLeaveForm(){
  editingLeaveId = null;
  editingLeaveOrig = null;
  $("#btn-leave-submit").textContent = "تسجيل الإجازة";
  $("#btn-leave-cancel").classList.add("hidden");
}
$("#form-leave").addEventListener("submit", async e => {
  e.preventDefault();
  const empId = $("#leave-emp").value, date = $("#leave-date").value;
  const reason = $("#leave-reason").value.trim() || null;
  if(editingLeaveId){
    await db.update("leaves", editingLeaveId, { employee_id: empId, leave_date: date, reason });
    // أعد شيفت اليوم القديم لوضعه الطبيعي إن تغيّر الموظف أو التاريخ ولم تعد عليه إجازة
    if(editingLeaveOrig && (editingLeaveOrig.employee_id !== empId || editingLeaveOrig.leave_date !== date)){
      const still = await db.all("leaves", { employee_id: editingLeaveOrig.employee_id, leave_date: editingLeaveOrig.leave_date });
      if(!still.length){
        const oldRows = await db.all("shifts", { employee_id: editingLeaveOrig.employee_id, shift_date: editingLeaveOrig.leave_date });
        if(oldRows.length && oldRows[0].shift_type === "leave"){
          const emps = await getEmployees();
          const emp = emps.find(x => x.id === editingLeaveOrig.employee_id);
          const dn = DAY_NAMES[parseDay(editingLeaveOrig.leave_date).getUTCDay()];
          await db.update("shifts", oldRows[0].id, { shift_type: emp && dn === emp.day_off ? "off" : "morning" });
        }
      }
    }
    alert("تم حفظ التعديل.");
  } else {
    try { await db.upsert("leaves", { employee_id: empId, leave_date: date, reason }, ["employee_id","leave_date"]); }
    catch(err){ await db.insert("leaves", { employee_id: empId, leave_date: date, reason }); }
  }
  // حدّث شيفت اليوم (الجديد) إلى إجازة إن وُجد
  const rows = await db.all("shifts", { employee_id: empId, shift_date: date });
  if(rows.length) await db.update("shifts", rows[0].id, { shift_type: "leave" });
  e.target.reset();
  resetLeaveForm();
  await renderShifts();
});
$("#btn-leave-cancel").addEventListener("click", () => {
  $("#form-leave").reset();
  resetLeaveForm();
});

// ============================== SALES =======================================
async function renderSales(){
  const mInput = $("#sales-month");
  if(!mInput.value) mInput.value = monthKey();
  const month = mInput.value;
  const target = Number(await db.setting("target_" + month, "")) || 0;
  $("#sales-target").value = target || "";
  const rows = (await db.all("sales_days")).filter(s => (s.sale_date || "").startsWith(month));
  const actual = rows.reduce((s,x) => s + Number(x.net_amount || 0), 0);
  const inv = rows.reduce((s,x) => s + Number(x.invoices || 0), 0);
  const units = rows.reduce((s,x) => s + Number(x.units || 0), 0);
  const upt = inv ? (units / inv) : null;
  const pct = target ? Math.round(actual / target * 100) : 0;
  $("#sales-kpis").innerHTML = `
    <div class="kpi"><div class="n">${fmtMoney(target)}</div><div class="l">هدف الشهر (جنيه)</div></div>
    <div class="kpi"><div class="n">${fmtMoney(actual)}</div><div class="l">الفعلي حتى الآن</div></div>
    <div class="kpi"><div class="n">${target ? pct + "%" : "—"}</div><div class="l">نسبة تحقيق الهدف</div></div>
    <div class="kpi"><div class="n">${upt ? upt.toFixed(2) : "—"}</div><div class="l">UPT (متوسط الشركة 1.84)</div></div>`;
  $("#sales-bar").style.width = Math.min(100, pct) + "%";
  $("#sales-note").textContent = target
    ? (actual >= target ? "تم تحقيق هدف الشهر 🎉" : "المتبقي لتحقيق الهدف: " + fmtMoney(target - actual) + " جنيه")
    : "حدد هدف الشهر من الحقل أعلاه ليظهر التقدم.";
  const emps = await getEmployees();
  const emap = Object.fromEntries(emps.map(e => [e.id, e]));
  // الجدول للعرض فقط — بلا أي أزرار: التعديل من نموذج التسجيل أعلاه
  // (نفس التاريخ + نفس الموظف = تحديث)، والحذف من قائمة الحذف اليدوي أدناه.
  const sorted = rows.sort((a,b) => b.sale_date.localeCompare(a.sale_date) || String(b.id).localeCompare(String(a.id)));
  $("#sales-table").innerHTML = rows.length
    ? `<tr><th>التاريخ</th><th>الموظف</th><th>الصافي</th><th>فواتير</th><th>قطع</th><th>ملاحظة</th></tr>` +
      sorted.map(r =>
        `<tr><td>${fmtDate(r.sale_date)}</td><td>${esc(emap[r.employee_id]?.name || "الفرع")}</td>
         <td>${fmtMoney(r.net_amount)}</td><td>${r.invoices ?? "—"}</td><td>${r.units ?? "—"}</td>
         <td>${esc(r.note || "—")}</td></tr>`).join("")
    : `<tr><td colspan="6" style="color:var(--muted)">لا توجد مبيعات مسجلة لهذا الشهر بعد.</td></tr>`;
  // قائمة الحذف اليدوي: كل إدخال مسجل في الشهر خيار مستقل (التاريخ — الموظف — المبلغ)
  const delSel = $("#sale-del-select");
  if(delSel){
    delSel.innerHTML = sorted.length
      ? sorted.map(r => `<option value="${r.id}">${fmtDate(r.sale_date)} — ${esc(emap[r.employee_id]?.name || "الفرع")} — ${fmtMoney(r.net_amount)} جنيه</option>`).join("")
      : `<option value="">لا توجد مبيعات مسجلة لهذا الشهر</option>`;
  }
  await renderTargetsList();
  const keepSaleEmp = $("#sale-emp").value;
  $("#sale-emp").innerHTML = `<option value="">— الفرع كله —</option>` +
    emps.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  if(keepSaleEmp) $("#sale-emp").value = keepSaleEmp;
  $("#sale-date").value = todayStr();
}
$("#sales-month").addEventListener("change", renderSales);
// ===== إدارة التارجت الشهري (المدير فقط) — إضافة / تعديل / حذف، بلا أي قيمة ثابتة =====
async function renderTargetsList(){
  const all = await db.all("settings");
  const targets = all.filter(r => String(r.setting_key).startsWith("target_"))
    .map(r => ({ month: String(r.setting_key).slice(7), value: Number(r.value) || 0 }))
    .sort((a,b) => b.month.localeCompare(a.month));
  // القائمة للعرض فقط — بلا أزرار: التعديل والحذف من حقلي الشهر والهدف أعلاه
  // (اختر الشهر فيظهر هدفه المحفوظ، غيّر المبلغ واضغط «حفظ الهدف» للتعديل،
  // أو اضغط «حذف الهدف» للحذف) — نفس أسلوب النموذج المتبع في المبيعات.
  $("#targets-list").innerHTML = targets.length ? targets.map(t =>
    `<div class="task"><div class="t">${fmtMonth(t.month)} — ${fmtMoney(t.value)} جنيه</div></div>`).join("")
    : `<div class="note">لا توجد أهداف محفوظة بعد — حدد الشهر والهدف أعلاه ثم اضغط «حفظ الهدف».</div>`;
}
$("#btn-target-save").addEventListener("click", async () => {
  if(!currentUser || currentUser.role !== "manager") return;
  const month = $("#sales-month").value;
  const val = Number($("#sales-target").value || 0);
  if(!month){ showMsg($("#sales-target-msg"), "حدد الشهر أولاً.", "err"); return; }
  if(!val || val <= 0){ showMsg($("#sales-target-msg"), "ادخل مبلغ الهدف (أكبر من صفر).", "err"); return; }
  try{
    await db.setSetting("target_" + month, String(val));
    showMsg($("#sales-target-msg"), "تم حفظ هدف " + fmtMonth(month) + ": " + fmtMoney(val) + " جنيه.", "ok");
  }catch(err){
    showMsg($("#sales-target-msg"), "تعذّر حفظ الهدف: " + (err.message || err), "err");
    return;
  }
  await renderSales();
});
$("#btn-target-del").addEventListener("click", async () => {
  if(!currentUser || currentUser.role !== "manager") return;
  const month = $("#sales-month").value;
  if(!month) return;
  const rows = await db.all("settings", { setting_key: "target_" + month });
  if(!rows.length){ showMsg($("#sales-target-msg"), "لا يوجد هدف محفوظ لهذا الشهر.", "note"); return; }
  if(!confirm("حذف هدف " + fmtMonth(month) + " نهائياً؟")) return;
  try{
    // settings بلا عمود id — الحذف بمفتاح setting_key (انظر db.removeWhere)
    await db.removeWhere("settings", { setting_key: "target_" + month });
    $("#sales-target").value = "";
    showMsg($("#sales-target-msg"), "تم حذف هدف " + fmtMonth(month) + ".", "ok");
  }catch(err){
    showMsg($("#sales-target-msg"), "تعذّر حذف الهدف: " + (err.message || err), "err");
    return;
  }
  await renderSales();
});
// ============================== المبيعات اليدوية + استيراد ملف ==============================
// التعديل والحذف من نماذج فقط — لا توجد أزرار داخل جدول المبيعات ولا داخل قائمة الأهداف.
// (الأزرار المضمّنة داخل الجداول كانت تفشل بصمت عند أي تعثر في الاتصال بقاعدة البيانات:
//  المعالج يجلب الصف أولاً ثم يملأ النموذج، فلو فشل الطلب لم يظهر أي رد فعل إطلاقاً.
//  النماذج الجديدة تظهر رسالة نجاح أو خطأ صريحة بعد كل عملية.)
// حفظ يدوي (المدير فقط): إضافة أو تحديث — نفس التاريخ + نفس الموظف = تحديث المبلغ.
async function upsertSale(payload){
  // لا يوجد قيد فريد على (sale_date, employee_id) في قاعدة البيانات،
  // لذلك يُبحث عن إدخال مطابق أولاً ثم يُحدَّث، وإلا يُنشأ صف جديد.
  const sameDay = await db.all("sales_days", { sale_date: payload.sale_date });
  const existing = sameDay.find(r => (r.employee_id || null) === (payload.employee_id || null));
  if(existing) return { row: await db.update("sales_days", existing.id, payload), updated: true };
  return { row: await db.insert("sales_days", payload), updated: false };
}
$("#form-sale").addEventListener("submit", async e => {
  e.preventDefault();
  if(!currentUser || currentUser.role !== "manager") return;
  const msgEl = $("#sale-msg");
  const date = $("#sale-date").value;
  const net = Number($("#sale-net").value || 0);
  if(!date){ showMsg(msgEl, "حدد تاريخ المبيعات أولاً.", "err"); return; }
  if(!net || net <= 0){ showMsg(msgEl, "ادخل مبلغ المبيعات (أكبر من صفر).", "err"); return; }
  const payload = {
    sale_date: date,
    employee_id: $("#sale-emp").value || null,
    net_amount: net,
    invoices: $("#sale-invoices").value ? Number($("#sale-invoices").value) : null,
    units: $("#sale-units").value ? Number($("#sale-units").value) : null,
    note: $("#sale-note").value.trim() || null
  };
  try{
    const { updated } = await upsertSale(payload);
    e.target.reset();
    $("#sale-date").value = todayStr();
    showMsg(msgEl, updated
      ? "تم تحديث مبيعات " + fmtDate(date) + " إلى " + fmtMoney(net) + " جنيه."
      : "تم حفظ مبيعات " + fmtDate(date) + ": " + fmtMoney(net) + " جنيه.", "ok");
    await renderSales();
  }catch(err){
    showMsg(msgEl, "تعذّر حفظ المبيعات: " + (err.message || err), "err");
  }
});
// حذف يدوي (المدير فقط): اختيار الإدخال من القائمة ثم حذف مع تأكيد.
$("#btn-sale-del").addEventListener("click", async () => {
  if(!currentUser || currentUser.role !== "manager") return;
  const sel = $("#sale-del-select");
  const msgEl = $("#sale-del-msg");
  const id = sel.value;
  if(!id){ showMsg(msgEl, "لا يوجد إدخال محدد للحذف — لا توجد مبيعات مسجلة لهذا الشهر.", "note"); return; }
  const label = (sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].textContent) || "";
  if(!confirm("حذف إدخال المبيعات «" + label + "» نهائياً؟")) return;
  try{
    await db.remove("sales_days", id);
    showMsg(msgEl, "تم حذف الإدخال.", "ok");
    await renderSales();
  }catch(err){
    showMsg(msgEl, "تعذّر حذف الإدخال: " + (err.message || err), "err");
  }
});

// ---------- قراءة ملف مبيعات يومية (XLSX) ----------
// الأعمدة المقبولة (بالعربي أو الإنجليزي، بأي ترتيب):
//   التاريخ: "التاريخ" | "تاريخ" | "date" | "اليوم" | "day"
//   المبلغ:  "المبيعات" | "المبلغ" | "المبيعات اليومية" | "amount" | "sales" | "net" | "الصافي" | "صافي المبيعات" | "net_amount"
// كل صف = مبيعات يوم واحد للفرع كله؛ ونفس التاريخ في الملف أو في قاعدة البيانات يُحدَّث بدل التكرار.
const SALES_DATE_HEADERS = ["التاريخ","تاريخ","date","اليوم","day"];
const SALES_AMOUNT_HEADERS = ["المبيعات","المبلغ","المبيعات اليومية","amount","sales","net","الصافي","صافي المبيعات","net_amount"];
const normSalesHeader = h => String(h ?? "").trim().toLowerCase().replace(/[\s_]+/g, " ");
function parseSalesAmount(v){
  if(v == null || v === "") return null;
  if(typeof v === "number") return isFinite(v) ? v : null;
  const s = String(v).trim()
    .replace(/[٠-٩]/g, ch => "٠١٢٣٤٥٦٧٨٩".indexOf(ch))
    .replace(/[,\s]/g, "")
    .replace(/جنيه|ج\.م|EGP|LE/gi, "");
  if(s === "") return null;
  const n = Number(s);
  return isFinite(n) ? n : null;
}
function parseSalesImportRows(rows){
  // يبحث عن صف ترويسة فيه عمود تاريخ وعمود مبلغ، ثم يقرأ الصفوف التي بعده.
  // يعيد { entries: [{sale_date, net_amount}], rejected: [{row, reason}], error }.
  let dateCol = -1, amtCol = -1, headerIdx = -1;
  for(let i = 0; i < rows.length; i++){
    const r = rows[i] || [];
    let d = -1, a = -1;
    r.forEach((c, idx) => {
      const h = normSalesHeader(c);
      if(d < 0 && SALES_DATE_HEADERS.some(x => normSalesHeader(x) === h)) d = idx;
      if(a < 0 && SALES_AMOUNT_HEADERS.some(x => normSalesHeader(x) === h)) a = idx;
    });
    if(d >= 0 && a >= 0){ dateCol = d; amtCol = a; headerIdx = i; break; }
  }
  if(headerIdx < 0) return { entries: [], rejected: [], error: "no-header" };
  const entries = [], rejected = [];
  for(let i = headerIdx + 1; i < rows.length; i++){
    const r = rows[i] || [];
    if(!r.some(c => String(c ?? "").trim() !== "")) continue; // صف فارغ
    const rawDate = r[dateCol], rawAmt = r[amtCol];
    const iso = planCellToISO(rawDate);
    if(!iso){
      rejected.push({ row: i + 1, reason: "التاريخ غير مفهوم: " + String(rawDate ?? "").trim() }); continue;
    }
    const parts = iso.split("-").map(Number);
    const pd = parseDay(iso);
    if(parts.length !== 3 || pd.getUTCFullYear() !== parts[0] || pd.getUTCMonth() + 1 !== parts[1] || pd.getUTCDate() !== parts[2]){
      rejected.push({ row: i + 1, reason: "التاريخ غير صالح: " + String(rawDate ?? "").trim() }); continue;
    }
    const amt = parseSalesAmount(rawAmt);
    if(amt == null || amt < 0){
      rejected.push({ row: i + 1, reason: "المبلغ غير مفهوم: " + String(rawAmt ?? "").trim() }); continue;
    }
    entries.push({ sale_date: iso, net_amount: amt });
  }
  return { entries, rejected, error: null };
}
async function handleSalesUpload(){
  if(!currentUser || currentUser.role !== "manager") return;
  const input = $("#sales-file");
  const status = $("#sales-import-status");
  const file = input.files && input.files[0];
  if(!file){ status.innerHTML = `<div class="err">اختر ملف المبيعات (.xlsx) أولاً.</div>`; return; }
  const btn = $("#btn-sales-upload");
  btn.disabled = true;
  status.innerHTML = `<div class="note"><span class="spin"></span>جارٍ قراءة الملف…</div>`;
  try{
    const ok = await loadXLSXLib();
    if(!ok) throw new Error("تعذّر تحميل مكتبة قراءة ملفات الإكسل — تأكد من الاتصال بالإنترنت وحاول مجدداً.");
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array", cellDates: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    if(!ws) throw new Error("الملف بلا أوراق — تأكد أنه ملف إكسل صالح.");
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: true });
    const parsed = parseSalesImportRows(rows);
    if(parsed.error === "no-header"){
      throw new Error("تعذّرت قراءة الملف — تأكد أنه ملف مبيعات يومية فيه عمودا «التاريخ» و«المبيعات» (أو المبلغ) في صف الترويسة.");
    }
    if(!parsed.entries.length && !parsed.rejected.length){
      throw new Error("الملف بلا صفوف مبيعات — أضف صفاً واحداً على الأقل فيه تاريخ ومبلغ.");
    }
    let inserted = 0, updated = 0;
    for(const en of parsed.entries){
      const res = await upsertSale({ sale_date: en.sale_date, employee_id: null, net_amount: en.net_amount, invoices: null, units: null, note: null });
      if(res.updated) updated++; else inserted++;
    }
    const rejTxt = parsed.rejected.length
      ? "<br>صفوف مرفوضة (" + parsed.rejected.length + "): " + parsed.rejected.slice(0, 5).map(r => "صف " + r.row + " — " + esc(r.reason)).join("؛ ") + (parsed.rejected.length > 5 ? "…" : "")
      : "";
    status.innerHTML = `<div class="ok">تم الاستيراد ✓ — ${inserted} صف جديد، ${updated} صف محدّث${parsed.rejected.length ? "، " + parsed.rejected.length + " صف مرفوض" : ""}.${rejTxt}</div>`;
    input.value = "";
    await renderSales();
  }catch(err){
    status.innerHTML = `<div class="err">${esc(err.message || err)}</div>`;
  }finally{
    btn.disabled = false;
  }
}
$("#btn-sales-upload").addEventListener("click", handleSalesUpload);

// ============================== TEAM ========================================
async function renderTeam(){
  const emps = await getEmployees();
  $("#team-list").innerHTML = emps.map(emp => `
    <div class="task">
      <div class="t">${esc(emp.name)} <span class="badge b-info">${ROLE_LABEL[emp.role]}</span></div>
      <div class="m">الرقم الإداري: <span dir="ltr">${esc(emp.admin_no)}</span> • أجازة أسبوعية: ${esc(emp.day_off)}
      • ${emp.password_hash ? "كلمة المرور: مُعيّنة" : "كلمة المرور: لم تُعيّن بعد"}</div>
      <div class="row" style="margin-top:10px">
        <div><label>الاسم</label><input data-team-name="${emp.id}" value="${esc(emp.name)}"></div>
        <div><label>المنصب</label>
          <select data-team-role="${emp.id}" ${emp.role === "manager" ? "disabled" : ""}>
            ${Object.keys(ROLE_LABEL).map(r => `<option value="${r}" ${r === emp.role ? "selected" : ""}>${ROLE_LABEL[r]}</option>`).join("")}
          </select>
        </div>
        <div><label>اليوم الأسبوعي للأجازة</label>
          <select data-team-dayoff="${emp.id}">
            ${DAY_NAMES.map(d => `<option ${d === emp.day_off ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="acts">
        <button class="btn small" data-team-save="${emp.id}">حفظ التعديلات</button>
        ${emp.id !== currentUser.id ? `<button class="btn ghost small" data-team-reset="${emp.id}">إعادة تعيين كلمة المرور</button>` : ""}
      ${emp.id !== currentUser.id ? `<button class="btn danger small" data-team-del="${emp.id}">حذف الموظف</button>` : ""}
      </div>
    </div>`).join("");
}
document.addEventListener("click", async e => {
  const save = e.target.closest("[data-team-save]");
  if(save){
    const id = save.dataset.teamSave;
    const name = document.querySelector(`[data-team-name="${id}"]`).value.trim();
    const roleEl = document.querySelector(`[data-team-role="${id}"]`);
    const dayOff = document.querySelector(`[data-team-dayoff="${id}"]`).value;
    await db.update("employees", id, { name, role: roleEl ? roleEl.value : undefined, day_off: dayOff });
    alert("تم الحفظ.");
    await renderTeam();
    return;
  }
  const reset = e.target.closest("[data-team-reset]");
  if(reset){
    if(!confirm("سيختار الموظف كلمة مرور جديدة عند دخوله التالي. متابعة؟")) return;
    await db.update("employees", reset.dataset.teamReset, { password_hash: null });
    alert("تمت إعادة التعيين.");
    await renderTeam();
    return;
  }
  const delEmp = e.target.closest("[data-team-del]");
  if(delEmp){
    if(!currentUser || currentUser.role !== "manager") return;
    const id = delEmp.dataset.teamDel;
    if(id === currentUser.id) return;
    const emps = await getEmployees();
    const emp = emps.find(x => x.id === id);
    if(!emp) return;
    if(!confirm(`حذف الموظف ${emp.name} نهائياً؟ سيتم حذف مهامه وشيفتاته وإجازاته وسجلات تنفيذه أيضاً، وتُحفظ مبيعاته باسم الفرع.`)) return;
    for(const t of ["tasks","daily_checks","shifts","leaves"]){
      const rows = await db.all(t, { employee_id: id });
      for(const r of rows){ try{ await db.remove(t, r.id); }catch(err){} }
    }
    const srows = await db.all("sales_days", { employee_id: id });
    for(const r of srows){ try{ await db.update("sales_days", r.id, { employee_id: null }); }catch(err){} }
    await db.remove("employees", id);
    alert("تم حذف الموظف.");
    await renderTeam();
  }
});

// ============================== REPORTS =====================================
async function renderReports(){
  const fromEl = $("#rep-from"), toEl = $("#rep-to");
  if(!fromEl.value){ fromEl.value = monthKey() + "-01"; }
  if(!toEl.value){ toEl.value = todayStr(); }
  let from = fromEl.value, to = toEl.value;
  if(from > to){ const t = from; from = to; to = t; fromEl.value = from; toEl.value = to; }
  if(addDays(from, 366) < to){ to = addDays(from, 366); toEl.value = to; }
  $("#rep-table").innerHTML = `<tr><td colspan="6" style="color:var(--muted)">جارٍ حساب التقرير…</td></tr>`;
  try{
  const emps = (await getEmployees()).filter(e => e.role !== "manager");
  let html = `<tr><th>الموظف</th><th>مهام متوقعة</th><th>معتمدة</th><th>نسبة الإنجاز</th><th>متوسط الجودة</th><th>مبيعات الفترة</th></tr>`;
  // حساب كل موظف بالتوازي بدل التتابع (كان يجمّد الصفحة أثناء تحميل التقرير)
  const results = await Promise.all(emps.map(async emp => {
    const st = await empStats(emp, from, to);
    const sales = (await db.all("sales_days", { employee_id: emp.id }))
      .filter(s => s.sale_date >= from && s.sale_date <= to)
      .reduce((s,x) => s + Number(x.net_amount || 0), 0);
    return { emp, st, sales };
  }));
  const rows = [];
  for(const { emp, st, sales } of results){
    const pct = st.expected ? Math.round(st.approved / st.expected * 100) : 0;
    rows.push([emp.name, st.expected, st.approved, pct + "%", st.avgQ ? st.avgQ.toFixed(1) + " / 5" : "—", fmtMoney(sales)]);
    html += `<tr><td>${esc(emp.name)}</td><td>${st.expected}</td><td>${st.approved}</td>
      <td>${pct}%</td><td>${st.avgQ ? st.avgQ.toFixed(1) + " / 5" : "—"}</td><td>${fmtMoney(sales)}</td></tr>`;
  }
  $("#rep-table").innerHTML = html;
  $("#btn-rep-csv").onclick = () => downloadCSV(`report-${from}_to_${to}.csv`,
    [["الموظف","مهام متوقعة","معتمدة","نسبة الإنجاز","متوسط الجودة","مبيعات الفترة (جنيه)"], ...rows]);
  }catch(err){
    $("#rep-table").innerHTML = `<tr><td colspan="6" style="color:#fca5a5">تعذر حساب التقرير: ${esc(err.message || err)}</td></tr>`;
  }
}
$("#rep-from").addEventListener("change", renderReports);
$("#rep-to").addEventListener("change", renderReports);

// ============================== LOGIN EVENTS ================================
$("#form-login").addEventListener("submit", async e => {
  e.preventDefault();
  const adminNo = $("#login-admin").value.trim();
  const pw = $("#login-pass").value;
  const msg = $("#login-msg");
  showMsg(msg, "", "note");
  let rows;
  try { rows = await db.all("employees", { admin_no: adminNo }); }
  catch(err){ showMsg(msg, "تعذر الوصول لقاعدة البيانات: " + err.message, "err"); return; }
  const emp = rows[0];
  if(!emp){ showMsg(msg, "الرقم الإداري غير موجود. تأكد من الرقم وحاول مجدداً.", "err"); return; }
  if(!emp.password_hash){
    pendingFirstLogin = emp;
    $("#form-login").classList.add("hidden");
    $("#form-setpass").classList.remove("hidden");
    return;
  }
  const hash = await hashPassword(adminNo, pw);
  if(hash !== emp.password_hash){ showMsg(msg, "كلمة المرور غير صحيحة.", "err"); return; }
  setSession(emp);
});
$("#form-setpass").addEventListener("submit", async e => {
  e.preventDefault();
  const p1 = $("#setpass-1").value, p2 = $("#setpass-2").value;
  if(p1 !== p2){ alert("كلمتا المرور غير متطابقتين."); return; }
  if(p1.length < 4){ alert("كلمة المرور قصيرة جداً (4 أحرف على الأقل)."); return; }
  const hash = await hashPassword(pendingFirstLogin.admin_no, p1);
  await db.update("employees", pendingFirstLogin.id, { password_hash: hash });
  const emp = { ...pendingFirstLogin, password_hash: hash };
  pendingFirstLogin = null;
  $("#form-setpass").classList.add("hidden");
  $("#form-login").classList.remove("hidden");
  e.target.reset();
  setSession(emp);
});
$("#btn-setpass-cancel").addEventListener("click", () => {
  pendingFirstLogin = null;
  $("#form-setpass").classList.add("hidden");
  $("#form-login").classList.remove("hidden");
});
$("#btn-logout").addEventListener("click", doLogout);

// ============================== INIT ========================================
bindTabs("emp-tabs", renderCurrent);
bindTabs("mgr-tabs", renderCurrent);

// شاشة الدخول تظهر فوراً عند تحميل الصفحة بدون انتظار الشبكة؛
// فحص الاتصال والجلسة يتم في الخلفية، ولو وُجدت جلسة مسجلة يُحوَّل للوحة التحكم.
async function init(){
  if(!SUPABASE_URL || !SUPABASE_ANON_KEY){
    showView("view-setup");
    return;
  }
  try{
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    MODE = "supabase";
  }catch(err){
    showSetupError(err);
    return;
  }
  showView("view-login");
  $("#login-msg").innerHTML = '<div class="note"><span class="spin"></span>جارٍ التحقق من الجلسة…</div>';
  checkSessionInBackground();
}

async function checkSessionInBackground(){
  try{
    await sb.from("employees").select("id", { count: "exact", head: true });
    await ensureSeed();
    if(await restoreSession()) return; // enterApp() بدّلت العرض إلى لوحة التحكم
    // لا توجد جلسة مسجلة: أزل رسالة التحقق واترك شاشة الدخول ظاهرة
    const m = $("#login-msg");
    if(m && m.textContent.includes("جارٍ التحقق")) m.innerHTML = "";
  }catch(err){
    if(currentUser) return; // تم الدخول أثناء الفحص — لا تقاطع المستخدم
    showSetupError(err);
  }
}

function showSetupError(err){
  MODE = "setup";
  showView("view-setup");
  const card = $("#view-setup .card");
  const warn = document.createElement("div");
  warn.className = "err";
  warn.textContent = "تعذر الاتصال بـ Supabase — تأكد من تنفيذ schema.sql وصحة المفاتيح في app.js. التفاصيل: " + (err && err.message ? err.message : err);
  card.prepend(warn);
}
$("#btn-demo").addEventListener("click", async () => {
  MODE = "local";
  await ensureSeed();
  if(await restoreSession()) return;
  showView("view-login");
  showMsg($("#login-msg"), "وضع المعاينة: البيانات تُحفظ في هذا المتصفح فقط.", "note");
});

// زر الرجوع للأعلى — يظهر بعد التمرير لأسفل ويعمل من أي تبويب بما فيه التقارير
window.addEventListener("scroll", () => { const b = $("#btn-top"); if(b) b.classList.toggle("hidden", window.scrollY < 400); }, { passive: true });
$("#btn-top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

init();
