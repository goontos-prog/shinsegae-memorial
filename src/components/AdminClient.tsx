"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Trash2, Pin, Save, ExternalLink } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import type { ParkStoreData, ConsultationStatus } from "@/lib/serverStore";

interface AdminClientProps {
  initialStore: ParkStoreData;
}

export default function AdminClient({ initialStore }: AdminClientProps) {
  const [store, setStore] = useState<ParkStoreData>(initialStore);
  const [activeTab, setActiveTab] = useState<
    "leads" | "bookings" | "notices" | "memorials"
  >("leads");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const [noticeCategory, setNoticeCategory] = useState<
    "중요안내" | "문화프로그램" | "아카이브" | "공원운영"
  >("중요안내");
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticePinned, setNoticePinned] = useState(true);

  const notifySaved = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 2400);
  };

  const stats = useMemo(() => {
    const newLeads = store.consultations.filter((c) => c.status === "신규접수").length;
    const totalTributes = store.memorialHalls.reduce(
      (acc, h) =>
        acc +
        h.tributes.lily +
        h.tributes.chrysanthemum +
        h.tributes.lavender +
        h.tributes.candle,
      0
    );
    const totalVoicePlays = store.memorialHalls.reduce(
      (acc, h) =>
        acc + h.voiceHeritage.messages.reduce((sum, m) => sum + m.playCount, 0),
      0
    );
    const totalSocialItems = store.memorialHalls.reduce(
      (acc, h) => acc + h.socialMemories.length,
      0
    );
    return {
      totalLeads: store.consultations.length,
      newLeads,
      totalServiceBookings: store.serviceBookings.length,
      totalTributes,
      totalVoicePlays,
      totalSocialItems,
    };
  }, [store]);

  const updateLead = async (id: string, status: ConsultationStatus, adminNote?: string) => {
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_consultation",
        id,
        status,
        adminNote,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setStore(json.data);
      notifySaved("답사 예약 상태 및 담당자 메모가 저장되었습니다.");
    }
  };

  const updateBookingStatus = async (
    id: string,
    status: "접수완료" | "예약확정" | "진행완료"
  ) => {
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_service_booking",
        id,
        status,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setStore(json.data);
      notifySaved("1회 단건 지원 및 다실 예약 상태가 변경되었습니다.");
    }
  };

  const createNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_notice",
        category: noticeCategory,
        title: noticeTitle,
        content: noticeContent,
        pinned: noticePinned,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setStore(json.data);
      setNoticeTitle("");
      setNoticeContent("");
      notifySaved("새 공지사항이 메인 홈페이지에 반영되었습니다.");
    }
  };

  const togglePinNotice = async (id: string) => {
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_pin_notice", id }),
    });
    const json = await res.json();
    if (json.ok) {
      setStore(json.data);
      notifySaved("상단 고정 설정이 변경되었습니다.");
    }
  };

  const deleteNotice = async (id: string) => {
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_notice", id }),
    });
    const json = await res.json();
    if (json.ok) {
      setStore(json.data);
      notifySaved("공지사항이 삭제되었습니다.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#d8d0c4] text-[#1e1c19]">
      <SiteHeader variant="sub" />

      {savedBanner && (
        <div className="fixed top-24 right-6 z-50 px-5 py-3 bg-[#24201c] text-[#efeae1] text-xs border border-[#a6866b]/45 shadow-xl">
          {savedBanner}
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-28 pb-20 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#b8ae9e] pb-6">
          <div className="space-y-1.5">
            <Link
              href="/"
              className="text-xs text-[#544e46] hover:text-[#1e1c19] underline underline-offset-4 inline-block"
            >
              ← 메인 홈페이지로 돌아가기
            </Link>
            <h1 className="font-serif-kr text-2xl sm:text-3xl font-normal text-[#1e1c19]">
              재단법인 신세계공원 통합 운영실 (CMS)
            </h1>
            <p className="text-xs sm:text-[13px] text-[#4a453e]">
              장시간 업무에도 눈이 편안한 어스톤 운영 화면입니다. 현장 답사 예약, 1회 단건 헌화·다실
              모임 신청, 홈페이지 공지 및 추모관을 관리합니다.
            </p>
          </div>

          <Link
            href="/memorial"
            className="px-4 py-2.5 bg-[#26221e] text-[#efeae1] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#3d4a3d] transition-colors"
          >
            <span>기억 아카이브 · 추모관 열기</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 요약 지표 (백색 제로 매트 스톤 카드) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-[#e6e0d5] border border-[#b8ae9e]">
            <p className="text-xs text-[#544e46]">답사 · 분양 상담 접수</p>
            <p className="font-serif-kr text-3xl text-[#1e1c19] tabular-nums mt-1.5">
              {stats.totalLeads}건
            </p>
            <p className="text-xs text-[#785c42] font-semibold mt-1">
              신규 미확인 {stats.newLeads}건
            </p>
          </div>
          <div className="p-5 bg-[#e6e0d5] border border-[#b8ae9e]">
            <p className="text-xs text-[#544e46]">1회 단건 헌화 · 다실 모임 예약</p>
            <p className="font-serif-kr text-3xl text-[#1e1c19] tabular-nums mt-1.5">
              {stats.totalServiceBookings}건
            </p>
            <p className="text-xs text-[#544e46] mt-1">3만원 실비 헌화 및 가족 다과실</p>
          </div>
          <div className="p-5 bg-[#e6e0d5] border border-[#b8ae9e]">
            <p className="text-xs text-[#544e46]">복원 음성 청취 · SNS 보존</p>
            <p className="font-serif-kr text-3xl text-[#1e1c19] tabular-nums mt-1.5">
              {stats.totalVoicePlays.toLocaleString()}회
            </p>
            <p className="text-xs text-[#3d4a3d] font-medium mt-1">
              생전 유튜브·SNS {stats.totalSocialItems}건 보존 중
            </p>
          </div>
          <div className="p-5 bg-[#23201c] text-[#efeae1] border border-[#3a342d]">
            <p className="text-xs text-[#d8c3a5]">온라인 헌화 · 등불 누적</p>
            <p className="font-serif-kr text-3xl text-[#f2ede4] tabular-nums mt-1.5">
              {stats.totalTributes.toLocaleString()}회
            </p>
            <p className="text-xs text-[#b8ae9f] mt-1">
              운영 추모관 {store.memorialHalls.length}개소
            </p>
          </div>
        </div>

        {/* 탭 메뉴 */}
        <div className="flex flex-wrap gap-2 border-b border-[#b8ae9e] pb-3">
          {[
            { id: "leads" as const, label: "답사 · 분양 상담 관리" },
            { id: "bookings" as const, label: "1회 단건 헌화 · 다실 모임 예약" },
            { id: "notices" as const, label: "홈페이지 공지사항 발행" },
            { id: "memorials" as const, label: "음성 · SNS 추모관 현황" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-medium border transition-colors ${
                activeTab === tab.id
                  ? "bg-[#26221e] text-[#efeae1] border-[#26221e]"
                  : "bg-[#e6e0d5] text-[#3a3631] border-[#b8ae9e] hover:border-[#26221e]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 탭 1: 답사 리드 */}
        {activeTab === "leads" && (
          <div className="space-y-4">
            {store.consultations.map((lead) => {
              const currentNote =
                noteDrafts[lead.id] !== undefined ? noteDrafts[lead.id] : lead.adminNote;
              return (
                <div
                  key={lead.id}
                  className="bg-[#e6e0d5] border border-[#b8ae9e] p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-base text-[#1e1c19]">
                          {lead.name}
                        </span>
                        <a
                          href={`tel:${lead.phone}`}
                          className="text-xs font-semibold text-[#3d4a3d] tabular-nums underline"
                        >
                          {lead.phone}
                        </a>
                        <span className="text-xs text-[#666057] tabular-nums">
                          {lead.createdAt}
                        </span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-[#3a3631]">
                        관심 공간: {lead.collectionType} · 규모: {lead.familyUnits} · 희망일:{" "}
                        {lead.preferredDate}
                      </p>
                      {lead.message && (
                        <p className="text-xs sm:text-[13px] text-[#1e1c19] bg-[#dcd5c8] border border-[#c2b9aa] p-3 mt-2">
                          {lead.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          "신규접수",
                          "상담진행중",
                          "답사확정",
                          "계약완료",
                        ] as ConsultationStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateLead(lead.id, st, currentNote)}
                          className={`px-3 py-1.5 text-xs border transition-colors ${
                            lead.status === st
                              ? "bg-[#3d4a3d] text-[#efeae1] border-[#3d4a3d] font-medium"
                              : "bg-[#dcd5c8] text-[#4a453e] border-[#b8ae9e]"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-[#cbc2b3]">
                    <input
                      type="text"
                      value={currentNote}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
                      }
                      placeholder="담당 실장 배정 및 상담 기록 입력"
                      className="flex-1 px-3.5 py-2 bg-[#efeae2] border border-[#b5ab9b] text-xs text-[#1e1c19]"
                    />
                    <button
                      type="button"
                      onClick={() => updateLead(lead.id, lead.status, currentNote)}
                      className="px-4 py-2 bg-[#26221e] text-[#efeae1] text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#3d4a3d] transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>메모 저장</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 탭 2: 구독 및 문화 행사 */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {store.serviceBookings.map((bk) => (
              <div
                key={bk.id}
                className="bg-[#e6e0d5] border border-[#b8ae9e] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-semibold text-[#785c42]">
                      [{bk.kind === "케어구독" ? "1회 단건지원" : "다실·가족모임"}]
                    </span>
                    <span className="font-semibold text-sm text-[#1e1c19]">{bk.itemName}</span>
                    <span className="text-xs text-[#666057] tabular-nums">{bk.createdAt}</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#3a3631]">
                    신청자: {bk.applicantName} ({bk.phone}) · 대상/일정: {bk.targetInfo || "-"}
                  </p>
                  {bk.notes && <p className="text-xs text-[#544e46]">메모: {bk.notes}</p>}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(["접수완료", "예약확정", "진행완료"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateBookingStatus(bk.id, st)}
                      className={`px-3 py-1.5 text-xs border ${
                        bk.status === st
                          ? "bg-[#26221e] text-[#efeae1] border-[#26221e]"
                          : "bg-[#dcd5c8] text-[#4a453e] border-[#b8ae9e]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 탭 3: 공지사항 CMS */}
        {activeTab === "notices" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={createNotice}
              className="lg:col-span-5 bg-[#e6e0d5] border border-[#b8ae9e] p-6 space-y-4"
            >
              <h3 className="font-serif-kr text-xl text-[#1e1c19]">새 공지사항 작성</h3>
              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">분류</label>
                <select
                  value={noticeCategory}
                  onChange={(e) =>
                    setNoticeCategory(
                      e.target.value as
                        | "중요안내"
                        | "문화프로그램"
                        | "아카이브"
                        | "공원운영"
                    )
                  }
                  className="w-full px-3 py-2 bg-[#efeae2] border border-[#b5ab9b] text-xs"
                >
                  <option value="중요안내">중요안내</option>
                  <option value="아카이브">아카이브</option>
                  <option value="문화프로그램">문화프로그램</option>
                  <option value="공원운영">공원운영</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">제목 *</label>
                <input
                  type="text"
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#efeae2] border border-[#b5ab9b] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">본문 *</label>
                <textarea
                  rows={4}
                  required
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full px-3 py-2 bg-[#efeae2] border border-[#b5ab9b] text-xs leading-relaxed"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#3a3631] cursor-pointer">
                <input
                  type="checkbox"
                  checked={noticePinned}
                  onChange={(e) => setNoticePinned(e.target.checked)}
                />
                <span>메인 화면 상단 중요 안내로 고정</span>
              </label>
              <button
                type="submit"
                className="w-full py-3 bg-[#26221e] text-[#efeae1] text-xs font-medium hover:bg-[#3d4a3d] transition-colors"
              >
                공지 발행하기
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {store.notices.map((n) => (
                <div
                  key={n.id}
                  className="bg-[#e6e0d5] border border-[#b8ae9e] p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#785c42] font-semibold">[{n.category}]</span>
                      {n.pinned && (
                        <span className="px-2 py-0.5 bg-[#26221e] text-[#efeae1] text-[10px]">
                          상단고정
                        </span>
                      )}
                      <span className="text-[#666057] tabular-nums">{n.date}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-[#1e1c19]">{n.title}</h4>
                    <p className="text-xs text-[#433f39] leading-relaxed">{n.content}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePinNotice(n.id)}
                      aria-label="고정 전환"
                      className={`p-2 border ${
                        n.pinned
                          ? "bg-[#26221e] text-[#efeae1] border-[#26221e]"
                          : "bg-[#dcd5c8] text-[#4a453e] border-[#b8ae9e]"
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNotice(n.id)}
                      aria-label="공지 삭제"
                      className="p-2 bg-[#dcd5c8] border border-[#b8ae9e] text-[#7a2e2e] hover:border-[#7a2e2e]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 탭 4: 음성·SNS 추모관 모니터링 */}
        {activeTab === "memorials" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {store.memorialHalls.map((hall) => (
              <div
                key={hall.id}
                className="bg-[#e6e0d5] border border-[#b8ae9e] p-6 space-y-3"
              >
                <p className="text-xs font-semibold text-[#785c42]">{hall.zoneLocation}</p>
                <h3 className="font-serif-kr text-xl text-[#1e1c19]">
                  故 {hall.deceasedName}
                </h3>
                <p className="text-xs text-[#3a3631]">
                  음성 아카이브:{" "}
                  {hall.voiceHeritage.isReady
                    ? `원본 ${hall.voiceHeritage.sampleDurationSec}초 · 시기별 음성 ${hall.voiceHeritage.messages.length}편`
                    : "샘플 미등록"}
                </p>
                <p className="text-xs text-[#3a3631]">
                  생전 유튜브 · SNS 보존: {hall.socialMemories.length}건 · 편지:{" "}
                  {hall.letters.length}통
                </p>
                <Link
                  href={`/memorial?hall=${hall.id}`}
                  className="inline-block pt-1 text-xs font-medium text-[#26221e] underline underline-offset-4 hover:text-[#1e6b73]"
                >
                  추모 아카이브 열람하기 →
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
