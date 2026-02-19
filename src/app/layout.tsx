import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BuildView — Visualize Your Wheels Before You Buy",
  description:
    "Embeddable wheel & tire visualizer for automotive shops. Let customers preview modifications on their exact vehicle before purchase.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
