import { Suspense } from "react";
import Navbar from "../components/Navbar";
import "./globals.css";

export const metadata = {
  title: "EcoConnect Pune",
  description: "Find clean-up and tree-plantation events by NGOs in Pune.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b">
          <Suspense
            fallback={<div className="mx-auto max-w-3xl p-4 font-bold text-green-700">🌿 EcoConnect</div>}
          >
            <Navbar />
          </Suspense>
        </header>
        {children}
      </body>
    </html>
  );
}