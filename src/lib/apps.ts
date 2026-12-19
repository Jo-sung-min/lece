export type Product = {
  slug: string;
  name: string;
  title: string;
  genre: string;
  teaser: [string, string];
  intro: string;
  highlights: [string, string][];
  screens: string[];
  landscape?: boolean;
  store?: string;
  deleteAnchor: string;
};

export const games: Product[] = [
  {
    slug: "mungjup",
    name: "멍줍 : 강아지 모으기",
    title: "멍줍",
    genre: "힐링 · 수집",
    teaser: ["오늘은 어떤 강아지가 찾아올까요?", "72종의 친구들과 나만의 마당을 꾸며 보세요."],
    intro: "햇살 좋은 마당에서 여섯 마리의 강아지가 기다려요. 이름을 불러 주고, 놀아 주고, 잠들기 전엔 짧은 자장가도 들려주세요.",
    highlights: [
      ["하루 두 번, 달빛 바구니", "한국 시간 자정마다 두 번의 무료 뽑기 기회가 생겨요. 72종 모두 같은 확률로 찾아오고, 닮은 친구도 이름과 추억은 따로 간직해요."],
      ["우리만 아는 놀이", "비눗방울을 터뜨리고 풀숲에 숨은 간식을 찾아요. 손 맞대기부터 링 점프까지 여섯 가지 놀이 중 하루 세 가지를 함께하면 별을 받아요."],
      ["내 기기에 담은 마당", "회원 가입이나 인터넷 연결 없이 즐길 수 있어요. 광고와 앱 내 결제도 없어요. 기기에서 앱이나 데이터를 지우면 마당과 강아지 기록도 사라져요."],
    ],
    screens: ["마당에 모인 강아지들", "여섯 가지 교감 놀이", "비눗방울 놀이", "자장가 연주", "오늘의 별", "첫 번째 기념 배지", "다 같이 밥 먹기", "개울가 나들이"],
    deleteAnchor: "delete-data",
  },
  {
    slug: "zombie-random-defense",
    name: "좀비랜덤디팬스",
    title: "좀비랜덤디팬스",
    genre: "전략 · 디펜스",
    teaser: ["마지막 백신 연구소를 지켜라!", "매번 다른 대원 조합으로 100웨이브에 도전하세요."],
    intro: "한 번 놓친 좀비가 연구소를 돌아 다시 몰려듭니다. 적이 200마리 쌓이기 전에 방어선을 정비하세요.",
    highlights: [
      ["매번 바뀌는 첫 수", "인간, 기계, 변종으로 구성된 19명의 대원을 만나 보세요. 이번 판에 많이 모인 종족의 공격력을 강화할 수 있습니다."],
      ["모을지, 흩을지", "같은 대원을 한 칸에 쌓아 강한 한 방을 노리거나 여러 칸에 배치해 필살기를 번갈아 쓰세요."],
      ["100웨이브 그 너머", "열 번의 웨이브마다 나타나는 보스를 물리치세요. 100웨이브를 돌파하면 키워 온 부대와 함께 무한 모드에 도전할 수 있습니다."],
    ],
    landscape: true,
    screens: ["연구소 방어", "대원 열 명 뽑기", "광자 관통 필살기", "보스전과 파견", "대원 도감"],
    store: "https://play.google.com/store/apps/details?id=kr.deadair.luckdefense&hl=ko&gl=KR",
    deleteAnchor: "delete-account",
  },
];

export const art = (game: Product, file: string | number) => `/apps/${game.slug}/${file}.webp`;
export const details = (game: Product) => `/apps/${game.slug}`;
export const privacy = (game: Product) => `/${game.slug}/privacy`;
export const support = (game: Product) => `mailto:developer@lucelab.co.kr?subject=${encodeURIComponent("[" + game.name + "] 이용 문의")}`;
