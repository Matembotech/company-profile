import type { Metadata } from "next";
import "./globals.css";
import { Montserrat } from "next/font/google";
import { Reshaped } from "reshaped";
import { AuthProvider } from "./context/AuthContext";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "Matembo Tech Company",
  description: "We Build Smart, Scalable, and Intelligent Digital Solutions",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="font-sans bg-background text-foreground min-h-screen antialiased">
        <Reshaped>
          <AuthProvider>{children}</AuthProvider>
        </Reshaped>
      </body>
    </html>
  );
}
