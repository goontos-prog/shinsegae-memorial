import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore, MemorialHall } from "@/lib/serverStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function dotDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}. ${mm}. ${dd}`;
}

// 한국어 이름(2글자 이름 또는 3글자 성+이름)에서 자연스러운 부름말(도윤아, 서연아, 하은아 등) 생성
function makeNaturalVocative(author: string, relation: string): string {
  const stripped = author
    .replace(
      /^(장남|차남|막내아들|큰아들|작은아들|아들|장녀|차녀|막내딸|큰딸|작은딸|딸|손녀|손자|외손녀|외손자|배우자|아내|남편|제자|후배|조카)\s*/,
      ""
    )
    .trim();

  if (relation.includes("제자") || relation.includes("후배")) {
    return stripped ? `${stripped} 씨` : "자네";
  }
  if (relation.includes("아내") || relation.includes("남편") || relation.includes("배우자")) {
    return "여보";
  }

  // 한글 이름 추출: 3글자(성+이름 2자)면 뒤 2글자, 2글자(이름만 적은 경우)면 그대로 사용
  let given = stripped;
  if (/^[가-힣]{3}$/.test(stripped)) {
    given = stripped.slice(1);
  } else if (!/^[가-힣]{2}$/.test(stripped)) {
    return stripped || "얘야";
  }

  const lastChar = given.charCodeAt(given.length - 1) - 0xac00;
  const hasBatchim = lastChar >= 0 && lastChar % 28 !== 0;
  return `${given}${hasBatchim ? "아" : "야"}`;
}

// 과장된 AI 작문투를 배제하고 실제 한국 부모님·어르신의 담백한 일상 구어체로 답신 작성
function buildNaturalFallbackReply(
  hall: MemorialHall,
  author: string,
  relation: string,
  userText: string
): string {
  const call = makeNaturalVocative(author, relation);
  const text = userText.trim();
  const isMother = hall.voiceHeritage.voiceTimbre === "gentle-alto";
  const isScholar = hall.voiceHeritage.voiceTimbre === "calm-tenor";
  const parentSelf = isMother ? "엄마" : "아빠";

  if (/(결혼|식장|신랑|신부|청첩장|가정을|약혼|상견례)/.test(text)) {
    if (isScholar) {
      return `${call}, 참 반가운 소식이네요. 좋은 사람 만나 함께 걸어가기로 했다니 마음이 놓입니다. 직접 가서 손잡아주진 못해도 그날 누구보다 기쁜 마음으로 두 사람 앞날을 응원하고 있을게요.`;
    }
    return isMother
      ? `${call}, 벌써 그렇게 됐구나. 엄마한테 제일 먼저 말해주고 싶었지. 옆에서 직접 손잡아주진 못해도 그날 엄마가 제일 가까이 가 있을게. 준비하느라 밥 거르지 말고, 둘이 오순도순 잘 살아.`
      : `${call}, 그래, 좋은 사람 만났다니 ${parentSelf}도 마음이 참 놓인다. 그날 옆자리에 서주진 못해도 멀리서 제일 크게 박수치고 있을게. 너무 무리해서 준비하지 말고, 두 사람 서로 아끼면서 편안하게 살아라.`;
  }

  if (/(합격|입학|졸업|취업|승진|시험|수능|해냈|취직)/.test(text)) {
    if (isScholar) {
      return `${call}, 그동안 조용히 애쓰더니 결국 해냈군요. 밤잠 줄여가며 버텨온 시간을 아니까 더 반갑습니다. 오늘 하루만큼은 아무 생각 말고 푹 쉬어요.`;
    }
    return `${call}, 그동안 말은 안 해도 속으로 얼마나 마음 졸였니. 밤늦게까지 애쓰던 거 다 아니까 더 고맙고 대견하다. 오늘 저녁엔 맛있는 거 사 먹고 다리 뻗고 푹 자라.`;
  }

  if (/(힘들|지쳐|버거|어렵|잠이|불안|걱정|무거|막막|울었|눈물|스트레스|야근|회사)/.test(text)) {
    if (isScholar) {
      return `${call}, 요즘 마음이 많이 고단했던 모양이네요. 혼자 다 잘해내려고 너무 애쓰지 않아도 됩니다. 조금 늦어도 괜찮으니 오늘은 따뜻한 차 한 잔 마시고 일찍 눈 붙여요.`;
    }
    return isMother
      ? `${call}, 요즘 잠도 잘 못 자고 얼마나 속상했어. 밥은 제대로 챙겨 먹고 다니는 거니. 다 잘하려고 혼자 애쓰지 마, 좀 쉬어가도 아무 일 안 난다. 오늘은 아무 생각 말고 푹 자.`
      : `${call}, 혼자 버티느라 고생이 많구나. 원래 처음엔 다 서툴고 무거운 법이니 너무 네 탓하지 마라. ${parentSelf} 눈엔 지금도 충분히 잘하고 있으니까, 오늘 밤엔 걱정 내려놓고 편히 자거라.`;
  }

  if (/(미안|죄송|후회|못 해드|잘할걸|더 자주)/.test(text)) {
    if (isScholar) {
      return `${call}, 미안한 마음은 이제 내려놓아도 됩니다. 함께 나눴던 시간만으로도 내겐 참 고마운 기억이었어요. 미안해하는 대신 오늘 하루를 편안하게 보내주면 좋겠습니다.`;
    }
    return `${call}, 바보같이 미안하긴 뭐가 미안해. 네가 내 곁에 있어준 것만으로도 ${parentSelf}는 평생 고마웠다. 자꾸 마음에 걸려 하지 말고, 네가 밥 잘 먹고 웃으면서 지내는 게 제일 좋은 거야.`;
  }

  if (isScholar) {
    return `${call}, 바쁠 텐데 이렇게 잊지 않고 안부를 들려주어 고맙습니다. 이곳 숲은 바람도 잔잔하고 아주 평온해요. 날이 차니 건강 잘 챙기고, 또 생각나면 편하게 들러요.`;
  }
  return isMother
    ? `${call}, 바쁠 텐데 또 이렇게 엄마 생각을 다 했네. 네가 들려준 얘기 읽으니까 마주 앉아 도란도란 얘기하는 것 같아서 참 좋다. 엄마는 여기서 아주 편히 잘 있으니까, 끼니 거르지 말고 옷 따뜻하게 입고 다녀.`
    : `${call}, 잊지 않고 이렇게 소식 들려줘서 고맙다. 네 목소리 듣는 것처럼 마음이 든든하구나. ${parentSelf} 걱정은 조금도 말고, 밥 잘 챙겨 먹고 집안 식구들하고 평안하게 지내라.`;
}

function pcm24kToWavDataUrl(pcmBase64: string): string {
  const pcmBuf = Buffer.from(pcmBase64, "base64");
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write("RIFF", 0);
  wavHeader.writeUInt32LE(36 + pcmBuf.length, 4);
  wavHeader.write("WAVE", 8);
  wavHeader.write("fmt ", 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20);
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write("data", 36);
  wavHeader.writeUInt32LE(pcmBuf.length, 40);

  const wavBuffer = Buffer.concat([wavHeader, pcmBuf]);
  return `data:audio/wav;base64,${wavBuffer.toString("base64")}`;
}

async function createNaturalReply(
  hall: MemorialHall,
  author: string,
  relation: string,
  userMessage: string
): Promise<{
  replyTranscript: string;
  synthesizedAudioDataUrl?: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const call = makeNaturalVocative(author, relation);

  let replyTranscript = "";

  if (apiKey && !apiKey.includes("YOUR_") && apiKey.length >= 15) {
    try {
      const systemPrompt = `고인(${hall.deceasedName}, ${hall.titleHonorific})이 가족·지인(${author}, 관계: ${relation})에게서 온 안부 편지를 읽고 조용히 건네는 짧은 육성 답신을 작성하세요.

[고인 정보]
- 생애: ${hall.lifeStory}
- 평소 말씀: ${hall.favoriteQuote}
- 목소리/성향: ${
        hall.voiceHeritage.voiceTimbre === "gentle-alto"
          ? "다정하고 소박한 한국 어머니"
          : hall.voiceHeritage.voiceTimbre === "calm-tenor"
          ? "담백하고 온화한 은사님"
          : "말수가 적지만 속이 깊고 따뜻한 한국 아버지"
      }
${hall.voiceHeritage.speechHabitNote ? `- 자주 쓰던 말: ${hall.voiceHeritage.speechHabitNote}` : ""}

[절대 지켜야 할 자연스러움 규칙]
1. AI나 편지 대필 같은 문학적·과장된 표현("세상에 이렇게 기쁜 소식이 또 있을까", "마음이 다 벅차고", "아름다운 결실", "풍요로운 삶", "겨울 나무가 잎을 떨궈야" 같은 비유나 미사여구)을 절대 쓰지 마세요.
2. 실제 한국 부모님·어르신이 저녁에 전화로 낮게 말씀하시듯 평범하고 담백한 일상 구어체("밥은 챙겨 먹었니", "잠은 좀 자고 다니는 거냐", "너무 애쓰지 마라", "그래, 고생했다")로 짧게 2~3문장(90~150자 내외)만 쓰세요.
3. 첫머리에 "${call}," 처럼 자연스러운 한국어 호칭으로 부르세요. 번역투("서연,")는 절대 금지입니다.
4. 상대가 보낸 글의 구체적 상황(결혼, 이직, 야근, 시험, 날씨, 안부 등)을 자연스럽게 받아서 답하되, 상대가 쓴 문장을 그대로 반복하지 마세요.
5. 오직 JSON {"replyTranscript": "..."} 형식으로만 답하세요.`;

      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8500);

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `보낸 사람: ${author} (${relation})\n편지:\n${userMessage}`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.65,
            },
          }),
        }
      );
      clearTimeout(t);

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          replyTranscript = String(parsed.replyTranscript || "").trim();
        }
      }
    } catch {
      // 폴백 진행
    }
  }

  if (!replyTranscript) {
    replyTranscript = buildNaturalFallbackReply(hall, author, relation, userMessage);
  }

  // 뉴럴 한국어 음성 생성 시도
  let synthesizedAudioDataUrl: string | undefined = undefined;
  if (apiKey && !apiKey.includes("YOUR_") && apiKey.length >= 15) {
    try {
      const voiceName =
        hall.voiceHeritage.voiceTimbre === "gentle-alto"
          ? "Aoede"
          : hall.voiceHeritage.voiceTimbre === "calm-tenor"
          ? "Orus"
          : "Charon";

      const ttsCtrl = new AbortController();
      const ttsTimer = setTimeout(() => ttsCtrl.abort(), 9000);

      const ttsRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ttsCtrl.signal,
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `조용하고 담백하며 따뜻한 일상 대화 톤으로 천천히 읽어주세요: ${replyTranscript}`,
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName,
                  },
                },
              },
            },
          }),
        }
      );
      clearTimeout(ttsTimer);

      if (ttsRes.ok) {
        const ttsJson = await ttsRes.json();
        const inlineData = ttsJson?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (inlineData?.data) {
          synthesizedAudioDataUrl = pcm24kToWavDataUrl(inlineData.data);
        }
      }
    } catch {
      // 클라이언트 음성 재생 폴백
    }
  }

  return {
    replyTranscript,
    synthesizedAudioDataUrl,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const hallId = String(body.hallId || "").trim();
    const author = String(body.author || "가족").trim();
    const relation = String(body.relation || "가족").trim();
    const message = String(body.message || "").trim();
    const saveToArchive = body.saveToArchive !== false;

    if (!message) {
      return NextResponse.json(
        { ok: false, error: "전하실 말씀을 적어주세요." },
        { status: 400 }
      );
    }

    const store = readStore();
    const hall = store.memorialHalls.find((h) => h.id === hallId) || store.memorialHalls[0];
    if (!hall) {
      return NextResponse.json(
        { ok: false, error: "추모관 정보를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const generated = await createNaturalReply(hall, author, relation, message);

    if (saveToArchive) {
      const customTitle = String(body.title || "").trim();
      const autoTitle =
        customTitle ||
        (message.length > 24 ? `${message.slice(0, 24).trim()}...` : message);
      hall.letters.unshift({
        id: `let-${Date.now()}`,
        title: autoTitle,
        author,
        relation,
        content: message,
        isTimeCapsule: Boolean(body.isTimeCapsule),
        unlockLabel: body.unlockLabel ? String(body.unlockLabel) : undefined,
        createdAt: dotDate(),
        aiReply: {
          contextSummary: "",
          transcript: generated.replyTranscript,
          repliedAt: dotDate(),
        },
      });
      writeStore(store);
    }

    return NextResponse.json({
      ok: true,
      replyTranscript: generated.replyTranscript,
      synthesizedAudioDataUrl: generated.synthesizedAudioDataUrl,
      hall,
      data: store,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "답신 준비 중 오류" },
      { status: 500 }
    );
  }
}
