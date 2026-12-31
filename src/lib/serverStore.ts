import fs from "fs";
import os from "os";
import path from "path";

export type ConsultationStatus = "신규접수" | "상담진행중" | "답사확정" | "계약완료";

export interface ConsultationLead {
  id: string;
  name: string;
  phone: string;
  collectionType: string;
  preferredDate: string;
  familyUnits: string;
  estimatedBudget: string;
  message: string;
  status: ConsultationStatus;
  adminNote: string;
  createdAt: string;
}

export interface ServiceBooking {
  id: string;
  kind: "케어구독" | "문화프로그램";
  itemName: string;
  applicantName: string;
  phone: string;
  targetInfo: string;
  notes: string;
  status: "접수완료" | "예약확정" | "진행완료";
  createdAt: string;
}

export interface SiteNotice {
  id: string;
  category: "중요안내" | "문화프로그램" | "아카이브" | "공원운영";
  title: string;
  content: string;
  date: string;
  pinned: boolean;
}

export interface MemorialLetter {
  id: string;
  title?: string;
  author: string;
  relation: string;
  content: string;
  isTimeCapsule?: boolean;
  unlockLabel?: string;
  createdAt: string;
  aiReply?: {
    contextSummary: string;
    transcript: string;
    repliedAt: string;
  };
}

export interface ShortCondolence {
  id: string;
  author: string;
  password: string;
  message: string;
  createdAt: string;
}

export interface VoiceOccasionMessage {
  id: string;
  occasionTag: "명절 아침" | "생일·기념일" | "기일·그리운 밤" | "위로의 순간";
  timingNote: string;
  title: string;
  transcript: string;
  durationLabel: string;
  playCount: number;
}

export interface VoiceHeritageProfile {
  isReady: boolean;
  sampleDurationSec: number;
  sampleSourceLabel: string;
  consentVerifiedDate: string;
  voiceTimbre: "warm-baritone" | "gentle-alto" | "calm-tenor";
  speechHabitNote?: string;
  uploadedAudioDataUrl?: string;
  messages: VoiceOccasionMessage[];
}

export type SocialPlatform = "youtube" | "instagram" | "blog" | "facebook";

export interface SocialMemoryItem {
  id: string;
  platform: SocialPlatform;
  title: string;
  accountHandle: string;
  url: string;
  youtubeVideoId?: string;
  originalDate: string;
  excerpt: string;
  thumbnail: string;
  preservationNote: string;
}

export interface MemorialHall {
  id: string;
  deceasedName: string;
  titleHonorific: string;
  birthDate: string;
  passingDate: string;
  zoneLocation: string;
  zoneId?: string;
  plotCode?: string;
  epitaph: string;
  lifeStory: string;
  favoriteQuote: string;
  coverImage: string;
  tributes: {
    lily: number;
    chrysanthemum: number;
    lavender: number;
    candle: number;
  };
  voiceHeritage: VoiceHeritageProfile;
  socialMemories: SocialMemoryItem[];
  letters: MemorialLetter[];
  condolences?: ShortCondolence[];
}

export interface ParkStoreData {
  notices: SiteNotice[];
  consultations: ConsultationLead[];
  serviceBookings: ServiceBooking[];
  memorialHalls: MemorialHall[];
  dailyTributeLogs?: Record<string, boolean>;
  settings?: {
    kakaoJsKey?: string;
  };
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const TMP_STORE_PATH = path.join(os.tmpdir(), "shinsegae-memorial-store.json");

declare global {
  var __shinsegaeMemorialStore: ParkStoreData | undefined;
}

const INITIAL_DATA: ParkStoreData = {
  notices: [
    {
      id: "notice-1",
      category: "중요안내",
      title: "설 연휴 기간 구파발·송추역 순환 셔틀 운행 및 헌화실 조기 개방 안내",
      content:
        "명절 연휴 방문하시는 유가족의 이동 편의를 위해 구파발역과 송추역에서 출발하는 사전 예약제 셔틀을 운행합니다. 공원 입구 생화 헌화실과 일영 다실은 오전 8시부터 문을 엽니다.",
      date: "2026. 12. 28",
      pinned: true,
    },
    {
      id: "notice-2",
      category: "아카이브",
      title: "생전 목소리 안부 답신 및 유튜브·SNS 기록 영구 보관 안내",
      content:
        "고인의 생전 음성을 보관해 두시면 명절·생일·기일마다 반가운 안부 인사로 들으실 수 있으며, 방치되기 쉬운 생전 유튜브 채널과 SNS 기록을 추모관 안에 변함없이 남겨 드립니다.",
      date: "2026. 12. 22",
      pinned: true,
    },
    {
      id: "notice-3",
      category: "문화프로그램",
      title: "일영의 숲 겨울 끝자락 현악 사중주 음악회 초청 (유가족·방문객 무료)",
      content:
        "수변 명상 회랑과 통유리 다실에서 작은 실내악 연주회가 열립니다. 성묘 후 가족과 함께 따뜻한 차를 나누며 고요한 오후를 보내시기 바랍니다.",
      date: "2026. 12. 15",
      pinned: false,
    },
    {
      id: "notice-4",
      category: "공원운영",
      title: "재단법인 신세계공원 연중무휴 현장 답사 및 방문 시간 안내 (매일 09:30 – 17:00)",
      content:
        "신세계 메모리얼 파크는 연중무휴로 운영됩니다. 매일 오전 9시 30분부터 오후 5시까지 언제든 방문 답사와 전화 문의(1544-4554 / 031-855-4940)가 가능합니다.",
      date: "2026. 12. 01",
      pinned: false,
    },
  ],
  consultations: [
    {
      id: "lead-101",
      name: "정현우",
      phone: "010-4821-7930",
      collectionType: "테라 잔디 평장원 (평장묘4위 권장, 6위까지 가능)",
      preferredDate: "2027-01-04 11:00",
      familyUnits: "평장묘4위(권장), 6위까지 가능",
      estimatedBudget: "15,500,000원",
      message:
        "은평구에 거주 중이며 부모님 사전 장지와 지방 선산 개장 합장을 함께 준비하고 있습니다. 주말 오전 현장 답사를 희망합니다.",
      status: "답사확정",
      adminNote: "B구역 정남향 완경사 평장원 3개 구획 현장 안내 준비 (김수현 실장)",
      createdAt: "2026-12-30 14:20",
    },
    {
      id: "lead-102",
      name: "최윤서",
      phone: "010-9312-5518",
      collectionType: "적송 보존림 자연장 · 수목장 (평장2위)",
      preferredDate: "2027-01-06 14:00",
      familyUnits: "평장2위",
      estimatedBudget: "7,000,000~8,000,000원",
      message:
        "인공 석물이 적은 자연 수목형 평장을 찾고 있습니다. 아버지 생전 음성 아카이브와 못 갈 때 1회 생화 헌화 대행(3만원)도 함께 안내받고 싶습니다.",
      status: "상담진행중",
      adminNote: "1차 유선 안내 완료, 송추IC 진입 경로 및 수목장 안내서 문자 발송",
      createdAt: "2026-12-31 10:05",
    },
  ],
  serviceBookings: [
    {
      id: "srv-201",
      kind: "케어구독",
      itemName: "원내 화원 생화 한 다발 대리 헌화 (1회 30,000원)",
      applicantName: "김도윤 (미국 시애틀 거주)",
      phone: "010-7724-3109",
      targetInfo: "故 김태호 (B구역 평장원 104호) / 11월 8일 기일 당일 1회",
      notes:
        "해외 체류 중이라 이번 아버지 기일 당일 1회 생화 한 다발 헌화와 현장 사진 카톡 전송을 부탁드립니다.",
      status: "예약확정",
      createdAt: "2026-12-29 09:40",
    },
    {
      id: "srv-202",
      kind: "문화프로그램",
      itemName: "제사상 부담을 덜어주는 ‘가족 추모 다과 모임실’",
      applicantName: "박서연 외 5인",
      phone: "010-3391-8240",
      targetInfo: "다가오는 설 연휴 토요일 오전 11시 (6인 가족 테이블)",
      notes: "명절 상차림 대신 어머니 성묘 15분 마치고 다실에서 가족들과 따뜻한 차와 다과(3만원)만 나누려 합니다.",
      status: "접수완료",
      createdAt: "2026-12-30 16:15",
    },
  ],
  memorialHalls: [
    {
      id: "hall-kim-taeho",
      deceasedName: "김태호",
      titleHonorific: "1942 – 2024 · 교육자이자 가족의 큰 나무",
      birthDate: "1942. 03. 15",
      passingDate: "2024. 11. 08",
      zoneLocation: "B구역 테라 잔디 평장원 104호",
      zoneId: "zone-b",
      plotCode: "평장원 B-104-02",
      epitaph:
        "사십 년 교단에서 아이들을 돌보듯 한결같은 온기로 우리를 품어주신 아버지, 양주의 정남향 햇살 아래 평안히 쉬소서.",
      lifeStory:
        "1942년 봄에 태어나 평생을 국어 교사로 헌신하셨습니다. 은퇴 후에는 북한산과 양주 숲길을 걸으며 나무와 새 이름을 기록한 작은 유튜브 채널과 수필 블로그를 가꾸셨고, 그 기록들은 이제 가족과 제자들이 언제든 찾아와 읽고 듣는 유산이 되었습니다.",
      favoriteQuote: "“서두르지 말고 나무처럼 깊게 뿌리내려라. 가족이 화목하면 그곳이 곧 봄날이다.”",
      coverImage: "/images/flat-garden.jpg",
      tributes: {
        lily: 156,
        chrysanthemum: 98,
        lavender: 67,
        candle: 234,
      },
      voiceHeritage: {
        isReady: true,
        sampleDurationSec: 54,
        sampleSourceLabel: "2023년 가을 가족여행 중 남겨두신 육성 기록",
        consentVerifiedDate: "2024. 11. 15",
        voiceTimbre: "warm-baritone",
        messages: [
          {
            id: "vm-1",
            occasionTag: "명절 아침",
            timingNote: "설 · 추석 연휴 방문 시 자동 안내",
            title: "명절 아침, 먼 길 찾아온 가족들에게",
            transcript:
              "다들 차 막히는데 오느라 고생 많았다. 내가 없어도 명절마다 이렇게 서로 얼굴 보며 따뜻한 밥 한 끼 나누니 마음이 참 든든하구나. 올 한 해도 몸 건강히 지내거라.",
            durationLabel: "0:24",
            playCount: 89,
          },
          {
            id: "vm-2",
            occasionTag: "생일·기념일",
            timingNote: "자녀 · 손주 생일 주간 재생",
            title: "사랑하는 자녀와 손주의 생일에",
            transcript:
              "생일 진심으로 축하한다. 네가 처음 세상에 태어나 내 손가락을 꼭 쥐던 날을 지금도 잊지 못한단다. 언제나 네 편이 되어 응원하고 있으니 하고 싶은 일 마음껏 펼치렴.",
            durationLabel: "0:26",
            playCount: 64,
          },
          {
            id: "vm-3",
            occasionTag: "기일·그리운 밤",
            timingNote: "매년 11월 8일 기일 주간 재생",
            title: "가을 끝자락, 기일에 전하는 안부",
            transcript:
              "양주 산자락은 지금 단풍이 참 곱겠구나. 내 걱정은 조금도 하지 말고, 오늘 저녁엔 엄마 손잡고 내가 좋아하던 따뜻한 국물 요리에 웃는 이야기만 나누다 가거라.",
            durationLabel: "0:25",
            playCount: 112,
          },
          {
            id: "vm-4",
            occasionTag: "위로의 순간",
            timingNote: "마음이 지친 날 언제든 재생",
            title: "유난히 어깨가 무거운 날의 너에게",
            transcript:
              "괜찮다, 지금까지도 충분히 애썼고 잘해왔어. 겨울 나무가 잎을 떨궈야 다시 봄꽃을 피우듯, 잠시 쉬어가도 아무 일 없단다. 천천히 숨을 고르렴.",
            durationLabel: "0:22",
            playCount: 143,
          },
        ],
      },
      socialMemories: [
        {
          id: "soc-1",
          platform: "youtube",
          title: "북한산 둘레길 아침 산책과 봄 새소리 기록 (생전 직접 촬영 브이로그)",
          accountHandle: "김선생의 숲길 일기 (@forestwalk_kim)",
          url: "https://www.youtube.com/watch?v=eKFTSSKCzWA",
          youtubeVideoId: "eKFTSSKCzWA",
          originalDate: "2023. 05. 14",
          excerpt:
            "“새벽 여섯 시, 숲에 들면 나무들이 먼저 인사를 건넵니다. 우리 손주들에게도 이 맑은 새소리를 들려주고 싶어 카메라를 켰습니다.”",
          thumbnail: "/images/bio-forest.jpg",
          preservationNote: "원본 영상 및 채널 링크 영구 보존",
        },
        {
          id: "soc-2",
          platform: "blog",
          title: "교단을 떠나며 제자들과 세 남매에게 남기는 짧은 편지",
          accountHandle: "네이버 블로그 · 느티나무 서재",
          url: "https://section.blog.naver.com/",
          originalDate: "2022. 08. 31",
          excerpt:
            "“마흔 해 동안 칠판 앞에 서며 배운 것은 결국 사람을 기다려주는 일이었습니다. 내 아이들도 스스로의 계절에 맞춰 피어나길 바랍니다.”",
          thumbnail: "/images/cultural-lounge.jpg",
          preservationNote: "수필 전문 42편 아카이브 백업 완료",
        },
        {
          id: "soc-3",
          platform: "instagram",
          title: "결혼 45주년, 양주 장흥 솔숲 찻집에서 아내와 함께",
          accountHandle: "Instagram · @taeho_archive1942",
          url: "https://www.instagram.com/",
          originalDate: "2023. 10. 21",
          excerpt:
            "“긴 세월 내 곁을 지켜준 당신, 오늘 마신 따뜻한 차 향기처럼 남은 날들도 고요하고 평안하기를.”",
          thumbnail: "/images/flat-garden.jpg",
          preservationNote: "가족 사진첩 180장 추모 계정 전환·보존",
        },
      ],
      letters: [
        {
          id: "let-1",
          title: "아버지, 늦은 밤 문득 생각이 나서 몇 자 적습니다",
          author: "장남 김도윤",
          relation: "아들",
          content:
            "아버지, 시애틀에서 밤늦게 퇴근하고 아버지 생각이 나서 몇 자 적어요. 요즘 새 일을 맡아 어깨가 좀 무거운데 잘 해낼 수 있겠죠? 다가오는 설에는 가족들 모두 데리고 양주에 인사드리러 가겠습니다.",
          createdAt: "2026. 12. 29",
          aiReply: {
            contextSummary: "",
            transcript:
              "도윤아, 타지에서 밤늦게까지 고생이 많구나. 처음 맡는 자리가 다 그렇지, 너무 잘하려고 혼자 애쓰지 마라. 밥 잘 챙겨 먹고 오늘 밤엔 아무 생각 말고 푹 자거라.",
            repliedAt: "2026. 12. 29",
          },
        },
        {
          id: "let-2",
          title: "할아버지, 저 원하던 대학에 붙었어요",
          author: "손녀 김하은",
          relation: "손녀",
          content:
            "할아버지! 생일날 할아버지 목소리 듣고 할아버지 유튜브 산책 영상도 다시 봤어요. 입학식 날 예쁜 꽃 들고 찾아뵐게요. 늘 지켜봐 주세요.",
          isTimeCapsule: true,
          unlockLabel: "손녀 입학 기념 편지",
          createdAt: "2026. 12. 24",
          aiReply: {
            contextSummary: "",
            transcript:
              "하은아, 그동안 책상 앞에서 애쓰더니 정말 장하다. 봄에 캠퍼스 걸으면 참 좋겠네. 날 추운데 감기 조심하고 엄마 아빠랑 맛있는 저녁 먹어라.",
            repliedAt: "2026. 12. 24",
          },
        },
      ],
      condolences: [
        {
          id: "cond-1",
          author: "김도윤",
          password: "1234",
          message: "아버지 주말에 어머니 모시고 뵈러 갈게요. 평안히 쉬세요.",
          createdAt: "2026. 12. 28.",
        },
        {
          id: "cond-2",
          author: "제자 박준영",
          password: "1234",
          message: "선생님 가르침 늘 마음에 새기고 있습니다. 새해 인사드리러 찾아뵙겠습니다.",
          createdAt: "2026. 12. 20.",
        },
      ],
    },
    {
      id: "hall-lee-jungsook",
      deceasedName: "이정숙",
      titleHonorific: "1949 – 2025 · 들꽃과 다도를 사랑한 어머니",
      birthDate: "1949. 05. 22",
      passingDate: "2025. 09. 19",
      zoneLocation: "C구역 적송 보존림 수목장 22호",
      zoneId: "zone-c",
      plotCode: "적송수목장 C-022",
      epitaph:
        "사계절 들꽃과 따뜻한 차 한 잔으로 주변을 보듬으시던 어머니, 적송 숲 바람결 속에서 평안히 머무소서.",
      lifeStory:
        "정갈한 다식과 손뜨개, 야생화 사진 찍기를 좋아하셨던 어머니. 인스타그램에 직접 올리시던 작은 정원 사진들과 다정한 통화 녹음 목소리가 이곳에 고스란히 살아 있습니다.",
      favoriteQuote: "“꽃 피는 좋은 계절에 소풍 오듯 가벼운 마음으로 들르렴.”",
      coverImage: "/images/bio-forest.jpg",
      tributes: {
        lily: 114,
        chrysanthemum: 74,
        lavender: 192,
        candle: 168,
      },
      voiceHeritage: {
        isReady: true,
        sampleDurationSec: 42,
        sampleSourceLabel: "딸과 나누시던 일상 안부 통화 육성",
        consentVerifiedDate: "2025. 09. 28",
        voiceTimbre: "gentle-alto",
        messages: [
          {
            id: "vm-201",
            occasionTag: "명절 아침",
            timingNote: "명절 주간 방문 시 재생",
            title: "명절 음식 준비하느라 애쓴 가족들에게",
            transcript:
              "음식 너무 많이 하느라 애쓰지 말고, 따뜻한 차 한 잔씩 나누며 편히 쉬다 가렴. 너희가 웃는 소리가 엄마에겐 제일 좋은 선물이야.",
            durationLabel: "0:20",
            playCount: 73,
          },
          {
            id: "vm-202",
            occasionTag: "위로의 순간",
            timingNote: "그리운 날 상시 재생",
            title: "엄마 목소리가 문득 그리운 저녁에",
            transcript:
              "오늘 하루도 고생 많았지. 밥은 꼭 따뜻하게 챙겨 먹고, 바람 차가우니 목도리 잘 두르고 다니렴. 엄마는 여기서 아주 편안하단다.",
            durationLabel: "0:21",
            playCount: 128,
          },
        ],
      },
      socialMemories: [
        {
          id: "soc-201",
          platform: "instagram",
          title: "마당에 처음 피어난 봄 수선화와 아침 녹차 한 잔",
          accountHandle: "Instagram · @jungsook_teagarden",
          url: "https://www.instagram.com/",
          originalDate: "2025. 04. 03",
          excerpt:
            "“겨우내 추위를 견디고 노란 수선화가 고개를 내밀었습니다. 아이들에게도 이 봄빛을 보냅니다.”",
          thumbnail: "/images/cultural-lounge.jpg",
          preservationNote: "생전 야생화 일기 94건 보존",
        },
      ],
      letters: [
        {
          id: "let-3",
          title: "엄마 목소리가 그리운 퇴근길에",
          author: "딸 박서연",
          relation: "딸",
          content:
            "엄마, 퇴근길에 엄마 인스타그램 꽃 사진이랑 엄마 안부 목소리 들으니까 금방 마음이 따뜻해졌어. 이번 주말에 엄마 나무 보러 갈게.",
          createdAt: "2026. 12. 27",
          aiReply: {
            contextSummary: "",
            transcript:
              "서연아, 퇴근길에 피곤했을 텐데 또 엄마 생각까지 했네. 주말에 올 때 너무 무리해서 서두르지 말고 옷 따뜻하게 입고 천천히 와.",
            repliedAt: "2026. 12. 27",
          },
        },
      ],
    },
    {
      id: "hall-park-sungmin",
      deceasedName: "박성민",
      titleHonorific: "1954 – 2026 · 인문학자 · 명예교수",
      birthDate: "1954. 10. 03",
      passingDate: "2026. 04. 12",
      zoneLocation: "D구역 헤리티지 석조 봉안원 08호",
      zoneId: "zone-d",
      plotCode: "봉안원 D-008-01",
      epitaph:
        "학문에는 깊고 사람에게는 한없이 온화했던 우리의 스승이자 남편, 빛의 회랑에서 영원한 안식을 누리소서.",
      lifeStory:
        "삼십오 년간 대학 강단에서 철학과 고전을 강의하며 유튜브 공개 강연과 서평 페이스북을 통해 대중과 소통하셨습니다. 선생님의 육성 강의와 사유는 사후에도 이곳 아카이브에서 계속 이어집니다.",
      favoriteQuote: "“기억되고 읽히는 한, 한 사람의 정신은 다음 세대의 등불로 남는다.”",
      coverImage: "/images/stone-chamber.jpg",
      tributes: {
        lily: 96,
        chrysanthemum: 134,
        lavender: 58,
        candle: 205,
      },
      voiceHeritage: {
        isReady: true,
        sampleDurationSec: 68,
        sampleSourceLabel: "생전 마지막 인문학 강연 육성 기록",
        consentVerifiedDate: "2026. 04. 20",
        voiceTimbre: "calm-tenor",
        messages: [
          {
            id: "vm-301",
            occasionTag: "기일·그리운 밤",
            timingNote: "기일 및 스승의 날 주간 재생",
            title: "찾아와준 가족과 제자들에게 건네는 인사",
            transcript:
              "바쁜 걸음을 멈추고 나를 기억해주어 고맙습니다. 좋은 책 한 구절을 나누듯 오늘 하루도 서로에게 다정한 대화를 나누시길 바랍니다.",
            durationLabel: "0:23",
            playCount: 95,
          },
        ],
      },
      socialMemories: [
        {
          id: "soc-301",
          platform: "youtube",
          title: "삶의 가을에 읽는 고전 — 기억과 사랑에 대하여 (마지막 공개 강연)",
          accountHandle: "박성민의 인문 서재 (@humanitas_park)",
          url: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
          youtubeVideoId: "M7lc1UVf-VE",
          originalDate: "2025. 11. 18",
          excerpt:
            "“우리가 사랑하는 이를 기억하는 행위는 과거에 머무는 것이 아니라, 그와 함께 오늘을 살아가는 일입니다.”",
          thumbnail: "/images/lumina-atrium.jpg",
          preservationNote: "공개 강연 28편 링크 영구 아카이빙",
        },
        {
          id: "soc-302",
          platform: "facebook",
          title: "오래된 서재를 정리하며 남긴 마지막 노트",
          accountHandle: "Facebook · Sungmin Park",
          url: "https://www.facebook.com/",
          originalDate: "2026. 02. 09",
          excerpt:
            "“제자들과 가족 덕분에 참으로 풍요로운 삶을 살았습니다. 남겨둔 책들이 누군가의 작은 쉼표가 되기를.”",
          thumbnail: "/images/stone-chamber.jpg",
          preservationNote: "타임라인 주요 서평 65건 보존",
        },
      ],
      letters: [
        {
          id: "let-4",
          title: "교수님의 강연과 가르침을 다시 들으며",
          author: "제자 대표 한지훈",
          relation: "제자",
          content:
            "교수님의 유튜브 강연과 육성이 이곳 추모관에 그대로 정리되어 있어 언제든 가르침을 다시 들을 수 있다는 게 큰 위로가 됩니다.",
          createdAt: "2026. 12. 21",
          aiReply: {
            contextSummary: "",
            transcript:
              "지훈 씨, 바쁜 와중에도 이렇게 잊지 않고 찾아와주어 고맙습니다. 남겨둔 이야기들이 자네의 하루에 작은 쉼표가 된다니 참 다행이에요.",
            repliedAt: "2026. 12. 21",
          },
        },
      ],
    },
  ],
};

export function readStore(): ParkStoreData {
  // 1) 서버리스 임시 저장소(/tmp)에 최신 변경본이 있으면 우선 사용
  try {
    if (fs.existsSync(TMP_STORE_PATH)) {
      const tmpRaw = fs.readFileSync(TMP_STORE_PATH, "utf-8");
      const tmpParsed = JSON.parse(tmpRaw) as ParkStoreData;
      if (tmpParsed.memorialHalls?.[0]?.voiceHeritage) {
        globalThis.__shinsegaeMemorialStore = tmpParsed;
        return tmpParsed;
      }
    }
  } catch {
    // 무시 후 기본 경로 시도
  }

  // 2) 프로젝트 data/store.json 읽기
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as ParkStoreData;
      if (
        parsed.memorialHalls?.[0]?.voiceHeritage &&
        parsed.memorialHalls?.[0]?.socialMemories
      ) {
        globalThis.__shinsegaeMemorialStore = parsed;
        return parsed;
      }
    }
  } catch {
    // 읽기 실패 시 메모리 캐시 또는 초기 데이터 폴백
  }

  // 3) 쓰기 가능한 환경이면 초기 store.json 생성 시도
  if (globalThis.__shinsegaeMemorialStore) {
    return globalThis.__shinsegaeMemorialStore;
  }

  writeStore(INITIAL_DATA);
  return INITIAL_DATA;
}

export function writeStore(data: ParkStoreData): void {
  globalThis.__shinsegaeMemorialStore = data;
  const serialized = JSON.stringify(data, null, 2);

  // 기본 data/store.json 기록 시도 (로컬 PC · Render 영구 인스턴스)
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, serialized, "utf-8");
    // /tmp 사본이 있었다면 동기화하여 불일치 방지
    if (fs.existsSync(TMP_STORE_PATH)) {
      fs.writeFileSync(TMP_STORE_PATH, serialized, "utf-8");
    }
    return;
  } catch {
    // Vercel 등 읽기 전용 파일시스템(EROFS) 환경에서는 /tmp 에 안전하게 기록
  }

  try {
    fs.writeFileSync(TMP_STORE_PATH, serialized, "utf-8");
  } catch {
    // /tmp 마저 제한된 경우 globalThis 메모리 캐시로 무중단 동작 유지
  }
}
