import type { Metadata } from "next";
import "./globals.css";

const themeInitializer = `
  (function() {
    const storageKey = 'rbac-theme';
    const stored = window.localStorage.getItem(storageKey);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const nextTheme = stored || (prefersDark ? 'dark' : 'light');
    document.documentElement.dataset.theme = nextTheme;
  })();
`;

export const metadata: Metadata = {
  title: "RBAC Control Center",
  description: "Role-based admin dashboard built with Next.js and Express",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <script
          dangerouslySetInnerHTML={{ __html: themeInitializer }}
          suppressHydrationWarning
        />
        {children}
      </body>
    </html>
  );
}
