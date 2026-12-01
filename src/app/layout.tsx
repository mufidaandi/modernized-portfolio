import type { Metadata } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import ChatBubble from "@/components/ChatBubble";
import { ThemeProvider } from "@/components/ThemeProvider";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Mufida | Full Stack Software Developer",
  description:
    "Full Stack Software Developer building end-to-end web applications with React, Next.js, Node.js, and PostgreSQL — including REST APIs, third-party integrations, and AI-powered features.",
  keywords: [
    "Full Stack Software Developer",
    "Full Stack Development",
    "React",
    "Next.js",
    "Node.js",
    "PostgreSQL",
    "REST APIs",
    "AI Integrations",
    "TypeScript",
  ],
  authors: [{ name: "Mufida" }],
  openGraph: {
    title: "Mufida | Full Stack Software Developer",
    description:
      "Full Stack Software Developer building end-to-end web applications with React, Next.js, Node.js, and PostgreSQL, plus AI-powered features.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${plusJakartaSans.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <ChatBubble />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
