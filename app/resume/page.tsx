import "../globals.css";
import { PUBLISHED_PORTFOLIO_CONTENT } from "../../lib/published-portfolio-content";
import PortfolioSite from "../portfolio-site";

export const metadata = {title:"이력과 이전 프로젝트 | 김서준",robots:{index:false, follow:true}};

export default function Resume() {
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
      alumniOf: {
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
      <PortfolioSite content={content} />
    </>
  );
}
