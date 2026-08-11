import Footer from "@/components/TheFooter";
import "@/styles/globals.css";
import { Metadata } from "next";

export const metadata: Metadata = {
  // 없으면 OG/트위터 이미지가 localhost:3000으로 해석됩니다.
  // 하위 페이지들이 alternates.canonical에 쓰는 도메인과 동일하게 맞췄습니다.
  metadataBase: new URL("https://yonsei-jshd.com"),
  title: {
    template: "%s | 연세정성내과의원",
    default: "연세정성내과의원",
  },
  description: "더 나은 의료 서비스를 향한 도약, 연세정성내과의 발돋움 2025",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "연세정성내과의원",
    description: "더 나은 의료 서비스를 향한 도약, 연세정성내과의 발돋움 2025",
    siteName: "연세정성내과의원",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`font-sans antialiased flex flex-col gap-8 justify-between min-h-dvh`}>
        <div className="w-full max-w-yjshd mx-auto">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
