/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 철별": "03 — By file",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"15행 · 14열": "15 rows · 14 columns",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 미만": "under 90",
"90점 이상": "90 and above",
"90점 이상 그대로 통보 · 70–90점 보완 후 통보 · 70점 미만 정리부터": "90 and above: report as it is · 70–90: fix then report · under 70: arrange first",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Tally — 이 생산현황": "Tally — this production ledger",
"Tally — 이 생산현황, 5월 31일까지 낼 수 있나": "Tally — can this production ledger be reported by 31 May",
"Tally 홈": "Tally home",
"Tally 화면 — 생산현황 대장의 여덟 신호 판정": "Tally — eight signals on a production ledger",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「공공기록물 관리에 관한 법률」 제19조제7항과 같은 법 시행령 제33조는 공공기관이 매년 5월 31일까지 관할 기록관 또는 특수기록관의 장에게 전년도 기록물 생산현황을 통보하도록 정합니다. 통보는 기록물 및 기록물철 등록정보를 전자기록생산시스템을 통하여 제출하는 방식입니다. 이 도구는 대장의 모든 철이 한 해(대장에서 가장 많은 생산연도) 안에 있는지부터 봅니다.": "Article 19(7) of the Public Records Management Act and Article 33 of its Enforcement Decree require a public institution to report the previous year's records production to the head of its archives by 31 May each year. The report is made by submitting the registration data of records and records files through the electronic records system. This tool first checks whether every file in the ledger falls in one year — the year that appears most often.",
"같은 법 시행령 제24조는 매년 2월 말까지 전년도에 생산을 완결한 기록물의 정리를 마치도록 하고, 법 제18조는 생산한 기록물을 등록·분류·편철하도록 정합니다. 이 도구는 생산일에서 30일을 넘겨 등록된 철과 등록일이 아예 없는 철을 지적하고, 정리 상태가 완료가 아닌 철을 따로 셉니다. 30일은 실무 기준이며, 기관의 지침이 다르면 그 기준을 따르십시오.": "Article 24 of the same decree requires arrangement of the previous year's completed records to be finished by the end of February, and Article 18 of the Act requires records to be registered, classified and filed. This tool flags files registered more than 30 days after production and files with no registration date, and counts files whose arrangement is not done. The 30 days is a working rule; where an institution's own guidance differs, follow that.",
"건수": "Items",
"건수·중복": "Counts",
"규칙": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"등록 시한": "Registration",
"등록 지연": "Registered late",
"등록번호": "Registration no",
"등록번호·처리과·연도": "Number, unit, year",
"막대 하나가 기록물철 하나이고, 길이는 그 철의 점수입니다. 점수가 낮은 철부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 철에는 표시를 붙였습니다.": "One bar is one records file, and its length is that file's score. Fixing the lowest scores first lifts the whole ledger fastest. Files under 90 are marked.",
"만든 사람": "Made by",
"매체 불일치": "media mismatch",
"머리글 예 — 등록번호, 처리과, 담당자, 기록물유형, 생산연도, 생산일, 등록일, 건수, 매체, 보존기간, 비밀등급, 비공개사유, 철제목, 정리상태. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Registration no, Unit, Owner, Type, Year, Produced on, Registered on, Items, Media, Retention, Class, Reason, File, Arrangement. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 기록물철 한 개당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 생산연도는 네 자리로, 유형은 일반문서·전자문서·도면·카드·사진·필름·영상·음성·간행물·행정박물·웹기록 가운데, 매체는 종이·전자·필름·테이프·실물 가운데 하나로 적어 주세요. 보존기간은 영구·준영구·30년·10년·5년·3년·1년, 정리 상태는 완료·진행·미착수로 적습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line, then one line per records file. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as it is. Write the production year in four digits; the type as general document, electronic document, drawing, card, photograph, film, video, audio, publication, museum object or web record; and the media as paper, electronic, film, tape or object. Write the retention as permanent, semi-permanent, 30, 10, 5, 3 or 1 year, and the arrangement as done, in progress or not started. The ledger is read inside the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy the text",
"문제 유형 필터": "Problem filter",
"민원봉사과": "Civil Service",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 대장이며, 실제 기록물과 관계가 없습니다.": "A pasted ledger is read inside the browser and nothing is stored when the check ends. The report and CSV are created only when you save them yourself. Every sample is a fictional ledger of a fictional agency (Hanbit District Office) and has nothing to do with real records.",
"비우기": "Clear",
"사용 안내": "How to use",
"생산연도": "Production year",
"생산연도가 섞인 철, 등록일이 없는 기록, 건수가 빈 줄을 통보 전에 짚습니다.": "Files from another year, records with no registration date, blank item counts — caught before reporting.",
"생산현황 대장": "Production ledger",
"생산현황 대장 넣기로 바로 가기": "Skip to the production ledger",
"생산현황 대장의 철마다 등록번호·처리과, 생산연도, 유형·매체, 등록일, 건수, 보존기간, 비밀등급, 정리를 여덟 신호로 판정하고 통보 전에 고칠 철을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every file in a production ledger on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement in eight signals, and points at the files to fix before reporting. It neither stores nor sends the ledger anywhere.",
"생산현황 대장의 철마다 등록번호와 처리과, 생산연도, 유형과 매체, 등록일, 건수, 보존기간, 비밀등급, 정리 상태를 여덟 신호로 판정합니다. 전년도 밖에서 생산된 철, 등록일이 비어 있는 기록, 건수가 빠진 줄, 정리가 끝나지 않은 철을 행 번호로 짚고 5월 31일 전에 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Judge every file in a production ledger on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement in eight signals, and see files produced outside the target year, records without a registration date and blank item counts by row. The ledger is never sent.",
"생산현황 통보 판정": "Production reporting check",
"생산현황은 5월 31일까지, 기록관으로": "Production figures go to the archives by 31 May",
"숫자에 조건을 붙여": "Put the conditions under the number",
"심각도 필터": "Severity filter",
"어느 철부터 손봐야 하나": "Which file to fix first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"연도 밖": "outside year",
"영구": "Permanent",
"영상": "Video",
"유형": "Type",
"이 대장, 5월 31일에 낼 수 있나": "Can this ledger be reported by 31 May?",
"이 도구는 대장에 적힌 글자만 셉니다. 등록대장과 실제 기록물이 맞는지, 전자문서시스템의 생산현황 통계와 같은지는 열어 보지 않습니다. 유형·매체 분류와 보존기간 책정은 기관의 기록관리기준표에 따라 달리 볼 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “통보 전에 사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the ledger says. It does not open the register or the records to see whether they match, nor the document system's statistics. Type, media and retention can be judged differently under an agency's own records schedule, so a low score means “a person should look again before reporting”, not “this is wrong”. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the ledger in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"일반문서": "General document",
"전년도 기록물 생산현황 대장을 여덟 신호로. 낼 수 없는 철을 행 번호로 짚습니다.": "A year's production ledger on eight signals. Files that cannot be reported, caught by row.",
"전년도 밖": "Outside year",
"전송": "sent",
"전자문서": "Electronic document",
"전체": "All",
"점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 철만 분모로 셉니다. 입수한 파일이 없는 철에는 해시를 묻지 않고, 공개 기록에는 비공개 사유를 묻지 않습니다. 대상 연도는 대장에서 가장 많은 생산연도로 잡습니다.": "The score is the sum of eight signals. Each signal counts only the files it applies to as its denominator: no hash is asked of a file with no input, and no restriction reason is asked of an open record. The target year is the production year that appears most often in the ledger.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 철 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same ledger back in and record how the score and the number of flagged files moved.",
"정리 미완": "Not arranged",
"정리·철": "Arrangement",
"정리는 2월 말까지, 등록은 생산 즉시": "Arrangement by the end of February, registration at production",
"정보화담당관": "Digital Office",
"제출 가능": "ready",
"주요 섹션": "Main sections",
"중복": "Duplicate",
"지적": "findings",
"지적 14건": "14 findings",
"처리과": "Unit",
"처리과별 합계": "Totals by unit",
"철": "files",
"철 수와 건수, 대상 연도, 적용한 기준과 그 근거를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 통보 전에 다시 볼 철과 자리를 정리할 뿐입니다.": "The number of files and items, the target year, the rule applied and its basis are written together. This report does not evaluate anyone's work; it lists the files and places to look at again before reporting.",
"철마다 한 줄이면 됩니다": "One line per file is enough",
"철별": "By file",
"철별 점수": "Score by file",
"총 건수": "total items",
"통보 전에 고칠 세 가지": "Three things to fix before reporting",
"통보 점수": "Reporting score",
"통보할 수 있는 대장인가": "is this a ledger fit to report?",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛구청 2026년 생산현황": "Sample · Hanbit District Office, 2026 production",
"표본 — 그대로 통보할 대장": "Sample — a ledger fit to report",
"표본 — 보완할 철이 있는 대장": "Sample — a ledger with files to fix",
"표본 생산현황 대장 판정 요약": "Sample production ledger verdict summary",
"표본 철": "sample files",
"한 해의 기록,": "A year of records,",
"한 해의 기록, 통보할 수 있는 대장인가": "A year of records — is this a ledger fit to report?",
"할 일": "To do",
"합계는 대장에 적힌 건수를 그대로 더한 값입니다. 전자문서시스템의 생산현황 통계와 맞는지는 사람이 대조해야 합니다.": "The totals add up the item counts as written in the ledger. Whether they match the document system's production statistics is for a person to check.",
"행정지원과": "Administration",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Tally — can this production ledger be reported by 31 May";
  var META_EN = {"og:locale": "en_US", "og:title": "Can this production ledger be reported by 31 May", "og:description": "A year's records judged on eight signals. Files that cannot be reported are listed by row.", "twitter:title": "Tally — can this production ledger be reported by 31 May", "twitter:description": "Files from another year, records with no registration date, blank item counts — caught before the deadline.", "description": "Judge every file in a records production ledger on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement in eight signals, and see which files cannot be reported yet. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
