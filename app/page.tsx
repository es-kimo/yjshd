import { getLatestNotices, getLectureCategoryCounts, getUpcomingHolidays } from "@/components/home/data";
import { BookCarousel, type Book } from "@/components/home/BookCarousel";
import { ClosureLink, ClosureNotice } from "@/components/home/ClosureLink";
import { HomeHeader } from "@/components/home/HomeHeader";
import { CLINIC_HOURS, PHONE, PHONE_HREF } from "@/components/home/today";
import { TodayFloat, TodayStrip } from "@/components/home/TodayStatus";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ChevronRight, Play } from "lucide-react";
import { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import dialysisRoom from "@/public/home/dialysis-room.jpg";
import profile from "@/content/1.소개/1.의료진 소개/profile.png";
import bookFood from "@/content/1.소개/1.의료진 소개/book-food.png";
import bookDialysis from "@/public/home/book-dialysis-123.png";
import paintDialysis from "@/content/1.소개/3.연세정성내과 소개/img/2025_발돋움/인공신장실/19.png";
import paintDialysis2 from "@/content/1.소개/3.연세정성내과 소개/img/2025_발돋움/인공신장실/11.png";
import paintOutpatient from "@/content/1.소개/3.연세정성내과 소개/img/2025_발돋움/외래/5.png";
import corridor from "@/content/1.소개/3.연세정성내과 소개/img/2022_발돋움/외부/2.png";

export const metadata: Metadata = {
  title: "연세정성내과",
  description: "강서구청 앞, 내과와 인공신장실. 야간 투석 월·수·금.",
  openGraph: {
    title: "연세정성내과",
    description: "강서구청 앞, 내과와 인공신장실. 야간 투석 월·수·금.",
    images: [{ url: "/home/dialysis-room.jpg", width: 1440, height: 1081, alt: "연세정성내과 인공신장실" }],
  },
};

const HIRA_URL = "https://www.hira.or.kr/re/diag/getNpayNotiCsuiSvcFom.do?yadmSbstKey=0M3Wbq0gEL4gce8P";
const YOUTUBE_URL = "https://www.youtube.com/@dr6302";
const CARE_URL = "/1.소개/2.진료 안내";
const ABOUT_URL = "/1.소개/3.연세정성내과 소개";

/** 웹 폰트는 내려받지 않습니다. 설치된 Pretendard가 있으면 쓰고, 없으면 시스템 한글 글꼴로 대체합니다. */
const FONT_STACK = `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;

/* ── 작은 부품 ─────────────────────────────────────────── */

/** 바깥 사이트 링크는 새 탭으로 엽니다. */
const newTab = (href: string) => (/^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

const Title = ({ children, sub, className }: { children: ReactNode; sub?: string; className?: string }) => (
  <h2 className={cn("text-[28px] font-bold leading-[1.35] tracking-[-0.03em] lg:text-[40px] lg:leading-[1.3]", className)}>
    {children}
    {sub && (
      <>
        <br />
        <span className="text-yj-mute">{sub}</span>
      </>
    )}
  </h2>
);

const More = ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => (
  <a href={href} {...newTab(href)} className={cn("text-base font-semibold text-yj-sub underline underline-offset-4 lg:text-lg lg:underline-offset-[5px]", className)}>
    {children}
  </a>
);

const Pill = ({ href, children, tone = "navy", className }: { href: string; children: ReactNode; tone?: "navy" | "white" | "line"; className?: string }) => (
  <a
    href={href}
    {...newTab(href)}
    className={cn(
      "inline-flex h-14 items-center justify-center whitespace-nowrap rounded-2xl px-[26px] text-lg font-bold lg:rounded-full lg:text-[19px] lg:font-semibold",
      tone === "navy" && "bg-yj-navy text-white",
      tone === "white" && "bg-white text-yj-deep",
      tone === "line" && "bg-white text-yj-ink ring-[1.5px] ring-inset ring-[#C9CDD4]",
      className,
    )}
  >
    {children}
  </a>
);

const Chip = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-9 items-center rounded-[10px] bg-yj-panel px-[13px] text-[15px] font-semibold lg:h-10 lg:rounded-xl lg:px-4 lg:text-[17px]">{children}</span>
);

const Arrow = ({ dark }: { dark?: boolean }) => (
  <span className={cn("flex h-9 w-9 flex-none items-center justify-center rounded-full lg:h-10 lg:w-10", dark ? "bg-white/20" : "bg-white")} aria-hidden="true">
    <ChevronRight className={cn("h-4 w-4", dark ? "text-white" : "text-yj-ink")} strokeWidth={2.2} />
  </span>
);

const Dot = ({ on, night }: { on: boolean; night?: boolean }) =>
  on ? (
    <i className={cn("inline-block h-[13px] w-[13px] rounded-full lg:h-4 lg:w-4", night ? "bg-yj-navy" : "bg-yj-teal")} aria-label="진료" />
  ) : (
    <i className="inline-block h-0.5 w-2.5 bg-[#B8BDC5] align-middle lg:w-3.5" aria-label="휴진" />
  );

/* ── 데이터 ───────────────────────────────────────────── */

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const SCHEDULE = [
  { name: "외래 오전", note: CLINIC_HOURS.half, days: [1, 1, 1, 1, 1, 1, 0] },
  { name: "외래 오후", note: "14:30–18:00", days: [1, 1, 1, 0, 1, 0, 0] },
  { name: "야간 투석", note: "직장인을 위해", days: [1, 0, 1, 0, 1, 0, 0], night: true },
];

const CARE_CARDS: { title: string; sub: string; img: StaticImageData; chips: string[]; offset?: boolean }[] = [
  { title: "혈액투석 · 인공신장실", sub: "야간 투석 월 · 수 · 금", img: paintDialysis, chips: ["투석 전 혈관 사정", "매달 혈액검사", "더블 RO 정수"] },
  { title: "콩팥 건강검진", sub: "하나라도 해당되면 검진을 권해요", img: paintOutpatient, chips: ["당뇨병", "고혈압", "가족력", "붓기", "혈뇨", "거품뇨"], offset: true },
  { title: "일반내과", sub: "급성질환과 만성질환 관리", img: paintDialysis2, chips: ["고혈압", "당뇨병", "고지혈증", "골다공증", "예방접종"] },
];

const STEPS = [
  { date: "2026.01", title: "체수분·체성분 분석 장비", body: "인바디 BWA 2.0S" },
  { date: "2025.03", title: "더블 RO 정수 시스템", body: "매일 10톤 넘는 정수. 국내 투석 병원 2% 미만이 도입" },
  { date: "2025.01", title: "임상영양사 합류", body: "식습관을 살펴 식생활을 함께 관리" },
  { date: "2024.03", title: "투석 중 운동장비", body: "침대형 전동하지 운동치료기 (독일 Medica)" },
  { date: "2023.09", title: "AI 분석 장비", body: "안과질환 진단, 심혈관질환 위험도 예측" },
];

const LINKS = [
  { label: "비급여 진료비 고지", href: HIRA_URL },
  { label: "만성콩팥병 환자 복지정보", href: "/4.게시판/만성콩팥병 환자가 꼭 알아두어야 할 복지정보" },
  { label: "동영상 강의", href: "/3.강좌/1.동영상 강의" },
  { label: "유튜브 @dr6302", href: YOUTUBE_URL },
  { label: "콩팥질환 정보", href: "/3.강좌/2.콩팥질환 정보" },
  { label: "연세정성내과 소개", href: ABOUT_URL },
];

const BOOKS: Book[] = [
  {
    label: "북랩, 2026",
    title: ["콩팥을 지키려면", "음식부터 바꾸셔야겠습니다"],
    description: "만성콩팥병 3·4단계 환자와 가족을 위한 관리서.",
    quote: { text: "“투석을 막을 수 있는 마지막 골든타임”", source: "동아일보, 2026.07.15" },
    link: { label: "기사 읽기", href: "https://www.donga.com/news/amp/all/20260714/134290939/1", external: true },
    cover: bookFood,
    coverAlt: "책 표지: 콩팥을 지키려면 음식부터 바꾸셔야겠습니다",
  },
  {
    label: "북랩, 2024",
    title: ["혈액투석 1,2,3"],
    description: "환자의 눈높이에 맞춘 하나, 둘, 셋 투석 생활 지침서.",
    quote: { text: "힘들지만, 받아들이면 극복할 방법이 생깁니다." },
    link: { label: "책 소개 보기", href: "/1.소개/1.의료진 소개#저서-안내" },
    cover: bookDialysis,
    coverAlt: "책 표지: 혈액투석 1,2,3",
  },
];

/* ── 페이지 ───────────────────────────────────────────── */

export default async function Page() {
  const [notices, lectureCounts, holidays] = await Promise.all([getLatestNotices(3), getLectureCategoryCounts(), getUpcomingHolidays()]);

  return (
    <div style={{ fontFamily: FONT_STACK }} className="bg-white text-[17px] leading-[1.6] tracking-[-0.01em] text-yj-ink [word-break:keep-all] lg:text-[19px]">
      <HomeHeader />

      {/* 히어로: 사진 한 장 + 오늘 진료 띠 */}
      <section className="relative">
        <div className="relative h-[460px] lg:h-[760px]">
          <Image src={dialysisRoom} alt="연세정성내과의원 인공신장실" fill priority sizes="(min-width: 1440px) 1440px, 100vw" className="object-cover object-[60%_center] lg:object-center" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,18,40,.6)_0%,rgba(10,18,40,.18)_55%,rgba(10,18,40,0)_80%)] lg:bg-[linear-gradient(90deg,rgba(10,18,40,.62)_0%,rgba(10,18,40,.25)_48%,rgba(10,18,40,0)_70%)]" />
          <h1 className="absolute left-5 right-5 top-10 text-[34px] font-bold leading-[1.28] tracking-[-0.04em] text-white lg:left-20 lg:top-[150px] lg:max-w-[640px] lg:text-[64px] lg:leading-[1.22] lg:tracking-[-0.035em]">
            연세정성내과의원
            <br />
            <span className="text-white/65">
              강서구청 앞,
              <br className="lg:hidden" /> 내과와 인공신장실
            </span>
          </h1>
        </div>
        <TodayStrip holidays={holidays} className="relative -mt-16 ml-4 lg:absolute lg:-bottom-14 lg:right-0 lg:mt-0" />
      </section>

      {/* 공지사항 + 진료시간 */}
      <section className="flex flex-col pt-16 lg:flex-row lg:gap-[72px] lg:pt-36">
        <div className="px-5 lg:flex-1 lg:pl-20 lg:pr-0">
          <div className="mb-3 flex items-baseline justify-between lg:mb-6">
            <Title>공지사항</Title>
            <More href="/4.게시판">게시판 전체</More>
          </div>
          <ul>
            {notices.map((n) => (
              <li key={n.href} className="border-t border-yj-line">
                <Link href={n.href} className="block py-5 lg:py-[26px]">
                  <div className="mb-1.5 flex items-center gap-2.5 lg:mb-2 lg:gap-3">
                    <span className="text-[15px] text-yj-sub lg:text-base">{n.date}</span>
                    {n.isClosure && <span className="rounded-full border-[1.5px] border-yj-navy px-2.5 text-[13px] font-semibold text-yj-navy lg:text-sm">휴진</span>}
                  </div>
                  <div className="text-[19px] font-bold tracking-[-0.02em] lg:text-[22px]">{n.title}</div>
                  {n.summary && <div className="mt-0.5 text-base text-yj-sub lg:mt-1 lg:text-lg">{n.summary}</div>}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 pl-4 lg:mt-0 lg:w-[720px] lg:flex-none lg:pl-0">
          <div className="rounded-l-3xl bg-yj-panel px-5 pb-7 pt-8 lg:rounded-l-[32px] lg:py-14 lg:pl-14 lg:pr-20">
            <Title className="mb-5 lg:mb-7">진료시간</Title>
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-sm font-semibold text-yj-sub lg:text-base">
                  <th className="w-[92px] pb-2.5 text-left font-semibold lg:w-[190px] lg:pb-3">구분</th>
                  {DAYS.map((d) => (
                    <th key={d} className={cn("pb-2.5 font-semibold lg:pb-3", d === "일" && "text-yj-sun")}>
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SCHEDULE.map((row) => (
                  <tr key={row.name}>
                    <td className="border-t border-[#DADDE2] py-3 lg:py-4">
                      <b className="text-base lg:text-[19px]">{row.name}</b>
                      <br />
                      <span className="text-[13px] text-yj-sub lg:text-base">{row.note}</span>
                    </td>
                    {row.days.map((on, i) => (
                      <td key={i} className="border-t border-[#DADDE2] py-3 text-center lg:py-4">
                        <Dot on={!!on} night={row.night} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3.5 text-[15px] text-yj-sub lg:mt-4 lg:text-[17px]">
              점심시간 {CLINIC_HOURS.lunch}
              <br className="lg:hidden" />
              <span className="hidden lg:inline"> · </span>휴진일에도 인공신장실은 정상 진료합니다.
            </p>
            <ClosureNotice className="mb-6 mt-4 lg:mb-8 lg:mt-5" />
            <div className="flex gap-2 lg:gap-2.5">
              <Pill href={PHONE_HREF} className="flex-1 lg:flex-none">
                전화하기
              </Pill>
              <Pill href="#visit" tone="line" className="flex-1 lg:flex-none lg:bg-yj-navy lg:text-white lg:ring-0">
                오시는 길
              </Pill>
            </div>
          </div>
        </div>
      </section>

      {/* 큰 문장 + 진료 카드 3장 */}
      <section id="care" className="scroll-mt-20 px-5 pt-[88px] lg:px-20 lg:pt-44">
        <h2 className="text-center text-[30px] font-bold leading-[1.35] tracking-[-0.03em] lg:text-5xl">
          정성을 다하여
          <br />
          환자를 치유합니다
        </h2>
        <p className="mx-auto mt-3.5 max-w-[640px] text-center text-base text-yj-sub lg:mt-5 lg:text-[19px]">중요한 진료 계획은 정확한 정보를 제때 공유하고, 의료진과 함께 결정합니다.</p>
        <div className="mt-10 flex flex-col gap-7 lg:mt-20 lg:flex-row lg:items-start lg:gap-8">
          {CARE_CARDS.map((c) => (
            <Link key={c.title} href={CARE_URL} className={cn("block lg:relative lg:min-w-0 lg:flex-1 lg:pb-[150px]", c.offset && "lg:mt-[72px]")}>
              <div className="relative h-[260px] overflow-hidden rounded-3xl bg-yj-panel lg:h-[480px] lg:rounded-[28px]">
                <Image src={c.img} alt={c.title} fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
              </div>
              <div className="relative mx-4 -mt-[72px] rounded-[20px] bg-white px-5 pb-5 pt-[22px] shadow-[0_10px_30px_rgba(19,27,40,0.12)] lg:absolute lg:inset-x-7 lg:bottom-0 lg:mx-0 lg:mt-0 lg:rounded-[22px] lg:p-7">
                <div className="text-[21px] font-bold tracking-[-0.02em] lg:text-[26px] lg:leading-snug">{c.title}</div>
                <div className="mb-3.5 mt-0.5 text-[15px] text-yj-sub lg:mb-[18px] lg:mt-1.5 lg:text-lg">{c.sub}</div>
                <div className="flex flex-wrap gap-1.5 lg:gap-2">
                  {c.chips.map((t) => (
                    <Chip key={t}>{t}</Chip>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-7 flex justify-center gap-5 lg:mt-10 lg:gap-6">
          <More href={CARE_URL}>진료 안내 전체</More>
          <More href={HIRA_URL}>비급여 진료비 고지</More>
        </div>
      </section>

      {/* 원장: 사진이 남색 판 위로 걸침 */}
      <section id="doctor" className="relative pt-[88px] lg:mt-44 lg:h-[820px] lg:pt-0">
        <div className="relative z-10 mr-14 h-[340px] overflow-hidden rounded-r-3xl bg-[#D9DEE8] lg:absolute lg:left-0 lg:top-[120px] lg:mr-0 lg:h-[600px] lg:w-[640px] lg:rounded-r-[32px]">
          <Image src={profile} alt="류동열 원장" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover object-[center_20%]" />
        </div>
        <div className="ml-4 -mt-16 rounded-l-[28px] bg-[linear-gradient(160deg,#1F3C88_0%,#132657_100%)] px-5 pb-9 pt-24 text-white lg:absolute lg:inset-y-0 lg:left-[400px] lg:right-0 lg:ml-0 lg:mt-0 lg:rounded-l-[40px] lg:pb-0 lg:pl-[360px] lg:pr-24 lg:pt-[120px]">
          <h2 className="text-[30px] font-bold leading-[1.3] tracking-[-0.03em] lg:text-[44px]">
            류동열 원장
            <br />
            <span className="text-white/60">신장내과 전문의</span>
          </h2>
          <p className="mt-5 text-[17px] leading-[1.75] text-white/90 lg:mt-8 lg:text-[21px]">
            개원을 준비하며 늘 머릿속에 맴돌던 단어, <b className="text-white">Bona fide</b>. 진실하다, 성실하다, 사이비가 아니라 진짜다. 단 한 번의 만남이라도 늘 정성을 다하겠습니다.
          </p>
          <p className="mt-2.5 text-sm text-white/65 lg:mt-3.5 lg:text-[17px]">원장 인사말, 2020.06.08</p>
          <dl className="mt-6 flex flex-col gap-3 border-t border-white/20 pt-5 text-base lg:mt-10 lg:flex-row lg:gap-12 lg:pt-7 lg:text-[19px]">
            <div>
              <dt className="text-sm text-white/65 lg:text-base">학력</dt>
              <dd>연세대학교 의과대학 졸업</dd>
            </div>
            <div>
              <dt className="text-sm text-white/65 lg:text-base">경력</dt>
              <dd>전 이화여자대학교 의과대학 교수</dd>
            </div>
          </dl>
          <div className="mt-7 flex gap-2 lg:mt-11 lg:gap-2.5">
            <Pill href="/1.소개/1.의료진 소개" tone="white" className="flex-1 lg:flex-none">
              약력 전체
            </Pill>
            <Pill href={YOUTUBE_URL} tone="white" className="flex-1 lg:flex-none">
              유튜브 @dr6302
            </Pill>
          </div>
        </div>
      </section>

      {/* 출간 도서 */}
      <section className="px-5 pt-[88px] lg:px-20 lg:pt-40">
        <Title>출간 도서</Title>
        <BookCarousel books={BOOKS} />
      </section>

      {/* 건강 강좌 */}
      <section id="learn" className="px-5 pt-[88px] lg:px-20 lg:pt-40">
        <Title sub="강의 6편, 글 100편 넘게">건강 강좌</Title>
        <div className="mt-6 flex flex-col gap-3 lg:mt-10 lg:flex-row lg:gap-6">
          <Link href="/3.강좌/1.동영상 강의" className="flex h-[200px] flex-col rounded-[22px] bg-yj-deep p-6 text-white lg:h-[400px] lg:flex-1 lg:rounded-[28px] lg:p-9">
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white/15 lg:h-[72px] lg:w-[72px]" aria-hidden="true">
              <Play className="h-5 w-5 fill-white lg:h-[26px] lg:w-[26px]" strokeWidth={0} />
            </span>
            <div className="mt-auto text-[15px] text-white/75 lg:text-lg lg:leading-[1.7]">
              혈액투석 1·2·3차시
              <span className="lg:hidden">, 건강한 식사 외</span>
              <span className="hidden lg:inline">
                <br />
                콩팥을 지키는 건강한 식사
                <br />
                당뇨병 환자의 콩팥건강 외
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between lg:mt-4">
              <span className="text-[21px] font-bold lg:text-2xl">동영상 강의 6편</span>
              <Arrow dark />
            </div>
          </Link>
          <Link href="/3.강좌" className="flex flex-col gap-[18px] rounded-[22px] bg-yj-panel p-6 lg:h-[400px] lg:flex-1 lg:gap-0 lg:rounded-[28px] lg:p-9">
            <div className="flex gap-2 lg:flex-col lg:gap-3.5">
              {lectureCounts.map((c) => (
                <div key={c.name} className="flex-1 rounded-[14px] bg-white px-3 py-3.5 lg:flex lg:flex-none lg:items-baseline lg:gap-3.5 lg:bg-transparent lg:p-0">
                  <b className="text-[28px] leading-none tracking-[-0.03em] lg:w-[72px] lg:text-[44px]">{c.count}</b>
                  <div className="mt-1.5 text-sm font-semibold lg:mt-0 lg:text-[19px] lg:font-normal">{c.name}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between lg:mt-auto">
              <span className="text-[21px] font-bold lg:text-2xl">건강 정보 글</span>
              <Arrow />
            </div>
          </Link>
          <Link href="/3.강좌/3.혈액투석 1,2,3" className="relative block h-[220px] overflow-hidden rounded-[22px] text-white lg:h-[400px] lg:flex-1 lg:rounded-[28px]">
            <Image src={bookDialysis} alt="혈액투석 1,2,3 표지" fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover object-top" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,18,40,0)_30%,rgba(10,18,40,.75)_100%)]" />
            <div className="absolute inset-x-6 bottom-[22px] lg:inset-x-9 lg:bottom-9">
              <div className="text-[15px] text-white/85 lg:text-lg">자주 묻는 주제에 세 가지씩 답해요</div>
              <div className="mt-1 flex items-center justify-between lg:mt-2">
                <span className="text-[21px] font-bold lg:text-2xl">혈액투석 하나 둘 셋 50편</span>
                <Arrow dark />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 병원 연혁 */}
      <section id="steps" className="px-5 pt-[88px] lg:px-20 lg:pt-40">
        <div className="flex items-baseline justify-between">
          <Title sub="해마다 한 걸음씩">병원 연혁</Title>
          <More href="/2.글모음" className="hidden lg:inline">
            연혁 전체 보기
          </More>
        </div>
        <ol className="mt-6 border-t-2 border-yj-ink lg:mt-10">
          {STEPS.map((s) => (
            <li key={s.date} className="border-b border-yj-line py-[18px] lg:flex lg:items-baseline lg:gap-10 lg:py-[26px]">
              <span className="text-[15px] font-semibold text-yj-navy lg:w-[120px] lg:flex-none lg:text-[19px]">{s.date}</span>
              <div className="mt-0.5 text-[19px] font-bold tracking-[-0.02em] lg:mt-0 lg:w-[380px] lg:flex-none lg:text-[22px]">{s.title}</div>
              <div className="text-[15px] text-yj-sub lg:text-[19px]">{s.body}</div>
            </li>
          ))}
        </ol>
        <More href="/2.글모음" className="mt-[18px] inline-block lg:hidden">
          연혁 전체 보기
        </More>
      </section>

      {/* 바로가기 */}
      <section className="px-5 pt-16 lg:px-20 lg:pt-[120px]">
        <ul className="grid gap-2 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-3.5">
          {LINKS.map((l) => (
            <li key={l.label}>
              <a href={l.href} {...newTab(l.href)} className="flex h-16 items-center justify-between rounded-2xl bg-yj-panel px-5 text-[17px] font-semibold lg:h-[76px] lg:rounded-[18px] lg:px-7 lg:text-xl">
                {l.label}
                <ArrowUpRight className="h-[18px] w-[18px] lg:h-5 lg:w-5" strokeWidth={2.2} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 오시는 길 */}
      <section id="visit" className="scroll-mt-20 px-5 pb-[72px] pt-[88px] lg:flex lg:items-stretch lg:gap-16 lg:px-20 lg:pb-20 lg:pt-40">
        <div className="lg:flex-1">
          <Title sub="강서구청 앞 횡단보도 건너편">오시는 길</Title>
          <div className="relative mt-5 h-[220px] overflow-hidden rounded-[22px] bg-yj-panel lg:hidden">
            <Image src={corridor} alt="병원 입구 복도" fill sizes="100vw" className="object-cover" />
          </div>
          <dl className="mt-6 grid grid-cols-[64px_1fr] gap-y-3.5 text-[17px] lg:mt-10 lg:grid-cols-[96px_1fr] lg:gap-y-5 lg:text-xl">
            <dt className="text-yj-sub">주소</dt>
            <dd>
              서울시 강서구 화곡로 301 원풍빌딩 402호
              <br />
              <span className="text-yj-sub">5층 건물의 4층입니다</span>
            </dd>
            <dt className="text-yj-sub">전화</dt>
            <dd>
              <a href={PHONE_HREF} className="font-bold">
                {PHONE}
              </a>
            </dd>
            <dt className="text-yj-sub">이메일</dt>
            <dd>
              <a href="mailto:yonsei-jshd@naver.com">yonsei-jshd@naver.com</a>
            </dd>
          </dl>
          <div className="mt-6 flex gap-2.5 lg:mt-10">
            <Pill href={`${ABOUT_URL}#오시는길/진료시간`} className="flex-1 lg:flex-none">
              지도 보기
            </Pill>
            <ClosureLink variant="button" label="휴진 확인" className="flex-1 lg:flex-none" />
            <Pill href={PHONE_HREF} tone="line" className="hidden lg:inline-flex">
              전화로 길 묻기
            </Pill>
          </div>
          <p className="mt-3 text-[15px] text-yj-sub lg:text-[17px]">오시기 전에 임시 휴진 여부를 확인해 주세요.</p>
        </div>
        <div className="relative hidden h-[460px] w-[620px] flex-none overflow-hidden rounded-[28px] bg-yj-panel lg:block">
          <Image src={corridor} alt="병원 입구 복도" fill sizes="620px" className="object-cover" />
        </div>
      </section>

      <TodayFloat holidays={holidays} />
    </div>
  );
}
