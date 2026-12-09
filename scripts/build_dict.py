#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Tally 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Tally — can this production ledger be reported by 31 May",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Can this production ledger be reported by 31 May",
        "og:description": "A year's records judged on eight signals. Files that cannot be reported are listed by row.",
        "twitter:title": "Tally — can this production ledger be reported by 31 May",
        "twitter:description": "Files from another year, records with no registration date, blank item counts — caught before the deadline.",
        "description": "Judge every file in a records production ledger on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement in eight signals, and see which files cannot be reported yet. The ledger never leaves the browser.",
    },
    # ── 머리말 · 내비 ──
    "생산현황 통보 판정": "Production reporting check",
    "대장": "Ledger",
    "판정": "Verdict",
    "철별": "By file",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "생산현황 대장 넣기로 바로 가기": "Skip to the production ledger",
    "주요 섹션": "Main sections",
    "바닥글 링크": "Footer links",
    "Tally 홈": "Tally home",
    # ── 히어로 ──
    "한 해의 기록,": "A year of records,",
    "통보할 수 있는 대장인가": "is this a ledger fit to report?",
    "생산현황 대장의 철마다 등록번호와 처리과, 생산연도, 유형과 매체, 등록일, 건수, 보존기간, 비밀등급, 정리 상태를 여덟 신호로 판정합니다. 전년도 밖에서 생산된 철, 등록일이 비어 있는 기록, 건수가 빠진 줄, 정리가 끝나지 않은 철을 행 번호로 짚고 5월 31일 전에 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every file in a production ledger, Tally judges eight signals: registration number and unit, production year, type and media, registration date, item count, retention period, disclosure class and arrangement. Files produced outside the target year, records with no registration date, blank item counts and files not yet arranged are listed with row numbers, with an order to fix them before 31 May. The ledger is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 철": "sample files",
    "지적": "findings",
    "지적 14건": "14 findings",
    "전송": "sent",
    "표본 · 한빛구청 2026년 생산현황": "Sample · Hanbit District Office, 2026 production",
    "표본 생산현황 대장 판정 요약": "Sample production ledger verdict summary",
    "15행 · 14열": "15 rows · 14 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "생산연도": "Production year",
    "등록 시한": "Registration",
    "건수·중복": "Counts",
    "정리·철": "Arrangement",
    "처리과": "Unit",
    "유형": "Type",
    "건수": "Items",
    "행정지원과": "Administration",
    "일반문서": "General document",
    "연도 밖": "outside year",
    "민원봉사과": "Civil Service",
    "영상": "Video",
    "매체 불일치": "media mismatch",
    "정보화담당관": "Digital Office",
    "전자문서": "Electronic document",
    "제출 가능": "ready",
    "전년도 밖": "Outside year",
    "등록 지연": "Registered late",
    "정리 미완": "Not arranged",
    # ── 01 대장 ──
    "01 — 대장": "01 — Ledger",
    "철마다 한 줄이면 됩니다": "One line per file is enough",
    "머리글 한 줄과 기록물철 한 개당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 생산연도는 네 자리로, 유형은 일반문서·전자문서·도면·카드·사진·필름·영상·음성·간행물·행정박물·웹기록 가운데, 매체는 종이·전자·필름·테이프·실물 가운데 하나로 적어 주세요. 보존기간은 영구·준영구·30년·10년·5년·3년·1년, 정리 상태는 완료·진행·미착수로 적습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line, then one line per records file. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as it is. Write the production year in four digits; the type as general document, electronic document, drawing, card, photograph, film, video, audio, publication, museum object or web record; and the media as paper, electronic, film, tape or object. Write the retention as permanent, semi-permanent, 30, 10, 5, 3 or 1 year, and the arrangement as done, in progress or not started. The ledger is read inside the browser only.",
    "생산현황 대장": "Production ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 보완할 철이 있는 대장": "Sample — a ledger with files to fix",
    "표본 — 그대로 통보할 대장": "Sample — a ledger fit to report",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 등록번호, 처리과, 담당자, 기록물유형, 생산연도, 생산일, 등록일, 건수, 매체, 보존기간, 비밀등급, 비공개사유, 철제목, 정리상태. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Registration no, Unit, Owner, Type, Year, Produced on, Registered on, Items, Media, Retention, Class, Reason, File, Arrangement. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 대장, 5월 31일에 낼 수 있나": "Can this ledger be reported by 31 May?",
    "점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 철만 분모로 셉니다. 입수한 파일이 없는 철에는 해시를 묻지 않고, 공개 기록에는 비공개 사유를 묻지 않습니다. 대상 연도는 대장에서 가장 많은 생산연도로 잡습니다.": "The score is the sum of eight signals. Each signal counts only the files it applies to as its denominator: no hash is asked of a file with no input, and no restriction reason is asked of an open record. The target year is the production year that appears most often in the ledger.",
    "통보 점수": "Reporting score",
    "90점 이상 그대로 통보 · 70–90점 보완 후 통보 · 70점 미만 정리부터": "90 and above: report as it is · 70–90: fix then report · under 70: arrange first",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 철별 ──
    "03 — 철별": "03 — By file",
    "어느 철부터 손봐야 하나": "Which file to fix first",
    "막대 하나가 기록물철 하나이고, 길이는 그 철의 점수입니다. 점수가 낮은 철부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 철에는 표시를 붙였습니다.": "One bar is one records file, and its length is that file's score. Fixing the lowest scores first lifts the whole ledger fastest. Files under 90 are marked.",
    "철별 점수": "Score by file",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "철": "files",
    "총 건수": "total items",
    "90점 미만": "under 90",
    "등록번호·처리과·연도": "Number, unit, year",
    "중복": "Duplicate",
    "문제 유형 필터": "Problem filter",
    "등록번호": "Registration no",
    "처리과별 합계": "Totals by unit",
    "영구": "Permanent",
    "합계는 대장에 적힌 건수를 그대로 더한 값입니다. 전자문서시스템의 생산현황 통계와 맞는지는 사람이 대조해야 합니다.": "The totals add up the item counts as written in the ledger. Whether they match the document system's production statistics is for a person to check.",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "통보 전에 고칠 세 가지": "Three things to fix before reporting",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 철 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same ledger back in and record how the score and the number of flagged files moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions under the number",
    "철 수와 건수, 대상 연도, 적용한 기준과 그 근거를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 통보 전에 다시 볼 철과 자리를 정리할 뿐입니다.": "The number of files and items, the target year, the rule applied and its basis are written together. This report does not evaluate anyone's work; it lists the files and places to look at again before reporting.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "생산현황은 5월 31일까지, 기록관으로": "Production figures go to the archives by 31 May",
    "「공공기록물 관리에 관한 법률」 제19조제7항과 같은 법 시행령 제33조는 공공기관이 매년 5월 31일까지 관할 기록관 또는 특수기록관의 장에게 전년도 기록물 생산현황을 통보하도록 정합니다. 통보는 기록물 및 기록물철 등록정보를 전자기록생산시스템을 통하여 제출하는 방식입니다. 이 도구는 대장의 모든 철이 한 해(대장에서 가장 많은 생산연도) 안에 있는지부터 봅니다.": "Article 19(7) of the Public Records Management Act and Article 33 of its Enforcement Decree require a public institution to report the previous year's records production to the head of its archives by 31 May each year. The report is made by submitting the registration data of records and records files through the electronic records system. This tool first checks whether every file in the ledger falls in one year — the year that appears most often.",
    "정리는 2월 말까지, 등록은 생산 즉시": "Arrangement by the end of February, registration at production",
    "같은 법 시행령 제24조는 매년 2월 말까지 전년도에 생산을 완결한 기록물의 정리를 마치도록 하고, 법 제18조는 생산한 기록물을 등록·분류·편철하도록 정합니다. 이 도구는 생산일에서 30일을 넘겨 등록된 철과 등록일이 아예 없는 철을 지적하고, 정리 상태가 완료가 아닌 철을 따로 셉니다. 30일은 실무 기준이며, 기관의 지침이 다르면 그 기준을 따르십시오.": "Article 24 of the same decree requires arrangement of the previous year's completed records to be finished by the end of February, and Article 18 of the Act requires records to be registered, classified and filed. This tool flags files registered more than 30 days after production and files with no registration date, and counts files whose arrangement is not done. The 30 days is a working rule; where an institution's own guidance differs, follow that.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 대장이며, 실제 기록물과 관계가 없습니다.": "A pasted ledger is read inside the browser and nothing is stored when the check ends. The report and CSV are created only when you save them yourself. Every sample is a fictional ledger of a fictional agency (Hanbit District Office) and has nothing to do with real records.",
    "이 도구는 대장에 적힌 글자만 셉니다. 등록대장과 실제 기록물이 맞는지, 전자문서시스템의 생산현황 통계와 같은지는 열어 보지 않습니다. 유형·매체 분류와 보존기간 책정은 기관의 기록관리기준표에 따라 달리 볼 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “통보 전에 사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the ledger says. It does not open the register or the records to see whether they match, nor the document system's statistics. Type, media and retention can be judged differently under an agency's own records schedule, so a low score means “a person should look again before reporting”, not “this is wrong”. This page is not an audit or legal advice.",
    # ── 푸터 ──
    "생산현황 대장의 철마다 등록번호·처리과, 생산연도, 유형·매체, 등록일, 건수, 보존기간, 비밀등급, 정리를 여덟 신호로 판정하고 통보 전에 고칠 철을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every file in a production ledger on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement in eight signals, and points at the files to fix before reporting. It neither stores nor sends the ledger anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the ledger in your browser. Please turn on JavaScript.",
    # ── 속성 ──
    "생산현황 대장의 철마다 등록번호와 처리과, 생산연도, 유형과 매체, 등록일, 건수, 보존기간, 비밀등급, 정리 상태를 여덟 신호로 판정합니다. 전년도 밖에서 생산된 철, 등록일이 비어 있는 기록, 건수가 빠진 줄, 정리가 끝나지 않은 철을 행 번호로 짚고 5월 31일 전에 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Judge every file in a production ledger on registration number and unit, production year, type and media, registration date, item count, retention, disclosure and arrangement in eight signals, and see files produced outside the target year, records without a registration date and blank item counts by row. The ledger is never sent.",
    "한 해의 기록, 통보할 수 있는 대장인가": "A year of records — is this a ledger fit to report?",
    "Tally 화면 — 생산현황 대장의 여덟 신호 판정": "Tally — eight signals on a production ledger",
    "Tally — 이 생산현황, 5월 31일까지 낼 수 있나": "Tally — can this production ledger be reported by 31 May",
    "전년도 기록물 생산현황 대장을 여덟 신호로. 낼 수 없는 철을 행 번호로 짚습니다.": "A year's production ledger on eight signals. Files that cannot be reported, caught by row.",
    "생산연도가 섞인 철, 등록일이 없는 기록, 건수가 빈 줄을 통보 전에 짚습니다.": "Files from another year, records with no registration date, blank item counts — caught before reporting.",
    "Tally — 이 생산현황": "Tally — this production ledger",
}


def main() -> int:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {out} — {len(DICT)} keys")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
