import { formatPostDate } from "@/common/lib/date";
import { CONTENT_PATH, getSlugsByCategory, getSlugsByCategoryAndSubCategory } from "@/common/structure/utils";
import { getPostMetadata } from "@/lib/metadata";
import fs from "fs";
import path from "path";
import { getSeoulDate } from "./today";

const BOARD = "4.게시판";
const LECTURE = "3.강좌";
const LECTURE_POST_LISTS = ["2.콩팥질환 정보", "3.혈액투석 1,2,3"];

export type HomeNotice = { title: string; date: string; summary: string; href: string; isClosure: boolean };

/** 게시판 글 본문에서 날짜가 든 줄(예: "2026년 1월 1일 (목요일): 신정")만 뽑아 한 줄 요약으로 만듭니다. */
const summarize = (slug: string) => {
  const source = fs.readFileSync(path.join(CONTENT_PATH, BOARD, slug, "page.mdx"), "utf-8");
  const body = source.slice(source.indexOf("\n# ") + 1);
  return body
    .split("\n")
    .map((l) => l.trim().replace(/^[-*]\s+/, ""))
    .filter((l) => /\d{1,2}월\s*\d{1,2}일/.test(l) && !l.startsWith("#"))
    .map((l) => l.replace(/\s*:\s*/, " ").replace(/\s+/g, " "))
    .slice(0, 3)
    .join(" · ");
};

/** 게시판 최신 글 */
export const getLatestNotices = async (count = 3): Promise<HomeNotice[]> => {
  const slugs = await getSlugsByCategory(BOARD);
  const posts = await Promise.all(slugs.map(async (slug) => ({ slug, meta: await getPostMetadata({ category: BOARD, slug }) })));
  return posts
    .sort((a, b) => +new Date(b.meta.other.createdAt) - +new Date(a.meta.other.createdAt))
    .slice(0, count)
    .map(({ slug, meta }) => ({
      title: String(meta.title),
      date: formatPostDate(meta.other.createdAt),
      summary: summarize(slug),
      href: `/${BOARD}/${slug}`,
      isClosure: String(meta.title).includes("휴진"),
    }));
};

/** 강좌 글(콩팥질환 정보 + 혈액투석 1,2,3)의 분류별 편수 */
export const getLectureCategoryCounts = async () => {
  const counts = new Map<string, number>();
  for (const subCategory of LECTURE_POST_LISTS) {
    const slugs = await getSlugsByCategoryAndSubCategory(LECTURE, subCategory);
    for (const slug of slugs) {
      const meta = (await getPostMetadata({ category: LECTURE, subCategory, slug })) as { category?: string };
      if (meta.category) counts.set(meta.category, (counts.get(meta.category) ?? 0) + 1);
    }
  }
  const order = ["예방·관리", "영양·식생활", "연구·통계"];
  return order.map((name) => ({ name, count: counts.get(name) ?? 0 }));
};

const HOLIDAY_API_KEY = process.env.HOLIDAY_API_KEY ?? "";
const HOLIDAY_API_URL = "https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo";

type HolidayItem = { locdate: number; dateName: string; isHoliday: "Y" | "N" };
/** 그 달 공휴일이 하나면 item이 배열이 아닌 객체로, 하나도 없으면 items가 빈 문자열로 옵니다. */
type HolidayResponse = {
  response: { header: { resultCode: string; resultMsg: string }; body?: { items: { item: HolidayItem | HolidayItem[] } | "" } };
};

/** 한국천문연구원 특일 정보의 공휴일 조회. 명세상 월(solMonth)이 필수라 한 달씩 받습니다. */
const getMonthHolidays = async (year: number, month: number) => {
  const params = new URLSearchParams({
    serviceKey: HOLIDAY_API_KEY,
    solYear: String(year),
    solMonth: String(month).padStart(2, "0"),
    numOfRows: "50",
    _type: "json",
  });
  const res = await fetch(`${HOLIDAY_API_URL}?${params.toString()}`, { next: { revalidate: 60 * 60 * 24 } });
  // 키 오류 등은 4xx와 함께 { OpenAPI_ServiceResponse: { cmmMsgHeader } }로 옵니다.
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const { response } = (await res.json()) as HolidayResponse;
  if (!response.body) throw new Error(`${response.header.resultCode} ${response.header.resultMsg}`);
  return response.body.items ? [response.body.items.item].flat() : [];
};

/**
 * 이번 달부터 12개월 안의 공휴일(YYYYMMDD 숫자). 하루에 한 번 새로 받습니다.
 * 키가 없거나 받지 못하면 빈 배열을 돌려주고, 오늘 진료는 요일로만 계산됩니다.
 */
export const getUpcomingHolidays = async (now: Date = new Date()): Promise<number[]> => {
  if (!HOLIDAY_API_KEY) return [];
  const { year, month } = getSeoulDate(now);
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = month - 1 + i;
    return { year: year + Math.floor(m / 12), month: (m % 12) + 1 };
  });
  try {
    const items = (await Promise.all(months.map((m) => getMonthHolidays(m.year, m.month)))).flat();
    return items.filter((h) => h.isHoliday === "Y").map((h) => Number(h.locdate));
  } catch (error) {
    console.error("공휴일 정보를 받지 못했습니다.", error);
    return [];
  }
};
