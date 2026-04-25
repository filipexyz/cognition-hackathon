import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "prox.city Agora Intake",
  description: "Hybrid Deals voice and video intake for the Cognition hackathon.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
