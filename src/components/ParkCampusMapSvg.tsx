"use client";

import React from "react";

interface ParkCampusMapSvgProps {
  activeZoneId: string;
  onSelectZone?: (zoneId: string) => void;
  deceasedPlotLabel?: string;
}

// 카카오맵·네이버지도 실제 100m 지형(북=위, 정남향 경사, 남쪽 호국로39 → 일영1·2교 사이 권율로29번길 1.0km 북상 → 남측 중앙 정문 진입 → 3단 등고선 내부 순환도로)을 정밀 반영한 단지 배치도
export default function ParkCampusMapSvg({
  activeZoneId,
  onSelectZone,
  deceasedPlotLabel,
}: ParkCampusMapSvgProps) {
  const interactive = Boolean(onSelectZone);

  const zones = [
    {
      id: "zone-a",
      label: "관리소 · 일영 다실",
      shortLabel: "일영 다실",
      poly: "338,255 426,248 432,288 345,296",
      pinX: 385,
      pinY: 272,
      bubbleX: 262,
      bubbleY: 286,
    },
    {
      id: "zone-b",
      label: "테라 평장묘",
      shortLabel: "평장묘",
      poly: "325,184 468,176 476,232 332,240",
      pinX: 402,
      pinY: 205,
      bubbleX: 402,
      bubbleY: 162,
    },
    {
      id: "zone-c",
      label: "적송 수목장",
      shortLabel: "수목장",
      poly: "496,132 588,148 594,218 498,232",
      pinX: 545,
      pinY: 184,
      bubbleX: 625,
      bubbleY: 182,
    },
    {
      id: "zone-d",
      label: "헤리티지 봉안묘",
      shortLabel: "봉안묘",
      poly: "328,116 482,112 486,164 332,168",
      pinX: 408,
      pinY: 138,
      bubbleX: 495,
      bubbleY: 102,
    },
    {
      id: "zone-e",
      label: "금계포란 매장묘",
      shortLabel: "매장묘",
      poly: "272,56 516,58 508,102 268,102",
      pinX: 392,
      pinY: 78,
      bubbleX: 388,
      bubbleY: 36,
    },
    {
      id: "zone-f",
      label: "루미나 갤러리",
      shortLabel: "루미나관",
      poly: "225,152 312,148 316,232 232,242",
      pinX: 270,
      pinY: 192,
      bubbleX: 175,
      bubbleY: 192,
    },
  ];

  const parkings = [
    { x: 372, y: 304 }, // 정문·관리소 주차장
    { x: 318, y: 242 },
    { x: 478, y: 238 },
    { x: 242, y: 145 },
    { x: 492, y: 162 },
    { x: 318, y: 108 },
  ];

  const restrooms = [
    { x: 432, y: 282 },
    { x: 322, y: 176 },
    { x: 498, y: 242 },
  ];

  return (
    <div className="w-full bg-[#e6dfd4] border border-[#c2b9aa] p-4 sm:p-6">
      <svg
        viewBox="0 0 760 470"
        className="w-full h-auto select-none"
        role="img"
        aria-label="신세계 메모리얼 파크 실제 지형 기반 단지 배치도 및 진입 약도"
      >
        {/* 배경 등고선 (북쪽 계명산 줄기 및 우측 북동쪽 응봉/매봉 330.6m) */}
        <path
          d="M 45,260 C 95,140 175,45 315,24 C 465,12 615,35 715,135"
          fill="none"
          stroke="#d2c9ba"
          strokeWidth="1.5"
          strokeDasharray="5,5"
        />
        <path
          d="M 75,305 C 125,185 195,72 330,42 C 475,28 595,58 695,168"
          fill="none"
          stroke="#d2c9ba"
          strokeWidth="1.2"
        />

        {/* 북동쪽 실제 산봉우리: 응봉(매봉 330.6m) */}
        <g transform="translate(648, 72)" fill="#6d6458">
          <polygon points="0,-7 -6,4 6,4" fill="#7c876b" />
          <text x="0" y="17" textAnchor="middle" fontSize="11" fontWeight="700">
            응봉 (매봉 330.6m)
          </text>
        </g>
        <text x="388" y="18" textAnchor="middle" fill="#787065" fontSize="10.5" fontWeight="600">
          ▲ 북쪽 계명산 주산 · 전 묘역 정남향(南向) 배치
        </text>

        {/* 실제 카카오맵 100m 공원 경계 폴리곤 (남향 6각 산자락 형태) */}
        <polygon
          points="256,46 534,48 606,112 612,216 568,256 446,272 392,306 218,268 202,196 216,116"
          fill="#d7cfc1"
          stroke="#9c9181"
          strokeWidth="2.2"
        />

        {/* 남쪽 하단 실제 하천 (일영천 → 공릉천 합류) */}
        <path
          d="M 398,308 C 405,342 426,366 436,396 C 444,420 452,445 462,465"
          fill="none"
          stroke="#b9cad0"
          strokeWidth="4"
        />
        <path
          d="M 40,446 C 210,442 415,418 565,356 C 645,320 705,275 748,235"
          fill="none"
          stroke="#b9cad0"
          strokeWidth="5.5"
        />

        {/* 남쪽 하단 실제 간선도로: 신호국로 / 호국로 (39번 국도) — 서남(통일로IC) ↔ 동북(장흥·송추IC) */}
        <path
          d="M 30,432 C 195,432 392,412 548,342 C 632,304 695,258 748,212"
          fill="none"
          stroke="#cfa86e"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M 30,432 C 195,432 392,412 548,342 C 632,304 695,258 748,212"
          fill="none"
          stroke="#efe6d5"
          strokeWidth="1.4"
          strokeDasharray="6,6"
        />

        {/* 39번 국도 마크 & 일영1교 / 일영2교 / 장흥역 실제 지형 표기 */}
        <g transform="translate(682, 260)">
          <ellipse rx="14" ry="10" fill="#2c597a" stroke="#efeae1" strokeWidth="1.2" />
          <text y="3.5" textAnchor="middle" fill="#efeae1" fontSize="9.5" fontWeight="700">
            39
          </text>
        </g>
        <text x="115" y="420" fill="#5c4b37" fontSize="11.5" fontWeight="700">
          ← 통일로IC (7.9km) · 고양/벽제
        </text>
        <text x="242" y="446" fill="#6b6257" fontSize="10.5" fontWeight="600">
          일영1교
        </text>
        <text x="352" y="405" fill="#5c4b37" fontSize="11" fontWeight="700">
          신호국로 (호국로)
        </text>
        <text x="482" y="388" fill="#6b6257" fontSize="10.5" fontWeight="600">
          일영2교
        </text>
        <text x="582" y="346" fill="#5c4b37" fontSize="11.5" fontWeight="700">
          송추IC (3.1km) · 장흥관광지 →
        </text>

        {/* 남동쪽 장흥역 & 일영리 마을 실제 위치 */}
        <g transform="translate(525, 434)" fill="#5c554c">
          <rect x="-26" y="-11" width="52" height="20" rx="4" fill="#dcd4c6" stroke="#a69c8e" />
          <text y="3" textAnchor="middle" fontSize="10" fontWeight="700">
            장흥역
          </text>
        </g>
        <text x="422" y="445" fill="#6d655a" fontSize="11" fontWeight="600">
          일영리
        </text>

        {/* 실제 진입도로: 권율로29번길 (호국로 일영1·2교 사이에서 북쪽으로 약 1.0km 진입해 남측 중앙 정문 도착) */}
        <path
          d="M 426,396 C 418,370 398,342 388,306"
          fill="none"
          stroke="#1e6b73"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d="M 426,396 C 418,370 398,342 388,306"
          fill="none"
          stroke="#efeae1"
          strokeWidth="2"
        />
        {/* 권율로29번길 라벨 */}
        <g transform="translate(332, 355)">
          <rect x="-52" y="-12" width="104" height="22" rx="4" fill="#1e6b73" />
          <text y="3" textAnchor="middle" fill="#f4efe6" fontSize="10" fontWeight="600">
            권율로29번길 (1.0km)
          </text>
        </g>

        {/* 공원 내부 실제 3단 등고선 순환도로망 (남측 중앙 정문에서 북상하여 좌우 등고선을 따라 순환) */}
        <g fill="none" stroke="#efeae1" strokeLinecap="round" strokeLinejoin="round">
          {/* 정문 진입 중앙 연결로 */}
          <path d="M 388,306 L 385,252 L 395,172 L 392,105" strokeWidth="8.5" />
          {/* 1단 하부 순환로 */}
          <path
            d="M 385,292 C 330,282 255,266 226,232 C 212,202 216,158 238,132"
            strokeWidth="8"
          />
          <path
            d="M 385,292 C 442,276 528,256 576,232 C 598,212 598,162 578,132"
            strokeWidth="8"
          />
          {/* 2단 중부 정남향 테라스 순환로 */}
          <path
            d="M 225,195 C 285,175 358,172 448,172 C 512,172 562,182 594,202"
            strokeWidth="7.5"
          />
          {/* 3단 상부 능선 순환로 */}
          <path
            d="M 238,132 C 258,95 292,76 365,72 C 445,68 525,78 578,132"
            strokeWidth="7.5"
          />
          <path
            d="M 252,112 C 335,108 448,108 552,116"
            strokeWidth="6.5"
          />
        </g>

        {/* 6대 핵심 구역 필지 폴리곤 */}
        {zones.map((z) => {
          const isActive = z.id === activeZoneId;
          return (
            <g
              key={z.id}
              onClick={() => onSelectZone?.(z.id)}
              className={interactive ? "cursor-pointer" : ""}
            >
              <polygon
                points={z.poly}
                fill={isActive ? "#1e6b73" : "#bfb5a4"}
                fillOpacity={isActive ? 0.92 : 0.82}
                stroke={isActive ? "#12494f" : "#9c9181"}
                strokeWidth={isActive ? 2.2 : 1.2}
              />
            </g>
          );
        })}

        {/* 남측 중앙: 신세계공원 정문 핀 */}
        <g transform="translate(388, 308)">
          <circle r="6" fill="#8b6f56" stroke="#efeae1" strokeWidth="2" />
          <rect x="12" y="-11" width="96" height="22" rx="4" fill="#2c2620" />
          <text x="60" y="3.5" textAnchor="middle" fill="#efeae1" fontSize="10" fontWeight="700">
            신세계공원 정문
          </text>
        </g>

        {/* 주차장(P) 아이콘 */}
        {parkings.map((p, idx) => (
          <g key={`p-${idx}`} transform={`translate(${p.x}, ${p.y})`}>
            <circle r="8" fill="#2d5f7c" stroke="#efeae1" strokeWidth="1.2" />
            <text
              y="3.2"
              textAnchor="middle"
              fill="#efeae1"
              fontSize="9"
              fontWeight="700"
            >
              P
            </text>
          </g>
        ))}

        {/* 화장실/편의시설 아이콘 */}
        {restrooms.map((r, idx) => (
          <g key={`r-${idx}`} transform={`translate(${r.x}, ${r.y})`}>
            <circle r="8" fill="#6d665c" stroke="#efeae1" strokeWidth="1.2" />
            <text
              y="2.8"
              textAnchor="middle"
              fill="#efeae1"
              fontSize="7"
              fontWeight="700"
            >
              WC
            </text>
          </g>
        ))}

        {/* 구역 말풍선 콜아웃 배지 */}
        {zones.map((z) => {
          const isActive = z.id === activeZoneId;
          const boxW = isActive ? 116 : 84;
          const boxH = isActive ? 28 : 24;
          return (
            <g
              key={`callout-${z.id}`}
              onClick={() => onSelectZone?.(z.id)}
              className={interactive ? "cursor-pointer" : ""}
            >
              <line
                x1={z.bubbleX}
                y1={z.bubbleY}
                x2={z.pinX}
                y2={z.pinY}
                stroke={isActive ? "#1e6b73" : "#4a453f"}
                strokeWidth={isActive ? 2.4 : 1.5}
              />
              <circle
                cx={z.pinX}
                cy={z.pinY}
                r={isActive ? 4.2 : 3}
                fill={isActive ? "#efeae1" : "#4a453f"}
                stroke={isActive ? "#12494f" : "none"}
                strokeWidth="1.5"
              />
              <rect
                x={z.bubbleX - boxW / 2}
                y={z.bubbleY - boxH / 2}
                width={boxW}
                height={boxH}
                rx={boxH / 2}
                fill={isActive ? "#1e6b73" : "#4a453f"}
                stroke={isActive ? "#efeae1" : "none"}
                strokeWidth={isActive ? 1.4 : 0}
              />
              <text
                x={z.bubbleX}
                y={z.bubbleY + 4}
                textAnchor="middle"
                fill="#f4efe6"
                fontSize={isActive ? "11" : "10"}
                fontWeight="600"
              >
                {isActive ? z.label : z.shortLabel}
              </text>
            </g>
          );
        })}

        {/* 좌측 상단 방위표 (N=위) 및 범례 */}
        <g transform="translate(68, 62)">
          <circle r="19" fill="#dfd7c9" stroke="#9e9485" strokeWidth="1" />
          <line x1="0" y1="-22" x2="0" y2="22" stroke="#9e9485" strokeWidth="1" />
          <line x1="-22" y1="0" x2="22" y2="0" stroke="#9e9485" strokeWidth="1" />
          <polygon points="0,-17 -4,-7 4,-7" fill="#8b6f56" />
          <text y="12" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3a3631">
            N
          </text>
        </g>

        <g transform="translate(36, 110)" fontSize="10" fill="#4a453f">
          <circle cx="8" cy="0" r="6.5" fill="#2d5f7c" />
          <text x="8" y="3" textAnchor="middle" fill="#efeae1" fontSize="8" fontWeight="700">
            P
          </text>
          <text x="20" y="3.5">
            묘역 주차장
          </text>

          <circle cx="8" cy="20" r="6.5" fill="#6d665c" />
          <text x="8" y="22.8" textAnchor="middle" fill="#efeae1" fontSize="6.5" fontWeight="700">
            WC
          </text>
          <text x="20" y="23">
            화장실 · 휴게소
          </text>
        </g>
      </svg>

      {deceasedPlotLabel && (
        <div className="mt-3 pt-3 border-t border-[#c9c0b1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#3a3631]">
          <span>
            안치 묘역 위치:{" "}
            <strong className="text-[#1e6b73] font-semibold">{deceasedPlotLabel}</strong>
          </span>
          <span className="text-[#666057]">
            호국로(39번 국도) 일영1·2교 사이 → 권율로29번길 1.0km 북상 → 정문 진입
          </span>
        </div>
      )}
    </div>
  );
}
