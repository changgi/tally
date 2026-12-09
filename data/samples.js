/* 표본 — 모두 가상 기관(한빛구청)의 가상 생산현황 대장입니다. 실존 기관·인물과 관계가 없습니다.
   2026년 생산분을 2027년 5월 31일 통보 전에 미리 점검하는 상황을 가정했습니다. */

const BAD_KO = `등록번호,처리과,담당자,기록물유형,생산연도,생산일,등록일,건수,매체,보존기간,비밀등급,비공개사유,철제목,정리상태
HB-2026-0001,기획조정실,김서연,일반문서,2026,2026-02-11,2026-02-18,14,종이,영구,공개,,2026년 주요업무계획,진행
HB-2026-0002,기획조정실,김서연,일반문서,2026,2026-03-04,2026-04-27,9,종이,10년,공개,,2026년 조직개편 추진,완료
HB-2026-0003,기획조정실,이도현,웹기록,2026,2026-05-20,,3,전자,영구,공개,,홈페이지 개편 기록,완료
HB-2026-0004,행정지원과,박하늘,일반문서,2025,2025-12-28,2026-01-09,22,종이,5년,공개,,2025년 연말 정산,완료
HB-2026-0005,행정지원과,박하늘,일반문서,2026,2026-06-15,,18,종이,5년,공개,,청사 환경개선,완료
HB-2026-0006,민원봉사과,최유진,일반문서,2026,2026-04-02,2026-04-08,,종이,3년,공개,,민원 처리 대장,완료
HB-2026-0007,민원봉사과,정민수,사진,2026,2026-07-11,2026-07-15,36,전자,10년,비공개,,민원실 현장 사진,완료
HB-2026-0008,민원봉사과,정민수,영상,2026,2026-08-03,2026-08-12,4,종이,영구,공개,,민원 안내 영상,미착수
HB-2026-0009,정보화담당관,,일반문서,2026,2026-02-25,2026-03-30,7,종이,5년,공개,,정보시스템 운영,진행
HB-2026-0010,정보화담당관,강지훈,전자문서,2026,2026-09-01,2026-10-30,120,전자,영구,공개,,2026년 정보보안 점검,완료
HB-2026-0011,정보화담당관,강지훈,기타,2026,2026-09-20,2026-09-25,2,전자,미정,공개,,데이터베이스 이관,완료
HB-2026-0011,정보화담당관,강지훈,일반문서,2026,2026-10-05,2026-10-08,5,종이,5년,공개,,데이터베이스 이관,완료
,시설관리과,윤서아,도면,2026,2026-03-18,2026-03-24,11,종이,준영구,공개,,청사 도면,완료
HB-2026-0013,,오세라,간행물,2026,2026-11-02,2026-11-09,2,종이,영구,비공개,,구정 홍보물,완료
HB-2026-0014,기록관리팀,한지우,일반문서,2024,2024-11-13,2024-11-20,16,종이,30년,공개,,기록관리 교육,완료`;

const CLEAN_KO = `등록번호,처리과,담당자,기록물유형,생산연도,생산일,등록일,건수,매체,보존기간,비밀등급,비공개사유,철제목,정리상태
HB-2026-0001,기획조정실,김서연,일반문서,2026,2026-02-11,2026-02-18,14,종이,영구,공개,,2026년 주요업무계획,완료
HB-2026-0002,기획조정실,김서연,일반문서,2026,2026-03-04,2026-03-12,9,종이,10년,공개,,2026년 조직개편 추진,완료
HB-2026-0003,기획조정실,이도현,웹기록,2026,2026-05-20,2026-05-26,3,전자,영구,공개,,홈페이지 개편 기록,완료
HB-2026-0004,행정지원과,박하늘,일반문서,2026,2026-01-14,2026-01-20,22,종이,5년,공개,,연초 업무보고,완료
HB-2026-0005,행정지원과,박하늘,일반문서,2026,2026-06-15,2026-06-22,18,종이,5년,공개,,청사 환경개선,완료
HB-2026-0006,민원봉사과,최유진,일반문서,2026,2026-04-02,2026-04-08,31,종이,3년,공개,,민원 처리 대장,완료
HB-2026-0007,민원봉사과,정민수,사진,2026,2026-07-11,2026-07-15,36,전자,10년,비공개,개인정보 포함,민원실 현장 사진,완료
HB-2026-0008,민원봉사과,정민수,영상,2026,2026-08-03,2026-08-12,4,전자,영구,공개,,민원 안내 영상,완료
HB-2026-0009,정보화담당관,강지훈,일반문서,2026,2026-02-25,2026-03-04,7,종이,5년,공개,,정보시스템 운영,완료
HB-2026-0010,정보화담당관,강지훈,전자문서,2026,2026-09-01,2026-09-03,120,전자,영구,공개,,2026년 정보보안 점검,완료
HB-2026-0011,정보화담당관,강지훈,카드,2026,2026-09-20,2026-09-25,2,전자,10년,공개,,데이터베이스 이관,완료
HB-2026-0012,시설관리과,윤서아,도면,2026,2026-03-18,2026-03-24,11,종이,준영구,공개,,청사 도면,완료
HB-2026-0013,시설관리과,윤서아,행정박물,2026,2026-05-07,2026-05-12,1,실물,영구,공개,,개청 기념 표지석,완료
HB-2026-0014,기록관리팀,한지우,간행물,2026,2026-11-02,2026-11-09,2,종이,영구,공개,,구정 홍보물,완료`;

const BAD_EN = `Registration no,Unit,Owner,Type,Year,Produced on,Registered on,Items,Media,Retention,Class,Reason,File,Arrangement
HB-2026-0001,Planning Office,Kim Seo-yeon,General document,2026,2026-02-11,2026-02-18,14,Paper,Permanent,Open,,2026 work plan,In progress
HB-2026-0002,Planning Office,Kim Seo-yeon,General document,2026,2026-03-04,2026-04-27,9,Paper,10 years,Open,,2026 reorganisation,Done
HB-2026-0003,Planning Office,Lee Do-hyeon,Web record,2026,2026-05-20,,3,Electronic,Permanent,Open,,Website redesign,Done
HB-2026-0004,Administration,Park Ha-neul,General document,2025,2025-12-28,2026-01-09,22,Paper,5 years,Open,,2025 year-end settlement,Done
HB-2026-0005,Administration,Park Ha-neul,General document,2026,2026-06-15,,18,Paper,5 years,Open,,Office refurbishment,Done
HB-2026-0006,Civil Service,Choi Yu-jin,General document,2026,2026-04-02,2026-04-08,,Paper,3 years,Open,,Complaint register,Done
HB-2026-0007,Civil Service,Jung Min-su,Photograph,2026,2026-07-11,2026-07-15,36,Electronic,10 years,Non-public,,Service hall photos,Done
HB-2026-0008,Civil Service,Jung Min-su,Video,2026,2026-08-03,2026-08-12,4,Paper,Permanent,Open,,Service guide video,Not started
HB-2026-0009,Digital Office,,General document,2026,2026-02-25,2026-03-30,7,Paper,5 years,Open,,IT system operation,In progress
HB-2026-0010,Digital Office,Kang Ji-hun,Electronic document,2026,2026-09-01,2026-10-30,120,Electronic,Permanent,Open,,2026 security audit,Done
HB-2026-0011,Digital Office,Kang Ji-hun,Other,2026,2026-09-20,2026-09-25,2,Electronic,Undecided,Open,,Database migration,Done
HB-2026-0011,Digital Office,Kang Ji-hun,General document,2026,2026-10-05,2026-10-08,5,Paper,5 years,Open,,Database migration,Done
,Facilities,Yoon Seo-a,Drawing,2026,2026-03-18,2026-03-24,11,Paper,Semi-permanent,Open,,Building drawings,Done
HB-2026-0013,,Oh Se-ra,Publication,2026,2026-11-02,2026-11-09,2,Paper,Permanent,Non-public,,District newsletter,Done
HB-2026-0014,Records Team,Han Ji-u,General document,2024,2024-11-13,2024-11-20,16,Paper,30 years,Open,,Records training,Done`;

const CLEAN_EN = `Registration no,Unit,Owner,Type,Year,Produced on,Registered on,Items,Media,Retention,Class,Reason,File,Arrangement
HB-2026-0001,Planning Office,Kim Seo-yeon,General document,2026,2026-02-11,2026-02-18,14,Paper,Permanent,Open,,2026 work plan,Done
HB-2026-0002,Planning Office,Kim Seo-yeon,General document,2026,2026-03-04,2026-03-12,9,Paper,10 years,Open,,2026 reorganisation,Done
HB-2026-0003,Planning Office,Lee Do-hyeon,Web record,2026,2026-05-20,2026-05-26,3,Electronic,Permanent,Open,,Website redesign,Done
HB-2026-0004,Administration,Park Ha-neul,General document,2026,2026-01-14,2026-01-20,22,Paper,5 years,Open,,Start-of-year report,Done
HB-2026-0005,Administration,Park Ha-neul,General document,2026,2026-06-15,2026-06-22,18,Paper,5 years,Open,,Office refurbishment,Done
HB-2026-0006,Civil Service,Choi Yu-jin,General document,2026,2026-04-02,2026-04-08,31,Paper,3 years,Open,,Complaint register,Done
HB-2026-0007,Civil Service,Jung Min-su,Photograph,2026,2026-07-11,2026-07-15,36,Electronic,10 years,Non-public,Contains personal data,Service hall photos,Done
HB-2026-0008,Civil Service,Jung Min-su,Video,2026,2026-08-03,2026-08-12,4,Electronic,Permanent,Open,,Service guide video,Done
HB-2026-0009,Digital Office,Kang Ji-hun,General document,2026,2026-02-25,2026-03-04,7,Paper,5 years,Open,,IT system operation,Done
HB-2026-0010,Digital Office,Kang Ji-hun,Electronic document,2026,2026-09-01,2026-09-03,120,Electronic,Permanent,Open,,2026 security audit,Done
HB-2026-0011,Digital Office,Kang Ji-hun,Card,2026,2026-09-20,2026-09-25,2,Electronic,10 years,Open,,Database migration,Done
HB-2026-0012,Facilities,Yoon Seo-a,Drawing,2026,2026-03-18,2026-03-24,11,Paper,Semi-permanent,Open,,Building drawings,Done
HB-2026-0013,Facilities,Yoon Seo-a,Museum object,2026,2026-05-07,2026-05-12,1,Object,Permanent,Open,,Opening monument,Done
HB-2026-0014,Records Team,Han Ji-u,Publication,2026,2026-11-02,2026-11-09,2,Paper,Permanent,Open,,District newsletter,Done`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
