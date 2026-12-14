import type { Metadata } from "next";
import Link from "next/link";
import styles from "./privacy.module.css";

const title = "좀비랜덤디팬스 개인정보처리방침 | LUCE";
const description = "게임 기록과 보상형 광고의 데이터 처리 방식, 설정 및 삭제 방법과 문의처를 안내합니다.";

export const metadata: Metadata = {
  title,
  description,
  referrer: "no-referrer",
  keywords: ["좀비랜덤디팬스", "개인정보처리방침", "루체", "luce_sm"],
  openGraph: { title, description, locale: "ko_KR", siteName: "LUCE" },
  twitter: { card: "summary", title, description },
};

export default function PrivacyPage() {
  return (
    <main className={styles.page} id="top">
      <header className={styles.bar}>
        <Link href="/" className="wordmark" aria-label="루체 홈페이지">LUCE</Link>
        <a href="mailto:developer@lucelab.co.kr">개인정보 문의 ↗</a>
      </header>
      <article className={styles.content}>
        <h1>좀비랜덤디팬스 개인정보처리방침</h1>
          <p>루체(luce_sm) · 2026년 12월 14일 시행</p>
          <p>좀비랜덤디팬스는 한국의 만 13세 이상 이용자를 대상으로 하는 Android 게임입니다. 게스트로 플레이하며 회원가입, Google 로그인, 인앱 결제, 온라인 랭킹 기능은 없습니다. 광고를 보지 않아도 게임을 계속할 수 있습니다.</p>

          <h2>1. 기기에만 저장하는 게임 기록</h2>
          <p>게임은 기기 내 랭킹을 보여 주기 위해 100웨이브 이상을 돌파한 상위 10판의 기록을 저장합니다. 기록에는 돌파한 웨이브 수, 처치 수, 날짜와 기기 내 기록 번호가 들어갑니다. 조작 방식, 음량, 자동 판매 설정과 발견한 시크릿 퀘스트 정보도 다음 플레이를 위해 기기에 저장합니다.</p>
          <p>게임은 이 정보를 앱 전용 저장공간에 보관하며 개발자 서버나 광고 서비스에 보내지 않습니다. 기존 기록과 설정은 새 값으로 바뀌거나 앱 데이터를 지울 때까지 남습니다. Android 설정에서 앱 → 좀비랜덤디팬스 → 저장공간 → 데이터 삭제를 선택하거나 앱을 제거하면 지울 수 있습니다. 개발자는 삭제된 기록을 복원할 수 없습니다.</p>

          <h2>2. 광고 동의 확인과 보상형 광고</h2>
          <p>앱을 실행할 때마다 <a href="https://developers.google.com/admob/android/privacy?hl=ko">Google 사용자 메시지 플랫폼(UMP 4.0.0)</a>이 Google에 연결해 동의 안내가 필요한지 확인합니다. 이때 연결에 쓰이는 IP 주소와 앱 정보, 기존 동의 상태를 처리할 수 있습니다. 지역과 설정에 따라 동의 화면이 표시되며, 선택한 내용은 이후 광고 요청 가능 여부를 확인하는 데 쓰입니다.</p>
          <p>게임은 이용자가 ‘광고 보고 전술 선택’을 누르고 UMP에서 광고 요청이 가능하다고 확인한 경우에만 Google AdMob에 보상형 광고를 요청합니다. 시청을 완료했다는 신호를 받으면 선택한 전술을 적용합니다.</p>
          <p>Google 모바일 광고 도구(Google Mobile Ads SDK 25.5.0)는 광고 제공과 효과 측정, 이용 및 성능 분석, 부정 클릭과 악용 방지를 위해 다음 정보를 자동으로 수집하고 Google과 공유합니다.</p>
          <ul>
            <li>IP 주소와 이를 바탕으로 추정할 수 있는 대략적인 위치. 게임은 GPS 위치 권한을 요청하지 않습니다.</li>
            <li>앱 실행, 화면 누르기, 광고 동영상 시청 등 이용 정보</li>
            <li>앱 시작 시간, 비정상 종료, 전력 사용량 등 성능과 진단 정보</li>
            <li>Android 광고 ID, 앱 세트 ID, 해당하는 경우 기기에 로그인한 계정과 관련된 식별자</li>
          </ul>
          <p>이용자 설정과 동의 상태에 따라 Google은 광고를 맞춤설정할 수 있습니다. 앱 세트 ID는 분석과 부정 사용 방지 등 광고 외 목적으로 사용합니다. 자세한 내용은 <a href="https://developers.google.com/admob/android/privacy/play-data-disclosure?hl=ko">Google 모바일 광고 데이터 공개 안내</a>와 <a href="https://policies.google.com/technologies/partner-sites?hl=ko">Google이 앱에서 받은 정보를 사용하는 방법</a>에서 확인할 수 있습니다.</p>

          <h2>3. 전송과 국외 처리, 보관 기간</h2>
          <p>동의 상태를 확인하거나 광고를 요청하고 시청하는 과정에서 위 정보가 인터넷을 통해 Google LLC(미국)로 전송될 수 있습니다. Google은 미국 등 한국 외 국가에 있는 서버에서도 정보를 처리합니다. Google 모바일 광고 도구가 수집한 정보는 전송 중 TLS로 암호화됩니다.</p>
          <p>Google은 정보 종류와 이용 목적에 따라 보관 기간을 정한 뒤 정보를 삭제하거나 익명 처리합니다. 예를 들어 광고 서버 로그의 IP 주소 일부는 9개월 후, 쿠키 정보는 18개월 후 삭제합니다. 앱을 지워도 이미 Google에 전송한 정보가 함께 삭제되지는 않습니다. 자세한 기준은 <a href="https://policies.google.com/privacy?hl=ko">Google 개인정보처리방침</a>과 <a href="https://policies.google.com/technologies/retention?hl=ko">Google의 데이터 보관 안내</a>에서 확인할 수 있습니다.</p>

          <h2>4. 광고를 거부하거나 설정을 바꾸는 방법</h2>
          <ul>
            <li>광고를 요청하지 않으려면 전술 화면에서 ‘무료 랜덤 선택’을 누르세요. 전술 카드 한 장을 무작위로 받습니다. 앱 시작 시 동의 상태 확인은 별도로 이루어집니다.</li>
            <li>일시정지 후 ‘개인정보 안내’에 ‘광고 개인정보 설정’이 표시되면 기존 선택을 변경하거나 동의를 철회할 수 있습니다.</li>
            <li>Android 설정에서 ‘광고 ID’를 검색해 재설정하거나 삭제할 수 있습니다. <a href="https://myadcenter.google.com/">Google 내 광고 센터</a>에서는 개인 맞춤 광고 설정을 관리할 수 있습니다.</li>
          </ul>
          <p>맞춤 광고를 꺼도 광고 효과 측정과 부정 사용 방지를 위한 처리는 계속될 수 있습니다. Google로의 전송을 원하지 않는 경우 기기의 인터넷 연결을 끊고 플레이할 수 있습니다. 이때 보상형 광고는 이용할 수 없습니다.</p>

          <h2>5. 이용자와 법정대리인의 권리 및 문의</h2>
          <p>이용자나 법정대리인은 개인정보의 열람, 정정, 삭제, 처리 정지 또는 동의 철회를 요청할 수 있습니다. 만 14세 미만 이용자의 개인정보 처리에 법률상 동의가 필요한 경우 법정대리인의 동의가 필요합니다.</p>
          <p>게임과 관련한 개인정보 문의나 권리 행사 요청은 개발자 루체(luce_sm)의 <a href="mailto:developer@lucelab.co.kr">developer@lucelab.co.kr</a>로 보내 주세요. 이메일로 문의하면 답변과 요청 처리를 위해 발신 주소와 보내 주신 내용을 확인합니다. 비밀번호나 신분증 등 문의에 필요하지 않은 정보는 보내지 마세요.</p>
          <p>Google에서 처리한 정보에 대해서는 <a href="https://support.google.com/policies/contact/general_privacy_form?hl=ko">Google 개인정보 문의 양식</a> 또는 <a href="mailto:googlekrsupport@google.com">googlekrsupport@google.com</a>을 이용할 수 있습니다.</p>
      </article>
      <footer className={styles.bar}>
        <span>© LUCE</span>
        <a href="#top">맨 위로 ↑</a>
      </footer>
    </main>
  );
}
