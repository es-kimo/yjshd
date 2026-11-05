"use client";

import { cn } from "@/lib/utils";
import { Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { PHONE, PHONE_HREF, getTodayStatus, type TodayStatus } from "./today";

/** 정적 빌드 시점이 아니라 방문한 날짜로 계산하기 위해 마운트 후에 채웁니다. */
const useToday = () => {
  const [today, setToday] = useState<TodayStatus | null>(null);
  useEffect(() => setToday(getTodayStatus()), []);
  return today;
};

const outpatientLabel = (t: TodayStatus | null) => (t ? (t.outpatient ?? "외래 휴진") : " ");

/** 히어로 아래쪽에 걸치는 오늘 진료 띠 */
export const TodayStrip = ({ className }: { className?: string }) => {
  const t = useToday();
  return (
    <div className={cn("shadow-[0_12px_40px_rgba(19,38,87,0.16)]", className)}>
      <div className="flex lg:h-[168px]">
        <div className="flex w-32 flex-none flex-col justify-center bg-yj-deep px-[18px] py-4 text-white lg:w-[200px] lg:px-[30px]">
          <span className="text-sm opacity-70 lg:text-base">{t?.year ?? " "}</span>
          <span className="text-[23px] font-bold leading-tight tracking-[-0.02em] lg:text-[30px]">{t ? `${t.month}월 ${t.day}일` : " "}</span>
          <span className="text-[15px] opacity-85 lg:text-[17px]">{t?.weekday ?? " "}</span>
        </div>
        <div className="flex flex-1 flex-col justify-center bg-yj-teal px-[18px] py-4 text-white lg:w-[260px] lg:flex-none lg:px-[30px]">
          <span className="text-[15px] lg:text-[17px]">오늘 외래 진료</span>
          <span className="text-2xl font-bold leading-tight tracking-[-0.02em] lg:text-[30px]">{outpatientLabel(t)}</span>
          <span className="text-[15px] lg:text-[17px]">{t?.dialysis ?? " "}</span>
        </div>
        <a href={PHONE_HREF} className="hidden w-[420px] flex-col justify-center gap-1.5 bg-white px-10 lg:flex">
          <span className="text-[17px] text-yj-sub">전화 예약·문의</span>
          <span className="text-[38px] font-bold tracking-[-0.02em] text-yj-deep">{PHONE}</span>
        </a>
      </div>
      <a href={PHONE_HREF} className="flex items-center justify-between bg-white py-[18px] pl-[18px] pr-5 lg:hidden">
        <span className="flex flex-col leading-snug">
          <span className="text-[15px] text-yj-sub">전화 예약·문의</span>
          <span className="text-[27px] font-bold tracking-[-0.02em] text-yj-deep tabular-nums">{PHONE}</span>
        </span>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-yj-navy" aria-hidden="true">
          <Phone className="h-5 w-5 text-white" strokeWidth={2.3} />
        </span>
      </a>
    </div>
  );
};

/**
 * 스크롤해도 따라오는 오늘 외래 + 전화하기 (데스크톱: 오른쪽 아래 알약, 모바일: 하단 바).
 * 페이지 맨 끝에 sticky로 두어 푸터 앞에서 멈추게 합니다.
 */
export const TodayFloat = () => {
  const t = useToday();
  return (
    <div className="pointer-events-none sticky bottom-0 z-40 lg:bottom-8 lg:flex lg:justify-end lg:px-8">
    <div className="pointer-events-auto flex h-[72px] shadow-[0_-6px_20px_rgba(19,38,87,0.12)] lg:h-20 lg:overflow-hidden lg:rounded-full lg:shadow-[0_8px_28px_rgba(19,38,87,0.22)]">
      <div className="flex flex-1 flex-col justify-center bg-yj-teal px-5 leading-snug text-white lg:flex-none lg:px-[26px]">
        <span className="text-sm font-semibold lg:text-[15px]">오늘 외래</span>
        <span className="text-[19px] font-bold lg:text-xl">{outpatientLabel(t)}</span>
      </div>
      <a href={PHONE_HREF} className="flex flex-1 items-center justify-center gap-2 bg-yj-deep text-[19px] font-bold text-white lg:flex-none lg:px-[30px] lg:text-[21px]">
        <Phone className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
        전화하기
      </a>
    </div>
    </div>
  );
};
