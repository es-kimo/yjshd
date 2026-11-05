import { AllCategoriesSheet } from "@/components/AllCategoriesSheet";
import { Menu, Phone } from "lucide-react";
import Link from "next/link";
import { PHONE, PHONE_HREF } from "./today";

const NAV = [
  { label: "소개", href: "/1.소개/3.연세정성내과 소개" },
  { label: "진료 안내", href: "/1.소개/2.진료 안내" },
  { label: "인공신장실", href: "#care" },
  { label: "강좌", href: "/3.강좌" },
  { label: "글모음", href: "/2.글모음" },
  { label: "게시판", href: "/4.게시판" },
  { label: "오시는 길", href: "#visit" },
];

/** 홈 헤더: 글자 로고, 오른쪽 메뉴, 연회색 전화번호 알약 */
export const HomeHeader = () => (
  <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-lg backdrop-saturate-150">
    <div className="flex h-[60px] items-center justify-between px-5 lg:h-[76px] lg:px-20">
      <Link href="/" className="text-[21px] font-bold tracking-[-0.045em] text-yj-ink lg:text-[23px]">
        연세정성내과
      </Link>

      <div className="hidden items-center gap-11 lg:flex">
        <nav aria-label="주요 메뉴" className="flex gap-[34px] text-lg font-semibold text-[#33373D]">
          {NAV.map(({ label, href }) => (
            <Link key={label} href={href} className="hover:text-yj-navy">
              {label}
            </Link>
          ))}
        </nav>
        <a href={PHONE_HREF} className="inline-flex h-[42px] items-center gap-2 rounded-full bg-yj-panel pl-3.5 pr-[18px] text-[17px] font-bold tracking-[-0.01em] text-yj-ink tabular-nums">
          <Phone className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
          {PHONE}
        </a>
      </div>

      <div className="flex gap-2 lg:hidden">
        <a href={PHONE_HREF} aria-label="전화하기" className="flex h-11 w-11 items-center justify-center rounded-full bg-yj-panel">
          <Phone className="h-[19px] w-[19px] text-yj-ink" strokeWidth={2.3} />
        </a>
        <AllCategoriesSheet
          params={Promise.resolve({})}
          trigger={
            <button type="button" aria-label="메뉴 열기" className="flex h-11 w-11 items-center justify-center rounded-full">
              <Menu className="h-6 w-6 text-yj-ink" strokeWidth={2.2} />
            </button>
          }
        />
      </div>
    </div>
  </header>
);
