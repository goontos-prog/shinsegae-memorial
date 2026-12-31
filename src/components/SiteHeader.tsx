"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";
import { FOUNDATION_INFO } from "@/lib/parkData";

interface SiteHeaderProps {
  variant?: "home" | "sub";
}

export default function SiteHeader({ variant = "home" }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(variant === "sub");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (variant === "sub") {
      setScrolled(true);
      return;
    }
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  const navItems = [
    { label: "55년 재단소개", href: "/#heritage" },
    { label: "안치공간·비용", href: "/#collections" },
    { label: "목소리·SNS 유산", href: "/#voice-archive" },
    { label: "구역 안내도", href: "/#mastermap" },
    { label: "장흥 다실·실비헌화", href: "/#future-life" },
    { label: "고객지원·오시는길", href: "/#visit" },
  ];

  // 상단 '신세계 메모리얼 파크' 클릭 시 언제든 처음 홈 최상단으로 이동
  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    if (typeof window !== "undefined" && window.location.pathname === "/") {
      e.preventDefault();
      if (window.location.hash) {
        window.history.pushState(null, "", "/");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // 동일 홈('/') 페이지 내에서 상단 섹션 앵커 반복 클릭 시에도 즉시 부드럽게 스크롤 이동
  const handleNavAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setMobileOpen(false);
    const hashIdx = href.indexOf("#");
    if (
      hashIdx !== -1 &&
      typeof window !== "undefined" &&
      window.location.pathname === "/"
    ) {
      const targetId = href.slice(hashIdx + 1);
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        window.history.pushState(null, "", href);
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#1a1815]/96 backdrop-blur-md border-b border-[#a6866b]/25 shadow-lg"
          : "bg-gradient-to-b from-[#141210]/85 via-[#141210]/45 to-transparent border-b border-white/10"
      } text-[#efeae1]`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
        {/* 재단 브랜드 워드마크 (클릭 시 처음 홈 최상단 이동) */}
        <Link
          href="/"
          scroll={true}
          onClick={handleBrandClick}
          className="flex items-center gap-3.5 shrink-0 group"
        >
          <div className="w-9 h-9 flex items-center justify-center border border-[#a6866b]/55 bg-[#24201c] text-xs font-editorial-num tracking-widest text-[#d8c3a5]">
            1971
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] tracking-[0.15em] text-[#b8ae9f] whitespace-nowrap">
              재단법인 신세계공원 · 양주 장흥
            </span>
            <span className="font-serif-kr text-[18px] sm:text-[19px] tracking-tight text-[#efeae1] group-hover:text-[#d8c3a5] transition-colors whitespace-nowrap">
              신세계 메모리얼 파크
            </span>
          </div>
        </Link>

        {/* 데스크톱 주 메뉴 */}
        <nav className="hidden xl:flex items-center gap-6 shrink-0">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavAnchorClick(e, item.href)}
              className="text-[14px] text-[#ded8cd] hover:text-[#d8c3a5] whitespace-nowrap transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* 우측 유틸리티 버튼 */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Link
            href="/memorial"
            className="px-3.5 py-2 text-xs tracking-tight whitespace-nowrap bg-[#282420] border border-[#a6866b]/45 text-[#e8dfd1] hover:bg-[#a6866b] hover:text-[#181512] transition-colors"
          >
            고인찾기 · 온라인추모관
          </Link>
          <Link
            href="/admin"
            className="px-3 py-2 text-xs text-[#b5ada0] hover:text-[#efeae1] whitespace-nowrap transition-colors"
          >
            운영실
          </Link>
          <a
            href={`tel:${FOUNDATION_INFO.phone}`}
            className="px-4 py-2 text-xs font-medium tabular-nums whitespace-nowrap bg-[#8b6f56] text-[#f5f0e8] hover:bg-[#a6866b] hover:text-[#181512] transition-colors inline-flex items-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{FOUNDATION_INFO.phone}</span>
          </a>
        </div>

        {/* 모바일 메뉴 토글 */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="메뉴 열기"
          className="xl:hidden p-2 text-[#efeae1]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* 모바일 드로어 (눈부심 없는 다크 엄버 톤) */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#1e1b18] text-[#efeae1] border-t border-[#a6866b]/25 px-6 py-6 space-y-5 shadow-2xl">
          <div className="grid grid-cols-2 gap-y-3 gap-x-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavAnchorClick(e, item.href)}
                className="text-sm text-[#d8d0c4] py-1.5 border-b border-white/10"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              href="/memorial"
              onClick={() => setMobileOpen(false)}
              className="flex-1 py-3 text-center bg-[#2a2621] border border-[#a6866b]/45 text-xs font-medium text-[#efeae1]"
            >
              고인찾기 · 음성/SNS 추모관
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-3 px-4 text-center border border-white/15 text-xs text-[#b5ada0]"
            >
              재단 운영실
            </Link>
            <a
              href={`tel:${FOUNDATION_INFO.phone}`}
              className="flex-1 py-3 text-center bg-[#8b6f56] text-[#f5f0e8] text-xs font-medium tabular-nums"
            >
              상담전화 {FOUNDATION_INFO.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
