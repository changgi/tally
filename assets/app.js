/*!
 * app.js — Tally 화면. 셈은 tally.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, REGISTER_DAYS, SUBMIT_DAY,
  classify, rowVerdict,
} from "./tally.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `철 ${NF.format(s.stats.rows)}건 · ${NF.format(s.stats.totalCount)}건 · 처리과 ${NF.format(s.stats.depts)} · 대상 연도 ${s.targetYear ?? "—"} · 지적 ${NF.format(s.stats.findings)}`,
    empty: "생산현황 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 등록번호(또는 철제목·처리과) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (y, a) => `대상 연도 ${y ?? "—"} · 기준일 ${a}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 전자문서시스템의 통계와 대장을 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      id_missing: { title: () => "등록번호가 없습니다", text: (d) => `${NF.format(d.n)}건에 등록번호가 없습니다. 통보 목록에서 이 철을 가리킬 번호가 필요합니다.` },
      dept_missing: { title: () => "처리과가 없습니다", text: (d) => `${NF.format(d.n)}건에 처리과가 없습니다. 생산현황은 처리과별로 취합되므로, 없으면 어느 부서 몫인지 셀 수 없습니다.` },
      owner_missing: { title: () => "담당자가 없습니다", text: (d) => `${NF.format(d.n)}건에 담당자가 없습니다. 나중에 그 철을 다시 볼 사람을 남겨 주세요.` },
      year_missing: { title: () => "생산연도가 없습니다", text: (d) => `${NF.format(d.n)}건에 생산연도가 없습니다. 전년도 생산분인지 판단할 수 없습니다.` },
      year_unclear: { title: () => "생산연도를 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 네 자리 연도로 적어 주세요.` },
      year_off: { title: () => "대상 연도 밖에서 생산된 철입니다", text: (d) => `${NF.format(d.n)}건의 생산연도가 대상 연도(${d.targetYear ?? "—"})와 다릅니다. 전년도 생산분만 통보 대상이므로, 이 철은 빼거나 이전 연도 대장에 넣어야 합니다.` },
      year_mismatch: { title: () => "생산연도와 생산일이 어긋납니다", text: (d) => `${NF.format(d.n)}건은 적힌 생산연도와 생산일의 연도가 다릅니다. 둘 중 하나가 틀렸습니다.` },
      type_missing: { title: () => "기록물유형이 없습니다", text: (d) => `${NF.format(d.n)}건에 유형이 없습니다. 유형이 있어야 매체와 보존기간을 견줄 수 있습니다.` },
      type_unclear: { title: () => "기록물유형을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 유형이 있습니다. 일반문서·전자문서·도면·카드·사진·필름·영상·음성·간행물·행정박물·웹기록 가운데 하나로 적어 주세요.` },
      media_missing: { title: () => "매체가 없습니다", text: (d) => `${NF.format(d.n)}건에 매체가 없습니다. 종이·전자·필름·테이프·실물 가운데 하나로 적어 주세요.` },
      media_unclear: { title: () => "매체를 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 매체가 있습니다.` },
      media_mismatch: { title: () => "유형과 매체가 맞지 않습니다", text: (d) => `${NF.format(d.n)}건은 유형과 매체가 어울리지 않습니다(예: ${d.sample || "영상 / 종이"}). 영상 기록이 종이로 적혀 있다면 매체를 전자나 테이프로 고치세요.` },
      produced_missing: { title: () => "생산일이 없습니다", text: (d) => `${NF.format(d.n)}건에 생산일이 없습니다. 등록이 늦었는지 셀 수 없습니다.` },
      register_missing: { title: () => "등록일이 없습니다", text: (d) => `${NF.format(d.n)}건에 등록일이 없습니다. 등록하지 않은 기록은 통보 목록에도 들어가지 않습니다.` },
      register_before: { title: () => "등록일이 생산일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건은 등록일이 생산일보다 앞섭니다. 날짜를 다시 확인해 주세요.` },
      register_late: { title: () => "등록이 늦었습니다", text: (d) => `${NF.format(d.n)}건은 생산일에서 ${REGISTER_DAYS}일을 넘겨 등록됐습니다(가장 긴 간격 ${NF.format(Math.max(...(d.daysList || [0])))}일). 정리 기간이 밀린 이유를 남기고, 다음 해에는 생산 직후 등록하세요.` },
      count_missing: { title: () => "건수가 없습니다", text: (d) => `${NF.format(d.n)}건에 건수가 없습니다. 생산현황은 철별 건수의 합으로 통보되므로, 빈 칸은 통계를 비웁니다.` },
      count_zero: { title: () => "건수가 0입니다", text: (d) => `${NF.format(d.n)}건의 건수가 0입니다. 기록이 없다면 철을 만들 이유가 없고, 있다면 숫자가 틀렸습니다.` },
      retention_missing: { title: () => "보존기간이 없습니다", text: (d) => `${NF.format(d.n)}건에 보존기간이 없습니다. 기록관리기준표에서 확인해 적어 주세요.` },
      retention_unclear: { title: () => "보존기간을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 영구·준영구·30년·10년·5년·3년·1년 가운데 하나로 적어 주세요.` },
      class_missing: { title: () => "비밀등급이 없습니다", text: (d) => `${NF.format(d.n)}건에 공개 구분이 없습니다. 공개·부분공개·비공개·비밀 가운데 하나로 적어 주세요.` },
      class_unclear: { title: () => "비밀등급을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다.` },
      reason_missing: { title: () => "비공개 사유가 없습니다", text: (d) => `${NF.format(d.n)}건은 “${d.sample || "비공개"}”인데 사유가 비어 있습니다. 사유가 없으면 공개 여부를 다시 볼 수 없습니다.` },
      file_missing: { title: () => "철제목이 없습니다", text: (d) => `${NF.format(d.n)}건에 철제목이 없습니다. 등록번호만으로는 그 철이 무엇인지 알 수 없습니다.` },
      arranged_missing: { title: () => "정리 상태가 없습니다", text: (d) => `${NF.format(d.n)}건에 정리 상태가 없습니다. 완료·진행·미착수 가운데 하나로 적어 주세요.` },
      arranged_unclear: { title: () => "정리 상태를 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다.` },
      arranged_none: { title: () => "정리가 시작되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 정리가 미착수입니다. 2월 말까지 정리를 마치지 못하면 통보 일정이 밀립니다.` },
      arranged_progress: { title: () => "정리가 끝나지 않았습니다", text: (d) => `${NF.format(d.n)}건은 정리가 진행 중입니다. 등록사항과 실물이 맞는지 확인하고 완료로 바꾸세요.` },
      dup_id: { title: () => "등록번호가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 등록번호를 씁니다. 통보 목록에서 한 철이 다른 철을 덮습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 시스템 통계와 대장을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identify: "등록번호·처리과·담당자를 빠짐없이 적습니다. 처리과가 비면 그 철은 어느 부서 통보에도 들어가지 않습니다.",
      year: "모든 철의 생산연도를 네 자리로 맞춥니다. 대상 연도 밖의 철은 빼거나 그 연도 대장으로 옮깁니다.",
      type: "유형과 매체를 짝으로 확인합니다. 영상·음성은 전자나 테이프, 행정박물은 실물, 웹기록은 전자로 적습니다.",
      registration: "생산일에서 30일 안에 등록일을 남깁니다. 등록일이 빈 철은 전자문서시스템에서 등록 이력을 찾아 채웁니다.",
      count: "건수를 숫자로 채우고, 같은 등록번호가 두 줄에 나오지 않게 합니다.",
      retention: "기록관리기준표에서 보존기간을 확인해 영구·준영구·30년·10년·5년·3년·1년 가운데 하나로 적습니다.",
      disclosure: "공개 구분을 적고, 비공개·부분공개·비밀은 사유를 함께 남깁니다.",
      arrangement: "2월 말까지 정리를 마치고, 철제목과 정리 상태를 완료로 바꿉니다.",
    },
    report: (r) => [
      `철 ${NF.format(r.stats.rows)}건, ${NF.format(r.stats.totalCount)}건을 등록번호·처리과, 생산연도, 유형·매체, 등록일, 건수, 보존기간, 비밀등급, 정리의 여덟 신호에 견주었습니다(기준일 ${r.asOf}, 대상 연도 ${r.targetYear ?? "—"}).`,
      `처리과는 ${NF.format(r.stats.depts)}곳, 유형은 ${NF.format(r.stats.types)}가지이고, 대상 연도 밖의 철이 ${NF.format(r.stats.offYear)}건, 30일을 넘겨 등록된 철이 ${NF.format(r.stats.late)}건, 등록번호가 겹친 철이 ${NF.format(r.stats.duplicates)}건입니다.`,
      `정리가 끝난 철은 ${NF.format(r.stats.arrangedDone)}건이고, 비공개·부분공개·비밀 기록이 ${NF.format(r.stats.secret)}건, 보존기간 영구인 철이 ${NF.format(r.stats.permanent)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 철 평균은 ${d1(r.stats.avgRow)}점, 판정은 ${r.score.toFixed(1)} ${r.grade}입니다.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 등록대장·전자문서시스템의 통계와 같은지, 기록물 실물이 등록사항과 맞는지는 확인하지 못합니다. 기준은 「공공기록물 관리에 관한 법률」 제18조·제19조제7항과 같은 법 시행령 제24조·제33조입니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}철`,
    identNote: (n) => `${NF.format(n)}행`,
    deptNote: (n) => `${NF.format(n)}곳`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “연도 밖”은 생산연도가 대상 연도와 다른 철, “등록 지연”은 등록일이 없거나 30일을 넘긴 철, “중복”은 같은 등록번호를 쓰는 철입니다.` : "—"),
    band: {
      submit: `그대로 통보해도 되는 대장 — 남은 것은 ${SUBMIT_DAY} 전 시스템 통계와의 대조`,
      fix: "손볼 철이 남은 대장 — 연도·등록일·건수부터",
      hold: "통보 전에 정리부터 — 연도 밖·건수 누락·등록일 없는 철",
    },
    headers: { id: "등록번호", dept: "처리과", type: "유형", year: "생산연도", count: "건수", verdict: "판정" },
    type: { document: "일반문서", electronic: "전자문서", drawing: "도면", card: "카드", photo: "사진", film: "필름", video: "영상", audio: "음성", publication: "간행물", object: "행정박물", web: "웹기록", other: "기타" },
    verdict: { ready: "제출 가능", fix: "보완 필요", hold: "제출 불가" },
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} files · ${NF.format(s.stats.totalCount)} items · ${NF.format(s.stats.depts)} units · target year ${s.targetYear ?? "—"} · ${NF.format(s.stats.findings)} findings`,
    empty: "Waiting for a production ledger.",
    noDoc: "No ledger to check.",
    badHeader: "No registration number (or file title / unit) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (y, a) => `target year ${y ?? "—"} · as of ${a}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the ledger against the system statistics.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      id_missing: { title: () => "No registration number", text: (d) => `${NF.format(d.n)} files have no registration number. The report needs a number to point at each file.` },
      dept_missing: { title: () => "No unit", text: (d) => `${NF.format(d.n)} files name no unit. Production figures are gathered by unit, so without it the share cannot be counted.` },
      owner_missing: { title: () => "No owner", text: (d) => `${NF.format(d.n)} files name no owner. Leave the person who will look at the file again.` },
      year_missing: { title: () => "No production year", text: (d) => `${NF.format(d.n)} files give no production year. Whether they belong to last year cannot be judged.` },
      year_unclear: { title: () => "The production year cannot be read", text: (d) => `${NF.format(d.n)} files contain a value such as “${d.sample || "—"}”. Write a four-digit year.` },
      year_off: { title: () => "Produced outside the target year", text: (d) => `${NF.format(d.n)} files give a year other than the target year (${d.targetYear ?? "—"}). Only last year's production is reported, so these belong elsewhere.` },
      year_mismatch: { title: () => "Year and production date disagree", text: (d) => `${NF.format(d.n)} files give a production year that differs from the year in the production date. One of the two is wrong.` },
      type_missing: { title: () => "No record type", text: (d) => `${NF.format(d.n)} files give no type. The type is needed to check media and retention against it.` },
      type_unclear: { title: () => "The record type cannot be read", text: (d) => `${NF.format(d.n)} files contain a type such as “${d.sample || "—"}”. Write general document, electronic document, drawing, card, photograph, film, video, audio, publication, museum object or web record.` },
      media_missing: { title: () => "No media", text: (d) => `${NF.format(d.n)} files give no media. Write paper, electronic, film, tape or object.` },
      media_unclear: { title: () => "The media cannot be read", text: (d) => `${NF.format(d.n)} files contain media such as “${d.sample || "—"}”.` },
      media_mismatch: { title: () => "Type and media do not fit together", text: (d) => `${NF.format(d.n)} files pair a type with a media that does not suit it (for example ${d.sample || "video / paper"}). A video record on paper should be electronic or tape.` },
      produced_missing: { title: () => "No production date", text: (d) => `${NF.format(d.n)} files give no production date. Whether registration was late cannot be counted.` },
      register_missing: { title: () => "No registration date", text: (d) => `${NF.format(d.n)} files give no registration date. A record that was never registered never reaches the report.` },
      register_before: { title: () => "Registered before production", text: (d) => `${NF.format(d.n)} files were registered before the production date. Check the dates.` },
      register_late: { title: () => "Registered late", text: (d) => `${NF.format(d.n)} files were registered more than ${REGISTER_DAYS} days after production (longest ${NF.format(Math.max(...(d.daysList || [0])))} days). Record why arrangement slipped and register right after production next year.` },
      count_missing: { title: () => "No item count", text: (d) => `${NF.format(d.n)} files give no item count. Production figures are the sum of item counts, so a blank empties the statistics.` },
      count_zero: { title: () => "The count is zero", text: (d) => `${NF.format(d.n)} files count zero items. If there is nothing, the file need not exist; if there is, the number is wrong.` },
      retention_missing: { title: () => "No retention period", text: (d) => `${NF.format(d.n)} files give no retention period. Check the records schedule and write it in.` },
      retention_unclear: { title: () => "The retention period cannot be read", text: (d) => `${NF.format(d.n)} files contain a value such as “${d.sample || "—"}”. Write permanent, semi-permanent, 30, 10, 5, 3 or 1 year.` },
      class_missing: { title: () => "No disclosure class", text: (d) => `${NF.format(d.n)} files give no disclosure class. Write open, partially open, non-public or classified.` },
      class_unclear: { title: () => "The disclosure class cannot be read", text: (d) => `${NF.format(d.n)} files contain a class such as “${d.sample || "—"}”.` },
      reason_missing: { title: () => "No reason for restriction", text: (d) => `${NF.format(d.n)} files are “${d.sample || "non-public"}” with no reason given. Without a reason the restriction cannot be reviewed.` },
      file_missing: { title: () => "No file title", text: (d) => `${NF.format(d.n)} files have no title. A registration number alone does not say what the file is.` },
      arranged_missing: { title: () => "No arrangement status", text: (d) => `${NF.format(d.n)} files give no arrangement status. Write done, in progress or not started.` },
      arranged_unclear: { title: () => "The arrangement status cannot be read", text: (d) => `${NF.format(d.n)} files contain a status such as “${d.sample || "—"}”.` },
      arranged_none: { title: () => "Arrangement has not started", text: (d) => `${NF.format(d.n)} files are not started. Missing the end of February pushes the reporting schedule.` },
      arranged_progress: { title: () => "Arrangement is unfinished", text: (d) => `${NF.format(d.n)} files are in progress. Check the registration against the actual records, then mark them done.` },
      dup_id: { title: () => "Registration numbers overlap", text: (d) => `${NF.format(d.n)} files share one registration number. In the report one file hides another.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking the ledger against the system statistics.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      identify: "Fill in registration number, unit and owner. A file without a unit belongs to no unit's report.",
      year: "Set every file's production year to four digits. Move files outside the target year out of this ledger.",
      type: "Check type and media as a pair: video and audio as electronic or tape, museum objects as objects, web records as electronic.",
      registration: "Leave a registration date within 30 days of production. For blank ones, find the registration history in the document system.",
      count: "Fill in a numeric item count, and keep one registration number on one line.",
      retention: "Take the retention period from the records schedule and write permanent, semi-permanent, 30, 10, 5, 3 or 1 year.",
      disclosure: "Write the disclosure class, and give a reason for non-public, partially open or classified files.",
      arrangement: "Finish arrangement by the end of February and set the title and status to done.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} files and ${NF.format(r.stats.totalCount)} items were judged on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement (as of ${r.asOf}, target year ${r.targetYear ?? "—"}).`,
      `There are ${NF.format(r.stats.depts)} units and ${NF.format(r.stats.types)} types; ${NF.format(r.stats.offYear)} files fall outside the target year, ${NF.format(r.stats.late)} were registered more than 30 days after production, and ${NF.format(r.stats.duplicates)} share a registration number.`,
      `${NF.format(r.stats.arrangedDone)} files are fully arranged, ${NF.format(r.stats.secret)} are restricted or classified, and ${NF.format(r.stats.permanent)} are permanent.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average file scores ${d1(r.stats.avgRow)} and the verdict is ${r.score.toFixed(1)} ${r.grade}.`,
      `This tool counts only what the ledger says. It cannot check whether the ledger matches the document system's statistics or the actual records. The basis is Articles 18 and 19(7) of the Public Records Management Act and Articles 24 and 33 of its Enforcement Decree. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} files`,
    identNote: (n) => `${NF.format(n)} rows`,
    deptNote: (n) => `${NF.format(n)} units`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Outside year” means a production year other than the target; “registration late” means no registration date or more than 30 days; “duplicate” means the same registration number on more than one file.` : "—"),
    band: {
      submit: "A ledger fit to report as it is — what remains is checking it against the system statistics",
      fix: "Files to fix — start with year, registration date and item counts",
      hold: "Arrange before reporting — files outside the year, missing counts or registration",
    },
    headers: { id: "Registration no", dept: "Unit", type: "Type", year: "Year", count: "Items", verdict: "Verdict" },
    type: { document: "General document", electronic: "Electronic document", drawing: "Drawing", card: "Card", photo: "Photograph", film: "Film", video: "Video", audio: "Audio", publication: "Publication", object: "Museum object", web: "Web record", other: "Other" },
    verdict: { ready: "ready", fix: "needs fixing", hold: "do not submit" },
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-count", "#k-depts"]) $(id).textContent = "0";
  $("#k-flagged").textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#dept-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#dept-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.targetYear, r.asOf);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "submit" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderDeptTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0, targetYear: state ? state.targetYear : null };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-count").textContent = NF.format(r.stats.totalCount);
  $("#k-depts").textContent = NF.format(r.stats.depts);
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const c = classify(row);
  return {
    year: c.year !== null && state && c.year !== state.targetYear,
    late: !c.registered || (c.gap !== null && c.gap > REGISTER_DAYS) || (c.produced && c.gap < 0),
    dup: row._dup === true,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const dups = new Set();
  const seen = new Map();
  for (const row of r.rows) {
    const k = (row.id || "").toLowerCase();
    if (!k) continue;
    if (seen.has(k)) { dups.add(seen.get(k)); dups.add(row.i); }
    else seen.set(k, row.i);
  }
  for (const row of r.rows) row._dup = dups.has(row.i);
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classify(row);
    let verdict = rowVerdict(row, { targetYear: r.targetYear });
    if (verdict === "ready" && row._dup) verdict = "fix";
    const cells = [
      [row.id || t.noDate, row.id ? "" : "bad"],
      [row.dept || t.noDate, row.dept ? "" : "bad"],
      [c.type ? t.type[c.type] || c.type : (row.typeRaw || t.noDate), c.type && c.type !== "other" ? "" : "warn"],
      [row.yearRaw || t.noDate, state && c.year !== null && c.year !== state.targetYear ? "bad" : ""],
      [c.count === null ? t.noDate : NF.format(c.count), c.count ? "" : "bad"],
      [t.verdict[verdict] || verdict, verdict === "ready" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderDeptTable(r) {
  const tb = $("#dept-table tbody");
  tb.innerHTML = "";
  $("#dept-note").textContent = t.deptNote(r.stats.departments.length);
  for (const d of r.stats.departments) {
    const tr = document.createElement("tr");
    const cells = [d.dept, NF.format(d.rows), NF.format(d.count), NF.format(d.permanent), NF.format(d.flagged)];
    cells.forEach((text, i) => {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (i === 4 && d.flagged > 0) td.dataset.k = "bad";
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Production ledger — Tally" : "생산현황 대장 — Tally"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("tally-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("tally-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
