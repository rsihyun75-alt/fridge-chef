# 냉장고 한 끼

냉장고 사진과 오늘의 성향을 바탕으로 만들 수 있는 메뉴를 추천하는 Next.js 풀스택 과제 프로젝트입니다.

## 시작하기

1. Google AI Studio에서 Gemini API 키를 만든 뒤 `.env.example`을 복사해 `.env.local`을 만들고 `GEMINI_API_KEY`를 입력합니다.
2. `pnpm install` 또는 `npm install`로 의존성을 설치합니다.
3. `pnpm dev` 또는 `npm run dev`로 개발 서버를 실행합니다.

API 키가 없는 상태에서도 화면 흐름을 확인할 수 있도록 데모 모드가 제공됩니다. 이 모드에서는 실제 사진을 인식하지 않고 예시 재료와 레시피를 보여줍니다.

## 기능

- 카메라/파일 선택/드래그 앤 드롭을 통한 냉장고 사진 업로드
- 서버 라우트에서 Gemini API의 이미지 입력으로 식재료 인식
- 오늘의 기분, 맛의 방향, 식사 목표를 반영한 맞춤 레시피 추천
- API 키 미설정 시 명확한 데모 모드 안내

## Gemini 키를 Vercel에 넣기

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 API 키를 만듭니다.
2. Vercel 프로젝트의 `Settings → Environment Variables`로 이동합니다.
3. 이름에 `GEMINI_API_KEY`, 값에 발급받은 키를 입력하고 `Production`을 선택합니다.
4. 저장한 뒤 새 Production 배포를 실행합니다.

키는 비밀번호처럼 취급하고 GitHub나 브라우저 코드에 넣지 않습니다.
