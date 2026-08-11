/* eslint-disable @typescript-eslint/no-explicit-any */

// MDX의 `export const metadata = {...}`를 custom data에 저장하는 remark plugin
//
// 런타임에 `await import()`로 읽으면 글 수만큼 모듈을 로드해야 합니다.
// (게시판 47개 기준 콜드 스타트 +85ms) 빌드 타임에 한 번만 추출하려고 만들었습니다.
import { visit } from "unist-util-visit";

/**
 * estree 노드를 순수 값으로 변환합니다.
 *
 * 리터럴/객체/배열/단항연산자만 다루며, 그 외(함수 호출, 참조 등)는 `undefined`를 반환합니다.
 * `eval` 없이 정적으로만 읽으므로 MDX에 임의 코드가 있어도 실행되지 않습니다.
 */
const toStaticValue = (node: any): unknown => {
  if (!node) return undefined;

  switch (node.type) {
    case "Literal":
      return node.value;
    case "ObjectExpression": {
      const result: Record<string, unknown> = {};
      for (const property of node.properties) {
        if (property.type !== "Property") continue;
        const key = property.key.type === "Identifier" ? property.key.name : property.key.value;
        if (typeof key !== "string") continue;
        result[key] = toStaticValue(property.value);
      }
      return result;
    }
    case "ArrayExpression":
      return node.elements.map((element: any) => toStaticValue(element));
    case "UnaryExpression": {
      const argument = toStaticValue(node.argument);
      if (typeof argument !== "number") return undefined;
      return node.operator === "-" ? -argument : argument;
    }
    case "TemplateLiteral":
      // 표현식이 섞이면 정적으로 확정할 수 없습니다.
      return node.expressions.length === 0 ? node.quasis.map((quasi: any) => quasi.value.cooked).join("") : undefined;
    case "Identifier":
      return node.name === "undefined" ? undefined : undefined;
    default:
      return undefined;
  }
};

export const remarkExtractMetadata = () => {
  return (tree: any, file: any) => {
    visit(tree, "mdxjsEsm", (node: any) => {
      for (const statement of node.data?.estree?.body ?? []) {
        if (statement.type !== "ExportNamedDeclaration") continue;
        for (const declaration of statement.declaration?.declarations ?? []) {
          if (declaration.id?.name !== "metadata") continue;
          file.data.metadata = toStaticValue(declaration.init);
        }
      }
    });
  };
};
