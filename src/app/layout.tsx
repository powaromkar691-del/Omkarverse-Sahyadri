import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OMKARVERSE: SAHYADRI",
  description: "Rooted in Heritage. Driven by Curiosity. Built for the Future. An immersive portfolio journey through a fictional Sahyadri world.",
  metadataBase: new URL("https://omkarverse-sahyadri.vercel.app"),
  openGraph: {
    title: "OMKARVERSE: SAHYADRI",
    description: "An immersive 3D portfolio inspired by the Sahyadri mountains and Maratha heritage.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
