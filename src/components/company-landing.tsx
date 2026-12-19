import { ArrowUpRight, ArrowRight, ChevronDown, Mail } from "lucide-react";
import { BusinessFooter } from "@/components/business-footer";
import { Navigation } from "@/components/navigation";
import { Services } from "@/components/scroll-experience";
import { Spotlight } from "@/components/spotlight";
import { art, details, games, privacy, support } from "@/lib/apps";

export function CompanyLanding() {
  return (
    <div id="top">
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Spotlight />
        <section className="wrap block" id="games" aria-labelledby="games-title">
          <h2 id="games-title">루체 게임<sup>{String(games.length).padStart(2,"0")}</sup></h2>
          <div className="catalog">
            {games.map(game=>
              <a className="product" key={game.slug} href={details(game)}>
                <div className="banner"><img src={art(game,"feature")} width="1024" height="500" alt="" loading="lazy"/></div>
                <div className="product-line">
                  <img width="58" height="58" src={art(game,"icon")} alt="" loading="lazy"/>
                  <div><h3>{game.name}</h3><span>{game.genre}　·　{game.store?"Google Play":"출시 준비 중"}</span></div>
                  <ArrowRight size={25} aria-hidden />
                </div>
              </a>)}
          </div>
        </section>
        <section className="web-band" id="services" aria-labelledby="service-title">
          <div className="wrap block">
            <h2 id="service-title">웹 서비스</h2>
            <Services/>
          </div>
        </section>
        <section className="wrap block support" id="support" aria-labelledby="support-title">
          <div>
            <h2 id="support-title">고객지원</h2>
            <a className="mail" href="mailto:developer@lucelab.co.kr"><Mail size={18}/>developer@lucelab.co.kr</a>
          </div>
          <div className="support-list">
            {games.map(game=>
              <details key={game.slug}>
                <summary><img src={art(game,"icon")} alt="" width="40" height="40" loading="lazy"/>{game.name}<ChevronDown size={20}/></summary>
                <div>
                  <a href={privacy(game)}>개인정보처리방침 <ArrowUpRight/></a>
                  <a href={privacy(game)+"#"+game.deleteAnchor}>{game.deleteAnchor==="delete-data"?"기기 기록 삭제":"계정 및 데이터 삭제"} <ArrowUpRight/></a>
                  <a href={support(game)}>게임 문의 <Mail/></a>
                </div>
              </details>)}
          </div>
        </section>
      </main>
      <BusinessFooter/>
    </div>
  );
}
