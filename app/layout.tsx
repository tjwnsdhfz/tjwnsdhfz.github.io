import type { Metadata, Viewport } from "next";
import { PUBLISHED_PORTFOLIO_CONTENT } from "../lib/published-portfolio-content";


const published = PUBLISHED_PORTFOLIO_CONTENT;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tjwnsdhfz.github.io";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const canonicalPath = `${basePath}/` || "/";

const title = `${published.identity.name} | 건축 · BIM · AI 포트폴리오 | Seojun Kim`;
const description = "김서준의 학력, 경력, 활동 및 수상과 건축·AI 프로젝트 8개를 소개합니다. 제조시설 건축부터 건물 에너지까지, 설계와 운영의 판단 기준을 직접 바꿔 보세요.";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: canonicalPath },
    keywords: [
      "김서준",
      "취업 포트폴리오",
      "건축",
      "AI 자동화",
      "설계 검증",
      "CAD",
      "BIM",
      "DXF",
      "IFC",
      "DatumGuard",
      "GitHub Portfolio",
    ],
    authors: [{ name: "김서준" }],
    creator: "김서준",
    icons: {
      icon: `${basePath}/mark.svg`,
      shortcut: `${basePath}/mark.svg`,
    },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      title,
      description,
      url: canonicalPath,
      siteName: "Kim Seojun Portfolio",
      images: [
        {
          url: `${basePath}/b2-social.jpg`,
          width: 1200,
          height: 630,
          alt: "김서준 · DatumGuard B2 조립공장 설계 변경 검토",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${basePath}/b2-social.jpg`],
    },
  };

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#f4f5f2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
