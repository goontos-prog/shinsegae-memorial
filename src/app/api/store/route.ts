import { NextRequest, NextResponse } from "next/server";
import {
  readStore,
  writeStore,
  ConsultationStatus,
  SocialPlatform,
  VoiceOccasionMessage,
} from "@/lib/serverStore";

export const dynamic = "force-dynamic";

function nowFormatted(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function dotDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}. ${mm}. ${dd}`;
}

function extractYoutubeId(url: string): string | undefined {
  const trimmed = url.trim();
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  const embedMatch = trimmed.match(/youtube\.com\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];
  return undefined;
}

export async function GET() {
  const data = readStore();
  return NextResponse.json({ ok: true, data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action as string;
    const store = readStore();

    if (action === "create_consultation") {
      const newLead = {
        id: `lead-${Date.now()}`,
        name: String(body.name || "").trim(),
        phone: String(body.phone || "").trim(),
        collectionType: String(body.collectionType || "맞춤 안치 공간 상담"),
        preferredDate: String(body.preferredDate || "일정 조율 희망"),
        familyUnits: String(body.familyUnits || "미정"),
        estimatedBudget: String(body.estimatedBudget || "현장 상담"),
        message: String(body.message || "").trim(),
        status: "신규접수" as ConsultationStatus,
        adminNote: "",
        createdAt: nowFormatted(),
      };
      if (!newLead.name || !newLead.phone) {
        return NextResponse.json(
          { ok: false, error: "성함과 연락처를 입력해주세요." },
          { status: 400 }
        );
      }
      store.consultations.unshift(newLead);
      writeStore(store);
      return NextResponse.json({ ok: true, lead: newLead, data: store });
    }

    if (action === "update_consultation") {
      const target = store.consultations.find((c) => c.id === body.id);
      if (!target) {
        return NextResponse.json({ ok: false, error: "상담 내역을 찾을 수 없습니다." }, { status: 404 });
      }
      if (body.status) target.status = body.status as ConsultationStatus;
      if (typeof body.adminNote === "string") target.adminNote = body.adminNote;
      writeStore(store);
      return NextResponse.json({ ok: true, data: store });
    }

    if (action === "create_service_booking") {
      const newBooking = {
        id: `srv-${Date.now()}`,
        kind: (body.kind === "문화프로그램" ? "문화프로그램" : "케어구독") as
          | "케어구독"
          | "문화프로그램",
        itemName: String(body.itemName || ""),
        applicantName: String(body.applicantName || "").trim(),
        phone: String(body.phone || "").trim(),
        targetInfo: String(body.targetInfo || "").trim(),
        notes: String(body.notes || "").trim(),
        status: "접수완료" as const,
        createdAt: nowFormatted(),
      };
      if (!newBooking.applicantName || !newBooking.phone) {
        return NextResponse.json(
          { ok: false, error: "신청자 성함과 연락처를 입력해주세요." },
          { status: 400 }
        );
      }
      store.serviceBookings.unshift(newBooking);
      writeStore(store);
      return NextResponse.json({ ok: true, booking: newBooking, data: store });
    }

    if (action === "update_service_booking") {
      const target = store.serviceBookings.find((b) => b.id === body.id);
      if (!target) {
        return NextResponse.json({ ok: false, error: "신청 내역을 찾을 수 없습니다." }, { status: 404 });
      }
      if (body.status) target.status = body.status;
      writeStore(store);
      return NextResponse.json({ ok: true, data: store });
    }

    if (action === "create_notice") {
      const title = String(body.title || "").trim();
      const content = String(body.content || "").trim();
      if (!title || !content) {
        return NextResponse.json(
          { ok: false, error: "공지 제목과 내용을 입력해주세요." },
          { status: 400 }
        );
      }
      const newNotice = {
        id: `notice-${Date.now()}`,
        category: (body.category || "공원운영") as
          | "중요안내"
          | "문화프로그램"
          | "아카이브"
          | "공원운영",
        title,
        content,
        date: dotDate(),
        pinned: Boolean(body.pinned),
      };
      store.notices.unshift(newNotice);
      writeStore(store);
      return NextResponse.json({ ok: true, notice: newNotice, data: store });
    }

    if (action === "delete_notice") {
      store.notices = store.notices.filter((n) => n.id !== body.id);
      writeStore(store);
      return NextResponse.json({ ok: true, data: store });
    }

    if (action === "toggle_pin_notice") {
      const target = store.notices.find((n) => n.id === body.id);
      if (target) {
        target.pinned = !target.pinned;
        writeStore(store);
      }
      return NextResponse.json({ ok: true, data: store });
    }

    if (action === "offer_tribute") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      const tributeType = body.tributeType as
        | "lily"
        | "chrysanthemum"
        | "lavender"
        | "candle";
      if (!hall || typeof hall.tributes[tributeType] !== "number") {
        return NextResponse.json({ ok: false, error: "추모관을 찾을 수 없습니다." }, { status: 404 });
      }

      // 오늘 날짜(YYYY-MM-DD) + 방문자 식별자 기반 고인별·항목별 1일 1회 제한
      const todayIso = nowFormatted().split(" ")[0];
      const forwarded = req.headers.get("x-forwarded-for") || "local";
      const visitorId = String(body.visitorId || forwarded).trim();
      const logKey = `${todayIso}|${visitorId}|${hall.id}|${tributeType}`;

      if (!store.dailyTributeLogs) {
        store.dailyTributeLogs = {};
      }
      // 이전 날짜 로그 정리
      for (const k of Object.keys(store.dailyTributeLogs)) {
        if (!k.startsWith(`${todayIso}|`)) {
          delete store.dailyTributeLogs[k];
        }
      }

      if (store.dailyTributeLogs[logKey]) {
        return NextResponse.json({
          ok: true,
          alreadyOfferedToday: true,
          hall,
          data: store,
        });
      }

      store.dailyTributeLogs[logKey] = true;
      hall.tributes[tributeType] += 1;
      writeStore(store);
      return NextResponse.json({
        ok: true,
        alreadyOfferedToday: false,
        hall,
        data: store,
      });
    }

    if (action === "upload_voice_sample") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      if (!hall) {
        return NextResponse.json({ ok: false, error: "추모관을 찾을 수 없습니다." }, { status: 404 });
      }
      const durationSec = Math.max(15, Number(body.durationSec || 45));
      const sourceLabel = String(
        body.sourceLabel || `유가족 업로드 육성 샘플 (${durationSec}초)`
      ).trim();

      hall.voiceHeritage.isReady = true;
      hall.voiceHeritage.sampleDurationSec = durationSec;
      hall.voiceHeritage.sampleSourceLabel = `${sourceLabel} (${durationSec}초 · 유가족 복원 동의 완료)`;
      hall.voiceHeritage.consentVerifiedDate = dotDate();

      if (typeof body.voiceTimbre === "string") {
        hall.voiceHeritage.voiceTimbre = body.voiceTimbre as
          | "warm-baritone"
          | "gentle-alto"
          | "calm-tenor";
      }
      if (typeof body.speechHabitNote === "string" && body.speechHabitNote.trim()) {
        hall.voiceHeritage.speechHabitNote = body.speechHabitNote.trim();
      }

      if (typeof body.audioDataUrl === "string" && body.audioDataUrl.length < 2_800_000) {
        hall.voiceHeritage.uploadedAudioDataUrl = body.audioDataUrl;
      }

      writeStore(store);
      return NextResponse.json({ ok: true, hall, data: store });
    }

    if (action === "add_voice_message") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      if (!hall) {
        return NextResponse.json({ ok: false, error: "추모관을 찾을 수 없습니다." }, { status: 404 });
      }
      const title = String(body.title || "").trim();
      const transcript = String(body.transcript || "").trim();
      if (!title || !transcript) {
        return NextResponse.json(
          { ok: false, error: "기념일 제목과 음성 문구를 입력해주세요." },
          { status: 400 }
        );
      }
      const occasionTag = (body.occasionTag || "생일·기념일") as VoiceOccasionMessage["occasionTag"];
      hall.voiceHeritage.messages.unshift({
        id: `vm-${Date.now()}`,
        occasionTag,
        timingNote: String(body.timingNote || `${occasionTag} 지정 재생`).trim(),
        title,
        transcript,
        durationLabel: "0:23",
        playCount: 0,
      });
      writeStore(store);
      return NextResponse.json({ ok: true, hall, data: store });
    }

    if (action === "play_voice_message") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      const msg = hall?.voiceHeritage.messages.find((m) => m.id === body.messageId);
      if (msg) {
        msg.playCount += 1;
        writeStore(store);
      }
      return NextResponse.json({ ok: true, data: store });
    }

    if (action === "add_social_link") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      if (!hall) {
        return NextResponse.json({ ok: false, error: "추모관을 찾을 수 없습니다." }, { status: 404 });
      }
      const url = String(body.url || "").trim();
      const title = String(body.title || "").trim();
      if (!url || !title) {
        return NextResponse.json(
          { ok: false, error: "제목과 원본 링크(URL)를 입력해주세요." },
          { status: 400 }
        );
      }
      let platform = (body.platform || "youtube") as SocialPlatform;
      if (url.includes("youtu.be") || url.includes("youtube.com")) platform = "youtube";
      else if (url.includes("instagram.com")) platform = "instagram";
      else if (url.includes("facebook.com")) platform = "facebook";
      else if (url.includes("blog.naver") || url.includes("brunch.co.kr") || url.includes("tistory"))
        platform = "blog";

      const ytId = platform === "youtube" ? extractYoutubeId(url) : undefined;

      hall.socialMemories.unshift({
        id: `soc-${Date.now()}`,
        platform,
        title,
        accountHandle: String(body.accountHandle || `${hall.deceasedName} 생전 기록`).trim(),
        url,
        youtubeVideoId: ytId,
        originalDate: String(body.originalDate || dotDate()).trim(),
        excerpt: String(
          body.excerpt || "생전에 남기신 소중한 영상과 글이 추모 아카이브에 보존되었습니다."
        ).trim(),
        thumbnail: hall.coverImage,
        preservationNote: "유가족 등록 영구 아카이빙 완료",
      });
      writeStore(store);
      return NextResponse.json({ ok: true, hall, data: store });
    }

    if (action === "add_memorial_letter") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      if (!hall) {
        return NextResponse.json({ ok: false, error: "추모관을 찾을 수 없습니다." }, { status: 404 });
      }
      const author = String(body.author || "").trim();
      const content = String(body.content || "").trim();
      if (!author || !content) {
        return NextResponse.json(
          { ok: false, error: "작성자 성함과 추모 편지를 입력해주세요." },
          { status: 400 }
        );
      }
      hall.letters.unshift({
        id: `let-${Date.now()}`,
        title: body.title ? String(body.title).trim() : `${author} 드림`,
        author,
        relation: String(body.relation || "가족·지인").trim(),
        content,
        isTimeCapsule: Boolean(body.isTimeCapsule),
        unlockLabel: body.unlockLabel ? String(body.unlockLabel) : undefined,
        createdAt: dotDate(),
      });
      writeStore(store);
      return NextResponse.json({ ok: true, hall, data: store });
    }

    if (action === "add_condolence") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      if (!hall) {
        return NextResponse.json({ ok: false, error: "추모관을 찾을 수 없습니다." }, { status: 404 });
      }
      const author = String(body.author || "").trim().slice(0, 15);
      const password = String(body.password || "").trim();
      const message = String(body.message || "").trim().slice(0, 150);
      if (!author || !password || !message) {
        return NextResponse.json(
          { ok: false, error: "이름, 비밀번호, 추모 메시지를 모두 입력해주세요." },
          { status: 400 }
        );
      }
      if (!hall.condolences) hall.condolences = [];
      hall.condolences.unshift({
        id: `cond-${Date.now()}`,
        author,
        password,
        message,
        createdAt: `${dotDate()}.`,
      });
      writeStore(store);
      return NextResponse.json({ ok: true, hall, data: store });
    }

    if (action === "delete_condolence") {
      const hall = store.memorialHalls.find((h) => h.id === body.hallId);
      if (!hall || !hall.condolences) {
        return NextResponse.json({ ok: false, error: "추모글을 찾을 수 없습니다." }, { status: 404 });
      }
      const target = hall.condolences.find((c) => c.id === body.condolenceId);
      if (!target) {
        return NextResponse.json({ ok: false, error: "추모글을 찾을 수 없습니다." }, { status: 404 });
      }
      if (target.password !== String(body.password || "").trim()) {
        return NextResponse.json(
          { ok: false, error: "비밀번호가 일치하지 않습니다." },
          { status: 403 }
        );
      }
      hall.condolences = hall.condolences.filter((c) => c.id !== body.condolenceId);
      writeStore(store);
      return NextResponse.json({ ok: true, hall, data: store });
    }

    if (action === "create_memorial_hall") {
      const deceasedName = String(body.deceasedName || "").trim();
      if (!deceasedName) {
        return NextResponse.json(
          { ok: false, error: "고인 성함을 입력해주세요." },
          { status: 400 }
        );
      }
      const initialSocialUrl = String(body.socialUrl || "").trim();
      const initialSocials = [];
      if (initialSocialUrl) {
        const isYt =
          initialSocialUrl.includes("youtube.com") || initialSocialUrl.includes("youtu.be");
        initialSocials.push({
          id: `soc-${Date.now()}`,
          platform: (isYt
            ? "youtube"
            : initialSocialUrl.includes("instagram")
            ? "instagram"
            : "blog") as SocialPlatform,
          title: `${deceasedName} 님의 생전 채널 기록`,
          accountHandle: "생전 운영 채널",
          url: initialSocialUrl,
          youtubeVideoId: isYt ? extractYoutubeId(initialSocialUrl) : undefined,
          originalDate: dotDate(),
          excerpt: "생전 남기신 영상과 일상을 가족 추모관과 연결하여 보존합니다.",
          thumbnail: "/images/lumina-atrium.jpg",
          preservationNote: "개설 시 연결 완료",
        });
      }

      const newHall = {
        id: `hall-${Date.now()}`,
        deceasedName,
        titleHonorific: String(body.titleHonorific || "오래도록 기억될 소중한 이름").trim(),
        birthDate: String(body.birthDate || "1950. 01. 01").trim(),
        passingDate: String(body.passingDate || dotDate()).trim(),
        zoneLocation: String(body.zoneLocation || "B구역 테라 잔디 평장원").trim(),
        epitaph: String(
          body.epitaph || "양주의 따스한 햇살과 숲결 속에서 평안히 쉬소서."
        ).trim(),
        lifeStory: String(
          body.lifeStory || "함께 걸어온 모든 계절이 남아 있는 이들의 등불이 되었습니다."
        ).trim(),
        favoriteQuote: String(
          body.favoriteQuote || "“서로 아끼며 오늘을 따뜻하게 살아가렴.”"
        ).trim(),
        coverImage: String(body.coverImage || "/images/lumina-atrium.jpg"),
        tributes: {
          lily: 1,
          chrysanthemum: 0,
          lavender: 0,
          candle: 1,
        },
        voiceHeritage: {
          isReady: false,
          sampleDurationSec: 0,
          sampleSourceLabel: "30초 이상의 육성 음원을 등록하시면 시기별 안부 음성이 준비됩니다.",
          consentVerifiedDate: "-",
          voiceTimbre: "warm-baritone" as const,
          messages: [
            {
              id: `vm-${Date.now()}`,
              occasionTag: "명절 아침" as const,
              timingNote: "음성 샘플 업로드 후 고인 음색으로 들려드립니다",
              title: "찾아와준 가족들에게 건네는 명절 인사",
              transcript:
                "먼 길 잊지 않고 찾아와주어 고맙구나. 올 한 해도 가족 모두 건강하고 평안하길 바란다.",
              durationLabel: "0:18",
              playCount: 0,
            },
          ],
        },
        socialMemories: initialSocials,
        letters: [],
      };
      store.memorialHalls.unshift(newHall);
      writeStore(store);
      return NextResponse.json({ ok: true, hall: newHall, data: store });
    }

    if (action === "update_settings") {
      if (!store.settings) store.settings = {};
      if (typeof body.kakaoJsKey === "string") {
        store.settings.kakaoJsKey = body.kakaoJsKey.trim();
      }
      writeStore(store);
      return NextResponse.json({ ok: true, data: store });
    }

    return NextResponse.json({ ok: false, error: "지원하지 않는 요청입니다." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "서버 오류" },
      { status: 500 }
    );
  }
}
