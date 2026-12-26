import { PUBLISHED_PORTFOLIO_CONTENT } from "../lib/published-portfolio-content";
import Portfolio from "./portfolio";
import { ArrowUpRight } from "@untitledui/icons/ArrowUpRight";
import "../showcase/base.css";
import "../showcase/small.css";
import "../showcase/studio.css";
import "../showcase/edition.css";
import "../showcase/b2-cover.css";
import "../showcase/labs.css";
import "../showcase/cv.css";
import "../showcase/study.css";
import "../showcase/research.css";
import "../showcase/plates.css";

export default function Home() {
  const content = PUBLISHED_PORTFOLIO_CONTENT;
  const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || "https://tjwnsdhfz.github.io").replace(/\/$/, "");
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  const profileUrl = `${siteOrigin}${basePath}/`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `${content.identity.name} 포트폴리오`,
    url: profileUrl,
    mainEntity: {
      "@type": "Person",
      name: content.identity.name,
      alternateName: content.identity.englishName,
      email: content.identity.email,
      url: profileUrl,
      sameAs: [content.identity.github],
      jobTitle: content.identity.role,
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "경북대학교",
      },
      knowsAbout: content.capabilities.map((capability) => capability.title),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs><g id="external-link-icon"><ArrowUpRight size={16} /></g></defs>
      </svg>
      <Portfolio />
    </>
  );
}
