"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { brands } from "@/lib/brands";

export function Services() {
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    function update() {
      const i=brands.findIndex(b=>location.hash==="#"+b.id);
      if (i>=0) setSelected(i);
    }
    update();
    window.addEventListener("hashchange",update);
    return ()=>window.removeEventListener("hashchange",update);
  },[]);
  const active = brands[selected];
  return <div className="web-showcase">
    <div className="web-list">
      {brands.map((item, i)=>
        <a id={item.id} key={item.id} className="web-item"
          onFocus={()=>setSelected(i)} onMouseEnter={()=>setSelected(i)} data-current={selected===i}
          target="_blank" rel="noopener noreferrer" href={item.url}>
          <span><strong>{item.korean}</strong><small>{item.name}</small><span className="description">{item.description}</span></span>
          <ArrowUpRight aria-label="새 탭에서 열기" size={23} />
        </a>)}
    </div>
    <div className="preview" data-brand={active.id}>
      <a href={active.url} target="_blank" rel="noopener noreferrer" key={active.id}>
        <div><i/><i/><i/><span>{active.domain}</span><ArrowUpRight size={13}/></div>
        <img src={active.image} alt={active.imageAlt} width="1280" height="800" loading="lazy"/>
      </a>
    </div>
  </div>;
}
