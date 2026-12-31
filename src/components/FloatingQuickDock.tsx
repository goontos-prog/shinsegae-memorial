"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, MapPin, Flower2, ArrowUp } from "lucide-react";

/**
 * 우측 고정 세로형 원형 퀵 메뉴 (상담 · 묘역 · 추모관 · 맨 위로)
 * 스크롤 위치나 페이지에 관계없이 항상 우측에 상시 노출됩니다.
 */
export default function FloatingQuickDock() {
  const pathname = usePathname();

  const handleHomeAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    if (pathname === "/" && typeof window !== "undefined") {
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        window.history.pushState(null, "", `/#${targetId}`);
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleMemorialClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/memorial" && typeof window !== "undefined") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <aside
      aria-label="빠른 이동 메뉴"
      className="fixed bottom-6 right-5 z-40 flex flex-col items-center gap-2.5"
    >
      <Link
        href="/#visit-booking"
        onClick={(e) => handleHomeAnchor(e, "visit-booking")}
        title="1:1 분양 · 이장 상담"
        className="w-12 h-12 rounded-full bg-[#1e6b73] text-[#f4efe6] shadow-lg flex flex-col items-center justify-center hover:scale-105 transition-transform"
      >
        <Headphones className="w-4 h-4" />
        <span className="text-[9px] mt-0.5 font-medium">상담</span>
      </Link>
      <Link
        href="/#mastermap"
        onClick={(e) => handleHomeAnchor(e, "mastermap")}
        title="단지 배치도 · 묘소위치"
        className="w-12 h-12 rounded-full bg-[#967a5e] text-[#f7f3eb] shadow-lg flex flex-col items-center justify-center hover:scale-105 transition-transform"
      >
        <MapPin className="w-4 h-4" />
        <span className="text-[9px] mt-0.5 font-medium">묘역</span>
      </Link>
      <Link
        href="/memorial"
        onClick={handleMemorialClick}
        title="온라인 추모관"
        className="w-12 h-12 rounded-full bg-[#967a5e] text-[#f7f3eb] shadow-lg flex flex-col items-center justify-center hover:scale-105 transition-transform"
      >
        <Flower2 className="w-4 h-4" />
        <span className="text-[9px] mt-0.5 font-medium">추모관</span>
      </Link>
      <button
        type="button"
        title="맨 위로"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="w-11 h-11 rounded-full bg-[#6d5d4e] text-[#f7f3eb] shadow-lg flex items-center justify-center hover:bg-[#1e1c19] transition-colors"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </aside>
  );
}
