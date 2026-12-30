import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Plus Jakarta Sans, self-hosted. Same typeface as the public website.
const jakarta = localFont({
  src: "../assets/fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  display: "swap",
  weight: "200 800",
});

export const metadata: Metadata = {
  title: { default: "LAP Estates Admin", template: "%s | LAP Estates Admin" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG" className={jakarta.variable}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <main id="main-content" className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}
