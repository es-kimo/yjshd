"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState, type ComponentPropsWithoutRef } from "react";

/**
 * YouTube 파사드 임베드
 *
 * iframe을 바로 심으면 임베드 하나당 서드파티 1,080KB(youtube / doubleclick / ytimg)를 끌어옵니다.
 * `loading="lazy"`만으로는 임베드가 lazy 임계 범위 안에 들어가면 그대로 로드되어 효과가 없었습니다.
 *
 * 그래서 처음에는 썸네일만 그리고, 사용자가 재생을 누른 뒤에야 실제 iframe을 붙입니다.
 * 목록 화면의 `VideoCard`가 이미 쓰던 썸네일 우선 방식과 같은 결입니다.
 */
export function YoutubeEmbed({ src, className, ...props }: { src: string } & Omit<ComponentPropsWithoutRef<"iframe">, "src">) {
  const [isPlaying, setIsPlaying] = useState(false);

  const videoId = extractVideoId(src);

  // ID를 못 읽으면 원래 동작(즉시 iframe)으로 물러납니다.
  if (!videoId || isPlaying) {
    return (
      <iframe
        width="100%"
        src={isPlaying ? withAutoplay(src) : src}
        title="YouTube video player"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className={`mt-4 aspect-video ${className ?? ""}`}
        {...props}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label="동영상 재생"
      className={`group relative mt-4 aspect-video w-full overflow-hidden rounded-lg ${className ?? ""}`}
    >
      <Image
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt=""
        fill
        sizes="(max-width: 767px) 92vw, 800px"
        className="object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
      <span className="absolute left-1/2 top-1/2 flex h-14 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-black/70 transition-colors group-hover:bg-red-600">
        <Play className="h-7 w-7 fill-white text-white" />
      </span>
    </button>
  );
}

/** `https://www.youtube.com/embed/<id>?si=...` 형태에서 id만 뽑습니다. */
function extractVideoId(src: string): string | null {
  return /\/embed\/([\w-]+)/.exec(src)?.[1] ?? null;
}

function withAutoplay(src: string): string {
  return src.includes("?") ? `${src}&autoplay=1` : `${src}?autoplay=1`;
}
