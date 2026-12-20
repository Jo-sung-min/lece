# LUCE

[루체 홈페이지](https://www.lucelab.co.kr)는 Android 게임과 웹 서비스, 고객지원, 개인정보처리방침을 연결합니다. 홈의 게임 표지는 버튼, 좌우 방향키, 터치로 전환합니다. 앱 소개에서는 실제 플레이 화면을 확대할 수 있습니다.

Next.js App Router, React, TypeScript, CSS로 제작했습니다. 페이지는 빌드 시 정적 파일로 생성되며 별도 서버, 데이터베이스, API 키, 환경 변수 없이 배포할 수 있습니다.

## 로컬 실행

Node.js와 npm을 설치한 뒤 프로젝트 폴더에서 실행합니다.

```bash
npm ci
npm run dev
```

브라우저에서 [http://127.0.0.1:3000](http://127.0.0.1:3000)을 엽니다.

## 배포 전 확인

```bash
npm run typecheck
npm run build
```

`next.config.ts`의 `output: "export"` 설정에 따라 배포 파일이 `out/`에 생성됩니다. 정적 배포 결과는 `next start`가 아닌 정적 파일 서버로 확인해야 합니다.

## Vercel 배포

1. 이 프로젝트를 Git 저장소에 올립니다.
2. Vercel에서 **Add New → Project**를 선택하고 저장소를 연결합니다.
3. 프로젝트 루트를 이 폴더로 지정하고 Framework Preset을 **Next.js**로 설정합니다.
4. Build Command는 `npm run build`를 사용합니다. Output Directory는 Next.js 자동 설정을 유지합니다.
5. 환경 변수 추가 없이 **Deploy**를 선택합니다. 이후 연결한 브랜치에 변경 사항을 푸시하면 다시 배포됩니다.

`vercel.json`에 프레임워크와 빌드 명령이 지정되어 있습니다. 자체 도메인은 배포 후 Vercel 프로젝트의 Domains에서 연결할 수 있습니다. `out/`은 일반 정적 호스팅에서도 사용할 수 있습니다.

### 무료 플랜 안내

이 사이트는 실행 서버 없이 운영할 수 있도록 제작했지만, 무료 호스팅 자격은 서비스 정책에 따라 다릅니다. [Vercel Hobby 공식 안내](https://vercel.com/docs/plans/hobby)에 따르면 Hobby는 개인의 비상업적 용도로만 이용할 수 있습니다. 실제 사업과 브랜드를 홍보하는 LUCE 사이트는 상업적 이용에 해당할 수 있으므로 무료 Hobby 운영을 보장하지 않습니다. 사업용으로 공개하기 전 Vercel의 상업적 이용이 가능한 플랜과 약관을 확인하세요. 정책 확인일: 2026-10-23.

## 게임 출시 및 업데이트

1. `src/lib/apps.ts`의 `games`에 항목을 추가합니다. 배열 순서가 첫 화면과 게임 목록 순서입니다. 영문 소문자와 하이픈으로 고유한 `slug`를 정하고, 공개한 뒤에는 유지합니다.
2. `public/apps/<slug>/`에 WebP 형식의 `icon`(정사각형), `feature`(1024×500), `hero`(가로 2.35:1), `mobile`(세로 9:16), `1.webp`부터 순서대로 실제 화면을 넣습니다. 표지 글자가 들어가는 가로 왼쪽과 세로 상단을 비워 둡니다. `screens`의 설명과 파일 순서를 맞추고 가로 게임은 `landscape: true`로 지정합니다.
3. `src/lib/policies.ts`에 같은 `slug`로 앱 이름, 패키지, 버전, 시행일과 실제 처리 범위를 작성합니다. 삭제 안내의 `id`가 게임의 `deleteAnchor`와 일치하는지 확인합니다. 광고나 결제 도입 시 앱 내 방침도 함께 변경합니다. 기존 좀비랜덤디팬스는 고정 경로와 계정 삭제 앵커를 유지합니다.
4. 빌드하면 `/apps/<slug>`, `/<slug>/privacy`, 홈, 지원 목록과 사이트맵에 반영됩니다. 공개 전에 모바일·PC에서 상세 화면, 방침, 삭제 링크와 문의처를 확인합니다. 심사 중에는 `store` 필드를 생략하고 Play에 공개한 뒤 실제 URL을 지정합니다.

| 게임 | 소개 | 개인정보처리방침 |
| --- | --- | --- |
| 멍줍 | [/apps/mungjup](https://www.lucelab.co.kr/apps/mungjup) | [/mungjup/privacy](https://www.lucelab.co.kr/mungjup/privacy) |
| 좀비랜덤디팬스 | [/apps/zombie-random-defense](https://www.lucelab.co.kr/apps/zombie-random-defense) | [/zombie-random-defense/privacy](https://www.lucelab.co.kr/zombie-random-defense/privacy) |
| 물떡만들기 : 달토끼 | [/apps/dalpong](https://www.lucelab.co.kr/apps/dalpong) | [/dalpong/privacy](https://www.lucelab.co.kr/dalpong/privacy) · [계정 삭제](https://www.lucelab.co.kr/dalpong/privacy#delete-account) |

## 콘텐츠 수정

| 수정할 내용                       | 위치                                 |
| --------------------------------- | ------------------------------------ |
| 브랜드 이름, 설명, 사이트 링크    | `src/lib/brands.ts`                  |
| 각 사이트의 실제 캡처 이미지     | `public/sites/`                     |
| 첫 화면, 사업 소개, 섹션 구성     | `src/components/company-landing.tsx` |
| 게임 전환, 확대 보기, 웹 서비스 | `src/components/spotlight.tsx`, `gallery.tsx`, `scroll-experience.tsx` |
| 사업자 정보와 공식 연락처         | `src/lib/business.ts`                |
| 사업자 정보 푸터                  | `src/components/business-footer.tsx` |
| 색상, 글꼴, 반응형 레이아웃, 모션 | `src/app/globals.css`                |
| 검색 결과·공유 제목 및 설명       | `src/app/layout.tsx`                 |
| 브라우저 탭 아이콘                | `public/favicon.svg`                 |
| 정적 내보내기 설정                | `next.config.ts`                     |

한글 서체는 Pretendard Variable 1.3.9를 자체 호스팅합니다. 배포 파일에는 SIL OFL 1.1 사용 조건(`public/fonts/LICENSE.txt`)을 함께 포함합니다. 동작 줄이기 설정이 켜지면 장면 전환 효과와 꽃잎을 끕니다.

사업자 정보는 2026-11-15 FATELL 공식 푸터 및 제공된 사업자등록증과 대조했습니다. 사업자등록증 이미지나 생년월일은 웹사이트에 포함하지 않습니다.

## 연결된 브랜드

- [FATELL](https://fatell.co.kr)
- [BUCHU](https://buchu.co.kr)
- [HWARYEOK](https://www.hwaryeok.co.kr)
- [SOROW](https://sorow.co.kr)

## 화면 캡처

2026-10-24에 각 사이트를 직접 열어 저장한 실제 화면입니다. 외부 이미지 서버를 호출하지 않고 프로젝트에 포함된 JPG를 표시합니다.

| 이미지 | 캡처한 페이지 |
| --- | --- |
| `public/sites/fatell.jpg` | https://www.fatell.co.kr/ |
| `public/sites/buchu.jpg` | https://www.buchu.co.kr/programs |
| `public/sites/hwaryeok.jpg` | https://www.hwaryeok.co.kr/ |
| `public/sites/sorow.jpg` | https://www.sorow.co.kr/ |

부추는 캡처 당시 홈의 글 목록에 오류가 있어 정상 표시되는 부업 정보 페이지를 사용했습니다. 이미지를 갱신할 때는 같은 파일을 새 캡처로 교체하면 됩니다.
