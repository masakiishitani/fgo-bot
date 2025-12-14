import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FGO 伏線・謎解説ボット",
  description: "Fate/Grand Order 第2部の伏線・謎について質問できるチャットボット",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
