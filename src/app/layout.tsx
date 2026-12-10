import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OMKARVERSE: RAIGAD — Digital Fort Experience",
  description: "Explore Raigad Fort through an interactive 3D heritage experience: gateways, royal precinct, temples, water systems, bastions and the Sahyadri landscape.",
  metadataBase: new URL("https://omkarverse-sahyadri-preview.onrender.com"),
  openGraph: {
    title: "OMKARVERSE: RAIGAD",
    description: "An interactive 3D digital heritage experience of Raigad Fort, Maharashtra.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
