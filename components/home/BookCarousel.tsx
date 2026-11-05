"use client";

import { cn } from "@/lib/utils";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useState } from "react";

export type Book = {
  label: string;
  title: string[];
  description: string;
  /** 기사 인용 등 한 줄. 없으면 생략 */
  quote?: { text: string; source?: string };
  link: { label: string; href: string; external?: boolean };
  cover: StaticImageData;
  coverAlt: string;
};

/** 출간 도서: 한 권이 한 장. 좌우 버튼, 점, 모바일 스와이프 */
export const BookCarousel = ({ books }: { books: Book[] }) => {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [index, setIndex] = useState(0);

  const onSelect = useCallback(() => embla && setIndex(embla.selectedScrollSnap()), [embla]);
  useEffect(() => {
    if (!embla) return;
    onSelect();
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla, onSelect]);

  return (
    <div className="relative mt-5 overflow-hidden rounded-3xl bg-yj-panel lg:mt-8 lg:rounded-[32px]" role="region" aria-roledescription="carousel" aria-label="출간 도서">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {books.map((b, i) => (
            <div
              key={b.coverAlt}
              className="flex min-w-0 flex-[0_0_100%] flex-col-reverse lg:h-[560px] lg:flex-row"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${books.length}`}
            >
              <div className="flex flex-col px-[22px] pb-[72px] pt-[26px] lg:flex-1 lg:px-16 lg:pb-[88px] lg:pt-14">
                <span className="text-sm font-semibold text-yj-sub lg:text-[17px]">{b.label}</span>
                <div className="mt-1.5 lg:mt-auto">
                  <div className="text-[23px] font-bold leading-[1.38] tracking-[-0.03em] lg:text-4xl lg:leading-[1.35]">
                    {b.title.map((line, j) => (
                      <span key={j} className="block">
                        {line}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2.5 text-base text-yj-sub lg:mt-4 lg:max-w-[520px] lg:text-[19px]">{b.description}</p>
                  {b.quote && (
                    <p className="mt-3.5 text-base lg:mt-5 lg:text-lg">
                      {b.quote.text}
                      {b.quote.source && (
                        <>
                          {" "}
                          <br className="lg:hidden" />
                          <span className="text-yj-sub">{b.quote.source}</span>
                        </>
                      )}
                    </p>
                  )}
                  <a
                    href={b.link.href}
                    {...(b.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    tabIndex={index === i ? 0 : -1}
                    className="mt-5 inline-flex h-12 items-center rounded-full bg-yj-ink px-[22px] text-base font-semibold text-white lg:mt-7 lg:h-[52px] lg:px-[26px] lg:text-[19px]"
                  >
                    {b.link.label}
                  </a>
                </div>
              </div>
              <div className="flex h-[280px] items-center justify-center bg-yj-tint lg:h-auto lg:w-[520px] lg:flex-none">
                <Image src={b.cover} alt={b.coverAlt} sizes="300px" className="h-[220px] w-auto rounded-[5px] shadow-[0_18px_40px_rgba(19,38,87,0.25)] lg:h-[420px]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 넘기기: 점은 왼쪽 아래, 화살표는 데스크톱에서 글 영역 오른쪽 위 */}
      <>
        <div className="absolute bottom-6 left-[22px] flex gap-1.5 lg:bottom-9 lg:left-16">
          {books.map((b, i) => (
            <button
              key={b.coverAlt}
              type="button"
              aria-label={`${i + 1}번째 책 보기`}
              aria-current={index === i}
              onClick={() => embla?.scrollTo(i)}
              className={cn("h-1.5 w-7 rounded-full transition-colors", index === i ? "bg-yj-ink" : "bg-[#CDD1D7]")}
            />
          ))}
        </div>
        <div className="absolute right-[584px] top-12 hidden gap-2 lg:flex">
          <button type="button" aria-label="이전 책" onClick={() => embla?.scrollPrev()} className="flex h-11 w-11 items-center justify-center rounded-full bg-white ring-[1.5px] ring-inset ring-[#C9CDD4]">
            <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
          <button type="button" aria-label="다음 책" onClick={() => embla?.scrollNext()} className="flex h-11 w-11 items-center justify-center rounded-full bg-white ring-[1.5px] ring-inset ring-[#C9CDD4]">
            <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </>
    </div>
  );
};
