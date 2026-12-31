"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  Square,
  Volume2,
  ChevronDown,
  ArrowUpRight,
  Check,
  Copy,
  X,
  Phone,
  Search,
  MapPin,
  FileText,
  Compass,
  Flower2,
  ArrowUp,
  Headphones,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParkCampusMapSvg from "@/components/ParkCampusMapSvg";
import {
  RegionalAccessMapSvg,
  FiveStepPlacementDiagram,
} from "@/components/RegionalAccessMapSvg";
import {
  FOUNDATION_INFO,
  FOUNDATION_HISTORY,
  OFFICIAL_PRICE_LIST,
  PRACTICAL_GUIDES,
  MEMORIAL_COLLECTIONS,
  PARK_ZONES,
  CULTURAL_PROGRAMS,
  CARE_PLANS,
  FAQ_ITEMS,
  MemorialCollection,
} from "@/lib/parkData";
import { voiceController } from "@/lib/voiceAudio";
import {
  getOrCreateVisitorId,
  getTodayOfferedMap,
  makeTributeRecordKey,
  markTributeOfferedToday,
} from "@/lib/tributeLimit";
import type { ParkStoreData } from "@/lib/serverStore";

interface HomeClientProps {
  initialStore: ParkStoreData;
}

export default function HomeClient({ initialStore }: HomeClientProps) {
  const [store, setStore] = useState<ParkStoreData>(initialStore);

  // 히어로 하단 아너스톤식 5초 빠른 상담 바 상태
  const [quickName, setQuickName] = useState("");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickInterest, setQuickInterest] = useState("평장묘 · 봉안묘 분양 상담");
  const [quickSending, setQuickSending] = useState(false);
  const [quickDoneMsg, setQuickDoneMsg] = useState<string | null>(null);

  // 실무 가이드 탭 (구비서류 / 선산 개장·이장 / 종교별 예식)
  const [activeGuideId, setActiveGuideId] = useState<string>(PRACTICAL_GUIDES[0].id);
  const activeGuide = useMemo(
    () => PRACTICAL_GUIDES.find((g) => g.id === activeGuideId) || PRACTICAL_GUIDES[0],
    [activeGuideId]
  );

  // 구역 안내도 상태
  const [activeZoneId, setActiveZoneId] = useState<string>(PARK_ZONES[0].id);
  const activeZone = useMemo(
    () => PARK_ZONES.find((z) => z.id === activeZoneId) || PARK_ZONES[0],
    [activeZoneId]
  );

  // 컬렉션 상세 모달
  const [selectedCollection, setSelectedCollection] =
    useState<MemorialCollection | null>(null);

  // 가족 맞춤 설계 시뮬레이터
  const [estUnits, setEstUnits] = useState<number>(4);
  const [estStyle, setEstStyle] = useState<string>("flat-garden");
  const [estCare, setEstCare] = useState<boolean>(false);
  const [estRelocation, setEstRelocation] = useState<boolean>(false);

  // 메인 화면 음성 아카이브 체험 상태
  const previewHall = store.memorialHalls[0];
  const [selectedVoiceIdx, setSelectedVoiceIdx] = useState<number>(0);
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(false);
  const [voiceProgress, setVoiceProgress] = useState<number>(0);
  const [tributeFeedback, setTributeFeedback] = useState<string | null>(null);
  const [offeredTodayMap, setOfferedTodayMap] = useState<Record<string, boolean>>({});

  // 공지사항 & FAQ 아코디언
  const [openNoticeId, setOpenNoticeId] = useState<string>(
    initialStore.notices[0]?.id || ""
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  // 주소 복사 상태
  const [copiedAddr, setCopiedAddr] = useState(false);

  // 답사 및 상담 예약 폼
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadType, setLeadType] = useState("테라 잔디 평장원 (평장묘 · 2위 ~ 24위)");
  const [leadDate, setLeadDate] = useState("");
  const [leadUnits, setLeadUnits] = useState("평장묘4위(권장), 6위까지 가능");
  const [leadBudget, setLeadBudget] = useState("15,500,000원");
  const [leadMessage, setLeadMessage] = useState("");
  const [leadConsent, setLeadConsent] = useState(true);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSuccessMsg, setLeadSuccessMsg] = useState<string | null>(null);

  // 문화 프로그램 & 정기 헌화 구독 신청 모달
  const [bookingModal, setBookingModal] = useState<{
    kind: "케어구독" | "문화프로그램";
    itemName: string;
    subtitle: string;
  } | null>(null);
  const [srvName, setSrvName] = useState("");
  const [srvPhone, setSrvPhone] = useState("");
  const [srvTarget, setSrvTarget] = useState("");
  const [srvNotes, setSrvNotes] = useState("");
  const [srvSubmitting, setSrvSubmitting] = useState(false);
  const [srvDone, setSrvDone] = useState(false);

  useEffect(() => {
    setOfferedTodayMap(getTodayOfferedMap());
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setSelectedCollection(null);
        setBookingModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      voiceController.stop();
    };
  }, []);

  const handleQuickConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickSending(true);
    setQuickDoneMsg(null);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_consultation",
          name: quickName,
          phone: quickPhone,
          collectionType: quickInterest,
          preferredDate: "빠른 전화 안내 요청",
          familyUnits: "통화 시 확인",
          estimatedBudget: "통화 시 안내",
          message: "[첫 화면 빠른 전화상담 신청]",
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setQuickDoneMsg(`${quickName} 님, 빠른 상담 요청이 접수되었습니다. 곧 연락드리겠습니다.`);
        setQuickName("");
        setQuickPhone("");
      }
    } finally {
      setQuickSending(false);
    }
  };

  const estimatorResult = useMemo(() => {
    const col =
      MEMORIAL_COLLECTIONS.find((c) => c.id === estStyle) ||
      MEMORIAL_COLLECTIONS[0];
    const sorted = [...col.tiers].sort(
      (a, b) => Math.abs(a.units - estUnits) - Math.abs(b.units - estUnits)
    );
    const matchedTier = sorted[0];
    return {
      collection: col,
      tier: matchedTier,
      minTotal: matchedTier.minManwon,
      maxTotal: matchedTier.maxManwon,
      annualCareText: estCare
        ? "못 오시는 날만 1회 단건 30,000원 (약정 없음)"
        : "기본 관리비 포함 (추가 비용 0원)",
      relocationText: estRelocation
        ? "기존 선산 개장·이장 행정 및 수습 포함"
        : "신규 안치 · 사전 준비",
    };
  }, [estUnits, estStyle, estCare, estRelocation]);

  const applyEstimatorToForm = () => {
    setLeadType(`${estimatorResult.collection.name} (${estimatorResult.tier.capacityLabel})`);
    setLeadUnits(estimatorResult.tier.capacityLabel);
    setLeadBudget(estimatorResult.tier.priceRange);
    const extras = [
      estCare ? "부득이한 날 1회 생화 대리 헌화(3만원) 안내 희망" : "",
      estRelocation ? "기존 선산 개장·이장 상담 포함" : "",
    ]
      .filter(Boolean)
      .join(", ");
    if (extras) {
      setLeadMessage(`[맞춤 설계 조건] ${extras}`);
    }
    document.getElementById("visit-booking")?.scrollIntoView({ behavior: "smooth" });
  };

  const selectCollectionForConsult = (col: MemorialCollection) => {
    setSelectedCollection(null);
    setLeadType(`${col.name} (${col.legacyName})`);
    const firstTier = col.tiers.find((t) => t.popular) || col.tiers[0];
    if (firstTier) {
      setLeadUnits(firstTier.capacityLabel);
      setLeadBudget(firstTier.priceRange);
    }
    document.getElementById("visit-booking")?.scrollIntoView({ behavior: "smooth" });
  };

  const activeVoiceMsg =
    previewHall?.voiceHeritage.messages[selectedVoiceIdx] ||
    previewHall?.voiceHeritage.messages[0];

  const toggleVoicePreview = async () => {
    if (!previewHall || !activeVoiceMsg) return;
    if (isPlayingVoice) {
      voiceController.stop();
      setIsPlayingVoice(false);
      setVoiceProgress(0);
      return;
    }
    setIsPlayingVoice(true);
    setVoiceProgress(0.04);
    voiceController.playMessage(
      {
        transcript: activeVoiceMsg.transcript,
        timbre: previewHall.voiceHeritage.voiceTimbre,
        uploadedAudioDataUrl: previewHall.voiceHeritage.uploadedAudioDataUrl,
      },
      {
        onProgress: (r) => setVoiceProgress(r),
        onEnd: () => {
          setIsPlayingVoice(false);
          setVoiceProgress(0);
        },
      }
    );
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "play_voice_message",
          hallId: previewHall.id,
          messageId: activeVoiceMsg.id,
        }),
      });
      const json = await res.json();
      if (json.ok && json.data) setStore(json.data);
    } catch {
      // ignore
    }
  };

  const handleQuickFlower = async () => {
    if (!previewHall) return;
    const recKey = makeTributeRecordKey(previewHall.id, "lily");
    if (offeredTodayMap[recKey]) {
      setTributeFeedback("오늘 이미 백합 헌화를 마치셨습니다. (1일 1회)");
      setTimeout(() => setTributeFeedback(null), 2600);
      return;
    }
    try {
      const visitorId = getOrCreateVisitorId();
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "offer_tribute",
          hallId: previewHall.id,
          tributeType: "lily",
          visitorId,
        }),
      });
      const json = await res.json();
      if (json.ok && json.data) {
        const updated = markTributeOfferedToday(previewHall.id, "lily");
        setOfferedTodayMap({ ...updated });
        setStore(json.data);
        setTributeFeedback(
          json.alreadyOfferedToday
            ? "오늘 이미 백합 헌화를 마치셨습니다. (1일 1회)"
            : "순백 백합 한 송이를 정중히 헌화했습니다."
        );
        setTimeout(() => setTributeFeedback(null), 2600);
      }
    } catch {
      // ignore
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadConsent) return;
    setLeadSubmitting(true);
    setLeadSuccessMsg(null);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_consultation",
          name: leadName,
          phone: leadPhone,
          collectionType: leadType,
          preferredDate: leadDate || "통화 후 일정 조율",
          familyUnits: leadUnits,
          estimatedBudget: leadBudget,
          message: leadMessage,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setLeadSuccessMsg(
          `${leadName} 님, 답사 및 상담 예약이 접수되었습니다. 전담 상담사가 차분히 준비하여 연락드리겠습니다.`
        );
        setLeadName("");
        setLeadPhone("");
        setLeadMessage("");
      }
    } finally {
      setLeadSubmitting(false);
    }
  };

  const handleServiceBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingModal) return;
    setSrvSubmitting(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_service_booking",
          kind: bookingModal.kind,
          itemName: bookingModal.itemName,
          applicantName: srvName,
          phone: srvPhone,
          targetInfo: srvTarget,
          notes: srvNotes,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setSrvDone(true);
        setSrvName("");
        setSrvPhone("");
        setSrvTarget("");
        setSrvNotes("");
      }
    } finally {
      setSrvSubmitting(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard?.writeText(FOUNDATION_INFO.addressRoad);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2000);
  };

  const sortedNotices = useMemo(() => {
    return [...store.notices].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [store.notices]);

  return (
    <div className="min-h-screen flex flex-col bg-[#e2dcd1] text-[#1e1c19]">
      <SiteHeader variant="home" />

      {/* =========================================================
          HERO — 눈부심 없는 따뜻한 황혼 산수 비주얼 + 아너스톤식 빠른 상담 바
      ========================================================= */}
      <section className="relative min-h-[90vh] flex flex-col justify-between bg-[#181512] text-[#efeae1] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-sanctuary.jpg"
            alt="양주 신세계 메모리얼 파크 수변 회랑과 정남향 산세"
            className="w-full h-full object-cover object-center img-calm"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#161310]/88 via-[#1a1613]/62 to-[#161310]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181512] via-transparent to-[#14110e]/55" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-36 sm:pt-44 pb-12">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-[13px] tracking-[0.18em] text-[#d8c3a5]">
              1971년 설립 · 주무관청 허가 비영리 재단법인 직영 · 양주 장흥
            </p>

            <h1 className="font-serif-kr text-3xl sm:text-5xl lg:text-[50px] font-normal leading-[1.36] text-[#f2ede4]">
              기억이 머물고 삶이 쉬어가는,
              <br />
              반세기를 이어온 빛과 숲의 성소
            </h1>

            <p className="text-[15px] sm:text-[16.5px] text-[#d6cfc3] leading-[1.85] font-light">
              서울 은평·일산에서 이십오 분, 계명산과 황새봉·일영봉이 감싸 안은 금계포란형
              정남향 대자연입니다. 55년 재단법인의 흔들림 없는 영속성 위에 사계절 문화 다실과
              고인의 목소리·생전 SNS 기록이 살아 숨 쉬는 추모 아카이브를 함께 가꾸어 갑니다.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#collections"
                className="px-7 py-3.5 bg-[#8b6f56] text-[#f7f3eb] text-sm font-medium hover:bg-[#a6866b] hover:text-[#181512] transition-colors"
              >
                안치 공간 · 정찰 분양가 보기
              </a>
              <a
                href="#visit-booking"
                className="px-6 py-3.5 bg-[#26221e]/90 border border-[#a6866b]/45 text-[#efeae1] text-sm hover:bg-[#332e28] transition-colors"
              >
                현장 동행 답사 예약
              </a>
              <Link
                href="/memorial"
                className="px-5 py-3.5 text-sm text-[#d8c3a5] underline underline-offset-4 hover:text-[#efeae1]"
              >
                고인찾기 · 온라인 추모관
              </Link>
            </div>
          </div>
        </div>

        {/* 아너스톤 벤치마킹: 첫 화면 하단 즉석 전화상담 바 (유가족·어르신 편의 극대화) */}
        <div className="relative z-10 border-t border-[#a6866b]/25 bg-[#1b1815]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4">
            {quickDoneMsg ? (
              <div className="flex items-center justify-between gap-4 py-1 text-xs sm:text-sm text-[#d8c3a5]">
                <span>{quickDoneMsg}</span>
                <button
                  type="button"
                  onClick={() => setQuickDoneMsg(null)}
                  className="underline text-xs text-[#b8ae9f]"
                >
                  다시 입력
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleQuickConsultSubmit}
                className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
              >
                <div className="lg:col-span-3 flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#c4a47c] shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#efeae1]">
                      1:1 빠른 분양 · 이장 전화상담
                    </p>
                    <p className="text-[11px] text-[#9b9387]">
                      매일 09:30–17:00 · 직통 {FOUNDATION_INFO.phone}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <input
                    type="text"
                    required
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    placeholder="성함"
                    className="w-full px-3 py-2 bg-[#282420] border border-[#4a433b] text-xs text-[#efeae1] placeholder:text-[#8c8478] focus:outline-none focus:border-[#a6866b]"
                  />
                </div>
                <div className="lg:col-span-3">
                  <input
                    type="tel"
                    required
                    value={quickPhone}
                    onChange={(e) => setQuickPhone(e.target.value)}
                    placeholder="연락처 (010-0000-0000)"
                    className="w-full px-3 py-2 bg-[#282420] border border-[#4a433b] text-xs text-[#efeae1] placeholder:text-[#8c8478] tabular-nums focus:outline-none focus:border-[#a6866b]"
                  />
                </div>
                <div className="lg:col-span-2">
                  <select
                    value={quickInterest}
                    onChange={(e) => setQuickInterest(e.target.value)}
                    className="w-full px-3 py-2 bg-[#282420] border border-[#4a433b] text-xs text-[#efeae1] focus:outline-none focus:border-[#a6866b]"
                  >
                    <option value="평장묘 · 봉안묘 분양 상담">평장묘 · 봉안묘 분양</option>
                    <option value="수목장 · 자연장 상담">수목장 · 친환경 자연장</option>
                    <option value="지방 선산 개장 · 이장 상담">선산 개장 · 이장 상담</option>
                    <option value="전통 매장묘 · 맞춤 가족묘">매장묘 · 맞춤 가족묘</option>
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    disabled={quickSending}
                    className="w-full py-2 px-4 bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium hover:bg-[#a6866b] hover:text-[#181512] transition-colors"
                  >
                    {quickSending ? "접수 중..." : "빠른 상담 신청"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 분당·용인공원 벤치마킹: 5대 핵심 유틸리티 바로가기 바 (다크 엄버 스톤) */}
      <section className="bg-[#231f1b] border-b border-[#3a342d] text-[#e5dfd5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#38322b]">
          {[
            {
              icon: Search,
              title: "안치 고인 · 묘역 찾기",
              sub: "온라인 헌화 및 추모관 입장",
              href: "/memorial",
              isLink: true,
            },
            {
              icon: Compass,
              title: "6대 안치 공간 · 비용표",
              sub: "700만~4,100만원 공식 가격표",
              href: "#collections",
            },
            {
              icon: FileText,
              title: "선산 개장 · 구비서류",
              sub: "개장신고부터 합동봉안까지",
              href: "#relocation-guide",
            },
            {
              icon: Flower2,
              title: "목소리 복원 · SNS 보존",
              sub: "시기별 육성 편지와 유튜브 보존",
              href: "#voice-archive",
            },
            {
              icon: MapPin,
              title: "오시는 길 · 교통 안내",
              sub: "송추IC 5분 · 통일로IC 10분",
              href: "#visit",
            },
          ].map((u, idx) =>
            u.isLink ? (
              <Link
                key={idx}
                href={u.href}
                className="py-4 px-4 flex items-center gap-3 hover:bg-[#2d2823] transition-colors"
              >
                <u.icon className="w-4 h-4 text-[#c4a47c] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-medium text-[#efeae1] truncate">
                    {u.title}
                  </p>
                  <p className="text-[11px] text-[#9b9387] truncate">{u.sub}</p>
                </div>
              </Link>
            ) : (
              <a
                key={idx}
                href={u.href}
                className="py-4 px-4 flex items-center gap-3 hover:bg-[#2d2823] transition-colors"
              >
                <u.icon className="w-4 h-4 text-[#c4a47c] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-medium text-[#efeae1] truncate">
                    {u.title}
                  </p>
                  <p className="text-[11px] text-[#9b9387] truncate">{u.sub}</p>
                </div>
              </a>
            )
          )}
        </div>
      </section>

      {/* 중요 공지 바 (웜 샌드스톤 톤 — 눈부심 제로) */}
      {sortedNotices[0] && (
        <div className="border-b border-[#bfb6a7] bg-[#cfc6b8]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2 py-0.5 bg-[#2a2621] text-[#efeae1] text-[11px] shrink-0">
                {sortedNotices[0].category}
              </span>
              <span className="text-[#1e1c19] font-medium truncate">
                {sortedNotices[0].title}
              </span>
              <span className="text-[#5e584f] tabular-nums hidden md:inline">
                {sortedNotices[0].date}
              </span>
            </div>
            <a
              href="#notices"
              className="text-[#3b3731] hover:text-[#1e1c19] underline underline-offset-4 shrink-0 font-medium"
            >
              재단 공지 전체 보기
            </a>
          </div>
        </div>
      )}

      {/* =========================================================
          01. 55년 재단법인의 신뢰·연혁과 공간 철학 (#heritage)
          배경: 웜 샌드스톤 (#D8D0C4 — 백색 광원 제로, 따뜻한 석재 질감)
      ========================================================= */}
      <section id="heritage" className="py-24 sm:py-28 band-sandstone border-b border-[#bfb6a7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-baseline gap-3 border-b border-[#b8ae9e] pb-3">
                <span className="font-editorial-num text-lg text-[#785c42] font-semibold">
                  01
                </span>
                <span className="text-xs tracking-[0.16em] text-[#544e46] font-medium">
                  55년 비영리 재단법인의 신뢰와 철학
                </span>
              </div>

              <h2 className="font-serif-kr text-2xl sm:text-4xl font-normal leading-[1.4] text-[#1e1c19]">
                1971년 개원 이래 반세기,
                <br />
                수만 가문의 시간을 지켜온 정남향의 숲
              </h2>

              <p className="text-[15.5px] text-[#3a3631] leading-[1.85]">
                장지는 한 번 모시면 수십 년, 대를 이어 찾아야 하는 공간이기에 무엇보다{" "}
                <strong>운영 주체의 법적 안정성과 지반의 안전</strong>이 중요합니다. 재단법인
                신세계공원은 주무관청의 엄격한 관리·감독을 받는 비영리 재단법인으로, 관련 법령과
                재단 관리규약 아래 대지와 추모 시설이 투명하고 안정적으로 보존·운영됩니다.
              </p>

              {/* 재단법인 4대 안심 보장 그리드 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {[
                  {
                    title: "주무관청 허가 비영리 재단법인",
                    desc: "1971년 설립 허가 이후 55년 직영 체제로 운영되는 공신력 있는 재단법인",
                  },
                  {
                    title: "금계포란(金鷄抱卵) 전 묘역 정남향",
                    desc: "계명산 주산 · 좌 황새봉/앵무봉 · 우 일영봉이 감싸 온종일 볕이 드는 명당",
                  },
                  {
                    title: "전 구역 묘역 앞 차량 직접 진입",
                    desc: "내부 포장 순환도로망 완비로 연로하신 어르신도 계단 부담 없이 성묘 가능",
                  },
                  {
                    title: "심층 배수 · 자연환기 과학 시공",
                    desc: "마사토 배수층, 자연석 석축, 결로 방지 환기 구조로 폭우·한파 사계절 대비",
                  },
                ].map((item, i) => (
                  <div key={i} className="p-4 bg-[#e5dfd5] border border-[#bfb6a7]">
                    <h3 className="text-sm font-semibold text-[#1e1c19]">{item.title}</h3>
                    <p className="text-[13px] text-[#4a453e] mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 우측: 일영 다실 포토 프레임 + 1971~2026 연혁 타임라인 */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-[#e5dfd5] border border-[#bfb6a7] p-2.5">
                <img
                  src="/images/cultural-lounge.jpg"
                  alt="일영 다실과 수변 소나무 숲"
                  className="w-full h-[300px] sm:h-[340px] object-cover img-calm"
                />
                <div className="pt-2.5 px-1 flex items-center justify-between text-xs text-[#544e46]">
                  <span>성묘 전후 가족이 차를 나누며 쉬어가는 A구역 ‘일영 다실(茶室)’</span>
                  <span className="font-editorial-num text-sm text-[#1e1c19]">Since 1971</span>
                </div>
              </div>

              {/* 55년 연혁 타임라인 */}
              <div className="bg-[#e5dfd5] border border-[#bfb6a7] p-5 sm:p-6 space-y-3.5">
                <p className="text-xs font-semibold tracking-wider text-[#785c42]">
                  재단법인 신세계공원 주요 연혁 (1971 – 2026)
                </p>
                <div className="divide-y divide-[#ccc3b4]">
                  {FOUNDATION_HISTORY.map((h) => (
                    <div key={h.year} className="py-2.5 first:pt-0 last:pb-0 flex gap-4">
                      <span className="font-editorial-num text-lg font-semibold text-[#1e1c19] w-12 shrink-0">
                        {h.year}
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-[#1e1c19]">{h.title}</p>
                        <p className="text-xs text-[#4f4a43] mt-0.5">{h.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          02. 여섯 가지 안치 공간과 투명 정찰 비용표 + 실무 가이드 (#collections)
          배경: 소프트 트래버틴 스톤 (#E2DCD1 — 눈이 편안한 중간 명도 석재 톤)
      ========================================================= */}
      <section id="collections" className="py-24 sm:py-28 band-travertine border-b border-[#bfb6a7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#bfb6a7] pb-6">
            <div>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="font-editorial-num text-lg text-[#785c42] font-semibold">
                  02
                </span>
                <span className="text-xs tracking-[0.16em] text-[#544e46] font-medium">
                  안치 공간 및 정찰 분양가 안내
                </span>
              </div>
              <h2 className="font-serif-kr text-2xl sm:text-4xl font-normal text-[#1e1c19]">
                가문의 규모와 뜻에 맞춘 여섯 가지 안치 컬렉션
              </h2>
            </div>
            <p className="text-xs sm:text-[13.5px] text-[#4a453e] max-w-md leading-relaxed">
              「장사 등에 관한 법률」 제24조에 따라 신고·공시된 분양·시설 사용료를 그대로 투명하게
              공개합니다. 모든 계약 가문에는 온라인 음성·SNS 추모관과 묘역 QR 명패가 무상으로
              제공됩니다.
            </p>
          </div>

          {/* 네이버 플레이스 공시 가격과 100% 동일한 공식 분양 가격 일람표 (장사법 준수 표기) */}
          <div id="official-price-table" className="card-stone p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#c7beaf] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#785c42]">
                  재단법인 신세계공원 공식 공시 분양가
                </p>
                <h3 className="font-serif-kr text-xl sm:text-2xl text-[#1e1c19] mt-0.5">
                  품목별 분양 · 사용료 가격표
                </h3>
              </div>
              <p className="text-xs text-[#544e46]">
                ※ 관리비 · 각자비 · 추가안장비 별도 │ 대표상담 {FOUNDATION_INFO.phone} ({FOUNDATION_INFO.officePhone})
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {OFFICIAL_PRICE_LIST.map((row) => (
                <div
                  key={row.itemName}
                  className="p-4 bg-[#e0d9cd] border border-[#c7beaf] flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[13.5px] font-semibold text-[#1e1c19]">
                      {row.itemName}
                    </span>
                    <span className="text-[13.5px] font-bold text-[#1e6b73] tabular-nums whitespace-nowrap shrink-0">
                      {row.priceText}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#544e46]">{row.note}</p>
                </div>
              ))}
            </div>

            {/* 장사 등에 관한 법률 제19조 · 제24조에 따른 설치·사용기간 법적 고지 */}
            <div className="pt-3 border-t border-[#c7beaf] text-[12px] text-[#4a453e] leading-[1.75] space-y-1">
              <p className="font-semibold text-[#1e1c19]">
                ※ 「장사 등에 관한 법률」에 따른 설치 · 사용기간 안내
              </p>
              <p>
                · <strong>매장묘(분묘)</strong>: 장사법 제19조에 의거 기본 설치기간 <strong>30년</strong>이며, 1회 연장(30년) 신청 시 <strong>최장 60년</strong>까지 설치 가능합니다(합장 시 합장일 기준 산정, 지자체 조례 기준 적용).
              </p>
              <p>
                · <strong>봉안묘 · 자연장지(평장·수목형)</strong>: 장사법 제19조(분묘 설치기간) 직접 적용 대상이 아닌 시설로, <strong>재단법인 사용계약 약관 및 관리규약(관리비 갱신 납부 기준)</strong>에 따라 장기 연장 사용 및 지속 관리됩니다.
              </p>
            </div>
          </div>

          {/* 6대 컬렉션 카드 (백색 카드 대신 #EBE6DD 매트 스톤 카드 사용) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {MEMORIAL_COLLECTIONS.map((col) => (
              <article
                key={col.id}
                className="card-stone flex flex-col justify-between group hover:border-[#785c42] transition-colors"
              >
                <div>
                  <div className="relative h-56 overflow-hidden border-b border-[#c2b9aa]">
                    <img
                      src={col.image}
                      alt={col.name}
                      className="w-full h-full object-cover img-calm group-hover:scale-[1.03] transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161310]/75 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#1c1916]/90 text-[#efeae1] text-[11px] border border-white/10">
                      <span className="font-editorial-num mr-1.5 text-[#d8c3a5]">
                        {col.indexNo}
                      </span>
                      {col.categoryLabel}
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 text-[#efeae1]">
                      <p className="text-[11px] text-[#d8c3a5]">{col.legacyName}</p>
                      <h3 className="font-serif-kr text-xl mt-0.5">{col.name}</h3>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <p className="text-[14px] text-[#3a3631] leading-[1.75] line-clamp-3">
                      {col.description}
                    </p>

                    <div className="bg-[#e0d9cd] border border-[#c7beaf] p-3.5 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#6e533b] mb-1">
                        분양 · 사용비용 (재단 공시가)
                      </p>
                      {col.tiers.slice(0, 3).map((tier, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 text-[13px] tabular-nums"
                        >
                          <span className="text-[#433f39] truncate">{tier.capacityLabel}</span>
                          <span className="font-semibold text-[#1e1c19] whitespace-nowrap shrink-0">
                            {tier.priceRange}
                          </span>
                        </div>
                      ))}
                      {col.tiers.length > 3 && (
                        <p className="text-[11px] text-[#666057] pt-0.5">
                          + 외 {col.tiers.length - 3}개 대가족 규격 전체 보기
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCollection(col)}
                    className="flex-1 py-2.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs font-medium text-[#1e1c19] hover:border-[#1e1c19] transition-colors"
                  >
                    전체 가격표 · 상세
                  </button>
                  <button
                    type="button"
                    onClick={() => selectCollectionForConsult(col)}
                    className="flex-1 py-2.5 bg-[#26221e] text-[#efeae1] text-xs font-medium hover:bg-[#3d4a3d] transition-colors"
                  >
                    답사 · 상담 신청
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 계약자들이 가장 궁금해하는 실무 가이드 (구비서류 / 선산 개장·이장 / 종교별 예식) */}
          <div id="relocation-guide" className="card-stone p-6 sm:p-9 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#c7beaf] pb-5">
              <div>
                <p className="text-xs font-semibold text-[#785c42]">
                  안치 · 이장 실무 안내
                </p>
                <h3 className="font-serif-kr text-xl sm:text-2xl text-[#1e1c19] mt-0.5">
                  계약 구비서류 및 지방 선산 개장 · 이장 절차
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {PRACTICAL_GUIDES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveGuideId(g.id)}
                    className={`px-4 py-2 text-xs font-medium border transition-colors ${
                      activeGuide.id === g.id
                        ? "bg-[#26221e] text-[#efeae1] border-[#26221e]"
                        : "bg-[#dfd8cc] text-[#433f39] border-[#b8ae9f] hover:border-[#26221e]"
                    }`}
                  >
                    {g.tabLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-serif-kr text-lg text-[#1e1c19]">{activeGuide.title}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeGuide.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-[#e0d9cd] border border-[#c7beaf] space-y-2"
                  >
                    <p className="text-[13.5px] font-semibold text-[#1e1c19]">{item.head}</p>
                    <p className="text-[13px] text-[#433f39] leading-[1.75]">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          03. 기억의 목소리 & 생전 유튜브·SNS 영구 보존 아카이브 (#voice-archive)
          배경: 딥 웜 엄버 뮤지엄 홀 (#1C1916 — 눈이 가장 편안한 저조도 감상 공간)
      ========================================================= */}
      <section id="voice-archive" className="py-24 sm:py-28 band-umber-deep border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-3xl space-y-4">
            <div className="flex items-baseline gap-3 border-b border-white/15 pb-3">
              <span className="font-editorial-num text-lg text-[#c4a47c]">03</span>
              <span className="text-xs tracking-[0.16em] text-[#b8ae9f]">
                살아있는 기억 아카이브 · 신세계 메모리얼 파크 미래 서비스
              </span>
            </div>
            <h2 className="font-serif-kr text-2xl sm:text-4xl font-normal leading-[1.4] text-[#f2ede4]">
              안부를 적으면 그리운 목소리로 답신이 돌아오고,
              <br />
              생전의 유튜브와 SNS가 사라지지 않는 유산이 됩니다
            </h2>
            <p className="text-[15px] text-[#c7c0b4] leading-[1.85]">
              휴대폰 속 통화 녹음이나 가족 영상에 남은 <strong className="text-[#efeae1]">짧은 생전 목소리</strong>를
              보관해 두시면, 명절과 기일마다 반가운 인사를 들을 수 있을 뿐 아니라 못다 한 안부를
              남겼을 때 평소 말투 그대로 따뜻한 답신이 들려옵니다. 잊히기 쉬운 유튜브 채널과
              일상 사진첩도 추모관 안에 변함없이 간직됩니다.
            </p>
          </div>

          {previewHall && activeVoiceMsg && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* 좌측 7칸: 기억의 목소리 (시기별 육성 복원 청취 체험) */}
              <div className="lg:col-span-7 card-umber p-6 sm:p-9 flex flex-col justify-between space-y-6">
                <div className="space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[11px] tracking-[0.14em] text-[#c4a47c]">
                        기억의 목소리 · 계절마다 꺼내 듣는 인사
                      </p>
                      <h3 className="font-serif-kr text-xl sm:text-2xl text-[#efeae1] mt-1">
                        故 {previewHall.deceasedName} 님의 목소리 기록
                      </h3>
                    </div>
                    <span className="text-xs text-[#9b9387]">
                      {previewHall.voiceHeritage.sampleSourceLabel}
                    </span>
                  </div>

                  {/* 시기별 탭 선택 */}
                  <div className="space-y-2">
                    <p className="text-xs text-[#b8ae9f]">
                      방문하신 시기와 마음에 맞는 음성 편지를 선택해 들어보세요
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {previewHall.voiceHeritage.messages.map((msg, idx) => (
                        <button
                          key={msg.id}
                          type="button"
                          onClick={() => {
                            voiceController.stop();
                            setIsPlayingVoice(false);
                            setVoiceProgress(0);
                            setSelectedVoiceIdx(idx);
                          }}
                          className={`py-2.5 px-3 text-xs border text-left transition-colors ${
                            selectedVoiceIdx === idx
                              ? "bg-[#8b6f56] text-[#f7f3eb] border-[#a6866b]"
                              : "bg-[#1e1b18] text-[#c7c0b4] border-white/12 hover:border-[#a6866b]/60"
                          }`}
                        >
                          <span className="block font-medium">{msg.occasionTag}</span>
                          <span className="block text-[10px] mt-0.5 opacity-80 tabular-nums">
                            청취 {msg.playCount}회
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 오디오 플레이어 & 육성 대본 박스 */}
                  <div className="bg-[#181512] border border-white/10 p-6 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[11px] text-[#c4a47c]">
                          {activeVoiceMsg.timingNote}
                        </span>
                        <h4 className="font-serif-kr text-lg sm:text-xl text-[#f2ede4] mt-0.5">
                          {activeVoiceMsg.title}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={toggleVoicePreview}
                        className="px-4 py-2.5 bg-[#dfd8cc] text-[#181512] text-xs font-semibold flex items-center gap-2 shrink-0 hover:bg-[#efeae1] transition-colors"
                      >
                        {isPlayingVoice ? (
                          <>
                            <Square className="w-3.5 h-3.5 fill-current" />
                            <span>멈춤</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>음성 듣기</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* 파형 & 진행 바 */}
                    <div className="flex items-center gap-3">
                      <Volume2 className="w-4 h-4 text-[#c4a47c] shrink-0" />
                      <div className="flex-1 h-1 bg-white/15 overflow-hidden">
                        <div
                          className="h-full bg-[#c4a47c] transition-all duration-150"
                          style={{ width: `${Math.round(voiceProgress * 100)}%` }}
                        />
                      </div>
                      {isPlayingVoice && (
                        <div className="flex items-end gap-0.5 h-3.5 shrink-0">
                          <span className="w-0.5 h-full bg-[#c4a47c] animate-eq-1" />
                          <span className="w-0.5 h-full bg-[#c4a47c] animate-eq-2" />
                          <span className="w-0.5 h-full bg-[#c4a47c] animate-eq-3" />
                          <span className="w-0.5 h-full bg-[#c4a47c] animate-eq-4" />
                        </div>
                      )}
                      <span className="text-[11px] text-[#9b9387] tabular-nums">
                        {activeVoiceMsg.durationLabel}
                      </span>
                    </div>

                    <p className="font-serif-kr text-[15px] sm:text-[16px] text-[#ded8cd] leading-[1.9] border-l-2 border-[#a6866b] pl-4">
                      “{activeVoiceMsg.transcript}”
                    </p>
                  </div>
                </div>

                {/* 음성 청취 후 즉시 헌화 & 추모관 이동 유도 */}
                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleQuickFlower}
                      className={`px-4 py-2.5 border text-xs font-medium transition-colors ${
                        offeredTodayMap[makeTributeRecordKey(previewHall.id, "lily")]
                          ? "bg-[#2c2620] border-[#a6866b]/65 text-[#d8c3a5] cursor-default"
                          : "bg-[#322d28] border-[#a6866b]/45 text-[#efeae1] hover:bg-[#8b6f56]"
                      }`}
                    >
                      {offeredTodayMap[makeTributeRecordKey(previewHall.id, "lily")]
                        ? `오늘 백합 헌화 완료 (${previewHall.tributes.lily})`
                        : `음성 듣고 백합 헌화하기 (${previewHall.tributes.lily})`}
                    </button>
                    {tributeFeedback && (
                      <span className="text-xs text-[#d8c3a5]">{tributeFeedback}</span>
                    )}
                  </div>
                  <Link
                    href="/memorial"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#d8c3a5] underline underline-offset-4 hover:text-[#efeae1]"
                  >
                    <span>추모관에서 안부 편지 보내고 목소리 답신 듣기</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* 우측 5칸: 생전 유튜브 · SNS 디지털 발자취 박물관 프리뷰 */}
              <div className="lg:col-span-5 card-umber p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="border-b border-white/10 pb-4">
                    <p className="text-[11px] tracking-[0.14em] text-[#c4a47c]">
                      생전 디지털 발자취 영구 보존
                    </p>
                    <h3 className="font-serif-kr text-xl text-[#efeae1] mt-1">
                      유튜브 · 블로그 · SNS 기억 전시관
                    </h3>
                    <p className="text-xs text-[#9b9387] mt-1.5 leading-relaxed">
                      고인이 생전에 가꾸셨던 유튜브 영상과 수필, 사진첩을 추모관 안에 그대로
                      연결하여 세대가 바뀌어도 사라지지 않도록 보존합니다.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {previewHall.socialMemories.map((soc) => (
                      <div
                        key={soc.id}
                        className="p-4 bg-[#1e1b18] border border-white/10 space-y-2 hover:border-[#a6866b]/55 transition-colors"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold uppercase tracking-wider text-[#c4a47c]">
                            {soc.platform === "youtube"
                              ? "YOUTUBE 영상 기록"
                              : soc.platform === "blog"
                              ? "BLOG 수필 아카이브"
                              : soc.platform === "instagram"
                              ? "INSTAGRAM 사진첩"
                              : "FACEBOOK 타임라인"}
                          </span>
                          <span className="text-[#9b9387] tabular-nums">{soc.originalDate}</span>
                        </div>
                        <p className="text-sm font-medium text-[#efeae1] leading-snug">
                          {soc.title}
                        </p>
                        <p className="text-xs text-[#b8ae9f] leading-relaxed line-clamp-2">
                          {soc.excerpt}
                        </p>
                        <div className="pt-1 flex items-center justify-between text-[11px] text-[#8f877b]">
                          <span>{soc.accountHandle}</span>
                          <span className="text-[#c4a47c]">{soc.preservationNote}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href="/memorial"
                  className="w-full py-3.5 bg-[#3d4a3d] text-[#efeae1] text-xs font-medium text-center hover:bg-[#4d5d4d] transition-colors block"
                >
                  추모관에서 유튜브 영상 재생 및 SNS 링크 연결하기
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          04. 공원 6대 구역 마스터맵 & 가족 맞춤 비용 설계 (#mastermap / #estimator)
          배경: 웜 샌드스톤 (#D8D0C4) + 딥 포레스트 엄버 (#191E1A) 조화
      ========================================================= */}
      <section id="mastermap" className="py-24 sm:py-28 band-sandstone border-b border-[#bfb6a7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#b8ae9e] pb-6">
            <div>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="font-editorial-num text-lg text-[#785c42] font-semibold">
                  04
                </span>
                <span className="text-xs tracking-[0.16em] text-[#544e46] font-medium">
                  공원 구역 안내도 및 맞춤 비용 설계
                </span>
              </div>
              <h2 className="font-serif-kr text-2xl sm:text-4xl font-normal text-[#1e1c19]">
                여섯 개의 풍경으로 이루어진 정남향 마스터맵
              </h2>
            </div>
            <p className="text-xs sm:text-[13.5px] text-[#4a453e] max-w-md">
              구역 표시(A구역 ~ F구역)를 선택하시면 각 구역의 향·일조 환경과 차량 진입 동선을
              미리 살펴보실 수 있습니다.
            </p>
          </div>

          {/* 도식형 묘소위치 단지 배치도 (용인공원 '묘소위치' 벤치마킹 SVG) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
              <ParkCampusMapSvg
                activeZoneId={activeZone.id}
                onSelectZone={(id) => setActiveZoneId(id)}
              />
              <div className="flex flex-wrap gap-1.5">
                {PARK_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
                      zone.id === activeZone.id
                        ? "bg-[#1e6b73] text-[#f4efe6] border-[#1e6b73] font-medium"
                        : "bg-[#e5dfd5] text-[#433f39] border-[#b8ae9e] hover:border-[#1e6b73]"
                    }`}
                  >
                    {zone.zoneCode} · {zone.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#23201c] text-[#efeae1] border border-[#3a342d] flex flex-col justify-between">
              <div>
                <div className="h-52 overflow-hidden relative border-b border-white/10">
                  <img
                    src={activeZone.image}
                    alt={activeZone.name}
                    className="w-full h-full object-cover img-calm"
                  />
                  <div className="absolute top-3 left-3 flex gap-2 text-[11px]">
                    <span className="px-2.5 py-1 bg-[#181512]/90 text-[#efeae1] border border-white/15">
                      {activeZone.zoneCode}
                    </span>
                    <span className="px-2.5 py-1 bg-[#3d4a3d] text-[#efeae1]">
                      {activeZone.availability}
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-7 space-y-4">
                  <div>
                    <p className="text-xs text-[#c4a47c]">{activeZone.subtitle}</p>
                    <h3 className="font-serif-kr text-2xl text-[#f2ede4] mt-1">
                      {activeZone.name}
                    </h3>
                  </div>

                  <p className="text-[14px] text-[#c7c0b4] leading-relaxed">
                    {activeZone.description}
                  </p>

                  <div className="divide-y divide-white/10 border-t border-b border-white/10 text-xs">
                    <div className="py-2.5 flex justify-between gap-4">
                      <span className="text-[#9b9387]">향 · 일조 환경</span>
                      <span className="text-[#efeae1]">{activeZone.orientation}</span>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <span className="text-[#9b9387] shrink-0">차량 접근성</span>
                      <span className="text-[#efeae1] text-right">{activeZone.carAccess}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {activeZone.features.map((feat, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-[#2e2a25] border border-white/10 text-[11px] text-[#d6cfc3]"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-7 pt-0">
                <a
                  href="#visit-booking"
                  onClick={() => setLeadType(`${activeZone.zoneCode} · ${activeZone.name}`)}
                  className="block w-full py-3.5 bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium text-center hover:bg-[#a6866b] hover:text-[#181512] transition-colors"
                >
                  {activeZone.zoneCode} 현장 동행 답사 신청하기
                </a>
              </div>
            </div>
          </div>

          {/* 가족 맞춤 안치 비용 설계표 (#estimator) — 백색 제로 매트 스톤 패널 */}
          <div id="estimator" className="bg-[#e6e0d5] border border-[#b8ae9e] p-7 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-6">
                <div className="border-b border-[#c9c0b1] pb-4">
                  <p className="text-xs font-semibold text-[#785c42]">가족 맞춤 비용 설계</p>
                  <h3 className="font-serif-kr text-2xl sm:text-3xl text-[#1e1c19] mt-1">
                    모실 인원과 선호 방식에 따른 예상 분양가 계산
                  </h3>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#3a3631]">
                    1. 모실 가족 규모 (공시 규격)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label: "평장2위", val: 2 },
                      { label: "2위(입비형)", val: 3 },
                      { label: "4위(권장·6위가능)", val: 4 },
                      { label: "평장묘6위", val: 6 },
                      { label: "평장묘8위", val: 8 },
                      { label: "평장12위", val: 12 },
                      { label: "16위~24위", val: 16 },
                      { label: "주문형·맞춤", val: 24 },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setEstUnits(opt.val)}
                        className={`py-2.5 px-3 text-xs border transition-colors ${
                          estUnits === opt.val
                            ? "bg-[#26221e] text-[#efeae1] border-[#26221e] font-medium"
                            : "bg-[#dcd5c8] text-[#3a3631] border-[#b8ae9e] hover:border-[#26221e]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#3a3631]">
                    2. 선호하시는 안치 공간
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: "flat-garden", label: "테라 잔디 평장원" },
                      { id: "stone-chamber", label: "헤리티지 석조 봉안원" },
                      { id: "bio-forest", label: "적송 보존림 수목장" },
                      { id: "lumina-future", label: "실내 채광 · 메모리얼 스톤" },
                      { id: "noblesse-burial", label: "정남향 전통 매장원" },
                      { id: "bespoke-garden", label: "건축가 맞춤 가족 중정" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setEstStyle(st.id)}
                        className={`py-3 px-3.5 text-xs text-left border transition-colors ${
                          estStyle === st.id
                            ? "bg-[#3d4a3d] text-[#efeae1] border-[#3d4a3d] font-medium"
                            : "bg-[#dcd5c8] text-[#3a3631] border-[#b8ae9e] hover:border-[#26221e]"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#3a3631]">
                    3. 부가 서비스 함께 확인 (선택)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEstCare(!estCare)}
                      className={`p-3.5 border text-left text-xs flex items-center justify-between transition-colors ${
                        estCare
                          ? "bg-[#d5cdbf] border-[#26221e] text-[#1e1c19] font-semibold"
                          : "bg-[#dfd8cc] border-[#b8ae9e] text-[#666057]"
                      }`}
                    >
                      <span>못 오시는 날 1회 생화 헌화 (단건 3만원)</span>
                      <span>{estCare ? "안내 포함" : "선택 안 함"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEstRelocation(!estRelocation)}
                      className={`p-3.5 border text-left text-xs flex items-center justify-between transition-colors ${
                        estRelocation
                          ? "bg-[#d5cdbf] border-[#26221e] text-[#1e1c19] font-semibold"
                          : "bg-[#dfd8cc] border-[#b8ae9e] text-[#666057]"
                      }`}
                    >
                      <span>지방 선산 개장 · 이장 절차 상담</span>
                      <span>{estRelocation ? "포함" : "미포함"}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#23201c] text-[#efeae1] p-7 sm:p-8 space-y-6 border border-[#3a342d]">
                <div className="border-b border-white/15 pb-4">
                  <p className="text-[11px] tracking-[0.15em] text-[#c4a47c]">
                    맞춤 설계 요약서
                  </p>
                  <h4 className="font-serif-kr text-2xl text-[#f2ede4] mt-1">
                    {estimatorResult.collection.name}
                  </h4>
                  <p className="text-xs text-[#b8ae9f] mt-1">
                    권장 규격: {estimatorResult.tier.capacityLabel}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#9b9387]">공시 분양 · 사용 비용</p>
                  <p className="font-serif-kr text-2xl sm:text-3xl text-[#f2ede4] tabular-nums mt-1.5">
                    {estimatorResult.tier.priceRange === "변동"
                      ? "변동 (현장 답사 · 맞춤 상담)"
                      : estimatorResult.tier.priceRange}
                  </p>
                  <p className="text-[11px] text-[#9b9387] mt-2">
                    ※ {estimatorResult.collection.priceNotice}
                  </p>
                </div>

                <div className="divide-y divide-white/10 border-t border-b border-white/10 text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#9b9387]">기본 조경 · 추모관 · 다실 20% 할인</span>
                    <span className="text-[#d8c3a5]">기본 관리비 내 무상 포함</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#9b9387]">원거리 1회 대리 헌화</span>
                    <span>{estimatorResult.annualCareText}</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-[#9b9387]">진행 구분</span>
                    <span>{estimatorResult.relocationText}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={applyEstimatorToForm}
                  className="w-full py-3.5 bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium hover:bg-[#a6866b] hover:text-[#181512] transition-colors"
                >
                  이 설계 조건으로 현장 답사 예약하기
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          05. 사계절 문화 모임 (아너스톤 #scene4 전면 배경 사진 + 브론즈/모스 카드 방식)
              & 정기 헌화 돌봄 구독 (#future-life)
      ========================================================= */}
      <section id="future-life">
        {/* 상단: 전면 다실 배경 스크림 위 문화 프로그램 */}
        <div className="relative py-24 sm:py-28 bg-[#181512] text-[#efeae1] overflow-hidden border-b border-white/10">
          <div className="absolute inset-0">
            <img
              src="/images/cultural-lounge.jpg"
              alt="일영의 숲 다실 배경"
              className="w-full h-full object-cover opacity-30 img-calm"
            />
            <div className="absolute inset-0 bg-[#181512]/80" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="font-editorial-num text-lg text-[#c4a47c]">05</span>
                  <span className="text-xs tracking-[0.16em] text-[#b8ae9f]">
                    장흥 솔숲 다실 카페 & 가족 편의 공간
                  </span>
                </div>
                <h2 className="font-serif-kr text-2xl sm:text-4xl font-normal text-[#f2ede4]">
                  고인에게 과한 비용을 쓰는 대신, 찾아온 가족이 편안히 쉬어가는 숲
                </h2>
              </div>
              <p className="text-xs sm:text-[13.5px] text-[#c7c0b4]">
                성묘 가족뿐 아니라 주말 양주 장흥 나들이 방문객 누구나 편히 들르는 열린 다실입니다.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CULTURAL_PROGRAMS.map((prog, idx) => (
                <div
                  key={prog.id}
                  className={`p-7 flex flex-col justify-between space-y-6 border ${
                    idx === 1
                      ? "bg-[#354035]/95 border-[#5a6b5a]/50"
                      : "bg-[#28231e]/95 border-[#a6866b]/35"
                  }`}
                >
                  <div className="space-y-3.5">
                    <span className="text-[11px] tracking-[0.14em] text-[#d8c3a5] font-medium">
                      {prog.category}
                    </span>
                    <h3 className="font-serif-kr text-xl text-[#f2ede4] leading-snug">
                      {prog.title}
                    </h3>
                    <p className="text-[13.5px] text-[#d0c9bd] leading-[1.8]">
                      {prog.description}
                    </p>
                    <div className="pt-3 border-t border-white/12 space-y-1 text-xs text-[#b8ae9f]">
                      <p>일시: {prog.schedule}</p>
                      <p>장소: {prog.location}</p>
                      <p>
                        안내: <span className="text-[#efeae1]">{prog.fee}</span> ({prog.capacity})
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSrvDone(false);
                      setBookingModal({
                        kind: "문화프로그램",
                        itemName: prog.title,
                        subtitle: `${prog.schedule} · ${prog.location}`,
                      });
                    }}
                    className="w-full py-3 bg-[#dfd8cc] text-[#181512] text-xs font-semibold hover:bg-[#efeae1] transition-colors"
                  >
                    다실 · 모임 · 무료 기록 예약
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 하단: 부담 없는 관리비 기본 혜택 & 필요할 때만 쓰는 3만원 단건 실비 대행 */}
        <div className="py-24 band-travertine border-b border-[#bfb6a7]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#bfb6a7] pb-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#785c42] mb-1.5">
                  과한 연간 구독 NO · 합리적인 유가족 실비 지원
                </p>
                <h2 className="font-serif-kr text-2xl sm:text-3xl font-normal text-[#1e1c19]">
                  기본 관리비만으로 충분하며, 못 오시는 날에만 꽃 한 다발 값(3만원)으로 대신 다녀옵니다
                </h2>
              </div>
              <p className="text-xs sm:text-[13px] text-[#4a453e]">
                매년 수십만원씩 묶이는 정기결제 없이, 꼭 필요한 명절·기일에만 1회 단건으로 가볍게 신청하세요.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CARE_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`p-7 flex flex-col justify-between border ${
                    plan.featured
                      ? "bg-[#24201c] text-[#efeae1] border-[#8b6f56]"
                      : "card-stone text-[#1e1c19]"
                  }`}
                >
                  <div className="space-y-4">
                    <span
                      className={`text-[11px] tracking-[0.12em] font-semibold ${
                        plan.featured ? "text-[#d8c3a5]" : "text-[#785c42]"
                      }`}
                    >
                      {plan.tierLabel}
                    </span>
                    <div>
                      <h3 className="font-serif-kr text-xl">{plan.name}</h3>
                      <p
                        className={`text-xs mt-1 ${
                          plan.featured ? "text-[#b8ae9f]" : "text-[#544e46]"
                        }`}
                      >
                        {plan.frequency}
                      </p>
                    </div>

                    <p className="font-serif-kr text-2xl tabular-nums pt-1">
                      {plan.annualPrice}
                    </p>

                    <ul
                      className={`space-y-2 pt-4 border-t text-[13px] leading-relaxed ${
                        plan.featured
                          ? "border-white/15 text-[#d6cfc3]"
                          : "border-[#c7beaf] text-[#3a3631]"
                      }`}
                    >
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#8b6f56]">—</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSrvDone(false);
                      setBookingModal({
                        kind: "케어구독",
                        itemName: `${plan.name} (${plan.annualPrice})`,
                        subtitle: plan.frequency,
                      });
                    }}
                    className={`mt-8 w-full py-3 text-xs font-medium transition-colors ${
                      plan.featured
                        ? "bg-[#8b6f56] text-[#f7f3eb] hover:bg-[#a6866b] hover:text-[#181512]"
                        : "bg-[#26221e] text-[#efeae1] hover:bg-[#3d4a3d]"
                    }`}
                  >
                    {plan.id === "care-included"
                      ? "유가족 기본 혜택 · 관리 문의"
                      : "필요한 날 1회 단건 신청하기"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          06. 신세계공원에 모시는 방법 (용인공원 5단계 원형 아이콘 다이어그램)
              + 재단 공지사항 & 자주 묻는 질문 (#notices)
      ========================================================= */}
      <section id="notices" className="py-24 band-sandstone border-b border-[#bfb6a7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#785c42]">
                PROCESS GUIDE
              </p>
              <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-[#1e1c19]">
                신세계공원에 모시는 방법
              </h2>
            </div>
            <FiveStepPlacementDiagram />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#b8ae9e] pb-3">
                <h3 className="font-serif-kr text-xl text-[#1e1c19]">재단 소식 및 공지</h3>
                <Link
                  href="/admin"
                  className="text-xs text-[#544e46] hover:text-[#1e1c19] underline underline-offset-4"
                >
                  운영실 공지 관리
                </Link>
              </div>

              <div className="divide-y divide-[#bfb6a7] border-b border-[#bfb6a7]">
                {sortedNotices.map((notice) => {
                  const isOpen = openNoticeId === notice.id;
                  return (
                    <div key={notice.id}>
                      <button
                        type="button"
                        onClick={() => setOpenNoticeId(isOpen ? "" : notice.id)}
                        className="w-full py-4 text-left flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs text-[#785c42] font-semibold shrink-0">
                            [{notice.category}]
                          </span>
                          <span className="text-[14.5px] font-medium text-[#1e1c19] truncate">
                            {notice.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-[#5e584f] tabular-nums hidden sm:inline">
                            {notice.date}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#5e584f] transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>
                      {isOpen && (
                        <div className="pb-4 text-[13.5px] text-[#3a3631] leading-[1.8]">
                          {notice.content}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="border-b border-[#b8ae9e] pb-3">
                <h3 className="font-serif-kr text-xl text-[#1e1c19]">자주 묻는 질문</h3>
              </div>
              <div className="divide-y divide-[#bfb6a7] border-b border-[#bfb6a7]">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        className="w-full py-4 text-left flex items-center justify-between gap-3"
                      >
                        <span className="text-[14.5px] font-medium text-[#1e1c19]">
                          Q. {faq.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#5e584f] shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-4 text-[13.5px] text-[#3a3631] leading-[1.8]">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          07. 찾아오시는 길 (수도권 고속도로·IC 도식형 광역 약도) & 현장 동행 답사 예약 (#visit)
      ========================================================= */}
      <section id="visit" className="py-24 sm:py-28 band-travertine">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-14">
          {/* 상단: 수도권 고속도로 · IC 도식 약도 (용인공원 광역 약도 스타일) */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#bfb6a7] pb-5">
              <div>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="font-editorial-num text-lg text-[#785c42] font-semibold">
                    06
                  </span>
                  <span className="text-xs tracking-[0.16em] text-[#544e46] font-medium">
                    찾아오시는 길
                  </span>
                </div>
                <h2 className="font-serif-kr text-2xl sm:text-4xl font-normal text-[#1e1c19]">
                  송추IC 5분 · 통일로IC 10분, 수도권 어디서나 가까운 정남향 숲
                </h2>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`https://map.kakao.com/link/search/${encodeURIComponent(
                    FOUNDATION_INFO.addressRoad
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-[#e8cf4c] text-[#1e1c19] text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-95"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>카카오맵</span>
                </a>
                <a
                  href={FOUNDATION_INFO.naverMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#155158]"
                >
                  <span>네이버지도</span>
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    FOUNDATION_INFO.addressRoad
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-[#dfd8cc] border border-[#b5ab9b] text-[#1e1c19] text-xs font-medium hover:border-[#1e1c19]"
                >
                  <span>구글맵</span>
                </a>
              </div>
            </div>

            <RegionalAccessMapSvg />
          </div>

          {/* 하단: 상세 주소·대중교통 안내 & 동행 답사 예약 폼 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="card-stone p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#666057]">
                      주소 (운영시간 매일 09:30 ~ 17:00)
                    </p>
                    <p className="text-base font-semibold text-[#1e1c19] mt-0.5">
                      {FOUNDATION_INFO.addressRoad}
                    </p>
                    <p className="text-xs text-[#544e46] mt-0.5">
                      ({FOUNDATION_INFO.addressJibun})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyAddress}
                    className="px-3 py-1.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs text-[#3a3631] hover:border-[#1e1c19] inline-flex items-center gap-1 shrink-0"
                  >
                    {copiedAddr ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>복사됨</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>주소복사</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="pt-4 border-t border-[#c9c0b1] space-y-3 text-[13px] text-[#3a3631] leading-relaxed">
                  <div>
                    <p className="font-semibold text-[#1e1c19]">승용차 진입 경로</p>
                    <p className="mt-1">
                      · <strong>송추 IC (5분)</strong> → 호국로(3.1km) → 권율로29번길(1.0km) → 정문
                      <br />· <strong>통일로 IC (10분)</strong> → 호국로(7.9km) → 권율로29번길(1.0km) → 정문
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#1e1c19]">대중교통 이용 시</p>
                    <p className="mt-1">
                      · <strong>간선 703번</strong>: 서울역·구파발역 방면 → 빈정동 정류장 하차
                      <br />· <strong>일반 360번</strong>: 서부시외버스터미널 승차 → 장흥 하차
                      <br />· <strong>시외직행 3700번</strong>: 김포·일산·고양 승차 → 장흥 하차
                    </p>
                  </div>
                </div>
              </div>

              {/* 첨부 이미지 7 벤치마킹: 듀얼 배너 (온라인 추모관 웜 토프 & 공원 묘역 안내 딥 청록) */}
              <div className="space-y-3">
                <div className="p-7 bg-[#967a5e] text-[#f7f3eb] text-center space-y-3">
                  <p className="text-xs text-[#eadfce]">소중한 가족을 그리워하는 마음</p>
                  <h3 className="font-serif-kr text-xl font-semibold">온라인 추모관</h3>
                  <Link
                    href="/memorial"
                    className="inline-block px-7 py-2 rounded-full bg-[#efeae1] text-[#6e533b] text-xs font-semibold hover:bg-[#f5f0e6] transition-colors"
                  >
                    바로가기 ›
                  </Link>
                </div>
                <div className="p-7 bg-[#1e6b73] text-[#f4efe6] text-center space-y-3">
                  <p className="text-xs text-[#cbe3e6]">55년 전통 양주 정남향 명당</p>
                  <h3 className="font-serif-kr text-xl font-semibold">신세계공원 묘역 안내</h3>
                  <a
                    href="#mastermap"
                    className="inline-block px-7 py-2 rounded-full bg-[#efeae1] text-[#17545a] text-xs font-semibold hover:bg-[#f5f0e6] transition-colors"
                  >
                    바로가기 ›
                  </a>
                </div>
              </div>
            </div>

            {/* 답사 및 상담 예약 (눈부심 없는 웜 파치먼트 입력창) */}
            <div id="visit-booking" className="lg:col-span-7 card-stone p-7 sm:p-10">
              <div className="border-b border-[#c9c0b1] pb-5 mb-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#785c42]">
                  현장 동행 답사 및 상담 예약
                </p>
                <h3 className="font-serif-kr text-2xl text-[#1e1c19] mt-1">
                  차분한 현장 안내를 위해 희망 일정을 남겨주세요
                </h3>
                <p className="text-xs sm:text-[13px] text-[#4a453e] mt-1.5">
                  연중무휴 오전 9시 30분부터 오후 5시까지 전담 상담사가 차량으로 동행하며 각 묘역의
                  일조량과 지형을 상세히 안내해 드립니다.
                </p>
              </div>

              {leadSuccessMsg && (
                <div className="mb-6 p-4 bg-[#d8d0c4] border border-[#785c42] text-xs sm:text-sm text-[#1e1c19] space-y-1">
                  <p className="font-medium">{leadSuccessMsg}</p>
                  <Link
                    href="/admin"
                    className="inline-block text-xs text-[#3d4a3d] font-semibold underline underline-offset-4"
                  >
                    재단 운영실(/admin)에서 실시간 접수 확인하기
                  </Link>
                </div>
              )}

              <form onSubmit={handleLeadSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1.5">
                      성함 *
                    </label>
                    <input
                      type="text"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="홍길동"
                      className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm text-[#1e1c19] focus:outline-none focus:border-[#26221e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1.5">
                      연락처 *
                    </label>
                    <input
                      type="tel"
                      required
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="010-0000-0000"
                      className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm text-[#1e1c19] tabular-nums focus:outline-none focus:border-[#26221e]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1.5">
                      관심 안치 공간
                    </label>
                    <select
                      value={leadType}
                      onChange={(e) => setLeadType(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm text-[#1e1c19] focus:outline-none focus:border-[#26221e]"
                    >
                      {MEMORIAL_COLLECTIONS.map((c) => (
                        <option key={c.id} value={`${c.name} (${c.legacyName})`}>
                          {c.name}
                        </option>
                      ))}
                      <option value="지방 선산 개장·이장 상담">지방 선산 개장·이장 상담</option>
                      <option value="현장 답사 후 비교 선택">현장 답사 후 비교 선택</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1.5">
                      예상 규모
                    </label>
                    <input
                      type="text"
                      value={leadUnits}
                      onChange={(e) => setLeadUnits(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm text-[#1e1c19] focus:outline-none focus:border-[#26221e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1.5">
                      희망 방문일 (선택)
                    </label>
                    <input
                      type="date"
                      value={leadDate}
                      onChange={(e) => setLeadDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm text-[#1e1c19] focus:outline-none focus:border-[#26221e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1.5">
                    남기실 말씀 (사전 분양 / 선산 개장·이장 / 음성·SNS 추모관 문의 등)
                  </label>
                  <textarea
                    rows={3}
                    value={leadMessage}
                    onChange={(e) => setLeadMessage(e.target.value)}
                    placeholder="궁금하신 사항이나 동반 방문 인원을 편하게 적어주세요."
                    className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm text-[#1e1c19] focus:outline-none focus:border-[#26221e]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#4a453e] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leadConsent}
                    onChange={(e) => setLeadConsent(e.target.checked)}
                    required
                  />
                  <span>답사 안내 및 상담 연락을 위한 개인정보 수집·이용에 동의합니다.</span>
                </label>

                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full py-3.5 bg-[#26221e] text-[#efeae1] text-sm font-medium hover:bg-[#3d4a3d] transition-colors disabled:opacity-50"
                >
                  {leadSubmitting ? "접수 처리 중..." : "현장 동행 답사 및 상담 예약하기"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />

      {/* 컬렉션 전체 가격표 모달 (백색 제로 웜 스톤 모달) */}
      {selectedCollection && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#e6e0d5] border border-[#b5ab9b] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-[#1e1c19]">
            <div className="relative h-56 border-b border-[#b5ab9b]">
              <img
                src={selectedCollection.image}
                alt={selectedCollection.name}
                className="w-full h-full object-cover img-calm"
              />
              <button
                type="button"
                aria-label="모달 닫기"
                onClick={() => setSelectedCollection(null)}
                className="absolute top-4 right-4 p-2 bg-[#1c1916]/90 text-[#efeae1] hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-7 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#785c42]">
                  {selectedCollection.legacyName}
                </p>
                <h3 className="font-serif-kr text-2xl text-[#1e1c19] mt-0.5">
                  {selectedCollection.name}
                </h3>
                <p className="text-[14.5px] text-[#3a3631] mt-2 leading-relaxed">
                  {selectedCollection.description}
                </p>
              </div>

              <div className="bg-[#dcd5c8] border border-[#b8ae9e] p-5 space-y-2.5">
                <h4 className="text-xs font-semibold text-[#1e1c19]">
                  규격별 분양 · 사용비용 (재단법인 공시 기준)
                </h4>
                <div className="divide-y divide-[#c7beaf]">
                  {selectedCollection.tiers.map((tier, idx) => (
                    <div
                      key={idx}
                      className="py-2.5 flex items-center justify-between text-xs sm:text-sm tabular-nums"
                    >
                      <span className="text-[#3a3631]">{tier.capacityLabel}</span>
                      <span className="font-semibold text-[#1e1c19]">{tier.priceRange}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#5e584f] pt-1">
                  ※ {selectedCollection.priceNotice}
                </p>
              </div>

              <ul className="space-y-1.5 text-[13.5px] text-[#3a3631]">
                {selectedCollection.highlights.map((h, i) => (
                  <li key={i}>— {h}</li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => selectCollectionForConsult(selectedCollection)}
                className="w-full py-3.5 bg-[#26221e] text-[#efeae1] text-xs font-medium hover:bg-[#3d4a3d] transition-colors"
              >
                이 공간으로 현장 동행 답사 예약하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 문화 프로그램 / 정기 헌화 구독 신청 모달 */}
      {bookingModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#e6e0d5] border border-[#b5ab9b] max-w-lg w-full p-7 sm:p-8 space-y-5 relative shadow-2xl text-[#1e1c19]">
            <button
              type="button"
              aria-label="신청 모달 닫기"
              onClick={() => setBookingModal(null)}
              className="absolute top-5 right-5 p-2 text-[#544e46] hover:text-[#1e1c19]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="border-b border-[#c7beaf] pb-4">
              <p className="text-xs font-semibold text-[#785c42]">
                {bookingModal.kind === "케어구독" ? "1회 단건 지원 · 혜택 문의" : "다실 · 가족 모임 예약"}
              </p>
              <h3 className="font-serif-kr text-xl text-[#1e1c19] mt-1">
                {bookingModal.itemName}
              </h3>
              <p className="text-xs text-[#544e46] mt-0.5">{bookingModal.subtitle}</p>
            </div>

            {srvDone ? (
              <div className="p-6 bg-[#dcd5c8] border border-[#b8ae9e] text-center space-y-3">
                <p className="font-serif-kr text-lg text-[#1e1c19]">
                  신청이 차분히 접수되었습니다.
                </p>
                <p className="text-xs text-[#4a453e]">
                  담당 매니저가 확인 후 안내 문자와 전화를 드립니다.
                </p>
                <button
                  type="button"
                  onClick={() => setBookingModal(null)}
                  className="px-6 py-2.5 bg-[#26221e] text-[#efeae1] text-xs"
                >
                  닫기
                </button>
              </div>
            ) : (
              <form onSubmit={handleServiceBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    성함 *
                  </label>
                  <input
                    type="text"
                    required
                    value={srvName}
                    onChange={(e) => setSrvName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    연락처 *
                  </label>
                  <input
                    type="tel"
                    required
                    value={srvPhone}
                    onChange={(e) => setSrvPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    {bookingModal.kind === "케어구독"
                      ? "모신 고인 성함 및 구역 (미안치 시 '사전문의')"
                      : "참석 인원 및 희망 회차"}
                  </label>
                  <input
                    type="text"
                    value={srvTarget}
                    onChange={(e) => setSrvTarget(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    남기실 말씀
                  </label>
                  <textarea
                    rows={2}
                    value={srvNotes}
                    onChange={(e) => setSrvNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#efeae2] border border-[#b5ab9b] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={srvSubmitting}
                  className="w-full py-3.5 bg-[#26221e] text-[#efeae1] text-xs font-medium hover:bg-[#3d4a3d] transition-colors"
                >
                  {srvSubmitting ? "접수 중..." : "신청 완료하기"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
