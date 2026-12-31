"use client";

import React from "react";
import { MonitorCheck, Headphones, FileSignature, Coins, ShieldCheck } from "lucide-react";

// 1) 카카오맵·네이버지도 실제 방위(북=위) 100% 일치 광역 약도
// - 신세계공원: 북중부(일영리 산 33-1, 호국로39 북쪽 1.0km 권율로29번길 끝)
// - 호국로(39번 국도): 남서(고양·벽제·통일로IC 방면) → 신세계공원 바로 남쪽(일영1·2교/장흥역/두리랜드) → 동남쪽 송추IC(3.1km) 및 의정부 연결
// - 수도권제1순환고속도로: 지도 남단(하단)을 남서(통일로IC) → 북동(송추IC → 의정부)으로 관통
// - 통일로(1번 국도): 서쪽/남서쪽에서 파주·벽제 → 통일로IC → 남동쪽 구파발역(은평구)으로 연결
// - 권율로(367): 신세계공원 서쪽(서서울CC·올림픽CC 동편) 남북 연결
// - 일영로(371) 및 교외선: 장흥역 → 일영역 → 삼송/구파발 방면 남서 연결
export function RegionalAccessMapSvg() {
  return (
    <div className="w-full bg-[#eae4d9] border border-[#c2b9aa] p-3 sm:p-5">
      <svg
        viewBox="0 0 760 440"
        className="w-full h-auto select-none"
        role="img"
        aria-label="신세계 메모리얼 파크 실제 지형 기반 고속도로 및 IC 광역 약도"
      >
        <rect width="760" height="440" fill="#e6dfd4" />

        {/* 남동쪽 북한산국립공원(노고산·북한산·도봉산) 녹지 영역 */}
        <path
          d="M 485,435 C 475,375 520,325 605,305 C 668,290 725,315 755,365 L 755,435 Z"
          fill="#d7dccf"
        />
        <g transform="translate(625, 378)" fill="#596654">
          <polygon points="0,-10 -7,2 7,2" fill="#6d7d66" />
          <text y="16" textAnchor="middle" fontSize="12.5" fontWeight="700">
            북한산국립공원
          </text>
          <text y="31" textAnchor="middle" fontSize="10.5" fill="#6d7568">
            (노고산 · 북한산 · 도봉산)
          </text>
        </g>

        {/* 서쪽 권율로(367번 지방도: 광탄 ~ 서서울CC/올림픽CC 동편 ~ 호국로 합류) */}
        <path
          d="M 155,25 C 165,95 162,175 185,265"
          fill="none"
          stroke="#bfb6a7"
          strokeWidth="3.5"
        />
        <g transform="translate(164, 152)">
          <rect x="-15" y="-9" width="30" height="18" rx="3" fill="#9c9386" />
          <text y="3.5" textAnchor="middle" fill="#f4efe6" fontSize="9.5" fontWeight="700">
            367
          </text>
        </g>
        <text x="142" y="132" textAnchor="end" fill="#787065" fontSize="10.5">
          서서울CC · 권율로
        </text>

        {/* 일영로(371번 지방도: 장흥역 남서쪽 분기 → 일영역 → 삼송/구파발) */}
        <path
          d="M 432,208 C 415,255 396,305 362,368"
          fill="none"
          stroke="#bfb6a7"
          strokeWidth="3.5"
        />
        <g transform="translate(396, 295)">
          <rect x="-15" y="-9" width="30" height="18" rx="3" fill="#9c9386" />
          <text y="3.5" textAnchor="middle" fill="#f4efe6" fontSize="9.5" fontWeight="700">
            371
          </text>
        </g>
        <text x="414" y="256" textAnchor="start" fill="#6b6257" fontSize="10.5" fontWeight="600">
          일영역 (일영로)
        </text>

        {/* 통일로 (국도 1호선: 좌상단 파주/고양 → 통일로IC → 우하단 구파발역/서울 은평) */}
        <path
          d="M 85,115 C 145,205 205,295 255,346 C 295,388 338,415 378,435"
          fill="none"
          stroke="#9c8369"
          strokeWidth="5"
        />
        <g transform="translate(168, 232)">
          <ellipse rx="13" ry="9.5" fill="#2c597a" stroke="#efeae1" strokeWidth="1.2" />
          <text y="3.5" textAnchor="middle" fill="#efeae1" fontSize="9.5" fontWeight="700">
            1
          </text>
        </g>
        <text
          x="128"
          y="196"
          transform="rotate(54 128,196)"
          fill="#6e5d4b"
          fontSize="11"
          fontWeight="600"
        >
          통일로 (파주 · 벽제)
        </text>

        {/* 수도권제1순환고속도로 (지도 하단 남서 고양/일산 → 통일로IC → 송추IC → 북동 의정부IC) */}
        <path
          d="M 55,392 C 155,382 232,362 325,334 C 445,296 555,252 632,212 C 678,188 718,175 752,172"
          fill="none"
          stroke="#8c6d4e"
          strokeWidth="6.5"
        />
        <text
          x="458"
          y="306"
          transform="rotate(-21 458,306)"
          fill="#6e533b"
          fontSize="11.5"
          fontWeight="700"
        >
          수도권제1순환고속도로
        </text>

        {/* 호국로 (39번 국도) & 진입 하이라이트 경로:
            1) 통일로IC(255,346) → 호국로39 북동진 → 권율로29번길 분기(442,198) [7.9km]
            2) 송추IC(615,222) → 호국로39 서북진(청룡사거리·장흥관광지 경유) → 권율로29번길 분기(442,198) [3.1km]
            3) 분기점(442,198) → 권율로29번길 북상(1.0km) → 신세계공원 정문(434,148) */}
        {/* 호국로 동북 연장선 (장흥자생수목원·기산리·양주 방면) */}
        <path
          d="M 538,162 C 565,125 605,85 655,48"
          fill="none"
          stroke="#bfb6a7"
          strokeWidth="3.5"
        />

        {/* 하이라이트 진입 노선 (청록색 #1e6b73) */}
        <g stroke="#1e6b73" strokeWidth="4.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 통일로IC → 벽제/삼상리 → 일영리 분기점 */}
          <path d="M 255,346 C 268,288 302,248 365,224 C 398,212 422,204 442,198" />
          {/* 송추IC → 송추/부곡리 → 청룡사거리(538,162) → 장흥관광지 → 일영리 분기점 */}
          <path d="M 615,222 C 602,188 572,165 538,162 C 505,160 475,184 442,198" />
          {/* 일영리 분기점 → 권율로29번길(1.0km 북상) → 신세계공원 정문 */}
          <path d="M 442,198 L 434,148" />
        </g>

        {/* 39번 국도 마크 & 호국로 라벨 */}
        <g transform="translate(352, 228)">
          <ellipse rx="14" ry="9.5" fill="#2c597a" stroke="#efeae1" strokeWidth="1.2" />
          <text y="3.5" textAnchor="middle" fill="#efeae1" fontSize="9.5" fontWeight="700">
            39
          </text>
        </g>
        <text
          x="368"
          y="206"
          transform="rotate(-17 368,206)"
          fill="#17545a"
          fontSize="11"
          fontWeight="700"
        >
          호국로 (7.9km)
        </text>
        <text x="562" y="154" fill="#17545a" fontSize="11" fontWeight="700">
          호국로 (3.1km)
        </text>

        {/* 주변 실제 지명: 장흥역 · 장흥관광지(두리랜드) · 장흥자생수목원 */}
        <g transform="translate(464, 216)" fill="#5c554c">
          <circle r="3" fill="#6d6458" />
          <text x="6" y="4" fontSize="10.5" fontWeight="600">
            장흥역
          </text>
        </g>
        <g transform="translate(514, 184)" fill="#6d5d4b">
          <circle r="3" fill="#8c7258" />
          <text x="6" y="13" fontSize="10.5" fontWeight="600">
            장흥관광지 (두리랜드)
          </text>
        </g>
        <text x="488" y="68" textAnchor="middle" fill="#6d7568" fontSize="10.5" fontWeight="600">
          장흥자생수목원 · 계명산
        </text>

        {/* 실제 위치의 신세계공원 폴리곤 (일영리 북쪽 정남향 산자락) */}
        <polygon
          points="410,96 462,97 476,112 476,136 452,146 434,150 404,142 402,118"
          fill="#1e6b73"
          fillOpacity="0.22"
          stroke="#1e6b73"
          strokeWidth="2.4"
        />
        <circle cx="434" cy="148" r="5" fill="#1e6b73" stroke="#efeae1" strokeWidth="1.5" />
        <text x="424" y="174" textAnchor="end" fill="#17545a" fontSize="10.5" fontWeight="700">
          권율로29번길 (1.0km ↑)
        </text>

        {/* 신세계공원 브랜드 콜아웃 배지 (공원 바로 좌측 상단에 연결) */}
        <g transform="translate(184, 58)">
          <rect width="206" height="82" fill="#1e6b73" rx="2" />
          <polygon points="206,42 220,49 206,56" fill="#1e6b73" />
          <text
            x="103"
            y="33"
            textAnchor="middle"
            fill="#f4efe6"
            fontSize="19"
            fontWeight="700"
            className="font-serif-kr"
          >
            재단법인 신세계공원
          </text>
          <text
            x="103"
            y="49"
            textAnchor="middle"
            fill="#cbe3e6"
            fontSize="8.5"
            letterSpacing="1.4"
          >
            SHINSEGAE MEMORIAL PARK
          </text>
          <line x1="24" y1="58" x2="182" y2="58" stroke="#7fb5bb" strokeWidth="0.8" />
          <text x="103" y="72" textAnchor="middle" fill="#e9f3f4" fontSize="10.5">
            양주시 장흥면 권율로29번길 170
          </text>
        </g>

        {/* 주요 IC 및 광역 거점 노드 */}
        {/* 1. 통일로IC (남서쪽) */}
        <g transform="translate(255, 346)">
          <circle r="10" fill="#efeae1" stroke="#1e6b73" strokeWidth="4.5" />
          <text x="-16" y="-16" textAnchor="end" fill="#1e1c19" fontSize="13.5" fontWeight="700">
            통일로IC
          </text>
          <text x="-16" y="2" textAnchor="end" fill="#1e6b73" fontSize="12.5" fontWeight="700">
            통일로IC 10분
          </text>
        </g>

        {/* 2. 송추IC (남동쪽) */}
        <g transform="translate(615, 222)">
          <circle r="10" fill="#efeae1" stroke="#1e6b73" strokeWidth="4.5" />
          <text x="16" y="-4" textAnchor="start" fill="#1e1c19" fontSize="13.5" fontWeight="700">
            송추IC
          </text>
          <text x="16" y="14" textAnchor="start" fill="#1e6b73" fontSize="12.5" fontWeight="700">
            송추IC 5분
          </text>
        </g>

        {/* 3. 일산 · 고양 (남서단) */}
        <g transform="translate(88, 388)">
          <circle r="8.5" fill="#efeae1" stroke="#8c6d4e" strokeWidth="3.8" />
          <text y="-15" textAnchor="middle" fill="#4a4035" fontSize="12.5" fontWeight="700">
            일산 · 고양JC
          </text>
          <text y="23" textAnchor="middle" fill="#786b5c" fontSize="11">
            일산 25분
          </text>
        </g>

        {/* 4. 구파발역 · 서울 은평 (남단 통일로 1번 국도) */}
        <g transform="translate(352, 416)">
          <circle r="8.5" fill="#efeae1" stroke="#9c8369" strokeWidth="3.8" />
          <text x="15" y="4" textAnchor="start" fill="#2c2620" fontSize="12.5" fontWeight="700">
            구파발역 · 서울 은평 (20분)
          </text>
        </g>

        {/* 5. 의정부 (동북단) */}
        <g transform="translate(716, 174)">
          <circle r="8.5" fill="#efeae1" stroke="#8c6d4e" strokeWidth="3.8" />
          <text y="-15" textAnchor="middle" fill="#4a4035" fontSize="12.5" fontWeight="700">
            의정부IC
          </text>
          <text y="23" textAnchor="middle" fill="#786b5c" fontSize="11">
            의정부 15분
          </text>
        </g>

        {/* 우측 상단 방위표 (N=위) */}
        <g transform="translate(712, 52)">
          <circle r="18" fill="#dfd7c9" stroke="#9e9485" strokeWidth="1" />
          <polygon points="0,-15 -4,-5 4,-5" fill="#8b6f56" />
          <text y="11" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3a3631">
            N
          </text>
        </g>
      </svg>
    </div>
  );
}

// 2) 용인공원 벤치마킹 — 『신세계공원에 모시는 방법』 5단계 원형 아이콘 다이어그램
export function FiveStepPlacementDiagram({
  onConsultClick,
}: {
  onConsultClick?: () => void;
}) {
  const topSteps = [
    {
      icon: MonitorCheck,
      title: "상품구성",
      desc: "홈페이지에서 6대 안치 공간과\n정찰 분양가를 확인합니다",
    },
    {
      icon: Headphones,
      title: "분양상담",
      desc: "상담 신청 후 방문 시 전담 상담사가\n1:1 동행 맞춤상담을 제공합니다",
      cta: true,
    },
    {
      icon: FileSignature,
      title: "계약",
      desc: "선정하신 정남향 묘역에 대해\n재단법인 정식 약정서를 작성합니다",
    },
  ];

  const bottomSteps = [
    {
      icon: Coins,
      title: "잔금 · 비문준비",
      desc: "일정에 맞춰 잔금을 납부하고\n비문 각인과 QR 명패를 준비합니다",
    },
    {
      icon: ShieldCheck,
      title: "안치 · 지속관리",
      desc: "경건히 고인을 모신 후 사계절 돌봄과\n온라인 추모관으로 함께 관리합니다",
    },
  ];

  return (
    <div className="py-6 space-y-12">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 relative">
        {topSteps.map((st, idx) => (
          <div key={st.title} className="flex flex-col items-center text-center relative">
            {idx < 2 && (
              <div className="hidden md:flex items-center absolute top-14 left-[62%] w-[76%] pointer-events-none">
                <div className="w-full border-t border-dashed border-[#a69888]" />
                <span className="text-[#8b6f56] text-xs -ml-1.5">›</span>
              </div>
            )}

            <div className="w-28 h-28 rounded-full bg-[#efeae1] border border-[#cfc6b8] flex items-center justify-center shadow-sm">
              <st.icon className="w-9 h-9 text-[#8b6f56] stroke-[1.5]" />
            </div>

            <h4 className="font-serif-kr text-lg font-semibold text-[#1e1c19] mt-5">
              {st.title}
            </h4>
            <p className="text-[13.5px] text-[#4a453e] mt-2 leading-relaxed whitespace-pre-line">
              {st.desc}
            </p>

            {st.cta && (
              <a
                href="#visit-booking"
                onClick={onConsultClick}
                className="mt-4 px-5 py-1.5 rounded-full bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium hover:bg-[#1e6b73] transition-colors"
              >
                분양상담
              </a>
            )}
          </div>
        ))}
      </div>

      <div className="max-w-xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 relative">
        {bottomSteps.map((st, idx) => (
          <div key={st.title} className="flex flex-col items-center text-center relative">
            {idx === 0 && (
              <div className="hidden md:flex items-center absolute top-14 left-[65%] w-[70%] pointer-events-none">
                <div className="w-full border-t border-dashed border-[#a69888]" />
                <span className="text-[#8b6f56] text-xs -ml-1.5">›</span>
              </div>
            )}

            <div className="w-28 h-28 rounded-full bg-[#efeae1] border border-[#cfc6b8] flex items-center justify-center shadow-sm">
              <st.icon className="w-9 h-9 text-[#8b6f56] stroke-[1.5]" />
            </div>

            <h4 className="font-serif-kr text-lg font-semibold text-[#1e1c19] mt-5">
              {st.title}
            </h4>
            <p className="text-[13.5px] text-[#4a453e] mt-2 leading-relaxed whitespace-pre-line">
              {st.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
