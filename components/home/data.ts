import { formatPostDate } from "@/common/lib/date";
import { CONTENT_PATH, getSlugsByCategory, getSlugsByCategoryAndSubCategory } from "@/common/structure/utils";
import { getPostMetadata } from "@/lib/metadata";
import fs from "fs";
import path from "path";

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
