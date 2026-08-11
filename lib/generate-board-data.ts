import { compile } from "@mdx-js/mdx";
import { remarkExtractMetadata } from "@/common/content/frontmatter";
import { getSlugsByCategory } from "@/common/structure/utils";
import fs from "fs";
import path from "path";
import type { BoardData, BoardPost } from "./board-data.types";

const CATEGORY = "4.게시판";

async function readPostMetadata(slug: string): Promise<BoardPost | null> {
  const filePath = path.join(process.cwd(), "content", CATEGORY, slug, "page.mdx");

  if (!fs.existsSync(filePath)) return null;

  const source = fs.readFileSync(filePath, "utf-8");
  const compiled = await compile(source, {
    outputFormat: "function-body",
    remarkPlugins: [remarkExtractMetadata],
  });

  const metadata = compiled.data.metadata as { title?: unknown; pinned?: unknown; other?: { createdAt?: unknown } } | undefined;
  const createdAt = metadata?.other?.createdAt;

  if (typeof createdAt !== "string") {
    console.warn(`⚠️  createdAt이 없어 건너뜁니다: ${CATEGORY}/${slug}`);
    return null;
  }

  return {
    slug,
    title: String(metadata?.title ?? slug),
    createdAt,
    pinned: metadata?.pinned === true,
  };
}

async function generateBoardData(): Promise<void> {
  console.log("🔄 Generating board data...");

  const slugs = await getSlugsByCategory(CATEGORY);
  const posts = (await Promise.all(slugs.map(readPostMetadata))).filter((post): post is BoardPost => post !== null);

  // 정렬은 빌드 타임에 확정합니다. 런타임에는 슬라이스만 하면 됩니다.
  posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const boardData: BoardData = {
    posts: [...posts.filter((post) => post.pinned), ...posts.filter((post) => !post.pinned)],
  };

  const outputPath = path.join(process.cwd(), "lib", "board-data.json");
  fs.writeFileSync(outputPath, JSON.stringify(boardData, null, 2), "utf-8");

  console.log("✅ Board data generated successfully at:", outputPath);
  console.log(`📊 Generated data for ${boardData.posts.length} posts`);
}

generateBoardData().catch((error) => {
  console.error("❌ Error generating board data:", error);
  process.exit(1);
});
