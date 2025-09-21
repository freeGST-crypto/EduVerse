
"use client";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toaster";
import { CurrentUserProvider } from "@/components/current-user-provider";
import { useEffect } from "react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

// Metadata can't be dynamically generated in a client component, 
// so we define it statically or move it to a parent server component if needed.
// For PWA, we'll add meta tags directly in the JSX.

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => console.log("Service Worker registered with scope:", registration.scope))
          .catch((error) => console.error("Service Worker registration failed:", error));
      });
    }
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
          <link rel="manifest" href="/manifest.json" />
          <meta name="theme-color" content="#8B5CF6" />
          <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable
        )}
      >
        <CurrentUserProvider>
          {children}
        </CurrentUserProvider>
        <Toaster />
      </body>
    </html>
  );
}
