import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Accountability Tracker - Build Better Habits",
  description: "Track your progress, build streaks, and stay accountable to your goals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
