import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type ChatGPTUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
};

const USER_ID_HEADER = "oai-authenticated-user-id";
const USER_EMAIL_HEADER = "oai-authenticated-user-email";
const USER_FULL_NAME_HEADER = "oai-authenticated-user-full-name";
const USER_FULL_NAME_ENCODING_HEADER =
  "oai-authenticated-user-full-name-encoding";
const PERCENT_ENCODED_UTF8 = "percent-encoded-utf-8";
const SIGN_IN_PATH = "/signin-with-chatgpt";
const SIGN_OUT_PATH = "/signout-with-chatgpt";
const CALLBACK_PATH = "/callback";

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  const requestHeaders = await headers();
  const userId = requestHeaders.get(USER_ID_HEADER);
  const email = requestHeaders.get(USER_EMAIL_HEADER);
  if (!userId || !email) return null;

  const encodedFullName = requestHeaders.get(USER_FULL_NAME_HEADER);
  const fullName =
    encodedFullName &&
    requestHeaders.get(USER_FULL_NAME_ENCODING_HEADER) === PERCENT_ENCODED_UTF8
      ? safeDecodeURIComponent(encodedFullName)
      : null;

  return {
    userId,
    displayName: fullName ?? email,
    email,
    fullName,
  };
}

export async function requireChatGPTUser(
  returnTo: string,
): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (user) return user;

  redirect(chatGPTSignInPath(returnTo));
}

export function chatGPTSignInPath(returnTo: string): string {
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_IN_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

export function chatGPTSignOutPath(returnTo = "/"): string {
  const safeReturnTo = safeRelatu�M6����k�w��}"fridge-illustration" aria-hidden="true">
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
