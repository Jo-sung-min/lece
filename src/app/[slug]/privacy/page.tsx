import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUp, ArrowUpRight } from "lucide-react";
import { policies } from "@/lib/policies";
import styles from "./policy.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return policies.map(({ slug }) => ({ slug }));
}

async function getPolicy(params: Props["params"]) {
  const { slug } = await params;
  return policies.find((entry) => entry.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, slug, description, publisher } = await getPolicy(params);
  const title = `${name} 개인정보처리방침 | luce.`;
  const url = `https://www.lucelab.co.kr/${slug}/privacy`;
  return {
    title: { absolute: title },
    description,
    referrer: "no-referrer",
    keywords: [name, "개인정보처리방침", publisher],
    alternates: { canonical: url },
    openGraph: { title, description, url, locale: "ko_KR", siteName: "luce.", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

const number = (index: number) => String(index + 1).padStart(2, "0");

export default async function PrivacyPage({ params }: Props) {
  const policy = await getPolicy(params);
  const effectiveDate = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "long",
    timeZone: "Asia/Seoul",
  }).format(new Date(policy.effective));

  return (
    <main id="top" className={styles.page}>
      <header className={styles.bar}>
        <a href="/" className={styles.logo} aria-label="루체 홈">
          luce<span>.</span>
        </a>
        <a href={`/apps/${policy.slug}`} className={styles.back}>
          <ArrowLeft size={17} aria-hidden /> {policy.shortName} 소개
        </a>
      </header>

      <article className={styles.article}>
        <header className={styles.heading}>
          <h1><span>{policy.name}</span> 개인정보처리방침</h1>
          <ul aria-label="방침 적용 범위">
            <li>{policy.publisher}</li>
            <li>{policy.platform} {policy.version}</li>
            <li>시행일 <time dateTime={policy.effective}>{effectiveDate}</time></li>
          </ul>
        </header>

        <div className={styles.layout}>
          <nav aria-label="방침 목차" className={styles.index}>
            {policy.sections.map(({ id, heading }, index) => (
              <a key={id} href={`#${id}`}>
                <span aria-hidden>{number(index)}</span> {heading}
              </a>
            ))}
          </nav>
          <div className={styles.copy}>
            <div className={styles.introduction}>
              <strong>{policy.summary}</strong>
              <p>{policy.introduction}</p>
            </div>
            {policy.sections.map(({ id, heading, blocks }, index) => (
              <section id={id} key={id} aria-labelledby={`${id}-heading`}>
                <h2 id={`${id}-heading`}>
                  <span aria-hidden>{number(index)}</span> {heading}
                </h2>
                {blocks.map((block, i) => {
                  if (typeof block === "string") return <p key={i}>{block}</p>;
                  if ("items" in block) {
                    return <ul key={i}>{block.items.map((text) => <li key={text}>{text}</li>)}</ul>;
                  }
                  if ("resources" in block) {
                    return (
                      <ul key={i}>
                        {block.resources.map(({ label, href }) => (
                          <li key={href}><a className={styles.email} href={href}>{label}<ArrowUpRight size={18} aria-hidden /></a></li>
                        ))}
                      </ul>
                    );
                  }
                  if ("email" in block) {
                    const query = block.subject ? `?subject=${encodeURIComponent(block.subject)}` : "";
                    return (
                      <a key={i} href={`mailto:${block.email}${query}`} className={styles.email}>
                        {block.email}<ArrowUpRight size={18} aria-hidden />
                      </a>
                    );
                  }
                  return <p key={i}><strong>{block.warning}</strong></p>;
                })}
              </section>
            ))}
          </div>
        </div>
        <footer className={styles.footer}>
          <span>{policy.name} · {policy.packageId}</span>
          <a href="#top">맨 위로 <ArrowUp size={15} aria-hidden /></a>
        </footer>
      </article>
    </main>
  );
}
