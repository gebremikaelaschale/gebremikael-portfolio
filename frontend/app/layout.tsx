import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-space-grotesk",
});
const siteTitle =
  "Gebremikael Aschale | Mobile App Developer & Full-Stack Software Engineer";
const siteDescription =
  "Portfolio of Gebremikael Aschale, a Computer Science graduate from the University of Gondar focused on mobile app development and full-stack software engineering.";

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  keywords: [
    "Gebremikael Aschale",
    "Computer Science Graduate",
    "Mobile App Developer",
    "Full-Stack Software Engineer",
    "Full-Stack Development",
    "Web Technologies",
    "University of Gondar",
  ],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "Gebremikael Aschale",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark theme-initializing"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <Script
          id="theme-preference"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  const theme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
  const root = document.documentElement;
  root.classList.add("theme-initializing");
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
  requestAnimationFrame(() => root.classList.remove("theme-initializing"));
} catch {
  const root = document.documentElement;
  root.classList.add("dark");
  root.classList.remove("light");
  root.style.colorScheme = "dark";
  requestAnimationFrame(() => root.classList.remove("theme-initializing"));
}`,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} min-h-screen bg-page font-sans tracking-normal text-foreground antialiased selection:bg-accent-400/40`}
      >
        {children}
      </body>
    </html>
  );
}