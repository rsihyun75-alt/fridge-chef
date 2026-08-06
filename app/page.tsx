"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, FormEvent } from "react";

type PreferenceKey = "mood" | "flavor" | "goal";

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

const preferenceGroups: Array<{
  key: PreferenceKey;
  label: string;
  hint: string;
  options: string[];
}> = [
  {
    key: "mood",
    label: "오늘의 기분",
    hint: "지금 나에게 맞는 결",
    options: ["빠르게", "차분하게", "새롭게"],
  },
  {
    key: "flavor",
    label: "맛의 방향",
    hint: "한 끼의 온도",
    options: ["담백하게", "살짝 매콤", "얼큰하게"],
  },
  {
    key: "goal",
    label: "오늘의 목표",
    hint: "무엇을 챙길까요?",
    options: ["가볍게", "든든하게", "단백질 챙기기"],
  },
];

const initialPreferences: Record<PreferenceKey, string> = {
  mood: "빠르게",
  flavor: "담백하게",
  goal: "든든하게",
};

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );
  const [preferences, setPreferences] =
    useState<Record<PreferenceKey, string>>(initialPreferences);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function selectFile(nextFile: File | null) {
    setError("");
    setAnalysis(null);

    if (!nextFile) return;
    if (!nextFile.type.startsWith("image/")) {
      setError("JPG, PNG, WEBP 이미지 파일만 올릴 수 있어요.");
      return;
    }
    if (nextFile.size > 8 * 1024 * 1024) {
      setError("사진은 8MB 이하로 올려주세요.");
      return;
    }
    setFile(nextFile);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files?.[0] ?? null);
  }

  async function handleAnalyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("먼저 냉장고 사진을 올려주세요.");
      return;
    }

    setIsAnalyzing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("preferences", JSON.stringify(preferences));

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as Analysis & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "분석 중 문제가 생겼어요.");
      }
      setAnalysis(data);
      window.setTimeout(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "잠시 후 다시 시도해주세요.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function updatePreference(key: PreferenceKey, value: string) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  return (
    <main className="page-shell">
      <nav className="site-nav" aria-label="주요 메뉴">
        <a className="brand" href="#top" aria-label="냉장고 한 끼 홈">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span>냉장고 한 끼</span>
        </a>
        <div className="nav-links">
          <a href="#how">이용 방법</a>
          <a href="#results">추천 결과</a>
          <span className="nav-status">
            <span className="status-dot" aria-hidden="true" /> 오늘도 낭비 없이
          </span>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" /> 냉장고 탐험 #03
          </p>
          <h1>
            오늘 뭐 먹지?
            <br />
            <em>냉장고에게 물어봐요.</em>
          </h1>
          <p className="hero-description">
            냉장고 속 재료를 한 장으로 보여주면, 지금의 기분과 취향까지 담아
            오늘 만들기 좋은 메뉴를 찾아드려요.
          </p>
          <div className="hero-note">
            <span className="note-icon" aria-hidden="true">
              ✦
            </span>
            <div>
              <strong>남은 재료가 가장 맛있는 힌트가 돼요</strong>
              <span>사진 한 장이면 충분해요. 선택은 가볍게.</span>
            </div>
          </div>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <div className="orbit-ring orbit-ring-one" />
          <div className="orbit-ring orbit-ring-two" />
          <span className="orbit-sticker sticker-one">🥕</span>
          <span className="orbit-sticker sticker-two">🥚</span>
          <span className="orbit-sticker sticker-three">🌿</span>
          <div className="orbit-card">
            <span className="orbit-card-label">today&apos;s tiny win</span>
            <strong>
              재료를<br />
              <em>다 쓰는 일</em>
            </strong>
            <span className="orbit-card-arrow">↗</span>
          </div>
        </div>
      </section>

      <section className="workspace" id="how">
        <div className="section-heading">
          <div>
            <p className="section-label">01 / 준비하기</p>
            <h2>냉장고와 오늘의 마음을 알려주세요.</h2>
          </div>
          <p className="section-caption">사진은 선명할수록 더 정확해요.</p>
        </div>

        <form className="input-grid" onSubmit={handleAnalyze}>
          <div className="upload-panel">
            <div className="panel-topline">
              <div>
                <span className="panel-number">A</span>
                <span className="panel-title">냉장고 사진</span>
              </div>
              <span className="required-badge">필수</span>
            </div>
            <div
              className={`dropzone ${isDragging ? "is-dragging" : ""} ${
                previewUrl ? "has-image" : ""
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                if (event.currentTarget === event.target) setIsDragging(false);
              }}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              aria-label="냉장고 사진 업로드"
            >
              {previewUrl ? (
                <>
                  <img src={previewUrl} alt="업로드한 냉장고 미리보기" />
                  <div className="image-overlay">
                    <span>사진 바꾸기</span>
                    <small>{file?.name}</small>
                  </div>
                </>
              ) : (
                <div className="dropzone-empty">
                  <div className="fridge-illustration" aria-hidden="true">
                    <span className="fridge-light" />
                    <span className="fridge-shelf shelf-top" />
                    <span className="fridge-shelf shelf-bottom" />
                    <span className="fridge-food food-one">●</span>
                    <span className="fridge-food food-two">●</span>
                    <span className="fridge-food food-three">●</span>
                  </div>
                  <strong>사진을 끌어다 놓거나</strong>
                  <span>카메라 롤에서 골라주세요</span>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    사진 선택하기 <span aria-hidden="true">↗</span>
                  </button>
                  <small>JPG · PNG · WEBP / 최대 8MB</small>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              className="visually-hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
            />
            <p className="panel-tip">
              <span aria-hidden="true">⌁</span> 문을 열고 안쪽이 잘 보이게 찍어주세요.
            </p>
          </div>

          <div className="preference-panel">
            <div className="panel-topline">
              <div>
                <span className="panel-number">B</span>
                <span className="panel-title">오늘의 성향</span>
              </div>
              <span className="optional-badge">선택</span>
            </div>
            <p className="preference-intro">
              같은 재료도 오늘의 나에 따라 달라지니까요.
            </p>
            <div className="preference-groups">
              {preferenceGroups.map((group) => (
                <fieldset className="preference-group" key={group.key}>
                  <legend>
                    <strong>{group.label}</strong>
                    <span>{group.hint}</span>
                  </legend>
                  <div className="choice-row">
                    {group.options.map((option) => (
                      <button
                        className={
                          preferences[group.key] === option
                            ? "choice-button active"
                            : "choice-button"
                        }
                        key={option}
                        type="button"
                        onClick={() => updatePreference(group.key, option)}
                      >
                        <span className="choice-check" aria-hidden="true">
                          {preferences[group.key] === option ? "✓" : ""}
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
            <div className="action-row">
              <button className="primary-button" type="submit" disabled={isAnalyzing}>
                {isAnalyzing ? "냉장고를 살펴보는 중..." : "내 냉장고 분석하기"}
                <span aria-hidden="true">↗</span>
              </button>
              <span className="privacy-note">
                <span aria-hidden="true">♧</span> 사진은 추천에만 사용돼요.
              </span>
            </div>
          </div>
        </form>

        {error ? (
          <p className="error-message" role="alert">
            <span aria-hidden="true">!</span> {error}
          </p>
        ) : null}
      </section>

      {analysis ? (
        <section className="results-section" id="results" aria-live="polite">
          <div className="result-heading">
            <div>
              <p className="section-label">02 / 오늘의 발견</p>
              <h2>이 재료들로 시작해볼까요?</h2>
            </div>
            <span className={`analysis-badge ${analysis.mode}`}>
              <span className="status-dot" aria-hidden="true" />
              {analysis.mode === "ai" ? "AI 분석 완료" : "데모 모드"}
            </span>
          </div>
          {analysis.mode === "demo" ? (
            <p className="demo-notice">
              아직 이미지 인식 API 키가 연결되지 않아 예시 결과를 보여드리고 있어요. {" "}
              <code>OPENAI_API_KEY</code>를 설정하면 업로드한 사진을 실제로 분석합니다.
            </p>
          ) : null}
          <p className="analysis-summary">{analysis.summary}</p>
          <div className="ingredient-board">
            <div className="ingredient-board-label">
              <span>냉장고에서 찾은 재료</span>
              <strong>{analysis.ingredients.length}가지</strong>
            </div>
            <div className="ingredient-list">
              {analysis.ingredients.map((ingredient) => (
                <span className="ingredient-chip" key={ingredient.name}>
                  <span className="ingredient-dot" aria-hidden="true" />
                  {ingredient.name}
                  {ingredient.amount ? <small>{ingredient.amount}</small> : null}
                </span>
              ))}
            </div>
          </div>

          <div className="recipe-heading">
            <div>
              <span className="recipe-heading-kicker">PERSONALIZED FOR YOU</span>
              <h3>오늘의 추천 레시피</h3>
            </div>
            <span className="recipe-count">{analysis.recipes.length} ideas</span>
          </div>
          <div className="recipe-grid">
            {analysis.recipes.map((recipe, index) => (
              <article
                className={`recipe-card recipe-card-${index + 1}`}
                key={recipe.title}
              >
                <div className="recipe-card-top">
                  <span className="recipe-index">0{index + 1}</span>
                  <div className="recipe-tags">
                    {recipe.tags.slice(0, 2).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
                <h4>{recipe.title}</h4>
                <p className="recipe-tagline">{recipe.tagline}</p>
                <p className="recipe-match">
                  <span aria-hidden="true">✦</span> {recipe.matchReason}
                </p>
                <div className="recipe-meta">
                  <span>◷ {recipe.timeMinutes}분</span>
                  <span>◌ {recipe.difficulty}</span>
                </div>
                <div className="recipe-details">
                  <div>
                    <span className="details-label">필요한 것</span>
                    <p>{recipe.ingredients.join(" · ")}</p>
                  </div>
                  <ol>
                    {recipe.steps.slice(0, 3).map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
          <button
            type="button"
            className="reset-button"
            onClick={() => {
              setFile(null);
              setAnalysis(null);
              setError("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            다른 냉장고로 다시 해보기 <span aria-hidden="true">↗</span>
          </button>
        </section>
      ) : (
        <section className="empty-results" id="results">
          <span className="empty-results-mark" aria-hidden="true">
            ✳
          </span>
          <div>
            <p className="section-label">02 / 다음 장면</p>
            <h2>
              사진을 올리면, 이곳에
              <br />
              오늘의 한 끼가 도착해요.
            </h2>
          </div>
          <span className="empty-results-note">위에서 사진을 올려보세요 ↗</span>
        </section>
      )}

      <footer className="site-footer">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span>냉장고 한 끼</span>
        </div>
        <p>남은 재료에 새로운 이름을 붙이는 작은 방법.</p>
        <span>© 2026 one-meal studio</span>
      </footer>
    </main>
  );
}
