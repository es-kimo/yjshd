import { createProcessor } from "@mdx-js/mdx";
import fs from "fs";

type Expression = {
  type: string;
  value?: unknown;
  properties?: { type: string; key: { type: string; name?: string; value?: unknown }; value: Expression }[];
};

type Statement = {
  type: string;
  declaration?: { type: string; declarations?: { id: { type: string; name?: string }; init?: Expression | null }[] } | null;
};

type EsmNode = { type: string; data?: { estree?: { body: Statement[] } } };

const property = (object: Expression | null | undefined, name: string) =>
  object?.type === "ObjectExpression"
    ? object.properties?.find(({ type, key }) => type === "Property" && (key.name === name || key.value === name))?.value
    : undefined;

/**
 * 글 파일의 `metadata.other.status`를 읽는다. 파일이 없거나 값을 읽을 수 없으면 `undefined`.
 *
 * 메뉴 데이터는 빌드 전에 tsx로 만들어서 MDX를 import할 수 없으므로, 원문의 `export const metadata` 객체 리터럴에서 값을 읽는다.
 */
export const readPostStatus = (filePath: string): string | undefined => {
  if (!fs.existsSync(filePath)) return undefined;

  let tree: { children: EsmNode[] };
  try {
    tree = createProcessor().parse(fs.readFileSync(filePath, "utf-8")) as unknown as { children: EsmNode[] };
  } catch {
    // 원문을 읽지 못하는 글은 그 글 페이지를 만들 때 Next가 위치와 함께 빌드 오류를 낸다. 여기서는 막지 않는다.
    return undefined;
  }

  for (const node of tree.children) {
    if (node.type !== "mdxjsEsm") continue;
    for (const statement of node.data?.estree?.body ?? []) {
      if (statement.type !== "ExportNamedDeclaration" || statement.declaration?.type !== "VariableDeclaration") continue;
      const metadata = statement.declaration.declarations?.find(({ id }) => id.type === "Identifier" && id.name === "metadata");
      if (!metadata) continue;

      const status = property(property(metadata.init, "other"), "status");
      return status?.type === "Literal" && typeof status.value === "string" ? status.value : undefined;
    }
  }

  return undefined;
};

/** 사이트에 공개하지 않는 초안 글인지. 휴지통 글도 `draft`라서 여기서 함께 빠진다. */
export const isDraftPost = (filePath: string) => readPostStatus(filePath) === "draft";
