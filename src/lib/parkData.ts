// 재단법인 신세계공원 — 공간·안치 컬렉션 및 사계절 운영 안내 데이터 (에디토리얼 톤)

export interface PriceTier {
  capacityLabel: string;
  units: number;
  priceRange: string;
  minManwon: number;
  maxManwon: number;
  popular?: boolean;
}

export interface MemorialCollection {
  id: string;
  indexNo: string;
  categoryLabel: string;
  name: string;
  legacyName: string;
  tagline: string;
  description: string;
  image: string;
  highlights: string[];
  architecturalNote: string;
  priceNotice: string;
  tiers: PriceTier[];
}

export interface ParkZone {
  id: string;
  zoneCode: string;
  name: string;
  subtitle: string;
  xPercent: number;
  yPercent: number;
  image: string;
  orientation: string;
  carAccess: string;
  availability: "분양 가능" | "잔여 구획 소량" | "열린 문화 공간" | "사전 예약 중";
  features: string[];
  description: string;
}

export interface CulturalProgram {
  id: string;
  category: string;
  title: string;
  schedule: string;
  location: string;
  fee: string;
  capacity: string;
  description: string;
}

export interface CarePlan {
  id: string;
  tierLabel: string;
  name: string;
  frequency: string;
  annualPrice: string;
  featured?: boolean;
  features: string[];
}

export interface OfficialPriceItem {
  itemName: string;
  priceText: string;
  note: string;
}

export const OFFICIAL_PRICE_LIST: OfficialPriceItem[] = [
  {
    itemName: "평장2위",
    priceText: "7,000,000~8,000,000원",
    note: "부부·2위 수평 자연석 와비형",
  },
  {
    itemName: "평장묘2위(입비형)",
    priceText: "10,000,000원",
    note: "부부·2위 입비(세움비) 석조형",
  },
  {
    itemName: "평장묘4위(권장), 6위까지 가능",
    priceText: "15,500,000원",
    note: "직계가족 권장 규격 (최대 6위 안치 가능)",
  },
  {
    itemName: "평장묘6위",
    priceText: "22,000,000~23,000,000원",
    note: "다세대 6위 전용 가족 묘역",
  },
  {
    itemName: "평장묘8위",
    priceText: "28,000,000~32,000,000원",
    note: "가문 합동 8위 가족 묘역",
  },
  {
    itemName: "평장12위",
    priceText: "38,000,000~41,000,000원",
    note: "대가족·문중 12위 합동 묘역",
  },
  {
    itemName: "매장묘",
    priceText: "변동",
    note: "정남향 필지 위치·면적별 현장 산정",
  },
  {
    itemName: "평장묘16위~24위",
    priceText: "변동",
    note: "대문중 선산 통합 이장용 대형 구획",
  },
  {
    itemName: "주문형",
    priceText: "변동",
    note: "개인·가문 맞춤형 석조·조경 개별 설계",
  },
];

export const FOUNDATION_INFO = {
  legalName: "재단법인 신세계공원",
  brandName: "신세계 메모리얼 파크",
  englishBrand: "SHINSEGAE MEMORIAL PARK",
  establishedYear: 1971,
  yearsOfHistory: 2026 - 1971,
  domain: "https://신세계공원.com",
  punycodeDomain: "https://xn--989ard898dprbdyi.com",
  phone: "1544-4554",
  officePhone: "031-855-4940",
  fax: "031-855-6095",
  hours: "매일 09:30 – 17:00 (연중무휴 · 현장 답사 · 안치 의전 · 일영 다실 운영)",
  addressRoad: "경기도 양주시 장흥면 권율로29번길 170",
  addressJibun: "경기도 양주시 장흥면 일영리 387-3 (산 33-1)",
  naverMapUrl: "https://naver.me/FXwJBfXi",
};

export const MEMORIAL_COLLECTIONS: MemorialCollection[] = [
  {
    id: "flat-garden",
    indexNo: "01",
    categoryLabel: "수평의 정원 · 가족 평장",
    name: "테라 잔디 평장원",
    legacyName: "평장묘 · 2위 ~ 24위",
    tagline: "낮은 자연석 와비(臥碑)와 잔디가 수평으로 이어지는 밝고 고요한 정원",
    description:
      "높은 봉분 대신 푸른 잔디 위에 단정한 화강석 와비를 수평으로 놓아 시야가 막히지 않고 햇살이 고루 내려앉습니다. 계단 없는 평지 산책로를 따라 가족이 나란히 걸으며 담소를 나누기 좋은 현대적 가족 장지입니다.",
    image: "/images/flat-garden.jpg",
    highlights: [
      "지하 방습·배수 챔버 위 유골함 안정 안치 및 상단 와비 비문 각인",
      "전 구획 정남향 배치 및 휠체어·어르신 보행이 편안한 무계단 동선",
      "평장2위(700만~800만원)부터 평장12위(3,800만~4,100만원), 16~24위까지 투명한 정찰 분양",
    ],
    architecturalNote: "캘리포니아 포레스트 론(Forest Lawn)의 수평 정원 조경 원리 적용",
    priceNotice:
      "공시 분양·사용료 기준이며 관리비·각자비·추가안장비는 별도입니다. (재단 사용계약 및 관리비 갱신 규약에 따른 장기 사용·관리)",
    tiers: [
      { capacityLabel: "평장2위", units: 2, priceRange: "7,000,000~8,000,000원", minManwon: 700, maxManwon: 800 },
      { capacityLabel: "평장묘2위(입비형)", units: 3, priceRange: "10,000,000원", minManwon: 1000, maxManwon: 1000 },
      { capacityLabel: "평장묘4위(권장), 6위까지 가능", units: 4, priceRange: "15,500,000원", minManwon: 1550, maxManwon: 1550, popular: true },
      { capacityLabel: "평장묘6위", units: 6, priceRange: "22,000,000~23,000,000원", minManwon: 2200, maxManwon: 2300 },
      { capacityLabel: "평장묘8위", units: 8, priceRange: "28,000,000~32,000,000원", minManwon: 2800, maxManwon: 3200 },
      { capacityLabel: "평장12위", units: 12, priceRange: "38,000,000~41,000,000원", minManwon: 3800, maxManwon: 4100 },
      { capacityLabel: "평장묘16위~24위", units: 16, priceRange: "변동", minManwon: 0, maxManwon: 0 },
    ],
  },
  {
    id: "stone-chamber",
    indexNo: "02",
    categoryLabel: "가문의 뿌리 · 입비·봉안",
    name: "헤리티지 석조 봉안원",
    legacyName: "평장형 맞춤 봉안묘 · 2위(입비형) ~ 24위",
    tagline: "자연 대류 환기로 습기를 막고 세대를 넘어 가문을 한자리에 모시는 석조 성소",
    description:
      "엄선된 천연 화강석 입비(세움비) 및 평장형 봉안 구조에 자연 공기 순환 설계를 결합해 사계절 결로와 습기를 차단합니다. 각지에 흩어져 있던 선산 묘소를 한곳으로 이장하여 대대로 모시려는 가문에 가장 적합한 방식입니다.",
    image: "/images/stone-chamber.jpg",
    highlights: [
      "미세 통풍 루버(Louver) 및 다중 방습 설계로 유골함 항습 보존",
      "묘역 바로 앞까지 내부 순환도로가 연결되어 성묘 이동 부담 최소화",
      "2위 입비형(1,000만원)부터 4위 권장형(1,550만원), 12위·24위 대문중까지 넉넉한 규모",
    ],
    architecturalNote: "전통 석조 비례미와 현대 항습 건축 공학의 결합",
    priceNotice:
      "공시 분양·사용료 기준이며 관리비·각자비·추가안장비는 별도입니다. (봉안시설은 재단 사용계약 및 관리규약에 따라 장기 연장 사용·관리)",
    tiers: [
      { capacityLabel: "평장묘2위(입비형)", units: 3, priceRange: "10,000,000원", minManwon: 1000, maxManwon: 1000 },
      { capacityLabel: "평장묘4위(권장), 6위까지 가능", units: 4, priceRange: "15,500,000원", minManwon: 1550, maxManwon: 1550, popular: true },
      { capacityLabel: "평장묘6위", units: 6, priceRange: "22,000,000~23,000,000원", minManwon: 2200, maxManwon: 2300 },
      { capacityLabel: "평장묘8위", units: 8, priceRange: "28,000,000~32,000,000원", minManwon: 2800, maxManwon: 3200 },
      { capacityLabel: "평장12위", units: 12, priceRange: "38,000,000~41,000,000원", minManwon: 3800, maxManwon: 4100 },
      { capacityLabel: "평장묘16위~24위", units: 16, priceRange: "변동", minManwon: 0, maxManwon: 0 },
    ],
  },
  {
    id: "bio-forest",
    indexNo: "03",
    categoryLabel: "자연 회귀 · 생태 보존림",
    name: "적송 보존림 자연장 · 수목장",
    legacyName: "자연장지 · 녹지 평장 2위 ~ 4위",
    tagline: "오래된 적송과 참나무 그늘 아래, 자연 그대로의 녹지 위에서 숨 쉬는 안식",
    description:
      "인공 석물을 덜어내고 자연 그대로의 녹지 공간과 원형림이 어우러지도록 조성한 자연장지입니다. 작은 황동 명패에 새겨진 QR 코드를 통해 고인의 생전 목소리와 사진을 숲길 위에서 조용히 다시 만날 수 있습니다.",
    image: "/images/bio-forest.jpg",
    highlights: [
      "자연 녹지 조경 및 황동 명패·디지털 아카이브 QR 연동",
      "전문 수목 관리사의 사계절 수세·잔디·토양 상시 돌봄",
      "부부 2위(700만~800만원)부터 가족 4위 권장형(1,550만원)까지 합리적 공시 비용",
    ],
    architecturalNote: "미국 베터 플레이스 포레스트(Better Place Forests) 보존림 모델 반영",
    priceNotice:
      "공시 분양·사용료 기준이며 관리비·각자비·추가안장비는 별도입니다. (자연장지는 재단 사용계약 및 관리규약에 따라 지속 관리)",
    tiers: [
      { capacityLabel: "평장2위", units: 2, priceRange: "7,000,000~8,000,000원", minManwon: 700, maxManwon: 800, popular: true },
      { capacityLabel: "평장묘2위(입비형)", units: 3, priceRange: "10,000,000원", minManwon: 1000, maxManwon: 1000 },
      { capacityLabel: "평장묘4위(권장), 6위까지 가능", units: 4, priceRange: "15,500,000원", minManwon: 1550, maxManwon: 1550 },
    ],
  },
  {
    id: "noblesse-burial",
    indexNo: "04",
    categoryLabel: "정통 풍수 · 정남향 대지",
    name: "금계포란 정남향 매장원",
    legacyName: "매장묘 · 단장 · 합장",
    tagline: "계명산을 등지고 황새봉과 일영봉이 감싸 안은 반세기 검증된 정통 명당",
    description:
      "북한산·도봉산의 정기와 사패산의 능선이 이어져 봉이 날아와 알을 품는 형세라 불리는 양주 장흥의 핵심 정남향 구획입니다. 배수가 뛰어난 마사토 토질과 자연석 석축으로 정통 예를 갖추어 모시려는 가문을 위한 공간입니다.",
    image: "/images/hero-sanctuary.jpg",
    highlights: [
      "계명산 주산 · 좌 황새봉/앵무봉 · 우 일영봉의 정남향 양지 구획",
      "심층 배수 설계와 자연석 축대로 폭우·결빙으로부터 지반 안전 확보",
      "현장 동행 답사를 통해 일조량과 조망·면적을 직접 확인 후 필지 선정",
    ],
    architecturalNote: "1971년 개원 이래 지켜온 재단법인 본원 핵심 필지",
    priceNotice:
      "공시 기준 ‘변동’ 항목으로 위치·면적에 따라 현장 산정됩니다. (매장묘는 장사법 제19조에 따라 기본 설치기간 30년, 1회 연장 시 최장 60년 적용)",
    tiers: [
      { capacityLabel: "매장묘 (단장 · 합장)", units: 2, priceRange: "변동", minManwon: 0, maxManwon: 0, popular: true },
      { capacityLabel: "매장묘 (가족 필지)", units: 4, priceRange: "변동", minManwon: 0, maxManwon: 0 },
    ],
  },
  {
    id: "bespoke-garden",
    indexNo: "05",
    categoryLabel: "맞춤 설계 · 대문중 가족원",
    name: "비스포크 가족 중정(中庭)",
    legacyName: "주문형 · 평장묘 16위 ~ 24위",
    tagline: "개인·가문 맞춤형으로 우리 가족만의 기억과 품격을 담아 짓는 독립 묘역",
    description:
      "정해진 규격에서 벗어나 가족의 이야기, 종교, 안치 위수(16위~24위 이상)에 맞춰 석조 장인 및 조경 디자이너가 1:1로 설계하는 주문형 가족 공간입니다. 선산 통합 이장 및 가문 전용 중정을 이룹니다.",
    image: "/images/stone-chamber.jpg",
    highlights: [
      "개인맞춤형의 개성 있는 평장형 맞춤 봉안묘 및 조각 정원형 가족원 단독 설계",
      "평장묘 16위~24위 이상 선산 통합 이장 및 가문 연대기 석판 각인 지원",
      "성묘객이 머물며 쉬어갈 수 있는 전용 석조 벤치와 헌화 테라스 구성",
    ],
    architecturalNote: "국내외 현대 건축가 설계 가족 봉안담 및 유럽 프라이빗 가든 참조",
    priceNotice: "공시 기준 ‘변동’ 항목으로, 위수·석종·조경 범위에 따라 맞춤 견적을 안내해 드립니다.",
    tiers: [
      { capacityLabel: "평장묘16위~24위", units: 16, priceRange: "변동", minManwon: 0, maxManwon: 0, popular: true },
      { capacityLabel: "주문형 (맞춤 가족묘·봉안묘)", units: 24, priceRange: "변동", minManwon: 0, maxManwon: 0 },
    ],
  },
  {
    id: "lumina-future",
    indexNo: "06",
    categoryLabel: "미래 공간 · 채광 아트리움",
    name: "루미나 채광 갤러리 & 메모리얼 스톤",
    legacyName: "주문형 미래 추모 공간 · 사전 관심등록",
    tagline: "하늘빛이 내려오는 미술관형 실내 추모실과 손끝에 남기는 생체 결정 스톤",
    description:
      "눈비가 내리는 날에도 미술관처럼 차분한 자연 채광 실내 회랑에서 고인의 목소리와 생전 영상을 마주하는 미래형 추모 공간입니다. 생체 원소를 결정화한 메모리얼 스톤(보석장) 안치 및 반려동물 동반 추모 숲을 함께 준비하고 있습니다.",
    image: "/images/lumina-atrium.jpg",
    highlights: [
      "천창 자연 채광 아트리움 및 가족 전용 음성·영상 회상 부스 운영",
      "유골 생체 원소 결정화 메모리얼 스톤 보관 및 가정 소장 병행 선택",
      "별도 구획된 동반의 숲에서 반려동물과 함께하는 산책 참배 지원",
    ],
    architecturalNote: "국내 하이엔드 실내 봉안 갤러리 및 미국 이터네바(Eterneva) 보석장 결합",
    priceNotice: "주문형·신규 조성 프로그램으로 상담 시 상세 일정을 안내해 드립니다.",
    tiers: [
      { capacityLabel: "주문형 (채광 갤러리 · 메모리얼 스톤)", units: 2, priceRange: "변동", minManwon: 0, maxManwon: 0, popular: true },
    ],
  },
];

export const PARK_ZONES: ParkZone[] = [
  {
    id: "zone-a",
    zoneCode: "A구역",
    name: "수변 명상 회랑 & 일영 다실(茶室)",
    subtitle: "방문객 라운지 · 생화 헌화실 · 작은 음악회와 서가",
    xPercent: 24,
    yPercent: 72,
    image: "/images/cultural-lounge.jpg",
    orientation: "수변 남서향 조망",
    carAccess: "제1 주차장 직결 (전기차 충전 · 무계단 진입)",
    availability: "열린 문화 공간",
    features: ["사계절 차(茶) 라운지", "생화 헌화 부티크", "수변 실내악 무대", "가족 전용 휴게실"],
    description:
      "안도 다다오의 수공간 건축에서 영감을 받은 고요한 거울 연못과 목조 통유리 다실입니다. 성묘 전후 가족이 따뜻한 차를 나누거나 주말 오후 작은 현악 연주를 들으며 머물 수 있습니다.",
  },
  {
    id: "zone-b",
    zoneCode: "B구역",
    name: "테라 잔디 평장원",
    subtitle: "2위 ~ 24위 수평형 잔디 평장 전용 구역",
    xPercent: 42,
    yPercent: 56,
    image: "/images/flat-garden.jpg",
    orientation: "정남향 완경사 잔디원",
    carAccess: "구역 바로 앞 순환도로 정차 가능",
    availability: "분양 가능",
    features: ["수평 자연석 와비", "무계단 평지 산책로", "QR 음성 아카이브 명패"],
    description:
      "공원 중심부의 가장 완만하고 볕이 깊게 드는 잔디 테라스입니다. 어르신과 어린 손주까지 계단 없이 걸으며 소풍처럼 다녀갈 수 있습니다.",
  },
  {
    id: "zone-c",
    zoneCode: "C구역",
    name: "적송 보존림 수목장",
    subtitle: "오래된 적송과 참나무 원형림 자연장지",
    xPercent: 72,
    yPercent: 48,
    image: "/images/bio-forest.jpg",
    orientation: "동남향 산림 산책로",
    carAccess: "숲 입구 주차 공간에서 도보 1분",
    availability: "분양 가능",
    features: ["생분해 바이오 안치", "목재 데크 숲길", "수목 전문 관리"],
    description:
      "자연 숲을 훼손하지 않고 보존한 수목형 평장 구역입니다. 나뭇잎 사이로 내리는 햇살과 새소리 속에서 조용히 고인의 목소리를 듣기에 좋은 숲입니다.",
  },
  {
    id: "zone-d",
    zoneCode: "D구역",
    name: "헤리티지 석조 봉안원 & 비스포크 중정",
    subtitle: "가족·문중 석조 봉안묘 및 맞춤 설계 묘역",
    xPercent: 56,
    yPercent: 36,
    image: "/images/stone-chamber.jpg",
    orientation: "정남향 북한산·도봉산 원경",
    carAccess: "묘역 인접 전용 회차로 및 정차 공간",
    availability: "분양 가능",
    features: ["자연 대류 결로 차단", "다세대 합동 안치", "맞춤 석조·조경 설계"],
    description:
      "탁 트인 산세 조망과 단정한 석조 비례가 돋보이는 가족 묘역입니다. 흩어진 선산을 한곳으로 모시는 이장 가문에 가장 많이 선택되는 구역입니다.",
  },
  {
    id: "zone-e",
    zoneCode: "E구역",
    name: "금계포란 정남향 본원",
    subtitle: "계명산 자락 상단 전통 매장묘 구역",
    xPercent: 48,
    yPercent: 20,
    image: "/images/hero-sanctuary.jpg",
    orientation: "금계포란형 정남향 중심지",
    carAccess: "상단 순환 포장도로 차량 직접 진입",
    availability: "잔여 구획 소량",
    features: ["마사토 양지 토질", "자연석 축대 및 배수망", "3대 명산 파노라마"],
    description:
      "1971년 설립 이래 명당으로 손꼽혀온 계명산 정남향 핵심 구역입니다. 황새봉·앵무봉과 일영봉이 좌우를 감싸 사계절 바람이 잔잔하고 아늑합니다.",
  },
  {
    id: "zone-f",
    zoneCode: "F구역",
    name: "루미나 채광 아트리움 & 동반의 숲",
    subtitle: "실내 자연채광 갤러리 · 메모리얼 스톤 · 반려동반 구역",
    xPercent: 28,
    yPercent: 42,
    image: "/images/lumina-atrium.jpg",
    orientation: "천창 자연채광 실내외 연계",
    carAccess: "실내 하차 라운지 직결",
    availability: "사전 예약 중",
    features: ["미술관형 채광 봉안실", "음성·영상 회상룸", "반려가족 동반 산책로"],
    description:
      "계절과 날씨에 관계없이 쾌적하게 머물 수 있는 실내 채광 갤러리와 반려동물 동반 추모 정원입니다.",
  },
];

export const CULTURAL_PROGRAMS: CulturalProgram[] = [
  {
    id: "prog-bakery-cafe",
    category: "장흥 숲속 카페 · 다실",
    title: "일영 다실(茶室) & 장흥 솔숲 베이커리 라운지",
    schedule: "매일 09:30 – 17:00 (성묘객 · 장흥 나들이 일반 방문객 상시 개방)",
    location: "A구역 수변 회랑 및 통유리 다실",
    fee: "차·베이커리 5,000원~ (안치 유가족 상시 20% 할인)",
    capacity: "가족 테이블 · 야외 수변 좌석",
    description:
      "고인 명목으로 큰 비용을 쓰는 대신, 성묘 온 살아있는 가족들이 양주 장흥의 소나무 숲과 수변을 보며 빵과 차 한 잔으로 담소를 나누는 열린 카페입니다. 주말 장흥 드라이브 방문객도 편히 들르는 명소로 공원에 자연스러운 활기와 자생 수익을 더합니다.",
  },
  {
    id: "prog-family-room",
    category: "간소화 명절 · 기일 모임",
    title: "제사상 부담을 덜어주는 ‘가족 추모 다과 모임실’",
    schedule: "설 · 추석 · 기일 주간 사전 예약제 (1시간 30분 단위)",
    location: "일영 다실 가족 소모임 테이블 (4~10인)",
    fee: "안치 유가족 대관 무료 (다과 차림 요청 시 실비 30,000원)",
    capacity: "회차당 4가족 예약제",
    description:
      "명절마다 집에서 번거롭게 제사상을 차리는 가사 부담을 줄였습니다. 묘역에서 15분간 인사드린 뒤 가족들이 다실에 모여 따뜻한 차와 간단한 다과만 나누고 홀가분하게 귀가하는 현대식 성묘 문화를 지원합니다.",
  },
  {
    id: "prog-voice",
    category: "무료 초청 · 생전 기록",
    title: "건강하실 때 남기는 부모님 미소 사진 & 육성 기록의 날",
    schedule: "격주 일요일 오후 2:00 (가족별 단독 진행)",
    location: "일영 다실 & 정남향 솔숲 산책로",
    fee: "전액 무료 (사전 답사 · 안치 가족 초청)",
    capacity: "일일 4가족 사전 예약",
    description:
      "돌아가신 뒤 과한 비용을 들이기보다, 부모님이 건강하실 때 양주 숲으로 나들이 오셔서 밝은 표정의 사진과 자녀에게 남기는 짧은 육성 한마디를 무료로 기록해 드립니다. 원하시는 가족께는 부담 없는 공원 산책 안내도 함께 진행합니다.",
  },
];

export const CARE_PLANS: CarePlan[] = [
  {
    id: "care-included",
    tierLabel: "추가 비용 0원 · 기본 관리비 포함",
    name: "안치 유가족 기본 안심 케어",
    frequency: "별도 정기 구독이나 추가 결제를 권하지 않습니다",
    annualPrice: "추가 0원 (기본 포함)",
    featured: true,
    features: [
      "연 2회(한식·추석 전) 공원 전역 잔디·예초·배수 재단 일괄 기본 관리",
      "평장묘·봉안묘·수목장은 별도 벌초 대행 신청 불필요 (기본 관리 포함)",
      "온라인 추모관 · 생전 목소리/SNS 보관함 · 묘역 황동 QR 명패 무상 제공",
      "성묘 방문 시 ‘일영 다실 & 베이커리’ 가족 음료 상시 20% 우대 할인",
    ],
  },
  {
    id: "care-onetime-flower",
    tierLabel: "필요한 날 딱 1회 · 약정 없음",
    name: "원내 화원 생화 한 다발 대리 헌화",
    frequency: "독감 · 폭설 · 출장 · 해외 거주로 못 오시는 기일·명절 당일만",
    annualPrice: "1회 30,000원 (단건)",
    features: [
      "연간 구독 묶임 없이, 정말 못 오시는 날에만 꽃 한 다발 실비로 1회 신청",
      "공원 직영 화원의 신선한 계절 생화(국화·백합 등) 헌화 및 비석 물세정",
      "헌화 전·후 현장 사진 2매를 가족 카카오톡으로 당일 전송",
      "기일 아침 보관된 고인 안부 음성 링크 함께 발송",
    ],
  },
  {
    id: "care-onetime-table",
    tierLabel: "명절 간소화 · 매장묘 단건 실비",
    name: "약식 다과 헌상 · 개별 매장묘 벌초",
    frequency: "원하시는 명절 · 추석 전 1회 선택 신청",
    annualPrice: "1회 50,000원 ~ 80,000원",
    features: [
      "[약식 다과상 · 1회 5만원] 제철 과일·다과·차 한 잔 정갈히 준비 (상차림 부담 해소)",
      "[전통 매장묘 벌초 · 1회 8만원~] 봉분이 있는 매장묘만 추석 전 필요 시 단건 신청",
      "작업 및 참배 전·후 촬영 사진 카카오톡 발송",
      "불필요한 연간 패키지나 상조·고액 부가상품 권유 일절 없음",
    ],
  },
];

export const FOUNDATION_HISTORY = [
  {
    year: "1971",
    title: "재단법인 신세계공원 설립 허가 및 개원",
    desc: "경기도 양주시 장흥면 금계포란형 정남향 대지에 비영리 재단법인 직영 공원묘원 개원",
  },
  {
    year: "1995",
    title: "전 묘역 내부 순환 포장도로 및 심층 배수망 완비",
    desc: "어르신과 가족 차량이 묘역 바로 앞까지 안전하게 진입하는 무장애 도로망 및 자연석 축대 구축",
  },
  {
    year: "2012",
    title: "모던 잔디 평장원 · 자연환기 가족 봉안묘 · 수목형 자연장 확대",
    desc: "매장 중심에서 가족 단위 평장·봉안·친환경 수목장으로 현대적 장묘 포트폴리오 고도화",
  },
  {
    year: "2026",
    title: "장흥 솔숲 베이커리 다실 & 무상 음성·SNS 기억 아카이브 출범",
    desc: "유가족 추가 부담을 없앤 기본 관리비 멤버십(다실 20% 우대·무상 온라인 추모관) 및 3만원 실비 단건 헌화 도입",
  },
];

export const PRACTICAL_GUIDES = [
  {
    id: "docs",
    tabLabel: "안치 계약 및 구비서류",
    title: "신규 안치 및 사전 분양 시 준비 서류",
    items: [
      {
        head: "화장 후 안치 시 (평장묘 · 봉안묘 · 수목장)",
        body: "화장증명서 원본 1부, 계약자 신분증, 가족관계증명서 1부 (사전 분양 계약 시에는 계약자 신분증만으로 위치 선점 및 계약이 가능합니다).",
      },
      {
        head: "전통 매장묘 안치 시",
        body: "사망진단서(또는 사체검안서) 원본 1부, 계약자 신분증, 가족관계증명서 1부.",
      },
      {
        head: "장사법상 설치·사용기간 및 관리비 안내",
        body: "분양·시설 사용료 외 규격별 관리비(정기 갱신)와 각자비·안장비가 투명한 신고 기준표(장사법 제24조)에 따라 부과됩니다. 매장묘는 장사법 제19조에 따라 기본 30년(1회 연장 시 최장 60년) 설치기간이 적용되며, 봉안묘·자연장지는 재단 사용계약 및 관리규약에 따라 장기 사용·관리됩니다.",
      },
    ],
  },
  {
    id: "relocation",
    tabLabel: "지방 선산 개장 · 이장 절차",
    title: "흩어진 조상님 묘소를 한곳으로 모시는 원스톱 이장 지원",
    items: [
      {
        head: "1단계 · 기존 묘지 관할 시·군·읍·면 개장신고필증 발급",
        body: "기존 묘소 사진(원경·근경)과 제적등본/가족관계증명서를 통한 개장 신고 행정 절차를 55년 경력 전담팀이 상세히 대행·안내해 드립니다.",
      },
      {
        head: "2단계 · 길일(吉日) 선정 및 현장 유골 수습 · 전용 화장",
        body: "가족이 희망하시는 일자에 맞춰 정중하게 개장 예식을 진행하고 유골 수습 후 인근 화장장 개장유골 화장을 동행합니다.",
      },
      {
        head: "3단계 · 신세계공원 가족 평장원 · 봉안원 합동 안치",
        body: "4위·6위·8위·12위 이상 가족 묘역에 세대별로 단정히 모시며, 가문 연대기 비문 각인과 가족 공유 온라인 추모관을 함께 개설합니다.",
      },
    ],
  },
  {
    id: "religion",
    tabLabel: "종교별 예식 · 비문 맞춤",
    title: "기독교 · 천주교 · 불교 · 무교 가문별 맞춤 의전",
    items: [
      {
        head: "종교별 상징 문양 및 추모 성구·경전 각인",
        body: "십자가·성경 구절(기독교), 세례명·기도문(천주교), 연화문·법명(불교), 생전 좌우명·시구(일반 가문) 등 표준 시안과 맞춤 서체를 제공합니다.",
      },
      {
        head: "성묘 당일 제례실 · 추모 다실 및 상차림 연계",
        body: "번거로운 명절·기일 준비를 덜어드리는 정갈한 생화 헌화와 전통/현대식 다과·제례 공간 예약을 지원합니다.",
      },
    ],
  },
];

export const PLACEMENT_STEPS = [
  {
    step: "01",
    title: "전화 또는 온라인 답사 예약",
    desc: "대표전화(1544-4554)나 홈페이지 예약란을 통해 가족 규모와 희망하시는 안치 형태를 편하게 남겨주시면 일정을 안내해 드립니다.",
  },
  {
    step: "02",
    title: "현장 동행 답사 및 위치 선정",
    desc: "공원 내부 순환도로를 따라 이동하며 각 구역의 정남향 일조량, 산세 조망, 차량 접근성을 직접 살펴보고 자리를 고릅니다.",
  },
  {
    step: "03",
    title: "재단법인 정식 계약 및 비문 준비",
    desc: "55년 전통 비영리 재단법인과의 정식 분양·사용 계약 체결 후 비문 시안과 QR 명패, 디지털 추모관 개설을 준비합니다.",
  },
  {
    step: "04",
    title: "안치 의전 및 부담 없는 사계절 방문",
    desc: "추가 구독료 없이 기본 관리비만으로 조경 관리·음성/SNS 추모관·일영 다실 20% 할인이 제공되며, 못 오시는 날에만 3만원 실비 단건 헌화를 이용하실 수 있습니다.",
  },
];

export const FAQ_ITEMS = [
  {
    q: "장사법상 묘지의 설치·사용 기간은 어떻게 되나요? 영구 사용이 가능한가요?",
    a: "「장사 등에 관한 법률」 제19조에 따라 시신을 매장하는 일반 분묘(매장묘)는 법정 기본 설치기간이 30년이며, 1회 연장(30년)을 신청하여 최장 60년까지 설치할 수 있습니다(만료 후 화장·봉안·자연장 전환 가능). 반면 화장한 유골을 모시는 봉안묘(납골묘)와 자연장지(평장·수목형)는 장사법 제19조의 분묘 설치기간 제한이 직접 적용되지 않는 시설로, 재단법인과의 사용계약 약관 및 정기 관리비 납부·갱신 규정에 따라 대를 이어 안정적으로 연장 사용하실 수 있습니다.",
  },
  {
    q: "고인의 목소리 복원 아카이브는 어느 정도의 음성 파일이 필요한가요?",
    a: "생전 통화 녹음, 가족 동영상에서 추출한 음성, 음성 메시지 등 잡음이 적은 30초~3분 분량의 파일(mp3, wav, m4a)만 있으면 고유한 음색과 억양을 복원할 수 있습니다. 오직 직계 유가족의 명시적 동의 하에만 개설되며, 명절·생일·기일 등 가족이 찾아오는 시기에 맞춘 따뜻한 안부 음성으로 들려드립니다.",
  },
  {
    q: "고인이 생전에 운영하시던 유튜브나 인스타그램, 블로그도 보존할 수 있나요?",
    a: "네, 방치되거나 계정이 삭제되어 소중한 기록이 사라지지 않도록 추모관 내 ‘생전 디지털 발자취’ 공간에 유튜브 영상 플레이어와 인스타그램·블로그·페이스북 게시글 및 채널 링크를 정리해 영구 보존합니다. 가족과 지인들이 언제든 찾아와 생전 모습을 보고 편지를 남길 수 있습니다.",
  },
  {
    q: "서울이나 일산에서 방문할 때 소요 시간과 대중교통편은 어떠한가요?",
    a: "서울 은평구(구파발)·고양·일산에서 차량으로 약 20~30분 거리입니다. 수도권제1순환고속도로 송추 IC에서 약 5분(3.1km), 통일로 IC에서 약 10분(7.9km)이며, 버스는 703번(빈정동 하차), 360번·3700번(장흥 하차)을 이용하실 수 있습니다.",
  },
  {
    q: "어르신이나 거동이 불편한 가족도 묘역까지 이동하기 편한가요?",
    a: "공원 전 구역에 내부 순환 포장도로가 연결되어 있어 묘역 아주 가까운 곳까지 자차로 바로 진입하실 수 있습니다. 특히 테라 잔디 평장원과 적송 수목장은 계단을 최소화한 평지 동선으로 조성되어 있습니다.",
  },
  {
    q: "지방 선산에 모신 조상님들을 한곳으로 개장·이장할 수 있나요?",
    a: "개장 신고 행정 절차부터 유골 수습, 화장, 가족 평장묘·봉안묘(4위~24위) 합동 안치까지 55년 경력의 전담 팀이 전 과정을 세심하게 도와드립니다.",
  },
];
