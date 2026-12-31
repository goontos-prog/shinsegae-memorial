import React from "react";
import Link from "next/link";
import { FOUNDATION_INFO } from "@/lib/parkData";

export default function SiteFooter() {
  return (
    <footer className="bg-[#161412] text-[#c7c0b4] border-t border-[#a6866b]/20">
      {/* 상단 유가족 직통 안내 바 */}
      <div className="border-b border-white/10 bg-[#1c1916]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
            <div>
              <span className="text-xs text-[#9b9387] mr-3">365일 분양 · 이장 · 답사 직통</span>
              <a
                href={`tel:${FOUNDATION_INFO.phone}`}
                className="font-serif-kr text-2xl text-[#efeae1] tabular-nums hover:text-[#d8c3a5] transition-colors"
              >
                {FOUNDATION_INFO.phone}
              </a>
            </div>
            <p className="text-xs sm:text-[13px] text-[#a8a093]">
              매일 09:30 – 17:00 (연중무휴 · 현장 동행 답사 · 안치 의전 · 일영 다실 운영)
            </p>
          </div>
          <div className="flex items-center gap-2.5 text-xs">
            <Link
              href="/memorial"
              className="px-4 py-2.5 bg-[#27231f] border border-[#a6866b]/40 text-[#efeae1] hover:bg-[#a6866b] hover:text-[#161412] transition-colors"
            >
              고인찾기 · 온라인 추모관
            </Link>
            <a
              href={FOUNDATION_INFO.naverMapUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 bg-[#3d4a3d] text-[#efeae1] hover:bg-[#4c5c4c] transition-colors"
            >
              네이버 지도 길찾기
            </a>
          </div>
        </div>
      </div>

      {/* 본문 기관 공시 및 메뉴 */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <p className="text-[11px] tracking-[0.18em] text-[#a6866b] uppercase">
            SHINSEGAE MEMORIAL PARK · SINCE 1971
          </p>
          <p className="font-serif-kr text-xl text-[#efeae1]">{FOUNDATION_INFO.legalName}</p>
          <p className="text-[13.5px] text-[#9b9387] leading-[1.85] max-w-md">
            1971년 주무관청 허가로 설립되어 반세기 넘게 수만 가문의 평안한 안식을 지켜온
            비영리 재단법인 직영 추모공원입니다. 주무관청의 관리·감독 아래 정남향 대지 위에
            사계절 문화와 디지털 기억 아카이브를 함께 운영합니다.
          </p>
          <div className="pt-1 flex flex-wrap gap-2 text-[11px] text-[#b8ae9f]">
            <span className="px-2.5 py-1 bg-[#221f1b] border border-white/10">
              보건복지·경기도 허가 비영리 재단법인
            </span>
            <span className="px-2.5 py-1 bg-[#221f1b] border border-white/10">
              1971년 개원 · 55년 재단 직영 관리
            </span>
          </div>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-[13px] text-[#9b9387]">
          <p className="text-[#efeae1] font-medium mb-3">재단법인 기관 정보</p>
          <p>기관명: {FOUNDATION_INFO.legalName}</p>
          <p>도로명: {FOUNDATION_INFO.addressRoad}</p>
          <p className="text-[#857d72]">지번: {FOUNDATION_INFO.addressJibun}</p>
          <p className="tabular-nums">
            상담전화: {FOUNDATION_INFO.phone} │ 대표번호: {FOUNDATION_INFO.officePhone} │ 팩스: {FOUNDATION_INFO.fax}
          </p>
          <p className="text-[#857d72]">공식 도메인: 신세계공원.com</p>
        </div>

        <div className="md:col-span-3 space-y-2 text-[13px] text-[#9b9387]">
          <p className="text-[#efeae1] font-medium mb-3">주요 서비스 안내</p>
          <ul className="space-y-2">
            <li>
              <Link href="/#collections" className="hover:text-[#efeae1] transition-colors">
                안치 공간 및 정찰 분양가 안내
              </Link>
            </li>
            <li>
              <Link href="/#relocation-guide" className="hover:text-[#efeae1] transition-colors">
                선산 개장·이장 및 구비서류 안내
              </Link>
            </li>
            <li>
              <Link href="/#voice-archive" className="hover:text-[#efeae1] transition-colors">
                기억의 목소리 · 생전 SNS 영구 보존
              </Link>
            </li>
            <li>
              <Link href="/#future-life" className="hover:text-[#efeae1] transition-colors">
                일영 다실 카페 · 1회 실비 헌화(3만원)
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#efeae1] transition-colors">
                재단 통합 운영실 (CMS)
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* 하단 브론즈 토프 마감 바 (아너스톤·용인공원식 하단 컬러 앵커) */}
      <div className="bg-[#221e1a] border-t border-white/10 py-5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8f877b]">
          <span>Copyright © 1971–2026 {FOUNDATION_INFO.legalName}. All rights reserved.</span>
          <span>경기도 양주시 장흥면 권율로29번길 170 · 대표상담 1544-4554</span>
        </div>
      </div>
    </footer>
  );
}
