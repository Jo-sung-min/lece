"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { business } from "@/lib/business";

export function Brand() {
  return <span className="wordmark">
    <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
      <path fill="currentColor" d="M19 1Q20-1 21 1C24 13 27 16 39 19Q41 20 39 21C27 24 24 27 21 39Q20 41 19 39C16 27 13 24 1 21Q-1 20 1 19C13 16 16 13 19 1Z"/>
      <circle cx="33.7" cy="6.5" r="4" fill="currentColor"/>
    </svg>luce.
  </span>;
}

export function Navigation() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e:Event) => { if (!header.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e:KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return <>
    <a className="skip-link" href="#main">본문으로 건너뛰기</a>
    <header className="navbar" ref={header} onClick={e=>{if ((e.target as HTMLElement).closest("a")) setOpen(false)}}>
      <div className="wrap nav-inner">
        <a href="/" className="home" aria-label="루체 홈"><Brand/></a>
        <button className="hamburger" aria-controls="nav" aria-label={open?"메뉴 닫기":"메뉴 열기"} aria-expanded={open} ref={trigger} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
        <nav aria-label="주 메뉴" id="nav" data-open={open}>
          <a href="/#games">게임</a><a href="/#services">웹 서비스</a><a href="/#support">고객지원</a>
        </nav>
        <a className="contact" href={`mailto:${business.email}`}>문의하기 <ArrowUpRight size={17}/></a>
      </div>
    </header>
  </>;
}
