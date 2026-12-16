import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dziś · Planer dietetyka",
  description: "Prosty planer dzienny dla dietetyka",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=JSON.parse(localStorage.getItem("planner-core-v1")||"{}").prefs?.theme||"system";if(t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
