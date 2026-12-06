import type { Metadata, Viewport } from "next";

/**
 * Applies to every admin route. Admin screens must never be indexed or
 * cached by search engines or shared proxies.
 */
export const metadata: Metadata = {
  manifest: "/admin/manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0057FF",
  viewportFit: "cover",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
