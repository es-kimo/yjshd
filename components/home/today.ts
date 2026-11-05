/** 진료시간 규칙. 공휴일은 외래 휴진으로 반영하고, 임시 휴진은 반영하지 않습니다(네이버 플레이스·게시판 공지 참고). */
export const CLINIC_HOURS = {
  full: "09:00–18:00",
  half: "09:00–13:00",
  lunch: "13:00–14:30",
} as const;

export const PHONE = "02-2692-2990";
export const PHONE_HREF = "tel:0226922990";

/** 임시 휴진은 네이버 플레이스에서 관리합니다. */
export const NAVER_PLACE_URL = "https://map.naver.com/p/search/연세정성내과의원";

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"] as const;

export type TodayStatus = {
  year: number;
  month: number;
  day: number;
  weekday: string;
  /** 외래 진료 시간. 휴진이면 null */
  outpatient: string | null;
  /** 인공신장실 안내 문구 */
  dialysis: string;
};

/** 한국 시간 기준 연·월·일과 요일(0 = 일요일) */
export const getSeoulDate = (now: Date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
  };
};

/**
 * 한국 시간 기준 오늘의 진료 상태.
 * @param holidays 공휴일 날짜(YYYYMMDD 숫자, 예: 20260101). 공휴일엔 외래만 휴진하고 인공신장실은 정상 진료합니다.
 */
export const getTodayStatus = (now: Date = new Date(), holidays: number[] = []): TodayStatus => {
  const { year, month, day, dow } = getSeoulDate(now);
  const isHoliday = holidays.includes(year * 10000 + month * 100 + day);

  const outpatient = dow === 0 || isHoliday ? null : dow === 4 || dow === 6 ? CLINIC_HOURS.half : CLINIC_HOURS.full;

  return {
    year,
    month,
    day,
    weekday: WEEKDAYS[dow] ?? "",
    outpatient,
    dialysis: dow === 0 ? "일요일 휴진" : "인공신장실 정상 진료",
  };
};
