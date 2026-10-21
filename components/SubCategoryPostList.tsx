import { formatPostDate } from "@/common/lib/date";
import { removeNumbering } from "@/common/lib/string-utils";
import { getSlugsByCategoryAndSubCategory } from "@/common/structure/utils";
import { getPostMetadata } from "@/lib/metadata";
import Link from "next/link";

/** 자기 `page.mdx`가 없는 서브 카테고리(에디터에서 첫 글과 함께 만든 메뉴 등)의 공개 글 목록. 최신 글이 위에 온다. */
export const SubCategoryPostList = async ({ category, subCategory }: { category: string; subCategory: string }) => {
  const slugs = await getSlugsByCategoryAndSubCategory(category, subCategory);
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const metadata = await getPostMetadata({ category, subCategory, slug });
      return { slug, title: String(metadata.title), createdAt: metadata.other.createdAt };
    }),
  ).then((list) => list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">{removeNumbering(subCategory)}</h2>

      <ul className="divide-y divide-gray-200">
        {posts.map((post) => (
          <li key={post.slug} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between">
            <Link href={`/${category}/${subCategory}/${post.slug}`} className="text-sm sm:text-[17px] text-gray-800 hover:text-blue-600 transition-colors line-clamp-1">
              {post.title}
            </Link>
            <span className="text-sm text-gray-500 mt-1 sm:mt-0">{formatPostDate(post.createdAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
