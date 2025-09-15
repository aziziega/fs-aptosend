import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ReactQueryProvider } from "@/components/ReactQueryProvider";
import { WalletProvider } from "@/components/wallet/WalletProvider";
import { Toaster } from "@/components/ui/toaster";
import { WrongNetworkAlert } from "@/components/network/WrongNetworkAlert";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import Navigation from "@/components/nav";

export const metadata: Metadata = {
  applicationName: "AptoSend",
  title: "AptoSend – Gasless Stablecoin Transfer on Aptos",
  description: "AptoSend adalah dApp di Aptos untuk mengirim USDT & USDC dengan mudah, cepat, dan tanpa biaya gas melalui sponsoring transaction.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange>
          <WalletProvider>
            <ReactQueryProvider>
              <div id="root">
                <Navigation />
                {children}
              </div>
              <WrongNetworkAlert />
              <Toaster />
            </ReactQueryProvider>
          </WalletProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
