/** 진료시간 규칙. 공휴일·임시 휴진은 반영하지 않습니다(게시판 공지 참고). */
export const CLINIC_HOURS = {
  full: "09:00–18:00",
  half: "09:00–13:00",
  lunch: "13:00–14:30",
} as const;

export const PHONE = "02-2692-2990";
export const PHONE_HREF = "tel:0226922990";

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

/** 한국 시간 기준 오늘의 진료 상태 */
export const getTodayStatus = (now: Date = new Date()): TodayStatus => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));

  const outpatient = dow === 0 ? null : dow === 4 || dow === 6 ? CLINIC_HOURS.half : CLINIC_HOURS.full;

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: WEEKDAYS[dow] ?? "",
    outpatient,
    dialysis: dow === 0 ? "일요일 휴진" : "인공신장실 정상 진료",
  };
};
