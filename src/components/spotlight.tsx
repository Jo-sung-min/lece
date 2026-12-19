"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, PawPrint, Smartphone } from "lucide-react";
import { art, details, games, type Product } from "@/lib/apps";

export function Artwork({game, priority = false}: {game: Product; priority?: boolean}) {
  return <picture className="art">
    <source media="(max-width: 680px)" srcSet={art(game,"mobile")} />
    <img src={art(game,"hero")} alt="" fetchPriority={priority?"high":"auto"} draggable="false" />
  </picture>;
}

export function Spotlight() {
  const [index, setIndex] = useState(0);
  const start = useRef<[number,number] | null>(null);
  const game = games[index];
  const shift = (by: number) => setIndex(i=>(games.length+i+by)%games.length);
  const number = (n:number) => String(n).padStart(2,"0");
  return <section aria-label="추천 게임" aria-roledescription="슬라이드 쇼" className="spotlight" data-game={game.slug}
    onTouchStart={e=>{const t=e.touches[0]; start.current=e.touches.length===1 ? [t.clientX,t.clientY] : null;}}
    onTouchEnd={e=>{
      if(!start.current) return;
      const [x,y]=start.current, t=e.changedTouches[0];
      const dx=t.clientX-x;
      if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(t.clientY-y)*1.6) shift(dx<0?1:-1);
      start.current=null;
    }}
    onKeyDown={e=>{
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ e.preventDefault(); shift(e.key==="ArrowRight"?1:-1); }
    }}>
    <div className="artwork" key={game.slug}>
      <Artwork game={game} priority />
      <div className="petals" aria-hidden="true">{[9,20,34,48,57,73,89,96].map((x,i)=>
        <i key={i} style={{left:x+"%",animationDelay:-i*2.3+"s",animationDuration:(9+i%4*2)+"s"}}/>)}</div>
    </div>
    <div className="wrap stage">
      <div aria-live="polite" aria-atomic="true" className="feature-copy">
        <div key={game.slug} className="copy-in">
          <div className="genre"><Smartphone size={17} strokeWidth={2.4}/> Android <span/> {game.genre}</div>
          <h1>{game.title}{game.slug==="mungjup" && <PawPrint className="paw" fill="currentColor" strokeWidth={1} aria-hidden="true"/>}</h1>
          <p>{game.teaser[0]}<br/>{game.teaser[1]}</p>
        </div>
        <a className="cta" href={details(game)} aria-label={game.title+" 자세히 보기"}>게임 자세히 보기<ArrowRight size={19}/></a>
      </div>
      {games.length>1 && <div className="switcher">
        <button aria-label="이전 게임" onClick={()=>shift(-1)}><ChevronLeft size={21}/></button>
        <button aria-label="다음 게임" onClick={()=>shift(1)}><ChevronRight size={21}/></button>
        <span className="count" aria-hidden="true">{number(index+1)}</span>
        <span className="meter" aria-hidden="true"><i style={{width:100/games.length+"%", transform:`translateX(${100*index}%)`} as CSSProperties}/></span>
        <span className="count muted" aria-hidden="true">{number(games.length)}</span>
      </div>}
    </div>
  </section>;
}
