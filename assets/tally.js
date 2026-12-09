/*!
 * tally.js — 기록물 생산현황 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」 제17조(기록물의 생산의무) — 업무 수행 과정에서 기록물 생산.
 *  · 같은 법 제18조(기록물의 등록·분류·편철 등) — 생산 즉시 등록하고 분류·편철.
 *  · 같은 법 제19조제7항 및 시행령 제33조(처리과의 기록물생산현황 통보) — 공공기관은 매년
 *    5월 31일까지 관할 기록관·특수기록관의 장에게 전년도의 기록물 생산현황을 통보하고,
 *    기록물 및 기록물철 등록정보를 전자기록생산시스템을 통하여 제출한다.
 *  · 같은 법 시행령 제24조(기록물의 정리) — 매년 2월 말까지 전년도 생산 종결 기록물의 정리 완료.
 *  · 같은 법 시행규칙 제4조(기록물의 등록) — 등록 항목(등록번호·생산자·생산일 등).
 *
 * 이 도구는 대장에 적힌 사실만 센다. 실제 등록대장·전자문서시스템의 값과 맞는지는 열어 보지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const REGISTER_DAYS = 30;   /* 생산일로부터 등록까지 — 실무상 30일 안 */
export const SUBMIT_DAY = "5월 31일";

export const AXES = [
  { key: "identify", ko: "식별·담당", en: "Identity", max: 10 },
  { key: "year", ko: "생산연도", en: "Production year", max: 14 },
  { key: "type", ko: "유형·매체", en: "Type and media", max: 12 },
  { key: "registration", ko: "등록 시한", en: "Registration", max: 16 },
  { key: "count", ko: "건수·중복", en: "Counts", max: 12 },
  { key: "retention", ko: "보존기간", en: "Retention", max: 12 },
  { key: "disclosure", ko: "비밀·공개", en: "Classification", max: 12 },
  { key: "arrangement", ko: "정리·철", en: "Arrangement", max: 12 },
];

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["등록번호", "기록물등록번호", "문서번호", "관리번호", "id", "registration no", "reg no", "record id"],
  dept: ["처리과", "부서", "생산부서", "소관부서", "담당부서", "dept", "department", "unit"],
  owner: ["담당자", "생산자", "기록물생산자", "작성자", "owner", "author", "producer"],
  type: ["기록물유형", "유형", "기록물종류", "종류", "type", "record type", "format"],
  year: ["생산연도", "연도", "생산년도", "year", "production year"],
  produced: ["생산일", "생산일자", "접수일", "작성일", "produced", "produced on", "created"],
  registered: ["등록일", "등록일자", "registered", "registered on", "registration date"],
  count: ["건수", "수량", "건", "count", "items", "quantity"],
  media: ["매체", "매체구분", "형태", "media", "medium", "carrier"],
  retention: ["보존기간", "보존년한", "retention", "retention period"],
  klass: ["비밀등급", "공개구분", "공개여부", "비밀", "class", "classification", "disclosure"],
  reason: ["비공개사유", "비밀사유", "공개제한사유", "사유", "reason", "restriction reason"],
  file: ["철제목", "기록물철", "기록물철명", "단위과제", "file", "file title", "series"],
  arranged: ["정리상태", "정리", "편철상태", "arranged", "arrangement", "status"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined && map.file === undefined && map.dept === undefined) {
    return { ok: false, error: "header" };
  }
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      dept: pick("dept"),
      owner: pick("owner"),
      typeRaw: pick("type"),
      yearRaw: pick("year"),
      producedRaw: pick("produced"),
      registeredRaw: pick("registered"),
      countRaw: pick("count"),
      mediaRaw: pick("media"),
      retentionRaw: pick("retention"),
      classRaw: pick("klass"),
      reasonRaw: pick("reason"),
      fileRaw: pick("file"),
      arrangedRaw: pick("arranged"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function typeKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/행정\s*박물|박물|상징물|기념품|museum|artefact|artifact/.test(s)) return "object";
  if (/웹\s*기록|웹사이트|web/.test(s)) return "web";
  if (/간행물|발간물|publication/.test(s)) return "publication";
  if (/음성|오디오|audio|sound/.test(s)) return "audio";
  if (/영상|동영상|비디오|video/.test(s)) return "video";
  if (/필름|film/.test(s)) return "film";
  if (/사진|이미지|photograph|photo|image/.test(s)) return "photo";
  if (/도면|설계도|drawing|plan/.test(s)) return "drawing";
  if (/카드|card/.test(s)) return "card";
  if (/전자\s*문서|전자파일|electronic document/.test(s)) return "electronic";
  if (/일반\s*문서|일반문서|문서|general document|document/.test(s)) return "document";
  return "other";
}

export function mediaKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/실물|박물|object|physical/.test(s)) return "object";
  if (/테이프|카세트|tape|cassette/.test(s)) return "tape";
  if (/필름|film|negative/.test(s)) return "film";
  if (/전자|디지털|파일|electronic|digital|file/.test(s)) return "electronic";
  if (/종이|서면|인쇄|paper|print/.test(s)) return "paper";
  return "other";
}

export function retentionKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/준영구|semi/.test(s)) return "semi";
  if (/영구|permanent/.test(s)) return "permanent";
  if (/30\s*년|30\s*year/.test(s)) return "y30";
  if (/10\s*년|10\s*year/.test(s)) return "y10";
  if (/5\s*년|5\s*year/.test(s)) return "y5";
  if (/3\s*년|3\s*year/.test(s)) return "y3";
  if (/1\s*년|1\s*year/.test(s)) return "y1";
  return "other";
}

export function classKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/비밀|classified|secret/.test(s)) return "secret";
  if (/부분\s*공개|부분공개|partial/.test(s)) return "partial";
  if (/비공개|비공|non-?public|closed|restricted/.test(s)) return "closed";
  if (/공개|open|public/.test(s)) return "open";
  return "other";
}

export function arrangedKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/완료|done|complete|completed|finish/.test(s)) return "done";
  if (/진행|중|in progress|partial|ongoing/.test(s)) return "progress";
  if (/미착수|미정리|not started|not begun|pending|none/.test(s)) return "none";
  return "other";
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function parseYear(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/(\d{4})/);
  if (!m) return null;
  const y = Number(m[1]);
  return y >= 1900 && y <= 2100 ? y : null;
}

export function parseCount(raw) {
  const s = norm(raw).replace(/[, ]/g, "").replace(/(건|개|권|장|매|점|items?)$/i, "");
  if (!s || NONE.test(low(s))) return null;
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const DAY = 86400000;
export function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

export function parseAsOf(v) {
  if (v instanceof Date) return v;
  return parseDate(v) || parseDate(RULE_DATE);
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classify(raw) {
  const r = typeof raw === "string" ? { typeRaw: raw } : raw;
  return {
    type: typeKind(r.typeRaw),
    media: mediaKind(r.mediaRaw),
    retention: retentionKind(r.retentionRaw),
    klass: classKind(r.classRaw),
    arranged: arrangedKind(r.arrangedRaw),
    year: parseYear(r.yearRaw),
    produced: parseDate(r.producedRaw),
    registered: parseDate(r.registeredRaw),
    count: parseCount(r.countRaw),
    gap: daysBetween(parseDate(r.producedRaw), parseDate(r.registeredRaw)),
  };
}

/* 매체 정합 — 유형마다 어울리는 매체 */
const MEDIA_OK = {
  document: ["paper", "electronic"],
  electronic: ["electronic"],
  drawing: ["paper", "electronic"],
  card: ["paper", "electronic"],
  photo: ["paper", "electronic", "film"],
  film: ["film", "electronic"],
  video: ["tape", "electronic", "film"],
  audio: ["tape", "electronic"],
  publication: ["paper", "electronic"],
  object: ["object"],
  web: ["electronic"],
};

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "submit";
  if (score >= 70) return "fix";
  return "hold";
}

export function targetYearOf(rows) {
  const tally = new Map();
  for (const r of rows) {
    const y = parseYear(r.yearRaw);
    if (y) tally.set(y, (tally.get(y) || 0) + 1);
  }
  if (!tally.size) return null;
  return [...tally.entries()].sort((a, b) => (b[1] - a[1]) || (b[0] - a[0]))[0][0];
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const asOf = parseAsOf(opts.asOf);
  const rows = table.rows;
  const targetYear = opts.year || targetYearOf(rows);
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r);

    /* 1 — 식별·담당 */
    applicable.identify++;
    if (!r.id) { flag("identify", r.i); add("id_missing", "high", r.i); }
    if (!r.dept) { flag("identify", r.i); add("dept_missing", "med", r.i); }
    if (!r.owner || NONE.test(low(r.owner))) { flag("identify", r.i); add("owner_missing", "low", r.i); }

    /* 2 — 생산연도 */
    applicable.year++;
    if (c.year === null) {
      flag("year", r.i);
      add(r.yearRaw ? "year_unclear" : "year_missing", r.yearRaw ? "low" : "high", r.i, { sample: r.yearRaw });
    } else if (targetYear && c.year !== targetYear) {
      flag("year", r.i);
      add("year_off", "high", r.i, { sample: r.yearRaw, years: [c.year] });
    } else if (c.produced && c.produced.getUTCFullYear() !== c.year) {
      flag("year", r.i);
      add("year_mismatch", "med", r.i, { sample: `${c.year} / ${c.produced.toISOString().slice(0, 10)}` });
    }

    /* 3 — 유형·매체 */
    applicable.type++;
    if (c.type === null || c.type === "other") {
      flag("type", r.i);
      add(r.typeRaw ? "type_unclear" : "type_missing", "med", r.i, { sample: r.typeRaw });
    }
    if (c.media === null || c.media === "other") {
      flag("type", r.i);
      add(r.mediaRaw ? "media_unclear" : "media_missing", "med", r.i, { sample: r.mediaRaw });
    } else if (c.type && MEDIA_OK[c.type] && !MEDIA_OK[c.type].includes(c.media)) {
      flag("type", r.i);
      add("media_mismatch", "med", r.i, { sample: `${r.typeRaw} / ${r.mediaRaw}` });
    }

    /* 4 — 등록 시한 */
    applicable.registration++;
    if (!c.produced) { flag("registration", r.i); add("produced_missing", "med", r.i); }
    if (!c.registered) { flag("registration", r.i); add("register_missing", "high", r.i); }
    else if (c.produced && c.gap < 0) { flag("registration", r.i); add("register_before", "high", r.i, { days: c.gap }); }
    else if (c.gap !== null && c.gap > REGISTER_DAYS) {
      flag("registration", r.i);
      add("register_late", c.gap > 90 ? "high" : "med", r.i, { daysList: [c.gap] });
    }

    /* 5 — 건수·중복 */
    applicable.count++;
    if (c.count === null) { flag("count", r.i); add("count_missing", "high", r.i, { sample: r.countRaw }); }
    else if (c.count <= 0) { flag("count", r.i); add("count_zero", "high", r.i); }

    /* 6 — 보존기간 */
    applicable.retention++;
    if (c.retention === null || c.retention === "other") {
      flag("retention", r.i);
      add(r.retentionRaw ? "retention_unclear" : "retention_missing", "med", r.i, { sample: r.retentionRaw });
    }

    /* 7 — 비밀·공개 */
    applicable.disclosure++;
    if (c.klass === null || c.klass === "other") {
      flag("disclosure", r.i);
      add(r.classRaw ? "class_unclear" : "class_missing", "med", r.i, { sample: r.classRaw });
    } else if (c.klass !== "open" && (!r.reasonRaw || NONE.test(low(r.reasonRaw)))) {
      flag("disclosure", r.i);
      add("reason_missing", "high", r.i, { sample: r.classRaw });
    }

    /* 8 — 정리·철 */
    applicable.arrangement++;
    if (!r.fileRaw || NONE.test(low(r.fileRaw))) { flag("arrangement", r.i); add("file_missing", "med", r.i); }
    if (c.arranged === null || c.arranged === "other") {
      flag("arrangement", r.i);
      add(r.arrangedRaw ? "arranged_unclear" : "arranged_missing", "med", r.i, { sample: r.arrangedRaw });
    } else if (c.arranged !== "done") {
      flag("arrangement", r.i);
      add(c.arranged === "none" ? "arranged_none" : "arranged_progress", "med", r.i);
    }
  }

  /* 등록번호 중복 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) continue;
    const key = low(r.id);
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key).push(r.i);
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("identify", i); flag("count", i); add("dup_id", "high", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classify(r);
    let lost = 0;
    if (!r.id) lost += 8;
    if (!r.dept) lost += 4;
    if (!r.owner || NONE.test(low(r.owner))) lost += 2;
    if (c.year === null) lost += 10;
    else if (targetYear && c.year !== targetYear) lost += 16;
    else if (c.produced && c.produced.getUTCFullYear() !== c.year) lost += 6;
    if (c.type === null || c.type === "other") lost += 5;
    if (c.media === null || c.media === "other") lost += 4;
    else if (c.type && MEDIA_OK[c.type] && !MEDIA_OK[c.type].includes(c.media)) lost += 5;
    if (!c.produced) lost += 4;
    if (!c.registered) lost += 18;
    else if (c.produced && c.gap < 0) lost += 16;
    else if (c.gap !== null && c.gap > 90) lost += 12;
    else if (c.gap !== null && c.gap > REGISTER_DAYS) lost += 7;
    if (c.count === null) lost += 14;
    else if (c.count <= 0) lost += 14;
    if (c.retention === null || c.retention === "other") lost += 5;
    if (c.klass === null || c.klass === "other") lost += 5;
    else if (c.klass !== "open" && (!r.reasonRaw || NONE.test(low(r.reasonRaw)))) lost += 7;
    if (!r.fileRaw || NONE.test(low(r.fileRaw))) lost += 4;
    if (c.arranged === null || c.arranged === "other") lost += 4;
    else if (c.arranged !== "done") lost += 5;

    rowScore.push({
      i: r.i,
      title: r.fileRaw || r.id || `#${r.i}`,
      dept: r.dept,
      type: c.type,
      year: c.year,
      count: c.count,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      offYear: c.year !== null && targetYear !== null && c.year !== targetYear,
      late: !c.registered || (c.gap !== null && c.gap > REGISTER_DAYS) || (c.produced && c.gap < 0),
      duplicate: ids.get(low(r.id))?.length > 1,
      arranged: c.arranged !== "done",
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map(classify);
  const totalCount = classes.reduce((s, c) => s + (c.count || 0), 0);
  const deptMap = new Map();
  for (const r of rows) {
    const key = r.dept || "(미기재)";
    if (!deptMap.has(key)) deptMap.set(key, { dept: key, rows: 0, count: 0, flagged: 0, permanent: 0 });
    const d = deptMap.get(key);
    d.rows++;
    d.count += classify(r).count || 0;
    if (classify(r).retention === "permanent") d.permanent++;
    if (rowScore.find((x) => x.i === r.i)?.score < 90) d.flagged++;
  }

  const stats = {
    rows: rows.length,
    depts: deptMap.size,
    types: new Set(classes.map((c) => c.type).filter(Boolean)).size,
    totalCount,
    targetYear,
    offYear: rowScore.filter((x) => x.offYear).length,
    late: rowScore.filter((x) => x.late).length,
    duplicates: rowScore.filter((x) => x.duplicate).length,
    permanent: classes.filter((c) => c.retention === "permanent").length,
    secret: classes.filter((c) => c.klass === "secret" || c.klass === "closed" || c.klass === "partial").length,
    arrangedDone: classes.filter((c) => c.arranged === "done").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    departments: [...deptMap.values()].sort((a, b) => b.count - a.count),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, targetYear, asOf: asOf.toISOString().slice(0, 10), ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opts = {}) {
  const c = classify(row);
  const target = opts.targetYear || null;
  if (!row.id || !row.dept || !c.year || (target && c.year !== target) || !c.count || c.count <= 0) return "hold";
  const late = !c.registered || !c.produced || (c.gap !== null && c.gap > REGISTER_DAYS);
  const typeBad = c.type === null || c.type === "other" || c.media === null || c.media === "other"
    || (MEDIA_OK[c.type] && !MEDIA_OK[c.type].includes(c.media));
  const retentionBad = c.retention === null || c.retention === "other";
  const classBad = c.klass === null || c.klass === "other"
    || (c.klass !== "open" && (!row.reasonRaw || NONE.test(low(row.reasonRaw))));
  const arrangementBad = c.arranged !== "done" || !row.fileRaw || NONE.test(low(row.fileRaw));
  if (late || typeBad || retentionBad || classBad || arrangementBad) return "fix";
  return "ready";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Registration no", "Unit", "Owner", "Type", "Year", "Produced on", "Registered on", "Items", "Media", "Retention", "Class", "Reason", "File", "Arrangement", "Note", "Verdict", "Row score"]
    : ["행", "등록번호", "처리과", "담당자", "유형", "생산연도", "생산일", "등록일", "건수", "매체", "보존기간", "비밀등급", "비공개사유", "철제목", "정리상태", "비고", "판정", "행 점수"];
  const vmap = en
    ? { ready: "ready", fix: "needs fixing", hold: "do not submit" }
    : { ready: "제출 가능", fix: "보완 필요", hold: "제출 불가" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.dept, row.owner, row.typeRaw, row.yearRaw, row.producedRaw,
      row.registeredRaw, row.countRaw, row.mediaRaw, row.retentionRaw, row.classRaw, row.reasonRaw,
      row.fileRaw, row.arrangedRaw, row.noteRaw,
      vmap[rowVerdict(row, { targetYear: r.targetYear })] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
