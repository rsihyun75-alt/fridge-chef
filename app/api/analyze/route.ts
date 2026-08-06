import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Preferences = {
  mood?: string;
  flavor?: string;
  goal?: string;
};

type Ingredient = {
  name: string;
  amount: string;
  confidence: number;
};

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
    summary: `오늘은 ${mood}, ${flavor}, ${goal}에 어울리는 재료 조합을 골라봤어요. 실제 사진 분석을 연결하면 냉장고 속 재료에 맞춰 다시 추천해드려요.`,
    ingredients: [
      { name: "달걀", amount: "2개", confidence: 0.98 },
      { name: "감자", amount: "2개", confidence: 0.94 },
      { name: "양파", amount: "1/2개", confidence: 0.93 },
      { name: "당근", amount: "1/3개", confidence: 0.89 },
      { name: "대파", amount: "한 줌", confidence: 0.9 },
      { name: "간장", amount: "기본 양념", confidence: 0.76 },
    ],
    recipes: [
      {
        title: "포근한 감자 달걀 팬",
        tagline: "한 팬에 담아내는 노란 위로",
        timeMinutes: 15,
        difficulty: "쉬워요",
        matchReason: `${mood} 만들기 좋고, ${goal} 한 끼가 돼요.`,
        ingredients: ["감자", "달걀", "양파", "대파"],
        steps: [
          "감자와 양파를 얇게 썰어요.",
          "팬에 볶다가 달걀을 올려요.",
          "대파와 간장으로 마무리해요.",
        ],
        tags: ["15분", "원팬"],
      },
      {
        title: "대파 당근 볶음밥",
        tagline: "남은 채소가 만드는 고소한 한 그릇",
        timeMinutes: 18,
        difficulty: "보통이에요",
        matchReason: `${flavor} 맛을 살리면서 재료를 알뜰하게 써요.`,
        ingredients: ["당근", "대파", "달걀", "밥"],
        steps: [
          "채소를 잘게 썰어 볶아요.",
          "밥을 넣고 고슬고슬하게 섞어요.",
          "달걀과 간장으로 맛을 맞춰요.",
        ],
        tags: ["채소 듬뿍", "든든"],
      },
      {
        title: "감자 양파 맑은 수프",
        tagline: "천천히 끓여낸 따뜻한 시작",
        timeMinutes: 25,
        difficulty: "차분해요",
        matchReason: "오늘의 마음을 달래는 부드러운 메뉴예요.",
        ingredients: ["감자", "양파", "당근", "대파"],
        steps: [
          "채소를 큼직하게 썰어요.",
          "물을 붓고 부드러워질 때까지 끓여요.",
          "소금과 후추로 담백하게 마무리해요.",
        ],
        tags: ["따뜻하게", "비건 선택"],
      },
    ],
  };
};

function extractText(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const record = payload as Record<string, unknown>;
  if (typeof record.output_text === "string") return record.output_text;

  const output = Array.isArray(record.output) ? record.output : [];
  return output
    .flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const content = (item as Record<string, unknown>).content;
      return Array.isArray(content) ? content : [];
    })
    .map((item) => {
      if (!item || typeof item !== "object") return "";
      const value = item as Record<string, unknown>;
      return value.type === "output_text" && typeof value.text === "string"
        ? value.text
        : "";
    })
    .filter(Boolean)
    .join("\n");
}

function parseJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(cleaned);
}

function normalizeAnalysis(value: unknown): Omit<Analysis, "mode"> {
  if (!value || typeof value !== "object") {
    throw new Error("분석 결과 형식이 올바르지 않아요.");
  }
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
          title: String(recipe.title ?? "오늘의 한 끼"),
          tagline: String(recipe.tagline ?? "냉장고 재료로 만든 메뉴"),
          timeMinutes: Number(recipe.timeMinutes ?? 20),
          difficulty: String(recipe.difficulty ?? "보통이에요"),
          matchReason: String(
            recipe.matchReason ?? "오늘의 성향에 맞는 추천이에요.",
          ),
          ingredients: Array.isArray(recipe.ingredients)
            ? recipe.ingredients.map(String).slice(0, 8)
            : [],
          steps: Array.isArray(recipe.steps)
            ? recipe.steps.map(String).slice(0, 5)
            : [],
          tags: Array.isArray(recipe.tags)
            ? recipe.tags.map(String).slice(0, 4)
            : [],
        };
      })
    : [];

  if (!ingredients.length || !recipes.length) {
    throw new Error("사진에서 충분한 정보를 찾지 못했어요.");
  }

  return {
    summary: String(
      record.summary ?? "냉장고 속 재료를 바탕으로 메뉴를 골라봤어요.",
    ),
    ingredients,
    recipes,
  };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    const rawPreferences = formData.get("preferences");
    const preferences: Preferences =
      typeof rawPreferences === "string" ? JSON.parse(rawPreferences) : {};

    if (!image || typeof image !== "object" || !("arrayBuffer" in image)) {
      return NextResponse.json(
        { error: "분석할 냉장고 사진을 올려주세요." },
        { status: 400 },
      );
    }

    const file = image as File;
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "이미지 파일만 분석할 수 있어요." },
        { status: 400 },
      );
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "사진은 8MB 이하로 올려주세요." },
        { status: 400 },
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(fallbackAnalysis(preferences));
    }

    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    const imageDataUrl = `data:${file.type};base64,${base64}`;
    const model = process.env.OPENAI_VISION_MODEL || "gpt-4o-mini";
    const prompt = `당신은 한국어 냉장고 레시피 큐레이터입니다. 사진에 실제로 보이는 식재료만 추정하고, 확신하기 어려운 항목은 confidence를 낮춰 적으세요. 사용자의 오늘 성향은 ${JSON.stringify(preferences)}입니다. 인식한 재료로 만들 수 있는 현실적인 한국식 또는 퓨전 메뉴 3개를 추천하세요. 조미료와 밥처럼 흔히 구비하는 재료가 필요하면 ingredients에 표시하되, 사진에서 확인한 재료와 구분해 주세요. 음식 안전을 위해 사진에서 확인되지 않은 고기·알레르기 재료를 있다고 가정하지 마세요. 모든 문자열은 한국어로 작성하고, 설명 없이 JSON만 반환하세요.`;

    const openAIResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: prompt },
              { type: "input_image", image_url: imageDataUrl, detail: "low" },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "fridge_recipe_plan",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                summary: { type: "string" },
                ingredients: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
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
                    additionalProperties: false,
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
                    required: [
                      "title",
                      "tagline",
                      "timeMinutes",
                      "difficulty",
                      "matchReason",
                      "ingredients",
                      "steps",
                      "tags",
                    ],
                  },
                },
              },
              required: ["summary", "ingredients", "recipes"],
            },
          },
        },
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const payload = await openAIResponse.json();
    if (!openAIResponse.ok) {
      console.error("OpenAI image analysis failed", openAIResponse.status);
      return NextResponse.json(
        {
          error:
            "이미지 인식 API에 연결하지 못했어요. API 키와 모델 설정을 확인해주세요.",
        },
        { status: 502 },
      );
    }

    const text = extractText(payload);
    const normalized = normalizeAnalysis(parseJson(text));
    return NextResponse.json({ mode: "ai", ...normalized });
  } catch (error) {
    console.error("Fridge analysis failed", error);
    return NextResponse.json(
      { error: "사진을 분석하는 중 문제가 생겼어요. 잠시 후 다시 시도해주세요." },
      { status: 500 },
    );
  }
}
