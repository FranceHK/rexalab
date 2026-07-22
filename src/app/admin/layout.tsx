import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./bos.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "FutureStack — Business Operating System",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${inter.variable} bos min-h-screen`}>{children}</div>
  );
}
