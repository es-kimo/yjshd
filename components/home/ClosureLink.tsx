import { cn } from "@/lib/utils";
import { ArrowUpRight, CalendarX2 } from "lucide-react";
import { NAVER_PLACE_URL } from "./today";

const EXTERNAL = { href: NAVER_PLACE_URL, target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * 임시 휴진 확인 링크(네이버 플레이스, 새 탭).
 * - pill: 초록·남색 바탕 위 흰 알약
 * - button: 흰 바탕 위 테두리 버튼 (Pill과 같은 높이)
 * - text: 밑줄 글자 링크
 */
export const ClosureLink = ({ variant, label = "임시 휴진 확인", className }: { variant: "pill" | "button" | "text"; label?: string; className?: string }) => (
  <a
    {...EXTERNAL}
    aria-label={`${label} (네이버 플레이스, 새 탭)`}
    className={cn(
      "inline-flex items-center whitespace-nowrap",
      variant === "pill" && "h-8 gap-1 self-start rounded-full bg-white px-3 text-sm font-bold text-yj-teal lg:h-9 lg:px-3.5 lg:text-[15px]",
      variant === "button" && "h-14 justify-center gap-1.5 rounded-2xl bg-white px-[22px] text-lg font-bold text-yj-ink ring-[1.5px] ring-inset ring-[#C9CDD4] lg:rounded-full lg:text-[19px] lg:font-semibold",
      variant === "text" && "gap-0.5 font-semibold text-yj-ink underline underline-offset-4",
      className,
    )}
  >
    {variant !== "text" && <CalendarX2 className="h-4 w-4 lg:h-[18px] lg:w-[18px]" strokeWidth={2.2} aria-hidden="true" />}
    {label}
    <ArrowUpRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={2.4} aria-hidden="true" />
  </a>
);

/** 진료시간 판 안의 안내 줄: 문장 + 확인 링크 */
export const ClosureNotice = ({ className }: { className?: string }) => (
  <a
    {...EXTERNAL}
    className={cn("flex items-center justify-between gap-3 rounded-2xl bg-white px-[18px] py-3.5 lg:px-6 lg:py-4", className)}
  >
    <span className="flex items-center gap-2.5 text-[15px] font-semibold text-yj-ink lg:text-[17px]">
      <CalendarX2 className="h-5 w-5 flex-none text-yj-teal" strokeWidth={2.2} aria-hidden="true" />
      임시 휴진은 네이버 플레이스에서 안내해요
    </span>
    <span className="inline-flex flex-none items-center gap-0.5 text-[15px] font-bold text-yj-teal lg:text-[17px]">
      확인하기
      <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
    </span>
  </a>
);
