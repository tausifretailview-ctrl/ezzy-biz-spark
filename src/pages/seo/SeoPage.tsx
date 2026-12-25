import { useEffect } from "react";
import "../landing.css";
import {
  IMG, HIGH_PRIORITY, PHONE, TEL, MAIL, SITE, waLink, webpSet, ORG_ID,
  NAVY, ROYAL, MUTED, SOFT, LINE, PALE, captureLeadSource, track,
} from "../site";
import { PRODUCT_PAGES, SERVICE_PAGES, type SeoPageData } from "./pages";
import { Icon, SiteHeader, SiteFooter, Floats } from "./SiteChrome";
import EnquiryForm from "./EnquiryForm";
import Reel from "./Reel";
import { reelSchema } from "../reels";
import { BLOG_POSTS } from "../blog/posts";

/* ------------------------------------------------------------------ *
 * Keyword landing page (e.g. /garment-shop-billing-software).
 * Same look as the home page, but one search intent per URL so Google
 * has a specific page to rank. Content lives in ./pages.ts.
 * ------------------------------------------------------------------ */

/** Keeps <head> in step with the page when it is rendered in the browser (the prerendered HTML already has it). */
function useHead(page: SeoPageData) {
  useEffect(() => {
    const url = `${SITE}${page.path}`;
    document.title = page.title;
    const set = (selector: string, attr: string, value: string) => document.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', "content", page.description);
    set('link[rel="canonical"]', "href", url);
    set('meta[property="og:url"]', "content", url);
    set('meta[property="og:title"]', "content", page.title);
    set('meta[property="og:description"]', "content", page.description);
    set('meta[name="twitter:title"]', "content", page.title);
    set('meta[name="twitter:description"]', "content", page.description);
  }, [page]);
}

function jsonLd(page: SeoPageData) {
  const url = `${SITE}${page.path}`;
  const pageReel = page.reel ?? page.sections.find((sec) => sec.reel)?.reel;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: "Ezzy ERP",
        legalName: "Adtech ERP Solutions",
        url: `${SITE}/`,
        telephone: "+91-9527465086",
        email: MAIL,
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: page.audience === "global" ? "en" : "en-IN",
        isPartOf: { "@id": `${SITE}/#website` },
        about: { "@id": ORG_ID },
        primaryImageOfPage: `${SITE}${IMG}/${page.heroShot[0]}`,
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ezzy ERP", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: page.label, item: url },
        ],
      },
      ...(page.service
        ? [{
            "@type": "Service",
            "@id": `${url}#service`,
            name: page.label,
            serviceType: page.label,
            description: page.description,
            url,
            provider: { "@id": ORG_ID },
            areaServed: "Worldwide",
          }]
        : []),
      ...(pageReel ? [{ ...reelSchema(pageReel), "@id": `${url}#video` }] : []),
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}

export default function SeoPage({ page }: { page: SeoPageData }) {
  useHead(page);
  useEffect(() => {
    (window as Window & { hideAppBootSplash?: () => void }).hideAppBootSplash?.();
    captureLeadSource();
  }, []);

  // A development page lists the other services first; an Ezzy ERP page lists the other Ezzy ERP pages first.
  // A page for shops outside India lists the other such pages first.
  const sameAudienceFirst = [...PRODUCT_PAGES].sort((a, b) => Number(b.audience === page.audience) - Number(a.audience === page.audience));
  const related = (page.service ? [...SERVICE_PAGES, ...PRODUCT_PAGES] : [...sameAudienceFirst, ...SERVICE_PAGES]).filter((p) => p.path !== page.path);
  const guides = BLOG_POSTS.filter((post) => page.guides?.includes(post.path));
  const waText = page.service
    ? `Hi, I found Ezzy ERP while looking for ${page.label.toLowerCase()}. I'd like to discuss a project.`
    : `Hi, I found Ezzy ERP while looking for ${page.label.toLowerCase()}. Please share a demo.`;
  // The development pages ask for a project enquiry, on the page itself, instead of a demo.
  const cta = page.service
    ? { href: "#enquiry", icon: "ph-envelope-simple", label: "Discuss your project" }
    : { href: "/#demo", icon: "ph-calendar-check", label: "Book a free demo" };

  return (
    <div className="ezzy-landing">
      <SiteHeader />

      <main>
        {/* hero */}
        <section style={{ position: "relative", background: NAVY, color: "#fff", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px)", backgroundSize: "56px 56px" }} />
          <div className="ezl-wrap" style={{ position: "relative" }}>
            <nav aria-label="Breadcrumb" style={{ paddingTop: 28, fontSize: 14, color: "rgba(255,255,255,.62)" }}>
              <a href="/" style={{ color: "rgba(255,255,255,.8)" }}>Ezzy ERP</a> <span aria-hidden="true">›</span> <span>{page.label}</span>
            </nav>
            <div className="ezl-grid ezl-auto-330" style={{ alignItems: "center", padding: "30px 0 64px" }}>
              <div>
                <span className="ezl-hero-eyebrow" style={{ display: "inline-flex", fontSize: 13, letterSpacing: ".18em", textTransform: "uppercase", color: "#60A5FA", border: "1px solid rgba(96,165,250,.4)", borderRadius: 999, padding: "7px 15px" }}>{page.eyebrow}</span>
                <h1 className="ezl-h1" style={{ fontSize: "clamp(34px,4vw,58px)" }}>{page.h1}</h1>
                {page.intro.map((p, i) => (
                  <p key={i} style={{ margin: "20px 0 0", fontSize: 19, maxWidth: "52ch", color: "rgba(255,255,255,.8)" }}>{p}</p>
                ))}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32 }}>
                  <a href={cta.href} className="ezl-btn ezl-btn-lg"><Icon name={cta.icon} size={20} />{cta.label}</a>
                  <a href={waLink(waText)} target="_blank" rel="noopener" className="ezl-btn-ghost" onClick={() => track("whatsapp_click", { location: page.path })}><Icon name="ph-whatsapp-logo" size={20} />WhatsApp {PHONE}</a>
                </div>
              </div>
              {page.reel ? (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Reel reel={page.reel} location={`${page.path}#hero`} priority light />
                </div>
              ) : (
              <figure style={{ margin: 0 }}>
                <img src={`${IMG}/${page.heroShot[0]}`} srcSet={webpSet(`${IMG}/${page.heroShot[0]}`)} sizes="(max-width: 820px) 92vw, 600px" width={1366} height={700} {...HIGH_PRIORITY} alt={page.heroShot[1]} style={{ width: "100%", height: "auto", display: "block", borderRadius: 12, boxShadow: "0 30px 70px rgba(0,0,0,.45)", border: "1px solid rgba(255,255,255,.14)" }} />
              </figure>
              )}
            </div>
          </div>
        </section>

        {page.sections.map((sec, i) => (
          <section key={sec.h2} className="ezl-sec" style={{ paddingBottom: 20 }}>
            <h2 className="ezl-h2" style={{ maxWidth: "26ch" }}>{sec.h2}</h2>
            {sec.paras?.map((p, j) => (
              <p key={j} className="ezl-lead" style={{ margin: "18px 0 0", maxWidth: "70ch" }}>{p}</p>
            ))}
            {sec.points && (
              <div className="ezl-grid ezl-auto-270" style={{ marginTop: 34 }}>
                {sec.points.map(([title, text]) => (
                  <div key={title} className="ezl-card ezl-card-sm">
                    <h3 style={{ margin: 0, fontSize: 21 }}>{title}</h3>
                    <p style={{ margin: "8px 0 0", fontSize: 16, color: MUTED }}>{text}</p>
                  </div>
                ))}
              </div>
            )}
            {sec.shot && (
              <figure style={{ margin: "36px 0 0", maxWidth: 980 }}>
                <img src={`${IMG}/${sec.shot[0]}`} srcSet={webpSet(`${IMG}/${sec.shot[0]}`)} sizes="(max-width: 1030px) 92vw, 980px" width={1366} height={700} alt={sec.shot[1]} loading="lazy" style={{ width: "100%", height: "auto", display: "block", borderRadius: 12, border: `1px solid ${LINE}` }} />
              </figure>
            )}
            {sec.reel && (
              <div style={{ margin: "36px 0 0" }}>
                <Reel reel={sec.reel} location={`${page.path}#${sec.h2}`} />
              </div>
            )}
            {sec.poster && (
              <figure style={{ margin: "36px 0 0", maxWidth: 380 }}>
                <picture>
                  <source srcSet={`${IMG}/${sec.poster.file.replace(/\.jpg$/, ".webp")}`} type="image/webp" />
                  <img src={`${IMG}/${sec.poster.file}`} width={sec.poster.width} height={sec.poster.height} alt={sec.poster.alt} loading="lazy" style={{ width: "100%", height: "auto", display: "block", borderRadius: 14, border: `1px solid ${LINE}` }} />
                </picture>
              </figure>
            )}
            {sec.phones && (
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${sec.phones.length}, minmax(0, 200px))`, gap: "clamp(10px, 2.4vw, 22px)", margin: "40px 0 0" }}>
                {sec.phones.map(([file, alt]) => (
                  <figure key={file} style={{ margin: 0, background: NAVY, borderRadius: "clamp(16px, 4vw, 30px)", padding: "clamp(4px, 1vw, 8px)", boxShadow: "0 20px 46px rgba(15,23,42,.24)" }}>
                    <img src={`${IMG}/${file}`} srcSet={webpSet(`${IMG}/${file}`, [280, 560])} sizes="(max-width: 560px) 30vw, 200px" width={560} height={1115} alt={alt} loading="lazy" style={{ width: "100%", height: "auto", display: "block", borderRadius: "clamp(12px, 3vw, 23px)" }} />
                  </figure>
                ))}
              </div>
            )}
            {i === 0 && !page.service && (
              <p style={{ margin: "30px 0 0", fontSize: 17 }}>
                <a href="/#modules">See all 12 modules</a> · <a href="/#inside">Look inside the software</a> · <a href="/#hardware">Printers and scanners</a>
              </p>
            )}
          </section>
        ))}

        {/* guides from the blog */}
        {guides.length > 0 && (
          <section className="ezl-sec" style={{ paddingBottom: 20 }}>
            <h2 className="ezl-h2">Guides for shop owners</h2>
            <div className="ezl-grid ezl-auto-270" style={{ marginTop: 28 }}>
              {guides.map((post) => (
                <a key={post.path} href={post.path} className="ezl-card ezl-card-sm" style={{ color: NAVY, textDecoration: "none" }}>
                  <span style={{ fontSize: 19, fontWeight: 600 }}>{post.label}</span>
                  <span style={{ display: "block", marginTop: 6, fontSize: 15, color: SOFT }}>{post.readMinutes} min read</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* faq */}
        <section className="ezl-sec">
          <h2 className="ezl-h2">{page.service ? "Questions clients ask us" : "Questions shop owners ask us"}</h2>
          <div style={{ marginTop: 28, display: "grid", gap: 12, maxWidth: 900 }}>
            {page.faqs.map(([q, a]) => (
              <details key={q} style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: "16px 20px", background: "#fff" }}>
                <summary style={{ cursor: "pointer", fontSize: 19, fontWeight: 600 }}>{q}</summary>
                <p style={{ margin: "10px 0 0", fontSize: 16.5, color: MUTED }}>{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* related */}
        <section className="ezl-sec" style={{ paddingTop: 30 }}>
          <p className="ezl-eyebrow">Also see</p>
          <div className="ezl-grid ezl-auto-270">
            {related.map((p) => (
              <a key={p.path} href={p.path} className="ezl-card ezl-card-sm" style={{ color: NAVY, textDecoration: "none" }}>
                <span style={{ fontSize: 19, fontWeight: 600 }}>{p.label}</span>
                <span style={{ display: "block", marginTop: 6, fontSize: 15, color: SOFT }}>{p.eyebrow}</span>
              </a>
            ))}
          </div>
        </section>

        {/* project enquiry (development pages) */}
        {page.service && (
          <section id="enquiry" className="ezl-sec" style={{ padding: "60px 24px 30px", scrollMarginTop: 80 }}>
            <div className="ezl-grid ezl-auto-330" style={{ alignItems: "start" }}>
              <div>
                <p className="ezl-eyebrow">Project enquiry · no obligation</p>
                <h2 className="ezl-h2" style={{ fontSize: "clamp(30px,3.4vw,48px)", lineHeight: 1.06, maxWidth: "18ch" }}>Tell us what you need built.</h2>
                <p className="ezl-lead" style={{ margin: "18px 0 0", maxWidth: "42ch" }}>A few lines are enough. Our team calls you to understand the requirement, and then shares a written scope and quotation.</p>
                <p style={{ margin: "24px 0 0", fontSize: 18 }}>
                  Prefer to talk? <a href={TEL} onClick={() => track("phone_click", { location: `${page.path}#enquiry` })}>{PHONE}</a> · <a href={waLink(waText)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { location: `${page.path}#enquiry` })}>WhatsApp</a> · <a href={`mailto:${MAIL}`}>{MAIL}</a>
                </p>
              </div>
              <EnquiryForm service={page.service.name} />
            </div>
          </section>
        )}

        {/* closing cta */}
        {!page.service && (
        <section style={{ background: PALE, marginTop: 50 }}>
          <div className="ezl-wrap" style={{ padding: "60px 24px", display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h2 className="ezl-h2" style={{ fontSize: "clamp(28px,3vw,42px)" }}>See it on your own products.</h2>
              <p style={{ margin: "12px 0 0", fontSize: 18, color: MUTED, maxWidth: "48ch" }}>A free demo of the billing screen your shop would use, with your items and labels.</p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="/#demo" className="ezl-btn ezl-btn-lg"><Icon name="ph-calendar-check" size={20} />Book a free demo</a>
              <a href={TEL} className="ezl-btn ezl-btn-lg" style={{ background: "#fff", color: ROYAL, border: `1px solid ${LINE}` }} onClick={() => track("phone_click", { location: page.path })}><Icon name="ph-phone-call" size={20} />{PHONE}</a>
            </div>
          </div>
        </section>
        )}
      </main>

      <SiteFooter />
      <Floats waText={waText} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(page)).replace(/</g, "\\u003c") }} />
    </div>
  );
}
