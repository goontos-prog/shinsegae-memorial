"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Play,
  Square,
  Volume2,
  Upload,
  Mic,
  Plus,
  ExternalLink,
  Copy,
  Check,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Share2,
  MapPin,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParkCampusMapSvg from "@/components/ParkCampusMapSvg";
import { RegionalAccessMapSvg } from "@/components/RegionalAccessMapSvg";
import { voiceController, inspectAudioFile } from "@/lib/voiceAudio";
import {
  getOrCreateVisitorId,
  getTodayOfferedMap,
  makeTributeRecordKey,
  markTributeOfferedToday,
  TributeKey,
} from "@/lib/tributeLimit";
import { FOUNDATION_INFO } from "@/lib/parkData";
import type {
  ParkStoreData,
  VoiceOccasionMessage,
  SocialPlatform,
} from "@/lib/serverStore";

interface MemorialClientProps {
  initialStore: ParkStoreData;
}

declare global {
  interface Window {
    Kakao?: {
      init: (key: string) => void;
      isInitialized: () => boolean;
      cleanup?: () => void;
      Share?: {
        sendDefault: (params: Record<string, unknown>) => void;
      };
    };
  }
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // clipboard API 권한 실패 시 fallback 실행
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function MemorialClient({ initialStore }: MemorialClientProps) {
  const [store, setStore] = useState<ParkStoreData>(initialStore);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeHallId, setActiveHallId] = useState<string>(
    initialStore.memorialHalls[0]?.id || ""
  );
  const [noticeToast, setNoticeToast] = useState<string | null>(null);
  const [copiedQrUrl, setCopiedQrUrl] = useState(false);
  const [offeredTodayMap, setOfferedTodayMap] = useState<Record<string, boolean>>({});

  // 하늘에 띄우는 편지 캐러셀 인덱스 & 작성 모달
  const [letterSlideIdx, setLetterSlideIdx] = useState<number>(0);
  const [writeLetterOpen, setWriteLetterOpen] = useState<boolean>(false);
  const [letterTitle, setLetterTitle] = useState<string>("");
  const [convAuthor, setConvAuthor] = useState<string>("");
  const [convRelation, setConvRelation] = useState<string>("가족");
  const [convMessage, setConvMessage] = useState<string>("");
  const [convLoading, setConvLoading] = useState<boolean>(false);

  // 음성 재생 상태
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [voiceProgress, setVoiceProgress] = useState<number>(0);
  const [replyAudioCache, setReplyAudioCache] = useState<Record<string, string>>({});

  // 생전 목소리 기록 보관 드로어
  const [studioOpen, setStudioOpen] = useState<boolean>(false);
  const [sampleFileName, setSampleFileName] = useState<string>("");
  const [sampleDuration, setSampleDuration] = useState<number>(0);
  const [sampleDataUrl, setSampleDataUrl] = useState<string | undefined>(undefined);
  const [voiceTimbreDraft, setVoiceTimbreDraft] = useState<
    "warm-baritone" | "gentle-alto" | "calm-tenor"
  >("warm-baritone");
  const [speechHabitDraft, setSpeechHabitDraft] = useState<string>("");
  const [voiceConsent, setVoiceConsent] = useState<boolean>(true);
  const [uploadingVoice, setUploadingVoice] = useState<boolean>(false);

  // 마이크 녹음
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSec, setRecordingSec] = useState<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  // 생전 유튜브 · SNS 추억 앨범
  const [socialFormOpen, setSocialFormOpen] = useState<boolean>(false);
  const [socPlatform, setSocPlatform] = useState<SocialPlatform>("youtube");
  const [socTitle, setSocTitle] = useState<string>("");
  const [socHandle, setSocHandle] = useState<string>("");
  const [socUrl, setSocUrl] = useState<string>("");
  const [socDate, setSocDate] = useState<string>("2024. 05. 10");
  const [socExcerpt, setSocExcerpt] = useState<string>("");
  const [addingSocial, setAddingSocial] = useState<boolean>(false);
  const [openYoutubeId, setOpenYoutubeId] = useState<string | null>(null);

  // 그리운 당신에게 (짧은 추모글 · 150자 · 비밀번호 삭제)
  const [condAuthor, setCondAuthor] = useState<string>("");
  const [condPassword, setCondPassword] = useState<string>("");
  const [condMessage, setCondMessage] = useState<string>("");
  const [condSubmitting, setCondSubmitting] = useState<boolean>(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletePasswordInput, setDeletePasswordInput] = useState<string>("");

  // 묘소위치 vs 광역약도 탭 & 공유하기 모달
  const [mapTab, setMapTab] = useState<"campus" | "regional">("campus");
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [clientOrigin, setClientOrigin] = useState<string>("https://신세계공원.com");
  const [kakaoShareCardReady, setKakaoShareCardReady] = useState<boolean>(false);
  const [kakaoKeySetupOpen, setKakaoKeySetupOpen] = useState<boolean>(false);
  const [kakaoKeyInput, setKakaoKeyInput] = useState<string>(
    initialStore.settings?.kakaoJsKey || ""
  );
  const [savingKakaoKey, setSavingKakaoKey] = useState<boolean>(false);

  // 신규 추모관 개설 모달
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newBirth, setNewBirth] = useState("1948. 04. 10");
  const [newPass, setNewPass] = useState("2026. 11. 20");
  const [newZone, setNewZone] = useState("B구역 테라 잔디 평장원");
  const [newEpitaph, setNewEpitaph] = useState("");
  const [newQuote, setNewQuote] = useState("");
  const [newSocialUrl, setNewSocialUrl] = useState("");
  const [creatingHall, setCreatingHall] = useState(false);

  useEffect(() => {
    setOfferedTodayMap(getTodayOfferedMap());
    if (typeof window !== "undefined") {
      setClientOrigin(window.location.origin);
      const hallParam = new URLSearchParams(window.location.search).get("hall");
      if (hallParam && initialStore.memorialHalls.some((h) => h.id === hallParam)) {
        setActiveHallId(hallParam);
      }
    }
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setCreateOpen(false);
        setWriteLetterOpen(false);
        setShareModalOpen(false);
        setDeleteTargetId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      voiceController.stop();
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
    };
  }, [initialStore.memorialHalls]);

  const filteredHalls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return store.memorialHalls;
    return store.memorialHalls.filter(
      (h) =>
        h.deceasedName.toLowerCase().includes(q) ||
        h.zoneLocation.toLowerCase().includes(q) ||
        h.titleHonorific.toLowerCase().includes(q)
    );
  }, [store.memorialHalls, searchQuery]);

  const activeHall = useMemo(() => {
    return (
      store.memorialHalls.find((h) => h.id === activeHallId) ||
      filteredHalls[0] ||
      store.memorialHalls[0]
    );
  }, [store.memorialHalls, activeHallId, filteredHalls]);

  useEffect(() => {
    setLetterSlideIdx(0);
    if (activeHall) {
      setVoiceTimbreDraft(activeHall.voiceHeritage.voiceTimbre);
      setSpeechHabitDraft(activeHall.voiceHeritage.speechHabitNote || "");
    }
  }, [activeHall]);

  const showNotice = (msg: string) => {
    setNoticeToast(msg);
    setTimeout(() => setNoticeToast(null), 2800);
  };

  // 총 헌화 참여수
  const totalTributeCount = useMemo(() => {
    if (!activeHall) return 0;
    return (
      activeHall.tributes.lily +
      activeHall.tributes.chrysanthemum +
      activeHall.tributes.lavender +
      activeHall.tributes.candle
    );
  }, [activeHall]);

  const handleTribute = async (tributeType: TributeKey, label: string) => {
    if (!activeHall) return;
    const recKey = makeTributeRecordKey(activeHall.id, tributeType);
    if (offeredTodayMap[recKey]) {
      showNotice(
        `오늘 이미 '${label}' 마음을 올리셨습니다. 하루에 한 번씩 올리실 수 있습니다.`
      );
      return;
    }

    const visitorId = getOrCreateVisitorId();
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "offer_tribute",
        hallId: activeHall.id,
        tributeType,
        visitorId,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      const updatedMap = markTributeOfferedToday(activeHall.id, tributeType);
      setOfferedTodayMap({ ...updatedMap });
      setStore(json.data);
      if (json.alreadyOfferedToday) {
        showNotice(`오늘 이미 '${label}' 마음을 올리셨습니다.`);
      } else {
        showNotice(`故 ${activeHall.deceasedName} 님께 정중히 헌화하였습니다.`);
      }
    }
  };

  const handlePlayVoice = async (msg: VoiceOccasionMessage) => {
    if (!activeHall) return;
    if (playingMsgId === msg.id) {
      voiceController.stop();
      setPlayingMsgId(null);
      setVoiceProgress(0);
      return;
    }
    setPlayingMsgId(msg.id);
    setVoiceProgress(0.05);

    voiceController.playMessage(
      {
        transcript: msg.transcript,
        timbre: activeHall.voiceHeritage.voiceTimbre,
        uploadedAudioDataUrl: activeHall.voiceHeritage.uploadedAudioDataUrl,
      },
      {
        onProgress: (r) => setVoiceProgress(r),
        onEnd: () => {
          setPlayingMsgId(null);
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
          hallId: activeHall.id,
          messageId: msg.id,
        }),
      });
      const json = await res.json();
      if (json.ok) setStore(json.data);
    } catch {
      // ignore
    }
  };

  const playReplyVoice = (
    letterId: string,
    transcript: string,
    directWavUrl?: string
  ) => {
    if (!activeHall) return;
    const playKey = `reply-${letterId}`;
    if (playingMsgId === playKey) {
      voiceController.stop();
      setPlayingMsgId(null);
      setVoiceProgress(0);
      return;
    }
    setPlayingMsgId(playKey);
    setVoiceProgress(0.05);

    voiceController.playMessage(
      {
        transcript,
        timbre: activeHall.voiceHeritage.voiceTimbre,
        synthesizedAudioDataUrl: directWavUrl || replyAudioCache[letterId],
        preferTranscriptSpeech: true,
      },
      {
        onProgress: (r) => setVoiceProgress(r),
        onEnd: () => {
          setPlayingMsgId(null);
          setVoiceProgress(0);
        },
      }
    );
  };

  // 하늘편지 발송 → 첫 슬라이드로 등록 + 자연스러운 부모님 답신 자동 도착 & 음성 재생
  const handleSendHeavenLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHall || !convMessage.trim()) return;
    setConvLoading(true);
    voiceController.stop();
    setPlayingMsgId(null);

    try {
      const res = await fetch("/api/voice-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hallId: activeHall.id,
          title: letterTitle.trim(),
          author: convAuthor.trim() || "가족",
          relation: convRelation.trim() || "가족",
          message: convMessage.trim(),
          saveToArchive: true,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        const newestLetter = json.hall?.letters?.[0];
        if (newestLetter && json.synthesizedAudioDataUrl) {
          setReplyAudioCache((prev) => ({
            ...prev,
            [newestLetter.id]: json.synthesizedAudioDataUrl,
          }));
        }
        setLetterSlideIdx(0);
        setWriteLetterOpen(false);
        setLetterTitle("");
        setConvMessage("");
        showNotice(`하늘편지가 전해졌으며, 故 ${activeHall.deceasedName} 님의 답신이 도착했습니다.`);
        if (newestLetter) {
          playReplyVoice(
            newestLetter.id,
            json.replyTranscript,
            json.synthesizedAudioDataUrl
          );
        }
      }
    } finally {
      setConvLoading(false);
    }
  };

  // 그리운 당신에게 (짧은 추모글) 등록 & 삭제
  const handleAddCondolence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHall) return;
    setCondSubmitting(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_condolence",
          hallId: activeHall.id,
          author: condAuthor,
          password: condPassword,
          message: condMessage,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setCondAuthor("");
        setCondPassword("");
        setCondMessage("");
        showNotice("추모 메시지가 등록되었습니다.");
      }
    } finally {
      setCondSubmitting(false);
    }
  };

  const handleConfirmDeleteCondolence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHall || !deleteTargetId) return;
    const res = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_condolence",
        hallId: activeHall.id,
        condolenceId: deleteTargetId,
        password: deletePasswordInput,
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setStore(json.data);
      setDeleteTargetId(null);
      setDeletePasswordInput("");
      showNotice("추모글이 삭제되었습니다.");
    } else {
      showNotice(json.error || "비밀번호가 일치하지 않습니다.");
    }
  };

  const handleAudioFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSampleFileName(file.name);
    const info = await inspectAudioFile(file);
    setSampleDuration(info.durationSec);
    setSampleDataUrl(info.dataUrl);
  };

  const toggleMicRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      if (recordTimerRef.current) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recordChunksRef.current = [];
      setRecordingSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setSampleDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(blob);
        setSampleFileName("직접 녹음한 목소리");
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      recordTimerRef.current = window.setInterval(() => {
        setRecordingSec((prev) => {
          const next = prev + 1;
          setSampleDuration(next);
          return next;
        });
      }, 1000);
    } catch {
      showNotice("마이크 권한을 사용할 수 없어 녹음 파일 불러오기를 이용해 주세요.");
    }
  };

  const handleVoiceUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHall || !voiceConsent) return;
    setUploadingVoice(true);
    try {
      const effectiveDuration =
        sampleDuration > 0
          ? sampleDuration
          : activeHall.voiceHeritage.sampleDurationSec || 45;
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upload_voice_sample",
          hallId: activeHall.id,
          durationSec: effectiveDuration,
          sourceLabel: sampleFileName || "가족 보관 생전 육성",
          audioDataUrl: sampleDataUrl,
          voiceTimbre: voiceTimbreDraft,
          speechHabitNote: speechHabitDraft,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setStudioOpen(false);
        showNotice("생전 목소리 기록이 소중히 보관되었습니다.");
      }
    } finally {
      setUploadingVoice(false);
    }
  };

  const handleAddSocialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHall) return;
    setAddingSocial(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_social_link",
          hallId: activeHall.id,
          platform: socPlatform,
          title: socTitle,
          accountHandle: socHandle,
          url: socUrl,
          originalDate: socDate,
          excerpt: socExcerpt,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setSocTitle("");
        setSocHandle("");
        setSocUrl("");
        setSocExcerpt("");
        setSocialFormOpen(false);
        showNotice("생전 채널·기록이 추모관에 보존되었습니다.");
      }
    } finally {
      setAddingSocial(false);
    }
  };

  const handleCreateHall = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingHall(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_memorial_hall",
          deceasedName: newName,
          titleHonorific: newTitle || "사랑하는 우리 가족",
          birthDate: newBirth,
          passingDate: newPass,
          zoneLocation: newZone,
          epitaph:
            newEpitaph || "평안히 쉬기를 바라며 삶과 추억을 소중히 간직하겠습니다.",
          favoriteQuote:
            newQuote || "“사랑하는 이들과 함께한 모든 계절이 고마운 선물이었다.”",
          socialUrl: newSocialUrl,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setActiveHallId(json.hall.id);
        setCreateOpen(false);
        setNewName("");
        setNewTitle("");
        setNewEpitaph("");
        setNewQuote("");
        setNewSocialUrl("");
        showNotice(`故 ${json.hall.deceasedName} 님의 온라인 추모관이 개설되었습니다.`);
      }
    } finally {
      setCreatingHall(false);
    }
  };

  const qrUrl = activeHall
    ? `${clientOrigin}/memorial?hall=${activeHall.id}`
    : `${clientOrigin}/memorial`;

  const kakaoInviteMessage = activeHall
    ? `[신세계 메모리얼 파크 온라인 추모관]\n故 ${activeHall.deceasedName} 님 (${activeHall.birthDate} – ${activeHall.passingDate})\n“${activeHall.epitaph}”\n\n온라인 헌화와 하늘편지, 생전 추억 앨범을 함께 나누실 수 있습니다.\n▶ 추모관 바로가기: ${qrUrl}`
    : qrUrl;

  const activeKakaoJsKey = (
    store.settings?.kakaoJsKey ||
    process.env.NEXT_PUBLIC_KAKAO_JS_KEY ||
    ""
  ).trim();

  const handleKakaoShare = async () => {
    if (!activeHall) return;

    // 1) 카카오 JavaScript 앱키가 등록된 경우 공식 Kakao.Share.sendDefault 친구/채팅방 선택 팝업 실행
    if (activeKakaoJsKey && typeof window !== "undefined" && window.Kakao?.Share) {
      try {
        if (window.Kakao.isInitialized()) {
          window.Kakao.cleanup?.();
        }
        if (!window.Kakao.isInitialized()) {
          window.Kakao.init(activeKakaoJsKey);
        }
        window.Kakao.Share.sendDefault({
          objectType: "feed",
          content: {
            title: `故 ${activeHall.deceasedName} 님의 온라인 추모관`,
            description: `${activeHall.epitaph} (${activeHall.zoneLocation})`,
            imageUrl: `${clientOrigin}${activeHall.coverImage}`,
            link: {
              mobileWebUrl: qrUrl,
              webUrl: qrUrl,
            },
          },
          buttons: [
            {
              title: "온라인 추모관 방문하기",
              link: {
                mobileWebUrl: qrUrl,
                webUrl: qrUrl,
              },
            },
          ],
        });
        return;
      } catch {
        // 앱키 오류나 도메인 미등록 시 아래 초대장 복사 + 앱 실행 모드로 안전하게 전환
      }
    }

    // 2) 모바일 기기에서는 네이티브 공유 시트(카카오톡 앱 직접 선택 가능) 우선 실행
    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile && typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `故 ${activeHall.deceasedName} 님의 온라인 추모관`,
          text: `[신세계 메모리얼 파크] 故 ${activeHall.deceasedName} 님의 온라인 추모관에 초대합니다.`,
          url: qrUrl,
        });
        return;
      } catch {
        // 사용자가 공유 시트를 닫은 경우 무시
      }
    }

    // 3) PC 환경(또는 카카오 앱키 미설정 시): 정중한 카카오톡 추모 초대장 + 링크 즉시 복사 및 안내 카드 표시
    await copyTextSafe(kakaoInviteMessage);
    setKakaoShareCardReady(true);
    showNotice("카카오톡 전달용 추모 초대장과 링크가 복사되었습니다.");
  };

  const handleSaveKakaoJsKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKakaoKey(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          kakaoJsKey: kakaoKeyInput.trim(),
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setStore(json.data);
        setKakaoKeySetupOpen(false);
        showNotice(
          kakaoKeyInput.trim()
            ? "카카오 JavaScript 앱키가 저장되었습니다. 이제 카카오톡 공식 공유 팝업이 열립니다."
            : "카카오 앱키 설정이 해제되어 초대장 복사 모드로 전환되었습니다."
        );
      }
    } finally {
      setSavingKakaoKey(false);
    }
  };

  const currentLetter =
    activeHall?.letters[letterSlideIdx] || activeHall?.letters[0];
  const totalLetters = activeHall?.letters.length || 0;
  const condolencesList = activeHall?.condolences || [];

  const inferredZoneId = useMemo(() => {
    if (!activeHall) return "zone-b";
    if (activeHall.zoneId) return activeHall.zoneId;
    if (activeHall.zoneLocation.includes("C구역") || activeHall.zoneLocation.includes("수목"))
      return "zone-c";
    if (activeHall.zoneLocation.includes("D구역") || activeHall.zoneLocation.includes("봉안"))
      return "zone-d";
    if (activeHall.zoneLocation.includes("E구역") || activeHall.zoneLocation.includes("매장"))
      return "zone-e";
    if (activeHall.zoneLocation.includes("F구역") || activeHall.zoneLocation.includes("루미나"))
      return "zone-f";
    return "zone-b";
  }, [activeHall]);

  return (
    <div className="min-h-screen flex flex-col bg-[#e5dfd5] text-[#1e1c19]">
      <SiteHeader variant="sub" />

      {/* 알림 메시지 (모든 모달 위에 표시되도록 z-[90] 적용) */}
      {noticeToast && (
        <div className="fixed top-24 right-6 z-[90] px-5 py-3 bg-[#1e1c19] text-[#efeae1] text-xs border border-[#a6866b]/50 shadow-2xl max-w-md">
          {noticeToast}
        </div>
      )}

      {/* 상단 고인 검색 · 추모관 선택 바 (눈부심 없는 샌드스톤 바) */}
      <div className="pt-24 pb-4 bg-[#dad2c5] border-b border-[#bfb6a7]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-52">
              <Search className="w-3.5 h-3.5 text-[#666057] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="고인명 검색"
                className="w-full pl-8 pr-3 py-2 bg-[#ebe5db] border border-[#b8ae9e] text-xs text-[#1e1c19] focus:outline-none focus:border-[#1e6b73]"
              />
            </div>

            {filteredHalls.map((hall) => (
              <button
                key={hall.id}
                type="button"
                onClick={() => {
                  voiceController.stop();
                  setPlayingMsgId(null);
                  setOpenYoutubeId(null);
                  setActiveHallId(hall.id);
                }}
                className={`px-3.5 py-2 text-xs rounded-full transition-colors ${
                  activeHall?.id === hall.id
                    ? "bg-[#1e6b73] text-[#f4efe6] font-medium"
                    : "bg-[#ebe5db] text-[#433f39] border border-[#bfb6a7] hover:border-[#1e6b73]"
                }`}
              >
                故 {hall.deceasedName} 님
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2 rounded-full bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium hover:bg-[#1e6b73] transition-colors self-start md:self-auto whitespace-nowrap"
          >
            + 온라인 추모관 개설
          </button>
        </div>
      </div>

      {activeHall && (
        <main className="flex-1">
          {/* =========================================================
              1. 추모관 상단 헌정 프로필 (용인공원 온라인추모관 중앙 헌정 레이아웃)
          ========================================================= */}
          <section className="py-16 sm:py-20 bg-gradient-to-b from-[#ded6c9] to-[#e5dfd5] border-b border-[#ccc3b4]">
            <div className="max-w-3xl mx-auto px-5 text-center space-y-6">
              <p className="font-serif-kr text-sm sm:text-base text-[#4a453e]">
                {activeHall.epitaph}
              </p>

              <h1 className="font-serif-kr text-3xl sm:text-4xl font-semibold text-[#1e6b73]">
                故 {activeHall.deceasedName} 님
              </h1>

              {/* 단정한 중앙 초상/추모 사진 프레임 */}
              <div className="mx-auto w-56 h-56 sm:w-64 sm:h-64 bg-[#d6cec0] p-2.5 border border-[#bfb6a7] shadow-md">
                <img
                  src={activeHall.coverImage}
                  alt={`故 ${activeHall.deceasedName} 님`}
                  className="w-full h-full object-cover img-calm"
                />
              </div>

              <div className="space-y-1 pt-1">
                <p className="text-xs font-semibold tracking-wider text-[#8b6f56]">
                  {activeHall.deceasedName} 님의 생애
                </p>
                <p className="text-sm sm:text-base text-[#3a3631] tabular-nums font-medium">
                  {activeHall.birthDate}. ~ {activeHall.passingDate}.
                </p>
                <p className="text-xs text-[#5e584f] pt-1">{activeHall.titleHonorific}</p>
              </div>

              <p className="max-w-xl mx-auto text-[14px] text-[#433f39] leading-[1.85] pt-2">
                {activeHall.lifeStory}
              </p>
            </div>
          </section>

          {/* =========================================================
              2. 하늘에 띄우는 편지 (캐러셀 슬라이더 1/N + 자연스러운 목소리 답신)
          ========================================================= */}
          <section className="py-16 sm:py-20 bg-[#e5dfd5] border-b border-[#ccc3b4]">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-[#8b6f56] font-medium">그리움을 담아 전하는 안부</p>
                  <h2 className="font-serif-kr text-2xl sm:text-3xl text-[#1e1c19] mt-0.5">
                    하늘에 띄우는 편지
                  </h2>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStudioOpen(!studioOpen)}
                    className="px-4 py-2 rounded-full border border-[#8b6f56] text-xs font-medium text-[#5c4835] hover:bg-[#8b6f56] hover:text-[#f7f3eb] transition-colors"
                  >
                    {studioOpen ? "목소리 보관함 닫기" : "생전 목소리 보관함"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWriteLetterOpen(true)}
                    className="px-5 py-2 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs font-medium hover:bg-[#165359] transition-colors"
                  >
                    하늘편지 쓰기
                  </button>
                </div>
              </div>

              {/* 생전 목소리 녹음본 보관함 (열었을 때만 노출) */}
              {studioOpen && (
                <form
                  onSubmit={handleVoiceUploadSubmit}
                  className="bg-[#dcd4c7] border border-[#b8ae9e] p-6 sm:p-7 space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="font-serif-kr text-lg text-[#1e1c19]">
                        생전 목소리 녹음본 보관
                      </h3>
                      <p className="text-xs text-[#4a453e] leading-relaxed">
                        휴대폰 속 통화 녹음이나 가족 영상의 목소리(30초~3분 내외)를 남겨두시면
                        편지에 대한 답신과 명절 안부 인사로 소중히 간직됩니다.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="p-3 bg-[#ebe5db] border border-[#b5ab9b] cursor-pointer flex items-center gap-2 text-xs text-[#1e1c19]">
                          <Upload className="w-3.5 h-3.5 text-[#8b6f56] shrink-0" />
                          <span className="truncate">
                            {sampleFileName || "녹음 파일 선택"}
                          </span>
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={handleAudioFileChange}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={toggleMicRecording}
                          className={`p-3 border text-xs flex items-center justify-center gap-1.5 ${
                            isRecording
                              ? "bg-[#7a2e2e] text-[#f5f0e8] border-[#7a2e2e]"
                              : "bg-[#ebe5db] text-[#1e1c19] border-[#b5ab9b]"
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>
                            {isRecording ? `녹음 중 (${recordingSec}초)` : "직접 녹음"}
                          </span>
                        </button>
                      </div>
                      <p className="text-xs text-[#544e46]">
                        현재 보관된 목소리:{" "}
                        <strong>
                          {sampleDuration > 0
                            ? `${sampleDuration}초`
                            : `${activeHall.voiceHeritage.sampleDurationSec}초`}
                        </strong>{" "}
                        ({activeHall.voiceHeritage.sampleSourceLabel})
                      </p>
                      <label className="flex items-center gap-2 text-xs text-[#4a453e]">
                        <input
                          type="checkbox"
                          checked={voiceConsent}
                          onChange={(e) => setVoiceConsent(e.target.checked)}
                          required
                        />
                        <span>직계 가족의 동의를 거쳐 추모관 내에서만 보관합니다.</span>
                      </label>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-serif-kr text-lg text-[#1e1c19]">
                        평소 목소리 분위기 · 자주 하시던 말씀
                      </h3>
                      <select
                        value={voiceTimbreDraft}
                        onChange={(e) =>
                          setVoiceTimbreDraft(
                            e.target.value as
                              | "warm-baritone"
                              | "gentle-alto"
                              | "calm-tenor"
                          )
                        }
                        className="w-full px-3 py-2.5 bg-[#ebe5db] border border-[#b5ab9b] text-xs text-[#1e1c19]"
                      >
                        <option value="warm-baritone">낮고 차분한 아버지 목소리</option>
                        <option value="gentle-alto">다정하고 포근한 어머니 목소리</option>
                        <option value="calm-tenor">조용하고 온화한 어르신 목소리</option>
                      </select>
                      <textarea
                        rows={2}
                        value={speechHabitDraft}
                        onChange={(e) => setSpeechHabitDraft(e.target.value)}
                        placeholder="예: 밥은 꼭 따뜻하게 챙겨 먹었니, 너무 애쓰지 말고 천천히 해라."
                        className="w-full px-3 py-2 bg-[#ebe5db] border border-[#b5ab9b] text-xs text-[#1e1c19]"
                      />
                      <button
                        type="submit"
                        disabled={uploadingVoice}
                        className="w-full py-2.5 bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium hover:bg-[#1e6b73] transition-colors"
                      >
                        {uploadingVoice ? "보관 중..." : "목소리 기록 저장"}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* 하늘편지 슬라이드 카드 (용인공원 rgba(0,149,169,0.05) 감성의 소프트 청록-스톤 카드) */}
              {currentLetter ? (
                <div className="space-y-5">
                  <div className="bg-[#dce3df] border border-[#b9c7c3] p-7 sm:p-10 space-y-6">
                    <div className="space-y-3">
                      <h3 className="font-serif-kr text-xl sm:text-2xl text-[#17585f] font-semibold">
                        {currentLetter.title || `${currentLetter.author} 드림`}
                      </h3>
                      <p className="text-[15px] text-[#2d3330] leading-[1.9] whitespace-pre-line">
                        {currentLetter.content}
                      </p>
                      <div className="pt-2 flex items-center justify-between text-xs text-[#596460]">
                        <span className="font-medium">
                          {currentLetter.author} ({currentLetter.relation}) 드림
                        </span>
                        <span className="tabular-nums">{currentLetter.createdAt}</span>
                      </div>
                    </div>

                    {/* 자연스러운 답신 & 목소리 재생 (기계적/AI 용어 완전 배제) */}
                    {currentLetter.aiReply && (
                      <div className="pt-5 border-t border-[#b9c7c3] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-serif-kr text-sm font-semibold text-[#6e533b]">
                            {activeHall.deceasedName} 님으로부터 온 답신
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              playReplyVoice(
                                currentLetter.id,
                                currentLetter.aiReply!.transcript
                              )
                            }
                            className="px-4 py-1.5 rounded-full bg-[#8b6f56] text-[#f7f3eb] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#1e6b73] transition-colors"
                          >
                            {playingMsgId === `reply-${currentLetter.id}` ? (
                              <>
                                <Square className="w-3 h-3 fill-current" />
                                <span>잠시 멈춤</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-current" />
                                <span>목소리로 듣기</span>
                              </>
                            )}
                          </button>
                        </div>

                        {playingMsgId === `reply-${currentLetter.id}` && (
                          <div className="flex items-center gap-2.5">
                            <Volume2 className="w-4 h-4 text-[#1e6b73]" />
                            <div className="flex-1 h-1 bg-[#bfd0cc] overflow-hidden">
                              <div
                                className="h-full bg-[#1e6b73] transition-all"
                                style={{ width: `${Math.round(voiceProgress * 100)}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <p className="font-serif-kr text-[15.5px] text-[#1e1c19] leading-[1.95]">
                          “{currentLetter.aiReply.transcript}”
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 용인공원 스타일 원형 좌/우 슬라이드 컨트롤 (← 1 / N →) */}
                  <div className="flex items-center justify-center gap-5">
                    <button
                      type="button"
                      aria-label="이전 편지"
                      onClick={() =>
                        setLetterSlideIdx((prev) =>
                          prev <= 0 ? totalLetters - 1 : prev - 1
                        )
                      }
                      className="w-10 h-10 rounded-full border border-[#b5ab9b] bg-[#ebe5db] flex items-center justify-center text-[#3a3631] hover:border-[#1e6b73] hover:text-[#1e6b73] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-[#4a453e] tabular-nums font-medium">
                      {letterSlideIdx + 1} / {totalLetters}
                    </span>
                    <button
                      type="button"
                      aria-label="다음 편지"
                      onClick={() =>
                        setLetterSlideIdx((prev) =>
                          prev >= totalLetters - 1 ? 0 : prev + 1
                        )
                      }
                      className="w-10 h-10 rounded-full border border-[#b5ab9b] bg-[#ebe5db] flex items-center justify-center text-[#3a3631] hover:border-[#1e6b73] hover:text-[#1e6b73] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-10 bg-[#ebe5db] border border-[#c2b9aa] text-center space-y-3">
                  <p className="text-sm text-[#4a453e]">아직 띄운 하늘편지가 없습니다.</p>
                  <button
                    type="button"
                    onClick={() => setWriteLetterOpen(true)}
                    className="px-5 py-2 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs font-medium"
                  >
                    첫 하늘편지 작성하기
                  </button>
                </div>
              )}

              {/* 계절과 기념일마다 남겨둔 인사 (클릭 한 번으로 바로 꺼내 듣는 기존 편리한 카드) */}
              <div className="pt-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif-kr text-lg text-[#1e1c19]">
                    명절과 기념일마다 꺼내 듣는 인사
                  </h3>
                  <span className="text-xs text-[#666057]">
                    {activeHall.voiceHeritage.sampleSourceLabel}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {activeHall.voiceHeritage.messages.map((msg) => {
                    const isPlaying = playingMsgId === msg.id;
                    return (
                      <div
                        key={msg.id}
                        className="p-5 bg-[#ebe5db] border border-[#c5bcad] flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-semibold text-[#8b6f56]">
                            {msg.occasionTag}
                          </span>
                          <h4 className="font-serif-kr text-base font-semibold text-[#1e1c19]">
                            {msg.title}
                          </h4>
                          <p className="text-[13.5px] text-[#3a3631] leading-[1.8]">
                            “{msg.transcript}”
                          </p>
                        </div>
                        <div className="pt-1 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => handlePlayVoice(msg)}
                            className="px-4 py-1.5 rounded-full bg-[#26221e] text-[#efeae1] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#1e6b73] transition-colors"
                          >
                            {isPlaying ? (
                              <>
                                <Square className="w-3 h-3 fill-current" />
                                <span>멈춤</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-current" />
                                <span>목소리 듣기 ({msg.durationLabel})</span>
                              </>
                            )}
                          </button>
                          <span className="text-[11px] text-[#666057] tabular-nums">
                            {msg.playCount}회 청취
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================
              3. 마음을 담은 헌화 (용인공원 왁스실링 편지봉투 & 백국화 감성 카드 + 1일 1회 헌화)
          ========================================================= */}
          <section className="py-16 sm:py-20 bg-[#dcd4c7] border-b border-[#c5bcad]">
            <div className="max-w-3xl mx-auto px-5 text-center space-y-7">
              {/* 크라프트 봉투 · 왁스 실링 · 백국화 일러스트 아트워크 */}
              <div className="mx-auto w-56 h-40 flex items-center justify-center">
                <svg viewBox="0 0 240 165" className="w-full h-full" aria-hidden="true">
                  {/* 봉투 본체 */}
                  <rect
                    x="32"
                    y="48"
                    width="176"
                    height="102"
                    rx="4"
                    fill="#c8b9a4"
                    stroke="#a8967e"
                    strokeWidth="1.5"
                  />
                  {/* 열린 봉투 덮개 */}
                  <polygon
                    points="32,48 120,6 208,48"
                    fill="#bca992"
                    stroke="#a8967e"
                    strokeWidth="1.5"
                  />
                  {/* 봉투 안쪽 FOR YOU 추모 카드 */}
                  <rect
                    x="52"
                    y="28"
                    width="136"
                    height="78"
                    fill="#efeae1"
                    stroke="#cfc6b8"
                    strokeWidth="1"
                  />
                  <text
                    x="120"
                    y="52"
                    textAnchor="middle"
                    fill="#8b6f56"
                    fontSize="7.5"
                    letterSpacing="2"
                  >
                    SHINSEGAE MEMORIAL
                  </text>
                  <text
                    x="120"
                    y="70"
                    textAnchor="middle"
                    fill="#1e1c19"
                    fontSize="11"
                    className="font-serif-kr"
                  >
                    영원히 기억하겠습니다
                  </text>
                  {/* 봉투 앞면 접힘선 */}
                  <polygon
                    points="32,150 120,96 208,150"
                    fill="#d3c5b1"
                    stroke="#b2a089"
                    strokeWidth="1.2"
                  />
                  <polygon points="32,48 104,106 32,150" fill="#cbbca7" />
                  <polygon points="208,48 136,106 208,150" fill="#cbbca7" />
                  {/* 왁스 실링 인장 */}
                  <circle cx="120" cy="102" r="14" fill="#8b6f56" />
                  <circle
                    cx="120"
                    cy="102"
                    r="10.5"
                    fill="none"
                    stroke="#e5dfd5"
                    strokeWidth="0.8"
                  />
                  <text
                    x="120"
                    y="105.5"
                    textAnchor="middle"
                    fill="#f4efe6"
                    fontSize="7.5"
                    fontWeight="700"
                  >
                    1971
                  </text>
                  {/* 하얀 국화 한 송이 */}
                  <g transform="translate(178, 125)">
                    <line x1="-22" y1="18" x2="0" y2="0" stroke="#4f634f" strokeWidth="2.5" />
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="0"
                        cy="-9"
                        rx="3.6"
                        ry="9.5"
                        fill="#f5f2eb"
                        stroke="#d8d0c4"
                        strokeWidth="0.6"
                        transform={`rotate(${deg})`}
                      />
                    ))}
                    <circle r="4.5" fill="#d9be7a" />
                  </g>
                </svg>
              </div>

              <div className="space-y-1.5">
                <p className="font-serif-kr text-xl sm:text-2xl text-[#1e1c19]">
                  <strong className="text-[#8b6f56] tabular-nums">
                    {totalTributeCount.toLocaleString()}분
                  </strong>
                  이 함께 추모하고 있습니다.
                </p>
                <p className="text-xs text-[#544e46]">
                  경건한 마음을 담아 항목별로 하루에 한 번씩 꽃과 등불을 올리실 수 있습니다.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {[
                  {
                    key: "chrysanthemum" as const,
                    label: "백국화 헌화하기",
                    count: activeHall.tributes.chrysanthemum,
                  },
                  {
                    key: "lily" as const,
                    label: "순백 백합 헌화",
                    count: activeHall.tributes.lily,
                  },
                  {
                    key: "lavender" as const,
                    label: "라벤더 헌화",
                    count: activeHall.tributes.lavender,
                  },
                  {
                    key: "candle" as const,
                    label: "기억의 등불 켜기",
                    count: activeHall.tributes.candle,
                  },
                ].map((item) => {
                  const isDone = Boolean(
                    offeredTodayMap[makeTributeRecordKey(activeHall.id, item.key)]
                  );
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleTribute(item.key, item.label)}
                      className={`px-6 py-3 rounded-full text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                        isDone
                          ? "bg-[#cbc2b3] text-[#544e46] border border-[#a89e8e]"
                          : "bg-[#8b6f56] text-[#f7f3eb] hover:bg-[#1e6b73] shadow-sm"
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5" />}
                      <span>{isDone ? `${item.label} 완료` : item.label}</span>
                      <span className="tabular-nums opacity-85">({item.count})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* =========================================================
              4. 그리운 당신에게 (용인공원 스타일 짧은 추모글 · 150자 카운터 · 비밀번호 삭제)
          ========================================================= */}
          <section className="py-16 sm:py-20 bg-[#e5dfd5] border-b border-[#ccc3b4]">
            <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-10">
              <div className="text-center space-y-2">
                <h2 className="font-serif-kr text-2xl sm:text-3xl text-[#1e1c19]">
                  그리운 당신에게
                </h2>
                <p className="text-sm text-[#4a453e]">
                  故 {activeHall.deceasedName} 님을 기리며{" "}
                  <strong className="text-[#1e6b73]">전하고 싶은 말</strong>을 작성해 보세요.
                </p>
              </div>

              <form
                onSubmit={handleAddCondolence}
                className="bg-[#ebe5db] border border-[#c2b9aa] p-6 sm:p-8 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1">
                      이름 *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={12}
                      value={condAuthor}
                      onChange={(e) => setCondAuthor(e.target.value)}
                      placeholder="성함을 입력해 주세요"
                      className="w-full px-3.5 py-2.5 bg-[#e0d9cd] border border-[#b5ab9b] text-xs sm:text-sm text-[#1e1c19] focus:outline-none focus:border-[#1e6b73]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3a3631] mb-1">
                      비밀번호 * (삭제 시 필요)
                    </label>
                    <input
                      type="password"
                      required
                      maxLength={12}
                      value={condPassword}
                      onChange={(e) => setCondPassword(e.target.value)}
                      placeholder="비밀번호 4자리 이상"
                      className="w-full px-3.5 py-2.5 bg-[#e0d9cd] border border-[#b5ab9b] text-xs sm:text-sm text-[#1e1c19] focus:outline-none focus:border-[#1e6b73]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[#3a3631]">추모 메시지 *</span>
                    <span className="text-[#666057] tabular-nums">
                      {condMessage.length} / 150 자
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    required
                    maxLength={150}
                    value={condMessage}
                    onChange={(e) => setCondMessage(e.target.value)}
                    placeholder="예: 아버지 주말에 뵈러 갈게요. 평안히 쉬세요."
                    className="w-full px-3.5 py-2.5 bg-[#e0d9cd] border border-[#b5ab9b] text-xs sm:text-sm text-[#1e1c19] focus:outline-none focus:border-[#1e6b73]"
                  />
                </div>

                <p className="text-[11px] text-[#666057]">
                  ※ 남겨주신 추모글은 추모관을 방문하는 가족 및 지인들에게 공개됩니다.
                </p>

                <div className="text-center pt-1">
                  <button
                    type="submit"
                    disabled={condSubmitting}
                    className="px-10 py-3 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs sm:text-sm font-medium hover:bg-[#155158] transition-colors"
                  >
                    {condSubmitting ? "등록 중..." : "작성완료"}
                  </button>
                </div>
              </form>

              {/* 등록된 짧은 추모글 목록 */}
              <div className="space-y-3">
                {condolencesList.map((c) => (
                  <div
                    key={c.id}
                    className="p-5 bg-[#ebe5db] border border-[#c8bfb0] space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1e6b73] text-sm">
                        {c.author}
                      </span>
                      <div className="flex items-center gap-3 text-[#666057]">
                        <span className="tabular-nums">{c.createdAt}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteTargetId(c.id);
                            setDeletePasswordInput("");
                          }}
                          className="underline hover:text-[#1e1c19]"
                        >
                          추모글 삭제
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#2c2824] leading-relaxed">{c.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* =========================================================
              5. 생전 유튜브 · SNS 추억 앨범 (사후에도 방치되지 않고 살아있는 일상)
          ========================================================= */}
          <section className="py-16 sm:py-20 bg-[#dcd4c7] border-b border-[#c5bcad]">
            <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-[#8b6f56] font-medium">사라지지 않는 생전의 일상</p>
                  <h2 className="font-serif-kr text-2xl sm:text-3xl text-[#1e1c19] mt-0.5">
                    생전 유튜브 · SNS 추억 앨범
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSocialFormOpen(!socialFormOpen)}
                  className="px-4 py-2 rounded-full border border-[#1e1c19] text-xs font-medium text-[#1e1c19] hover:bg-[#1e1c19] hover:text-[#efeae1] transition-colors self-start sm:self-auto"
                >
                  {socialFormOpen ? "닫기" : "+ 생전 채널 · 추억 연결"}
                </button>
              </div>

              {socialFormOpen && (
                <form
                  onSubmit={handleAddSocialSubmit}
                  className="bg-[#e8e1d5] border border-[#b8ae9e] p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={socPlatform}
                      onChange={(e) => setSocPlatform(e.target.value as SocialPlatform)}
                      className="px-3 py-2.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs"
                    >
                      <option value="youtube">YouTube 영상</option>
                      <option value="instagram">Instagram 사진첩</option>
                      <option value="blog">블로그 · 글</option>
                      <option value="facebook">Facebook 기록</option>
                    </select>
                    <input
                      type="text"
                      value={socHandle}
                      onChange={(e) => setSocHandle(e.target.value)}
                      placeholder="채널 또는 계정명"
                      className="px-3 py-2.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs"
                    />
                    <input
                      type="text"
                      value={socDate}
                      onChange={(e) => setSocDate(e.target.value)}
                      placeholder="생전 게시일 (2023. 05. 14)"
                      className="px-3 py-2.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={socTitle}
                      onChange={(e) => setSocTitle(e.target.value)}
                      placeholder="추억 제목 *"
                      className="px-3 py-2.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs"
                    />
                    <input
                      type="url"
                      required
                      value={socUrl}
                      onChange={(e) => setSocUrl(e.target.value)}
                      placeholder="원본 주소 (https://www.youtube.com/watch?v=...) *"
                      className="px-3 py-2.5 bg-[#dfd8cc] border border-[#b5ab9b] text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={socExcerpt}
                    onChange={(e) => setSocExcerpt(e.target.value)}
                    placeholder="생전 남기신 글귀 또는 설명"
                    className="w-full px-3 py-2 bg-[#dfd8cc] border border-[#b5ab9b] text-xs"
                  />
                  <button
                    type="submit"
                    disabled={addingSocial}
                    className="px-6 py-2.5 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs font-medium"
                  >
                    {addingSocial ? "연결 중..." : "추억 앨범에 보관하기"}
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeHall.socialMemories.map((soc) => {
                  const isYtOpen = soc.youtubeVideoId && openYoutubeId === soc.id;
                  return (
                    <article
                      key={soc.id}
                      className="bg-[#ebe5db] border border-[#c2b9aa] flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 bg-[#221e1a] border-b border-[#c2b9aa] overflow-hidden">
                          {isYtOpen && soc.youtubeVideoId ? (
                            <iframe
                              title={soc.title}
                              src={`https://www.youtube.com/embed/${soc.youtubeVideoId}?autoplay=1`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="w-full h-full border-0"
                            />
                          ) : (
                            <>
                              <img
                                src={
                                  soc.youtubeVideoId
                                    ? `https://img.youtube.com/vi/${soc.youtubeVideoId}/hqdefault.jpg`
                                    : soc.thumbnail
                                }
                                alt={soc.title}
                                className="w-full h-full object-cover img-calm"
                              />
                              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 bg-[#1e1c19]/85 text-[#efeae1] text-[10px] uppercase">
                                {soc.platform}
                              </span>
                              {soc.youtubeVideoId && (
                                <button
                                  type="button"
                                  onClick={() => setOpenYoutubeId(soc.id)}
                                  className="absolute inset-0 flex items-center justify-center bg-black/35 hover:bg-black/50 transition-colors"
                                >
                                  <span className="px-4 py-1.5 rounded-full bg-[#efeae1] text-[#1e1c19] text-xs font-medium inline-flex items-center gap-1.5">
                                    <Play className="w-3 h-3 fill-current" />
                                    영상 바로 보기
                                  </span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                        <div className="p-5 space-y-2">
                          <div className="flex justify-between text-[11px] text-[#666057]">
                            <span className="truncate">{soc.accountHandle}</span>
                            <span className="tabular-nums">{soc.originalDate}</span>
                          </div>
                          <h3 className="font-serif-kr text-base font-semibold text-[#1e1c19] leading-snug">
                            {soc.title}
                          </h3>
                          <p className="text-xs text-[#433f39] leading-[1.75]">{soc.excerpt}</p>
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-2 border-t border-[#d5cdbf] flex items-center justify-between text-xs">
                        <span className="text-[11px] text-[#8b6f56]">{soc.preservationNote}</span>
                        <a
                          href={soc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#1e6b73] font-medium hover:underline"
                        >
                          <span>원본 열기</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* =========================================================
              6. 묘소위치 & 찾아오시는 길 (첨부 이미지 1 '묘소위치' 도식형 배치도 + 광역 약도)
          ========================================================= */}
          <section className="py-16 sm:py-20 bg-[#e5dfd5] border-b border-[#ccc3b4]">
            <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
              <div className="text-center space-y-3">
                <h2 className="font-serif-kr text-2xl sm:text-3xl text-[#1e1c19]">
                  묘소위치 및 찾아오시는 길
                </h2>
                <p className="text-sm text-[#433f39]">
                  故 {activeHall.deceasedName} 님 안치 위치:{" "}
                  <strong className="text-[#1e6b73]">
                    신세계 메모리얼 파크 [{activeHall.plotCode || activeHall.zoneLocation}]
                  </strong>
                </p>

                <div className="inline-flex rounded-full bg-[#dad2c5] p-1 border border-[#bfb6a7]">
                  <button
                    type="button"
                    onClick={() => setMapTab("campus")}
                    className={`px-5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      mapTab === "campus"
                        ? "bg-[#1e6b73] text-[#f4efe6]"
                        : "text-[#4a453e]"
                    }`}
                  >
                    공원 내 묘소위치
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapTab("regional")}
                    className={`px-5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      mapTab === "regional"
                        ? "bg-[#1e6b73] text-[#f4efe6]"
                        : "text-[#4a453e]"
                    }`}
                  >
                    고속도로 · IC 약도
                  </button>
                </div>
              </div>

              {mapTab === "campus" ? (
                <ParkCampusMapSvg
                  activeZoneId={inferredZoneId}
                  deceasedPlotLabel={`${activeHall.zoneLocation} (${
                    activeHall.plotCode || "정남향 가족 구역"
                  })`}
                />
              ) : (
                <RegionalAccessMapSvg />
              )}

              <div className="bg-[#ebe5db] border border-[#c2b9aa] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-semibold text-[#1e1c19]">
                    {FOUNDATION_INFO.legalName} ({FOUNDATION_INFO.addressRoad})
                  </p>
                  <p className="text-xs text-[#544e46]">
                    운영시간 매일 09:30 ~ 17:00 (연중무휴) · 상담전화 {FOUNDATION_INFO.phone} ({FOUNDATION_INFO.officePhone})
                  </p>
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
                    className="px-5 py-2.5 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#155158]"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>네이버지도</span>
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      FOUNDATION_INFO.addressRoad
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-full bg-[#dfd8cc] border border-[#b5ab9b] text-[#1e1c19] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#1e1c19]"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>구글맵</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================
              7. 용인공원 스타일 웜 토프 공유 배너 ("추억을 나누고 싶은 분들께 전달해 주세요.")
          ========================================================= */}
          <section className="py-14 bg-[#967a5e] text-[#f7f3eb]">
            <div className="max-w-4xl mx-auto px-5 text-center space-y-5">
              <p className="text-xs tracking-wider text-[#eadfce]">
                가족 · 친지 · 지인들과 함께 기억을 나누세요
              </p>
              <h2 className="font-serif-kr text-2xl sm:text-3xl font-normal">
                추억을 나누고 싶은 분들께 전달해 주세요.
              </h2>
              <button
                type="button"
                onClick={() => {
                  setKakaoShareCardReady(false);
                  setShareModalOpen(true);
                }}
                className="px-9 py-3 rounded-full bg-[#efeae1] text-[#6e533b] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#f5f0e6] transition-colors shadow-sm"
              >
                <Share2 className="w-4 h-4" />
                <span>공유하기 · QR 명패 보기</span>
              </button>
            </div>
          </section>
        </main>
      )}

      <SiteFooter />

      {/* =========================================================
          모달 1: 하늘편지 쓰기 (보내면 자연스러운 일상 구어체 답신과 목소리가 돌아옴)
      ========================================================= */}
      {writeLetterOpen && activeHall && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#ebe5db] border border-[#b8ae9e] max-w-lg w-full p-7 sm:p-8 space-y-5 relative shadow-2xl text-[#1e1c19]">
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setWriteLetterOpen(false)}
              className="absolute top-5 right-5 p-2 text-[#544e46] hover:text-[#1e1c19]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="border-b border-[#ccc3b4] pb-3">
              <p className="text-xs text-[#8b6f56]">하늘에 띄우는 편지</p>
              <h3 className="font-serif-kr text-xl text-[#1e1c19] mt-0.5">
                故 {activeHall.deceasedName} 님께 편지 쓰기
              </h3>
            </div>

            <form onSubmit={handleSendHeavenLetter} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    보내는 이 *
                  </label>
                  <input
                    type="text"
                    required
                    value={convAuthor}
                    onChange={(e) => setConvAuthor(e.target.value)}
                    placeholder="예: 막내딸 서연"
                    className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    관계
                  </label>
                  <input
                    type="text"
                    value={convRelation}
                    onChange={(e) => setConvRelation(e.target.value)}
                    placeholder="딸 · 아들 · 손녀 · 제자"
                    className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">
                  편지 제목
                </label>
                <input
                  type="text"
                  value={letterTitle}
                  onChange={(e) => setLetterTitle(e.target.value)}
                  placeholder="예: 다가오는 가을에 좋은 소식이 있어요"
                  className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">
                  편지 내용 *
                </label>
                <textarea
                  rows={5}
                  required
                  value={convMessage}
                  onChange={(e) => setConvMessage(e.target.value)}
                  placeholder="요즘 지내시는 이야기나 마음에 담아두었던 말씀을 편하게 적어주세요."
                  className="w-full px-3.5 py-3 bg-[#e0d9cd] border border-[#b5ab9b] text-xs sm:text-sm leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={convLoading}
                className="w-full py-3 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs sm:text-sm font-medium hover:bg-[#155158] transition-colors disabled:opacity-60"
              >
                {convLoading ? "편지를 전하고 있습니다..." : "하늘편지 띄우기"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          모달 2: 추모글 비밀번호 삭제 확인 모달 (용인공원 댓글삭제 모달 방식)
      ========================================================= */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#ebe5db] border border-[#b8ae9e] max-w-sm w-full p-6 space-y-4 relative text-[#1e1c19]">
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setDeleteTargetId(null)}
              className="absolute top-4 right-4 p-1 text-[#544e46]"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-serif-kr text-lg font-semibold">추모글 삭제</h3>
            <p className="text-xs text-[#4a453e]">
              작성 시 입력하신 비밀번호를 입력해 주세요.
            </p>
            <form onSubmit={handleConfirmDeleteCondolence} className="space-y-3">
              <input
                type="password"
                required
                value={deletePasswordInput}
                onChange={(e) => setDeletePasswordInput(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full px-3 py-2.5 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#3a3631] text-[#efeae1] text-xs font-medium"
              >
                확인
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          모달 3: 공유하기 & 황동 QR 명패 모달 (카카오·밴드·문자·블로그·URL복사 + QR)
      ========================================================= */}
      {shareModalOpen && activeHall && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#ebe5db] border border-[#b8ae9e] max-w-md w-full max-h-[90vh] overflow-y-auto p-7 space-y-5 relative text-[#1e1c19] shadow-2xl">
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setShareModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 text-[#544e46] hover:text-[#1e1c19]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1">
              <h3 className="font-serif-kr text-xl font-semibold">온라인 추모관 공유하기</h3>
              <p className="text-xs text-[#544e46]">
                故 {activeHall.deceasedName} 님의 추모관을 가족·친지에게 전달합니다.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              {[
                {
                  name: "카카오톡",
                  bg: "bg-[#e8cf4c] text-[#1e1c19] font-semibold",
                  action: handleKakaoShare,
                },
                {
                  name: "네이버 밴드",
                  bg: "bg-[#2f7d4a] text-[#f4efe6]",
                  action: () =>
                    window.open(
                      `https://band.us/plugin/share?body=${encodeURIComponent(
                        `故 ${activeHall.deceasedName} 님의 온라인 추모관 ${qrUrl}`
                      )}`,
                      "_blank"
                    ),
                },
                {
                  name: "페이스북",
                  bg: "bg-[#35558a] text-[#f4efe6]",
                  action: () =>
                    window.open(
                      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(qrUrl)}`,
                      "_blank"
                    ),
                },
                {
                  name: "문자메시지",
                  bg: "bg-[#5a534a] text-[#f4efe6]",
                  action: () => {
                    window.location.href = `sms:?body=${encodeURIComponent(
                      `[신세계 메모리얼 파크] 故 ${activeHall.deceasedName} 님의 온라인 추모관: ${qrUrl}`
                    )}`;
                  },
                },
                {
                  name: "네이버 블로그",
                  bg: "bg-[#3d6345] text-[#f4efe6]",
                  action: () =>
                    window.open(
                      `https://share.naver.com/web/shareView?url=${encodeURIComponent(
                        qrUrl
                      )}&title=${encodeURIComponent(`故 ${activeHall.deceasedName} 님의 온라인 추모관`)}`,
                      "_blank"
                    ),
                },
                {
                  name: copiedQrUrl ? "복사완료" : "URL 복사",
                  bg: "bg-[#8b6f56] text-[#f4efe6]",
                  action: async () => {
                    await copyTextSafe(qrUrl);
                    setCopiedQrUrl(true);
                    setTimeout(() => setCopiedQrUrl(false), 2000);
                    showNotice("추모관 주소(URL)가 복사되었습니다.");
                  },
                },
              ].map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={s.action}
                  className={`py-3.5 px-2 rounded-xl font-medium ${s.bg} hover:opacity-90 transition-opacity`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            {/* 카카오톡 클릭 시 즉시 노출되는 초대장 복사 완료 & PC 카카오톡 실행 패널 */}
            {kakaoShareCardReady && (
              <div className="p-4 bg-[#e2d8c5] border border-[#b59d5c] space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[#1e1c19] flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#1e6b73] shrink-0" />
                    <span>카카오톡 전달용 추모 초대장이 복사되었습니다</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => copyTextSafe(kakaoInviteMessage)}
                    className="text-[11px] underline text-[#6e533b] shrink-0"
                  >
                    다시 복사
                  </button>
                </div>

                <pre className="p-3 bg-[#efeae1] border border-[#c7beaf] text-[11px] text-[#3a3631] whitespace-pre-wrap leading-relaxed font-sans select-all">
                  {kakaoInviteMessage}
                </pre>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href="kakaotalk://"
                    className="py-2.5 px-3 rounded-lg bg-[#3a2920] text-[#f7e600] text-center font-medium hover:opacity-95 transition-opacity"
                  >
                    PC 카카오톡 열기 (Ctrl+V 붙여넣기)
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      if (
                        typeof navigator !== "undefined" &&
                        typeof navigator.share === "function"
                      ) {
                        try {
                          await navigator.share({
                            title: `故 ${activeHall.deceasedName} 님의 온라인 추모관`,
                            text: kakaoInviteMessage,
                            url: qrUrl,
                          });
                        } catch {
                          // 사용자가 공유 창 닫음
                        }
                      } else {
                        await copyTextSafe(kakaoInviteMessage);
                        showNotice("초대장이 복사되었습니다. 카카오톡 대화창에 Ctrl+V 해주세요.");
                      }
                    }}
                    className="py-2.5 px-3 rounded-lg bg-[#1e6b73] text-[#f4efe6] font-medium hover:bg-[#155158] transition-colors"
                  >
                    기기 공유 창으로 보내기
                  </button>
                </div>

                <div className="pt-1 border-t border-[#c7beaf]/80">
                  <button
                    type="button"
                    onClick={() => setKakaoKeySetupOpen(!kakaoKeySetupOpen)}
                    className="text-[11px] text-[#5e564c] underline underline-offset-2 hover:text-[#1e1c19]"
                  >
                    {activeKakaoJsKey
                      ? "카카오 공식 친구선택 팝업 앱키 변경하기"
                      : "카카오 공식 친구선택 팝업 연동(JavaScript 앱키 등록)"}
                  </button>

                  {kakaoKeySetupOpen && (
                    <form onSubmit={handleSaveKakaoJsKey} className="mt-2.5 space-y-2">
                      <p className="text-[11px] text-[#544e46] leading-relaxed">
                        카카오 디벨로퍼스(developers.kakao.com)에서 발급받은 <strong>JavaScript 키</strong>를 입력하고 플랫폼 Web 도메인(<code>{clientOrigin}</code>)을 등록하면 카카오톡 친구목록 전송 창이 바로 열립니다.
                      </p>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={kakaoKeyInput}
                          onChange={(e) => setKakaoKeyInput(e.target.value)}
                          placeholder="카카오 JavaScript 키 입력 (32자)"
                          className="flex-1 px-2.5 py-1.5 bg-[#efeae1] border border-[#b5ab9b] text-[11px]"
                        />
                        <button
                          type="submit"
                          disabled={savingKakaoKey}
                          className="px-3 py-1.5 bg-[#26221e] text-[#efeae1] text-[11px] font-medium shrink-0"
                        >
                          {savingKakaoKey ? "저장중" : "저장"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* 묘역 부착용 QR 명패 */}
            <div className="p-4 bg-[#dfd8cc] border border-[#c2b9aa] flex items-center gap-4">
              <div className="p-2 bg-[#efeae1] border border-[#c2b9aa] shrink-0">
                <QRCodeSVG value={qrUrl} size={76} fgColor="#1e1c19" bgColor="#efeae1" />
              </div>
              <div className="space-y-1 min-w-0 text-xs">
                <p className="font-semibold text-[#1e1c19]">묘역 황동 명패 QR 코드</p>
                <p className="text-[#544e46] leading-relaxed">
                  와비 및 수목 표찰에 각인되어 성묘 현장에서 스마트폰으로 즉시 열람할 수
                  있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          모달 4: 신규 온라인 추모관 개설
      ========================================================= */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#ebe5db] border border-[#b8ae9e] max-w-lg w-full p-7 sm:p-8 space-y-5 relative shadow-2xl text-[#1e1c19]">
            <button
              type="button"
              aria-label="모달 닫기"
              onClick={() => setCreateOpen(false)}
              className="absolute top-5 right-5 p-2 text-[#544e46]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="border-b border-[#ccc3b4] pb-3">
              <p className="text-xs text-[#8b6f56]">신세계 메모리얼 파크</p>
              <h3 className="font-serif-kr text-2xl text-[#1e1c19] mt-0.5">
                새 가족 온라인 추모관 개설
              </h3>
            </div>

            <form onSubmit={handleCreateHall} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    고인 성함 *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    소개 한 줄
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="예: 다정했던 우리의 어머니"
                    className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    탄생일
                  </label>
                  <input
                    type="text"
                    value={newBirth}
                    onChange={(e) => setNewBirth(e.target.value)}
                    className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3a3631] mb-1">
                    영면일
                  </label>
                  <input
                    type="text"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">
                  안치 구역
                </label>
                <select
                  value={newZone}
                  onChange={(e) => setNewZone(e.target.value)}
                  className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                >
                  <option value="B구역 테라 잔디 평장원">B구역 테라 잔디 평장원</option>
                  <option value="C구역 적송 보존림 수목장">C구역 적송 보존림 수목장</option>
                  <option value="D구역 헤리티지 석조 봉안원">D구역 헤리티지 석조 봉안원</option>
                  <option value="E구역 금계포란 정남향 본원">E구역 금계포란 정남향 본원</option>
                  <option value="F구역 루미나 채광 아트리움">F구역 루미나 채광 아트리움</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">
                  생전 유튜브 · 인스타그램 · 블로그 주소 (선택)
                </label>
                <input
                  type="url"
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  placeholder="https://www.youtube.com/..."
                  className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3a3631] mb-1">
                  추모 헌사
                </label>
                <input
                  type="text"
                  value={newEpitaph}
                  onChange={(e) => setNewEpitaph(e.target.value)}
                  placeholder="평안히 쉬기를 바라며 삶과 추억을 소중히 간직하겠습니다."
                  className="w-full px-3 py-2 bg-[#e0d9cd] border border-[#b5ab9b] text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={creatingHall}
                className="w-full py-3 rounded-full bg-[#1e6b73] text-[#f4efe6] text-xs font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{creatingHall ? "개설 중..." : "추모관 개설 완료하기"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
