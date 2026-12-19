import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Artwork } from "@/components/spotlight";
import { Gallery } from "@/components/gallery";
import { BusinessFooter } from "@/components/business-footer";
import { art, details, games, privacy, support } from "@/lib/apps";

type Props = {params: Promise<{slug:string}>};
export const dynamicParams = false;
export function generateStaticParams() { return games.map(({slug})=>({slug})); }
async function getGame(params:Props["params"]) {
  const {slug} = await params;
  return games.find(g=>g.slug===slug) ?? notFound();
}
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const game = await getGame(params);
  const title=game.name+" | 루체", description=game.intro, images=[art(game,"feature")];
  return {title,description,alternates:{canonical:details(game)},keywords:[game.name,game.genre,"루체"],
    openGraph:{title,description,images,url:details(game),locale:"ko_KR",siteName:"LUCE",type:"website"},
    twitter:{title,description,images,card:"summary_large_image"}};
}

export default async function GamePage({params}:Props) {
  const game=await getGame(params);
  return <div id="top">
    <Navigation/>
    <main id="main">
      <section className="spotlight detail" data-game={game.slug}>
        <div className="artwork"><Artwork game={game} priority/></div>
        <div className="wrap stage">
          <div className="feature-copy">
            <div className="genre"><img width="36" height="36" src={art(game,"icon")} alt="" />{game.genre}<span/>{game.store?"Android":"출시 준비 중"}</div>
            <h1>{game.name}</h1>
            <p>{game.intro}</p>
            {game.store ? <a className="cta" href={game.store} target="_blank" rel="noopener noreferrer">Google Play에서 보기<ArrowUpRight size={18}/></a>
              : <a className="cta" href="#screens">플레이 화면 보기<ArrowRight size={18}/></a>}
          </div>
        </div>
      </section>
      <Gallery game={game}/>
      <section className="wrap highlights" aria-label="게임 소개">
        {game.highlights.map(([heading,description])=><article key={heading}>
          <h2>{heading}</h2><p>{description}</p>
        </article>)}
      </section>
      <div className="wrap detail-links">
        <a href={privacy(game)}>개인정보처리방침 <ArrowUpRight/></a>
        <a href={privacy(game)+"#"+game.deleteAnchor}>데이터 삭제 방법 <ArrowUpRight/></a>
        <a href={support(game)}>게임 문의 <Mail/></a>
      </div>
    </main>
    <BusinessFooter/>
  </div>;
}
