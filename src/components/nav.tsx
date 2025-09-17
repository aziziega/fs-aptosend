"use client"


import Link from "next/link"
import { usePathname } from "next/navigation"
import { Book, Github, Wallet, Zap } from "lucide-react"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { WalletSelector } from "./wallet/WalletSelector"
import { ThemeToggle } from "./theme-toggle";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Button } from "./ui/button"
import { NetworkSelector, type NetworkType, NETWORKS } from "./network/network-selector"


const menuItems = [
    { name: 'Home', href: '/home' },
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Docs', href: '/docs' },
]

export default function Navigation() {
    const [scrolled, setScrolled] = useState(false)
    const pathname = usePathname()
    const { connected } = useWallet();
    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 40)
        }
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])
    const [currentNetwork, setCurrentNetwork] = useState<NetworkType>("testnet")


    const handleNetworkChange = (network: NetworkType) => {
        const networkConfig = NETWORKS.find((n) => n.id === network)
        setCurrentNetwork(network)

        if (isWalletConnected) {
            setIsWalletConnected(false)
            setWalletInfo(null)
            setTransactionHistory([])
            showNotification(
                "info",
                "Network Switched",
                `Switched to ${networkConfig?.displayName}. Please reconnect your wallet.`,
            )
        } else {
            showNotification("success", "Network Changed", `Switched to ${networkConfig?.displayName}`)
        }
    }
    return (
        <header>
            <nav className="fixed z-20 w-full pt-2 ">
                <div className={`mx-auto max-w-7xl rounded-3xl px-6 transition-all duration-300 lg:px-12 ${scrolled ? 'bg-background/50 backdrop-blur-2xl' : ''}`}>
                    <motion.div
                        key={1}
                        className={`relative flex flex-wrap items-center justify-between gap-6 py-3 duration-200 lg:gap-0 ${scrolled ? 'lg:py-4' : 'lg:py-6'}`}
                    >
                        <div className="flex w-full items-center justify-between gap-12 lg:w-auto">
                            <Link href="/" aria-label="home" className="flex items-center space-x-2">
                                <div className="text-2xl font-bold text-white flex items-center">
                                    <img src="/logo.png" alt="" className="w-20" />
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                        <Zap className="w-4 h-4 text-primary-foreground" />
                                    </div>
                                    <h1 className="text-xl font-bold text-foreground">AptoSend</h1>
                                </div>
                            </Link>
                            {/* Menu mobile button bisa ditambah di sini jika ingin */}
                            <div className="hidden lg:block items-center justify-between">
                                <ul className="flex gap-8 text-sm">
                                    {menuItems.map((item, index) => {
                                        const isActive = pathname === item.href;
                                        return (
                                            <li key={index} className="relative group">
                                                <Link
                                                    href={item.href}
                                                    className={`rounded-full hover:bg-gray-300 transition-colors block duration-150 px-5`}
                                                >
                                                    <span className="relative">
                                                        {item.name}
                                                        <span
                                                            className={`
                                                                absolute left-0 -bottom-1 w-full h-[2px]
                                                                transition-transform origin-left duration-200
                                                                ${isActive ? 'scale-x-100' : 'scale-x-0'}
                                                                bg-black dark:bg-white
                                                            `}
                                                        />
                                                    </span>
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        </div>
                        <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit lg:w-fit lg:gap-6 lg:space-y-0 items-center justify-end">
                            {/* GitHub Icon */}
                            <a
                                href="https://github.com/orgs/MomentumFi/repositories"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                className="rounded-full p-2 hover:bg-gray-300 transition-colors"
                            >
                                <Github className="w-5 h-5" />
                            </a>
                            {/* Docs Icon */}
                            <Link href="https://github.com/orgs/MomentumFi/repositories" target="_blank" aria-label="Docs" className="rounded-full p-2 hover:bg-gray-300 transition-colors">
                                <Book className="w-5 h-5" />
                            </Link>
                            {/* Toggle Dark Mode */}
                            <ThemeToggle />
                            {connected && (
                                <Button asChild className="btn">
                                    <Link href="/wallet"><Wallet className="w-5 h-5" /></Link>
                                </Button>
                            )}
                            <WalletSelector />
                            <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={handleNetworkChange} />
                        </div>
                    </motion.div>
                </div>
            </nav >
        </header >
    )
}