import type { Metadata, Viewport } from "next";
import { PUBLISHED_PORTFOLIO_CONTENT } from "../lib/published-portfolio-content";


const published = PUBLISHED_PORTFOLIO_CONTENT;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tjwnsdhfz.github.io";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const canonicalPath = `${basePath}/` || "/";

const title = `${published.identity.name} | 제조시설 건축 · BIM 설계 검토 | Seojun Kim`;
const description = "김서준의 제조시설 건축·BIM 포트폴리오. DatumGuard B2에서 가상 조립공장 설계 변경과 복구를 Revit으로 시연하고 원안과 조정안 6개의 공사비·공기·생산 중단 영향을 비교합니다.";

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
