type PolicyBlock = string | { items: string[] } | { warning: string } | { email: string };

export type PrivacyPolicy = {
  slug: string;
  name: string;
  shortName: string;
  publisher: string;
  platform: string;
  packageId: string;
  version: string;
  effective: string;
  description: string;
  summary: string;
  introduction: string;
  sections: { id: string; heading: string; blocks: PolicyBlock[] }[];
};

// Only these slugs are exported by /[slug]/privacy. The existing
// /zombie-random-defense/privacy route owns its own account-deletion links.
export const policies: PrivacyPolicy[] = [
  {
    slug: "mungjup",
    name: "멍줍 : 강아지 모으기",
    shortName: "멍줍",
    publisher: "루체(luce_sm)",
    platform: "Android 오프라인 버전",
    packageId: "dev.titantool.mongle",
    version: "1.0.0",
    effective: "2026-12-19",
    description: "멍줍 : 강아지 모으기에서 게임 기록을 기기에 저장하고 지우는 방법과 개인정보 문의처를 안내합니다.",
    summary: "마당과 강아지 기록은 게임을 설치한 기기에만 저장됩니다.",
    introduction: "회원 가입이나 로그인 없이 플레이할 수 있습니다. 게임은 이용자의 개인정보나 플레이 기록을 루체 서버 또는 제3자에게 보내지 않습니다.",
    sections: [
      {
        id: "storage",
        heading: "기기에 남는 기록",
        blocks: [
          "게임을 다시 열었을 때 같은 마당에서 이어서 놀 수 있도록 다음 정보를 앱의 전용 저장공간에 보관합니다.",
          {
            items: [
              "보유한 강아지와 직접 지은 이름, 돌봄 상태, 교감 레벨, 별과 배지",
              "간식과 애정 수치, 용품, 마당 꾸미기, 출석과 뽑기 기록",
              "소리, 진동, 움직임에 관한 설정",
            ],
          },
          "뽑기 횟수와 하루 단위 보상은 기기 시각을 기준으로 계산합니다. 강아지 이름에는 실명이나 연락처 같은 개인정보를 넣지 않는 것이 좋습니다.",
        ],
      },
      {
        id: "permissions",
        heading: "앱의 권한과 정보 공유",
        blocks: [
          "게임은 뽑기 효과에 기기의 진동 기능을 사용합니다. 진동은 게임 설정에서 끌 수 있습니다. 카메라, 마이크, 위치, 연락처에 대한 접근을 요청하지 않습니다.",
          "이 버전에는 광고와 앱 내 결제가 없습니다. 광고, 이용 분석 또는 오류 보고를 위해 이용자 정보나 기기 식별자를 전송하지 않습니다. 게임 기록을 다른 사람에게 공개하거나 판매하지 않습니다.",
        ],
      },
      {
        id: "delete-data",
        heading: "기록을 바꾸거나 지우는 방법",
        blocks: [
          "강아지 이름은 게임 안에서 바꿀 수 있습니다. 저장된 기록은 새 값으로 바꾸거나 앱 데이터를 지울 때까지 기기에 남습니다. 다른 기기로 자동 동기화하거나 게임 서버에 백업하지 않습니다.",
          "기록 전체를 지우려면 Android 설정에서 앱 → 멍줍 : 강아지 모으기 → 저장공간 → 데이터 삭제를 선택하거나 앱을 제거하세요. 기기에 따라 메뉴 이름이 다를 수 있습니다.",
          { warning: "데이터를 삭제하면 루체에서 마당이나 강아지를 복구할 수 없습니다." },
        ],
      },
      {
        id: "contact",
        heading: "개인정보 문의",
        blocks: [
          "이용자 또는 법정대리인은 개인정보에 관한 질문이나 열람, 정정, 삭제, 처리 정지 요청을 개발자 루체(luce_sm)에 보낼 수 있습니다.",
          { email: "developer@lucelab.co.kr" },
          "직접 이메일을 보내면 문의에 답하고 요청을 처리하기 위해 발신 주소와 보내 주신 내용을 확인합니다. 게임 기록은 메일에 자동으로 첨부되지 않습니다. 비밀번호나 신분증 등 문의에 필요하지 않은 정보는 보내지 마세요. 문의 메일의 삭제를 원하시면 같은 주소로 요청해 주세요.",
        ],
      },
    ],
  },
];
