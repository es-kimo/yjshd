import { isDraftPost } from "@/common/content/status";
import { getFolderNames } from "@/common/lib/file-system";
import fs from "fs";
import path from "path";

export const ENTRY_POINT = "content";

export const CONTENT_PATH = path.join(process.cwd(), ENTRY_POINT);

const pagePath = (...segments: string[]) => path.join(CONTENT_PATH, ...segments, "page.mdx");

const getSlugFolders = async (category: string, subCategory: string) =>
  (await getFolderNames(path.join(CONTENT_PATH, category, subCategory))).filter((slug) => slug !== "img");

/** 서브 카테고리 폴더에 그 자체로 보여 줄 `page.mdx`가 있는지. 없으면 안의 글을 목록으로 보인다. */
export const hasSubCategoryPage = (category: string, subCategory: string) => fs.existsSync(pagePath(category, subCategory));

/**
 * 보여 줄 내용이 있는 서브 카테고리인지.
 * 자기 `page.mdx`가 공개 글이거나 안에 공개 글이 하나 이상 있으면 보인다. 마지막 공개 글이 초안이 되면 메뉴에서 빠진다.
 * `page.mdx`도 글도 없는 폴더는 `app/(dynamic)`의 전용 화면이 그리므로 그대로 둔다.
 */
const isVisibleSubCategory = async (category: string, subCategory: string) => {
  const hasPage = hasSubCategoryPage(category, subCategory);
  if (hasPage && !isDraftPost(pagePath(category, subCategory))) return true;

  const slugs = await getSlugFolders(category, subCategory);
  if (slugs.length === 0) return !hasPage;

  return slugs.some((slug) => !isDraftPost(pagePath(category, subCategory, slug)));
};

/** 카테고리 */
export const getCategories = async () => getFolderNames(CONTENT_PATH);

/** 서브 카테고리 (공개할 내용이 없는 것은 뺀다) */
export const getSubCategoriesByCategory = async (category: string) => {
  const subCategories = await getFolderNames(path.join(CONTENT_PATH, category));
  const visible = await Promise.all(subCategories.map((subCategory) => isVisibleSubCategory(category, subCategory)));
  return subCategories.filter((_, i) => visible[i]);
};

/** 글 제목 (초안 제외) */
export const getSlugsByCategoryAndSubCategory = async (category: string, subCategory: string) =>
  (await getSlugFolders(category, subCategory)).filter((slug) => !isDraftPost(pagePath(category, subCategory, slug)));

/** 서브 카테고리 없이 바로 글을 두는 카테고리(`4.게시판`)의 글 제목 (초안 제외) */
export const getSlugsByCategory = async (category: string) =>
  (await getFolderNames(path.join(CONTENT_PATH, category))).filter((slug) => !isDraftPost(pagePath(category, slug)));
