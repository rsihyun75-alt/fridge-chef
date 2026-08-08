import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Preferences = { mood?: string; flavor?: string; goal?: string };
type Ingredient = { name: string; amount: string; confidence: number };
type Recipe = {
  title: string;
  tagline: string;
  timeMinutes: number;
  difficulty: string;
  matchReason: string;
  ingredients: string[];
  steps: string[];
  tags: string[];
};
type Analysis = {
  mode: "ai" | "demo";
  summary: string;
  ingredients: Ingredient[];
  recipes: Recipe[];
};

const fallbackAnalysis = (preferences: Preferences): Analysis => {
  const mood = preferences.mood ?? "빠르게";
  const flavor = preferences.flavor ?? "담백하게";
  const goal = preferences.goal ?? "든든하게";

  return {
    mode: "demo",
    summary: `${mood}, ${flavor}, ${goal}에 어울리는 냉장고 재료 조합을 골라봤어요. Gemini API 키를 연결하면 실제 사진 속 재료를 분석해 다시 추천해드려요.`,
    ingredients: [
      { name: "달걀", amount: "2개", confidence: 0.98 },
      { name: "감자", amount: "2개", confidence: 0.94 },
      { name: "양파", amount: "1/2개", confidence: 0.93 },
      { name: "대파", amount: "1/3대", confidence: 0.89 },
      { name: "두부", amount: "1모", confidence: 0.9 },
      { name: "간장", amount: "기본 양념", confidence: 0.76 },
    ],
    recipes: [
      {
        title: "감자 달걀 간장 볶음",
        tagline: "집에 있는 재료로 빠르게 완성하는 한 접시",
        timeMinutes: 15,
        difficulty: "쉬워요",
        matchReason: `${mood} 만들기 좋고 ${goal} 한 끼로 충분해요.`,
        ingredients: ["감자", "달걀", "양파", "간장"],
        steps: ["감자와 양파를 얇게 썰어요.", "팬에 볶다가 달걀을 넣어요.", "간장으로 간을 맞춰 마무리해요."],
        tags: ["15분", "간단해요"],
      },
      {
        title: "두부 대파 볶음밥",
        tagline: "담백한 재료가 고소하게 어우러지는 메뉴",
        timeMinutes: 18,
        difficulty: "보통이에요",
        matchReason: `${flavor} 맛을 살리면서 재료를 알뜰하게 쓸 수 있어요.`,
        ingredients: ["두부", "대파", "달걀", "밥"],
        steps: ["두부를 으깨 물기를 빼요.", "대파와 밥을 함께 볶아요.", "두부와 달걀을 넣고 고루 섞어요."],
        tags: ["채소 활용", "든든해요"],
      },
      {
        title: "감자 양파 맑은 수프",
        tagline: "차분한 저녁에 잘 어울리는 따뜻한 국물",
        timeMinutes: 25,
        difficulty: "차분해요",
        matchReason: "오늘의 마음을 부드럽게 달래주는 메뉴예요.",
        ingredients: ["감자", "양파", "두부", "간장"],
        steps: ["채소를 한입 크기로 썰어요.", "물을 붓고 감자가 익을 때까지 끓여요.", "두부와 간장으로 마무리해요."],
        tags: ["따뜻해요", "가벼운 선택"],
      },
    ],
  };
};

function parseJson(text: string): unknown {
  return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, ""));
}

function extractGeminiText(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const record = payload as Record<string, unknown>;
  if (typeof record.output_text === "string") return record.output_text;
  const candidates = Array.isArray(record.candidates) ? record.candidates : [];
  return candidates
    .flatMap((candidate) => {
      if (!candidate || typeof candidate !== "object") return [];
      const content = (candidate as Record<string, unknown>).content;
      if (!content || typeof content !== "object") return [];
      const parts = (content as Record<string, unknown>).parts;
      return Array.isArray(parts) ? parts : [];
    })
    .map((part) => {
      if (!part || typeof part !== "object") return "";
      const text = (part as Record<string, unknown>).text;
      return typeof text === "string" ? text : "";
    })
    .filter(Boolean)
    .join("\n");
}

function normalizeAnalysis(value: unknown): Omit<Analysis, "mode"> {
  if (!value || typeof value !== "object") throw new Error("응답 형식을 읽을 수 없어요.");
  const record = value as Record<string, unknown>;
  const ingredients = Array.isArray(record.ingredients)
    ? record.ingredients.slice(0, 12).map((item) => {
        const ingredient = item as Record<string, unknown>;
        return {
          name: String(ingredient.name ?? "재료"),
          amount: String(ingredient.amount ?? ""),
          confidence: Number(ingredient.confidence ?? 0.7),
        };
      })
    : [];
  const recipes = Array.isArray(record.recipes)
    ? record.recipes.slice(0, 4).map((item) => {
        const recipe = item as Record<string, unknown>;
        return {
          title: String(recipe.title ?? "오늘의 냉장고 메뉴"),
          tagline: String(recipe.tagline ?? "냉장고 재료로 만든 메뉴"),
          timeMinutes: Number(recipe.timeMinutes ?? 20),
          difficulty: String(recipe.difficulty ?? "보통이에요"),
          matchReason: String(recipe.matchReason ?? "지금 가진 재료에 잘 맞아요."),
          ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients.map(String).slice(0, 8) : [],
          steps: Array.isArray(recipe.steps) ? recipe.steps.map(String).slice(0, 5) : [],
          tags: Array.isArray(recipe.tags) ? recipe.tags.map(String).slice(0, 4) : [],
        };
      })
    : [];

  if (!ingredients.length || !recipes.length) throw new Error("사진에서 충분한 정보를 찾지 못했어요.");
  return {
    summary: String(record.summary ?? "냉장고 재료에 맞는 메뉴를 골라봤어요."),
    ingredients,
    recipes,
  };
}

const responseSchema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          amount: { type: "string" },
          confidence: { type: "number" },
        },
        required: ["name", "amount", "confidence"],
      },
    },
    recipes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          tagline: { type: "string" },
          timeMinutes: { type: "number" },
          difficulty: { type: "string" },
          matchReason: { type: "string" },
          ingredients: { type: "array", items: { type: "string" } },
          steps: { type: "array", items: { type: "string" } },
          tags: { type: "array", items: { type: "string" } },
        },
        required: ["title", "tagline", "timeMinutes", "difficulty", "matchReason", "ingredients", "steps", "tags"],
      },
    },
  },
  required: ["summary", "ingredients", "recipes"],
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    const rawPreferences = formData.get("preferences");
    const preferences: Preferences = typeof rawPreferences === "string" ? JSON.parse(rawPreferences) : {};

    if (!image || typeof image !== "object" || !("arrayBuffer" in image)) {
      return NextResponse.json({ error: "냉장고 사진을 올려주세요." }, { status: 400 });
    }
    const file = image as File;
    if (!file.type.startsWith("image/")) return NextResponse.json({ error: "이미지 파일만 분석할 수 있어요." }, { status: 400 });
    if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "사진은 8MB 이하로 올려주세요." }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json(fallbackAnalysis(preferences));

    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const model =
      process.env.GEMINI_VISION_MODEL || "gemini-3.5-flash-lite";
    const prompt = `당신은 한국 냉장고 식재료 분석 요리 도우미입니다. 사진에서 실제로 보이는 식재료만 추정하고 확실하지 않은 항목은 confidence를 낮게 주세요. 사용자의 오늘 성향은 ${JSON.stringify(preferences)}입니다. 확인한 재료로 만들 수 있는 현실적인 한국식 메뉴 3개를 추천하세요. 사진에서 확인하지 못한 고기나 해산물은 있다고 가정하지 마세요. 모든 문자열은 자연스러운 한국어로 작성하고 JSON만 반환하세요.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: file.type, data: base64 } },
          ],
        }],
        generationConfig: {
          responseFormat: {
            text: {
              mimeType: "application/json",
              schema: responseSchema,
            },
          },
        },
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const responseText = await response.text();
    let payload: unknown = {};
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = {};
    }
    if (!response.ok) {
      console.error(
        "Gemini image analysis failed",
        response.status,
        responseText.slice(0, 500),
      );
      return NextResponse.json({ error: "Gemini 이미지 인식에 실패했어요. API 키와 모델 설정을 확인해주세요." }, { status: 502 });
    }
    const normalized = normalizeAnalysis(parseJson(extractGeminiText(payload)));
    return NextResponse.json({ mode: "ai", ...normalized });
  } catch (error) {
    console.error("Fridge analysis failed", error);
    return NextResponse.json({ error: "사진을 분석하는 중 문제가 생겼어요. 잠시 후 다시 시도해주세요." }, { status: 500 });
  }
}
