import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memory Book",
  description: "A warm digital scrapbook prototype."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
