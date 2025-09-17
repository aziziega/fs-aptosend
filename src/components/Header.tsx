"use client";
import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { WalletSelector } from "./wallet/WalletSelector";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { Wallet } from "lucide-react";
import { NetworkSelector, type NetworkType } from "./network/network-selector";

export function Header() {
    const [currentNetwork, setCurrentNetwork] = useState<NetworkType>("testnet");
    const { connected } = useWallet();
    return (

        <div className="flex items-center justify-between px-4 py-2 max-w-screen-xl mx-auto w-full flex-wrap">
            <h1 className="display">Boilerplate Template</h1>
            <div className="flex gap-2 items-center flex-wrap">
                <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={setCurrentNetwork} />
                <ThemeToggle />
                {connected && (
                    <Button asChild className="btn">
                        <Link href="/wallet"><Wallet className="w-5 h-5" /></Link>
                    </Button>
                )}
                <WalletSelector />
            </div>
        </div>
    );
}
