"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { art, type Product } from "@/lib/apps";

export function Gallery({game}: {game:Product}) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index,setIndex] = useState(0);
  const shift = (by:number)=>setIndex(i=>(game.screens.length+i+by)%game.screens.length);
  const scroll = (by:number)=>{
    const list=track.current;
    if(!list) return;
    const last=list.scrollWidth-list.clientWidth;
    const step=list.children[1].getBoundingClientRect().left-list.children[0].getBoundingClientRect().left;
    const left = by>0&&list.scrollLeft>=last-2 ? 0 : by<0&&list.scrollLeft<=2 ? last : list.scrollLeft+by*step;
    list.scrollTo({left,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  };
  return <section className="block gallery wrap" id="screens">
    <div className="gallery-top"><h2>플레이 화면</h2>
      <button onClick={()=>scroll(-1)} aria-label="이전 화면"><ChevronLeft/></button>
      <button onClick={()=>scroll(1)} aria-label="다음 화면"><ChevronRight/></button>
    </div>
    <div className="track" data-wide={!!game.landscape} ref={track}>
      {game.screens.map((caption,i)=><button key={i} aria-label={caption+" 크게 보기"} onClick={()=>{setIndex(i);dialog.current?.showModal()}}>
        <img src={art(game,i+1)} loading="lazy" alt={caption}/></button>)}
    </div>
    <dialog ref={dialog} aria-label="플레이 화면 확대" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
      onKeyDown={e=>{if(e.key==="ArrowRight")shift(1);if(e.key==="ArrowLeft")shift(-1)}}>
      <button className="close" aria-label="닫기" onClick={()=>dialog.current?.close()}><X/></button>
      <img src={art(game,index+1)} alt={game.screens[index]} loading="lazy"/>
      <div><button aria-label="이전 이미지" onClick={()=>shift(-1)}><ChevronLeft/></button>
        <span aria-live="polite">{index+1} / {game.screens.length}　{game.screens[index]}</span>
        <button aria-label="다음 이미지" onClick={()=>shift(1)}><ChevronRight/></button></div>
    </dialog>
  </section>;
}
