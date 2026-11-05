import { ClosureLink } from "@/components/home/ClosureLink";
import { CLINIC_HOURS, PHONE, PHONE_HREF } from "@/components/home/today";
import Link from "next/link";

const QUICK_LINKS = [
  { label: "진료 안내", href: "/1.소개/2.진료 안내" },
  { label: "오시는 길", href: "/1.소개/3.연세정성내과 소개#오시는길/진료시간" },
  { label: "비급여 진료비 고지", href: "https://www.hira.or.kr/re/diag/getNpayNotiCsuiSvcFom.do?yadmSbstKey=0M3Wbq0gEL4gce8P", external: true },
  { label: "유튜브 @dr6302", href: "https://www.youtube.com/@dr6302", external: true },
];

export default function Footer() {
  return (
    <footer className="bg-yj-panel text-[15px] leading-[1.7] text-yj-sub lg:text-[17px]">
      <div className="mx-auto max-w-yjshd px-5 pb-10 pt-9 lg:px-20 lg:pb-[72px] lg:pt-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between lg:gap-12">
          <div>
            <Link href="/" className="text-[19px] font-bold tracking-[-0.045em] text-yj-ink lg:text-[23px]">
              연세정성내과
            </Link>
            <p className="mt-3 lg:mt-5">
              서울시 강서구 화곡로 301 원풍빌딩 402호
              <br />
              <a href={PHONE_HREF} className="hover:text-yj-ink">
                {PHONE}
              </a>
              {" · "}
              <a href="mailto:yonsei-jshd@naver.com" className="hover:text-yj-ink">
                yonsei-jshd@naver.com
              </a>
            </p>
          </div>

          <div>
            <h2 className="mb-1 font-bold text-yj-ink lg:mb-2">진료시간</h2>
            <p>
              월·화·수·금 {CLINIC_HOURS.full}
              <br />
              목·토 {CLINIC_HOURS.half} · 점심 {CLINIC_HOURS.lunch}
              <br />
              야간 투석 월·수·금
            </p>
            <ClosureLink variant="text" className="mt-1.5 lg:mt-2" />
          </div>

          <nav aria-label="바로가기">
            <h2 className="mb-1 font-bold text-yj-ink lg:mb-2">바로가기</h2>
            <ul className="flex flex-wrap gap-x-4 lg:flex-col">
              {QUICK_LINKS.map(({ label, href, external }) => (
                <li key={label}>
                  <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="font-semibold text-yj-ink hover:underline lg:font-normal lg:text-yj-sub">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-8 text-[13px] lg:mt-12 lg:text-[15px]">© {new Date().getFullYear()} 연세정성내과의원. All rights reserved.</p>
      </div>
    </footer>
  );
}
