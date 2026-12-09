import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, parseYear, parseCount,
  typeKind, mediaKind, retentionKind, classKind, arrangedKind,
  classify, rowVerdict, gradeOf, bandOf, targetYearOf, toCsv,
  AXES, VERSION, RULE_DATE, REGISTER_DAYS,
} from "../assets/tally.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const AS = "2026-12-09";
const run = (t, asOf = AS) => analyze(t, { asOf });
const row = (t, i = 0) => parseTable(t).rows[i];

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"2026년 주요업무계획, 상반기",HB-1,기획조정실', ",")).toEqual(["2026년 주요업무계획, 상반기", "HB-1", "기획조정실"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("등록번호\t처리과\t건수\n HB-1 \t 기획조정실 \t 14");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("HB-1");
    expect(t.rows[0].dept).toBe("기획조정실");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  \n ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("관리번호,생산부서,기록물종류,생산년도,작성일,등록일자,수량,형태,보존년한,공개구분,기록물철명,편철상태\nHB-9,기획조정실,일반 문서,2026,2026-02-01,2026-02-05,3,종이,5년,공개,계획,완료");
    expect(t.rows[0].id).toBe("HB-9");
    expect(t.rows[0].typeRaw).toBe("일반 문서");
    expect(t.rows[0].countRaw).toBe("3");
    expect(t.rows[0].fileRaw).toBe("계획");
  });
  it("영문 머리글도 찾는다", () => {
    const t = parseTable("Registration no,Unit,Type,Year,Items,Media,Retention,Class,File,Arrangement\nHB-1,Planning,General document,2026,14,Paper,Permanent,Open,Plan,Done");
    expect(t.rows[0].id).toBe("HB-1");
    expect(t.rows[0].yearRaw).toBe("2026");
    expect(t.rows[0].arrangedRaw).toBe("Done");
  });
});

describe("값 해석", () => {
  it("기록물유형을 가른다", () => {
    expect(typeKind("일반문서")).toBe("document");
    expect(typeKind("전자문서")).toBe("electronic");
    expect(typeKind("도면")).toBe("drawing");
    expect(typeKind("카드")).toBe("card");
    expect(typeKind("사진")).toBe("photo");
    expect(typeKind("필름")).toBe("film");
    expect(typeKind("영상")).toBe("video");
    expect(typeKind("음성")).toBe("audio");
    expect(typeKind("간행물")).toBe("publication");
    expect(typeKind("행정박물")).toBe("object");
    expect(typeKind("웹기록")).toBe("web");
    expect(typeKind("Photograph")).toBe("photo");
    expect(typeKind("Museum object")).toBe("object");
    expect(typeKind("")).toBeNull();
    expect(typeKind("기타")).toBe("other");
  });
  it("매체를 가른다", () => {
    expect(mediaKind("종이")).toBe("paper");
    expect(mediaKind("전자")).toBe("electronic");
    expect(mediaKind("필름")).toBe("film");
    expect(mediaKind("테이프")).toBe("tape");
    expect(mediaKind("실물")).toBe("object");
    expect(mediaKind("Paper")).toBe("paper");
    expect(mediaKind("")).toBeNull();
    expect(mediaKind("기타")).toBe("other");
  });
  it("보존기간을 가른다", () => {
    expect(retentionKind("영구")).toBe("permanent");
    expect(retentionKind("준영구")).toBe("semi");
    expect(retentionKind("30년")).toBe("y30");
    expect(retentionKind("10 년")).toBe("y10");
    expect(retentionKind("Permanent")).toBe("permanent");
    expect(retentionKind("30 years")).toBe("y30");
    expect(retentionKind("")).toBeNull();
    expect(retentionKind("미정")).toBeNull();
    expect(retentionKind("별도")).toBe("other");
  });
  it("비밀·공개 구분을 가른다", () => {
    expect(classKind("공개")).toBe("open");
    expect(classKind("부분공개")).toBe("partial");
    expect(classKind("비공개")).toBe("closed");
    expect(classKind("비밀")).toBe("secret");
    expect(classKind("Non-public")).toBe("closed");
    expect(classKind("")).toBeNull();
    expect(classKind("보류")).toBe("other");
  });
  it("정리 상태를 가른다", () => {
    expect(arrangedKind("완료")).toBe("done");
    expect(arrangedKind("진행")).toBe("progress");
    expect(arrangedKind("미착수")).toBe("none");
    expect(arrangedKind("Done")).toBe("done");
    expect(arrangedKind("In progress")).toBe("progress");
    expect(arrangedKind("")).toBeNull();
  });
  it("날짜·연도·건수를 읽는다", () => {
    expect(parseDate("2026-02-11").toISOString().slice(0, 10)).toBe("2026-02-11");
    expect(parseDate("2026.2.11").toISOString().slice(0, 10)).toBe("2026-02-11");
    expect(parseDate("2026년 2월 11일").toISOString().slice(0, 10)).toBe("2026-02-11");
    expect(parseDate("2026-02-31")).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseYear("2026")).toBe(2026);
    expect(parseYear("2026년")).toBe(2026);
    expect(parseYear("26")).toBeNull();
    expect(parseYear("")).toBeNull();
    expect(parseCount("1,204건")).toBe(1204);
    expect(parseCount("12")).toBe(12);
    expect(parseCount("0")).toBe(0);
    expect(parseCount("")).toBeNull();
    expect(parseCount("열두")).toBeNull();
  });
  it("행의 성격을 묶어 읽는다", () => {
    const c = classify({ typeRaw: "영상", mediaRaw: "종이", retentionRaw: "영구", classRaw: "공개", arrangedRaw: "완료", yearRaw: "2026", producedRaw: "2026-02-01", registeredRaw: "2026-02-10", countRaw: "4" });
    expect(c.type).toBe("video");
    expect(c.media).toBe("paper");
    expect(c.gap).toBe(9);
    expect(c.count).toBe(4);
  });
  it("대상 연도는 가장 많은 생산연도", () => {
    const t = parseTable("등록번호,처리과,건수,생산연도\nA,과,1,2025\nB,과,1,2026\nC,과,1,2026");
    expect(targetYearOf(t.rows)).toBe(2026);
  });
});

describe("표본 판정", () => {
  const bad = run(SAMPLE_BAD_KO);
  const clean = run(SAMPLE_CLEAN_KO);
  const en = run(SAMPLE_BAD_EN);
  const cleanEn = run(SAMPLE_CLEAN_EN);

  it("보완할 표본은 80.7 B", () => {
    expect(bad.score).toBe(80.7);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("fix");
  });
  it("여덟 신호 값이 맞다", () => {
    expect(bad.axes).toEqual({ identify: 6.7, year: 12.1, type: 10.4, registration: 10.7, count: 9.6, retention: 11.2, disclosure: 10.4, arrangement: 9.6 });
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("지적은 14가지(높음 6·보통 7·낮음 1)", () => {
    expect(bad.findings.length).toBe(14);
    expect([bad.stats.highCount, bad.stats.medCount, bad.stats.lowCount]).toEqual([6, 7, 1]);
  });
  it("합계와 대상 연도가 맞다", () => {
    expect(bad.stats.rows).toBe(15);
    expect(bad.stats.totalCount).toBe(269);
    expect(bad.stats.depts).toBe(7);
    expect(bad.targetYear).toBe(2026);
    expect(bad.stats.offYear).toBe(2);
    expect(bad.stats.late).toBe(5);
    expect(bad.stats.duplicates).toBe(2);
    expect(bad.stats.arrangedDone).toBe(12);
  });
  it("행 평균과 최저 행이 맞다", () => {
    expect(bad.stats.avgRow).toBe(89.3);
    expect(bad.stats.worst.score).toBe(82);
  });
  it("처리과 합계가 건수 내림차순", () => {
    expect(bad.stats.departments[0]).toMatchObject({ dept: "정보화담당관", rows: 4, count: 134 });
    expect(bad.stats.departments.length).toBe(7);
  });
  it("연도 밖·등록 지연·중복을 짚는다", () => {
    const by = Object.fromEntries(bad.findings.map((f) => [f.code, f]));
    expect(by.year_off.rows).toEqual([4, 15]);
    expect(by.register_late.rows).toEqual([2, 9, 10]);
    expect(by.dup_id.rows).toEqual([11, 12]);
    expect(by.count_missing.rows).toEqual([6]);
    expect(by.reason_missing.rows).toEqual([7, 14]);
  });
  it("갖춘 표본은 100.0 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("submit");
    expect(clean.findings.length).toBe(0);
    expect(clean.stats.arrangedDone).toBe(14);
  });
  it("영문 표본도 같은 수치", () => {
    expect(en.score).toBe(bad.score);
    expect(en.axes).toEqual(bad.axes);
    expect(en.stats).toMatchObject({ rows: 15, totalCount: 269, offYear: 2, late: 5, duplicates: 2 });
    expect(cleanEn.score).toBe(100);
  });
  it("행 판정: 제출 가능·보완 필요·제출 불가", () => {
    expect(rowVerdict(row(SAMPLE_BAD_KO, 1), { targetYear: 2026 })).toBe("fix");   // 등록 지연
    expect(rowVerdict(row(SAMPLE_BAD_KO, 3), { targetYear: 2026 })).toBe("hold");  // 연도 밖
    expect(rowVerdict(row(SAMPLE_BAD_KO, 5), { targetYear: 2026 })).toBe("hold");  // 건수 없음
    expect(rowVerdict(row(SAMPLE_BAD_KO, 11), { targetYear: 2026 })).toBe("ready"); // 겹친 번호(단독으로는 정상)
    expect(rowVerdict(row(SAMPLE_CLEAN_KO, 1), { targetYear: 2026 })).toBe("ready");
  });
  it("모르는 유형·매체는 지적하되 멈추지 않는다", () => {
    const t = "등록번호,처리과,담당자,기록물유형,생산연도,생산일,등록일,건수,매체,보존기간,비밀등급,철제목,정리상태\nA-1,과,김,기타,2026,2026-01-01,2026-01-02,1,기타,영구,공개,철,완료";
    const r = run(t);
    expect(r.findings.map((f) => f.code)).toContain("type_unclear");
    expect(r.findings.map((f) => f.code)).toContain("media_unclear");
  });
  it("건수 0과 겹친 번호를 지적한다", () => {
    const t = "등록번호,처리과,건수,생산연도,생산일,등록일,기록물유형,매체,보존기간,비밀등급,철제목,정리상태\nA-1,과,0,2026,2026-01-01,2026-01-02,일반문서,종이,영구,공개,철,완료\nA-1,과,3,2026,2026-01-01,2026-01-02,일반문서,종이,영구,공개,철,완료";
    const r = run(t);
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("count_zero");
    expect(codes).toContain("dup_id");
  });
  it("등급과 구간", () => {
    expect(gradeOf(96)).toBe("A+");
    expect(gradeOf(88)).toBe("A");
    expect(gradeOf(78)).toBe("B");
    expect(gradeOf(65)).toBe("C");
    expect(gradeOf(40)).toBe("D");
    expect(bandOf(90)).toBe("submit");
    expect(bandOf(70)).toBe("fix");
    expect(bandOf(69.9)).toBe("hold");
  });
  it("CSV로 내보낸다", () => {
    const csv = toCsv(bad, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(16);
    expect(lines[0].startsWith("행,등록번호,처리과")).toBe(true);
    expect(lines[1]).toContain("HB-2026-0001");
    expect(toCsv(bad, "en").split("\n")[0].startsWith("Row,Registration no")).toBe(true);
  });
  it("상수", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
    expect(REGISTER_DAYS).toBe(30);
  });
});
