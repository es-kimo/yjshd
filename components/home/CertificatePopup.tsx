"use client";

import certificates from "@/public/home/hira-grade1-certificates.webp";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

/** 게시 종료 시각(한국 시간). 이 시각부터는 팝업이 뜨지 않습니다. */
const POPUP_END = new Date("2027-03-01T00:00:00+09:00");

/** 다른 공지로 바꿔 쓸 때는 키도 함께 바꿔야 예전 "보지 않기" 기록이 따라오지 않습니다. */
const HIDE_UNTIL_KEY = "yj-popup-hira-grade1:hide-until";
const CLOSED_KEY = "yj-popup-hira-grade1:closed";

/** 저장소를 막아 둔 브라우저(사생활 보호 모드 등)에서도 팝업 자체는 동작해야 합니다. */
const read = (storage: () => Storage, key: string) => {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
};
const write = (storage: () => Storage, key: string, value: string) => {
  try {
    storage().setItem(key, value);
  } catch {
    /* 저장하지 못하면 다음 방문에 다시 뜰 뿐입니다. */
  }
};

const shouldShow = () => {
  const now = Date.now();
  if (now >= POPUP_END.getTime()) return false;
  if (read(() => sessionStorage, CLOSED_KEY)) return false;
  return now >= Number(read(() => localStorage, HIDE_UNTIL_KEY) ?? 0);
};

/** 홈에 들어오면 한 번 뜨는 적정성 평가 1등급 인증서 팝업. 바깥을 누르거나 ESC로도 닫힙니다. */
export const CertificatePopup = ({ fontFamily }: { fontFamily?: string }) => {
  const [open, setOpen] = useState(false);

  // 저장소와 현재 시각은 브라우저에서만 알 수 있어, 화면이 뜬 뒤에 띄울지 정합니다.
  useEffect(() => {
    if (shouldShow()) setOpen(true);
  }, []);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    // 같은 방문 중에는 홈으로 돌아와도 다시 띄우지 않습니다.
    if (!next) write(() => sessionStorage, CLOSED_KEY, "1");
  };

  const hideToday = () => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    write(() => localStorage, HIDE_UNTIL_KEY, String(midnight.getTime()));
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        {/* 카드 없이 어두운 배경 위에 인증서만 띄웁니다. 빈 곳은 모두 배경이라 어디를 눌러도 닫힙니다. */}
        <Dialog.Content
          aria-describedby={undefined}
          // 열릴 때 ✕ 버튼에 포커스 테두리가 생기지 않도록 팝업 자체에 포커스를 둡니다.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
          style={{ fontFamily }}
          className="fixed left-1/2 top-1/2 z-[60] w-[calc(100vw-32px)] max-w-[720px] -translate-x-1/2 -translate-y-1/2 tracking-[-0.01em] text-white [word-break:keep-all] focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <div className="flex items-center justify-between gap-3 pb-2 pl-1 lg:pb-3">
            <Dialog.Title className="text-base font-semibold lg:text-lg">고혈압·당뇨병 적정성 평가 1등급 기관 선정</Dialog.Title>
            <Dialog.Close aria-label="닫기" className="-mr-2 flex h-11 w-11 flex-none items-center justify-center rounded-full opacity-80 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              <X className="h-7 w-7" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Image
            src={certificates}
            alt="건강보험심사평가원 2주기 3차 고혈압 적정성 평가 1등급 기관, 당뇨병 적정성 평가 1등급 기관 인증서. 기관명 연세정성내과의원, 평가기간 2025년 3월부터 2026년 2월."
            sizes="(min-width: 752px) 720px, calc(100vw - 32px)"
            className="max-h-[calc(100dvh-140px)] w-full rounded-md object-contain"
          />
          <div className="flex justify-between pt-1 text-[15px] lg:pt-2 lg:text-base">
            <button type="button" onClick={hideToday} className="h-11 px-1 text-white/75 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              오늘 하루 보지 않기
            </button>
            <Dialog.Close className="h-11 px-1 font-semibold transition-colors hover:text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">닫기</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
