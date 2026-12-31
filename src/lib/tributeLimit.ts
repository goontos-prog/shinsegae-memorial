// 고인별 · 헌화 항목별 1일 1회 헌화 관리 유틸리티 (클라이언트 영속 상태 + 서버 중복 방지 토큰)

export type TributeKey = "lily" | "chrysanthemum" | "lavender" | "candle";

const VISITOR_KEY = "shinsegae_visitor_id";
const STORAGE_PREFIX = "shinsegae_daily_tribute_";

export function getLocalTodayKey(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "anonymous-visitor";
  }
}

export function getTodayOfferedMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const todayKey = STORAGE_PREFIX + getLocalTodayKey();
    // 지난 날짜 키 자동 정리
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX) && k !== todayKey) {
        window.localStorage.removeItem(k);
      }
    }
    const raw = window.localStorage.getItem(todayKey);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function makeTributeRecordKey(hallId: string, tributeType: TributeKey): string {
  return `${hallId}:${tributeType}`;
}

export function markTributeOfferedToday(
  hallId: string,
  tributeType: TributeKey
): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const todayKey = STORAGE_PREFIX + getLocalTodayKey();
    const current = getTodayOfferedMap();
    current[makeTributeRecordKey(hallId, tributeType)] = true;
    window.localStorage.setItem(todayKey, JSON.stringify(current));
    return current;
  } catch {
    return {};
  }
}
