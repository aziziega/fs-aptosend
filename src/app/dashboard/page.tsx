"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet, Send, History, Shield, Zap } from "lucide-react"
import { SendForm, type SendTransactionData } from "@/components/transaction/send-form"
import { TransactionStatus, type Transaction } from "@/components/transaction/transaction-status"
import { TransactionHistory } from "@/components/transaction/transaction-history"
import { ThemeToggle } from "@/components/theme-toggle"
import { GasStationBanner } from "@/components/gas-station-banner"
import { NotificationToast, type NotificationType } from "@/components/notification-toast"
import { LoadingSpinner } from "@/components/loading-spinner"
import { NetworkSelector, type NetworkType, NETWORKS } from "@/components/network/network-selector"

// Types for Aptos wallet integration
interface WalletInfo {
    name: string
    address: string
    balance: {
        usdc: number
        usdt: number
    }
    isNewUser?: boolean
    gasStationActive?: boolean
    freeTransactionsLeft?: number
}

interface NotificationState {
    isVisible: boolean
    type: NotificationType
    title: string
    message: string
}

export default function Dashboard() {
    const [isWalletConnected, setIsWalletConnected] = useState(false)
    const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null)
    const [isConnecting, setIsConnecting] = useState(false)
    const [currentView, setCurrentView] = useState<"dashboard" | "send" | "history" | "transaction-status">("dashboard")
    const [currentTransaction, setCurrentTransaction] = useState<Transaction | null>(null)
    const [transactionHistory, setTransactionHistory] = useState<Transaction[]>([])
    const [currentNetwork, setCurrentNetwork] = useState<NetworkType>("testnet")
    const [notification, setNotification] = useState<NotificationState>({
        isVisible: false,
        type: "info",
        title: "",
        message: "",
    })

    const showNotification = (type: NotificationType, title: string, message: string) => {
        setNotification({ isVisible: true, type, title, message })
    }

    const hideNotification = () => {
        setNotification((prev) => ({ ...prev, isVisible: false }))
    }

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

    const connectWallet = async () => {
        setIsConnecting(true)

        try {
            if (typeof window !== "undefined" && (window as any).aptos) {
                await new Promise((resolve) => setTimeout(resolve, 2000))

                const networkConfig = NETWORKS.find((n) => n.id === currentNetwork)
                const mockWalletInfo: WalletInfo = {
                    name: "Petra Wallet",
                    address: `0x${currentNetwork.slice(0, 4)}...${Math.random().toString(16).slice(2, 6)}`,
                    balance: {
                        usdc: currentNetwork === "mainnet" ? 1250.5 : currentNetwork === "testnet" ? 500.0 : 100.0,
                        usdt: currentNetwork === "mainnet" ? 890.25 : currentNetwork === "testnet" ? 300.0 : 50.0,
                    },
                    isNewUser: currentNetwork !== "mainnet",
                    gasStationActive: false,
                    freeTransactionsLeft: currentNetwork === "devnet" ? 5 : 3,
                }

                setWalletInfo(mockWalletInfo)
                setIsWalletConnected(true)
                showNotification("success", "Wallet Connected", `Successfully connected to ${networkConfig?.displayName}`)
            } else {
                showNotification("error", "Wallet Not Found", "Please install Petra Wallet to continue")
            }
        } catch (error) {
            console.error("Failed to connect wallet:", error)
            showNotification("error", "Connection Failed", "Failed to connect wallet. Please try again.")
        } finally {
            setIsConnecting(false)
        }
    }

    const disconnectWallet = () => {
        setIsWalletConnected(false)
        setWalletInfo(null)
        setCurrentView("dashboard")
        setTransactionHistory([])
        showNotification("info", "Wallet Disconnected", "Your wallet has been disconnected")
    }

    const handleSendTransaction = async (data: SendTransactionData) => {
        console.log("Processing transaction:", data)

        const transaction: Transaction = {
            id: `tx_${Date.now()}`,
            status: "pending",
            data,
            timestamp: new Date(),
        }

        setCurrentTransaction(transaction)
        setCurrentView("transaction-status")

        try {
            await new Promise((resolve) => setTimeout(resolve, 3000))

            const isSuccess = Math.random() > 0.1

            if (isSuccess) {
                const successTransaction: Transaction = {
                    ...transaction,
                    status: "success",
                    hash: `0x${Math.random().toString(16).substring(2, 66)}`,
                }
                setCurrentTransaction(successTransaction)
                setTransactionHistory((prev) => [successTransaction, ...prev])

                if (walletInfo) {
                    const newBalance = { ...walletInfo.balance }
                    if (data.token === "USDC") {
                        newBalance.usdc -= data.amount
                    } else {
                        newBalance.usdt -= data.amount
                    }

                    const updatedWalletInfo = {
                        ...walletInfo,
                        balance: newBalance,
                        freeTransactionsLeft: walletInfo.gasStationActive
                            ? Math.max(0, (walletInfo.freeTransactionsLeft || 0) - 1)
                            : walletInfo.freeTransactionsLeft,
                    }

                    setWalletInfo(updatedWalletInfo)
                }

                showNotification("success", "Transaction Successful", `Successfully sent ${data.amount} ${data.token}`)
            } else {
                const failedTransaction: Transaction = {
                    ...transaction,
                    status: "failed",
                    errorMessage: "Insufficient gas or network congestion. Please try again.",
                }
                setCurrentTransaction(failedTransaction)
                setTransactionHistory((prev) => [failedTransaction, ...prev])
                showNotification("error", "Transaction Failed", "Transaction failed due to network issues")
            }
        } catch (error) {
            console.error("Transaction failed:", error)
            const failedTransaction: Transaction = {
                ...transaction,
                status: "failed",
                errorMessage: "Network error. Please check your connection and try again.",
            }
            setCurrentTransaction(failedTransaction)
            setTransactionHistory((prev) => [failedTransaction, ...prev])
            showNotification("error", "Network Error", "Please check your connection and try again")
        }
    }

    const handleActivateGasStation = () => {
        if (walletInfo) {
            setWalletInfo({
                ...walletInfo,
                gasStationActive: true,
                isNewUser: false,
            })
            showNotification("success", "Gas Station Activated", "Your next 3 transactions are now free!")
        }
    }

    const handleBackToDashboard = () => {
        setCurrentView("dashboard")
        setCurrentTransaction(null)
    }

    const handleNewTransaction = () => {
        setCurrentView("send")
        setCurrentTransaction(null)
    }

    if (!isWalletConnected) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="w-full max-w-md space-y-8">
                    <div className="absolute top-4 right-4 flex items-center space-x-2">
                        <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={handleNetworkChange} />
                        <ThemeToggle />
                    </div>

                    <div className="text-center space-y-4">
                        <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                            <Zap className="w-8 h-8 text-primary-foreground" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-foreground">AptoSend</h1>
                            <p className="text-muted-foreground mt-2 text-balance">
                                Send stablecoins across borders with lightning speed
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <Card className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4 flex items-center space-x-3">
                                <Shield className="w-5 h-5 text-primary" />
                                <div>
                                    <p className="font-medium text-sm">Secure & Fast</p>
                                    <p className="text-xs text-muted-foreground">Built on Aptos blockchain</p>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4 flex items-center space-x-3">
                                <Zap className="w-5 h-5 text-accent" />
                                <div>
                                    <p className="font-medium text-sm">Low Fees</p>
                                    <p className="text-xs text-muted-foreground">Minimal transaction costs</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="shadow-lg">
                        <CardHeader className="text-center">
                            <CardTitle className="text-xl">Connect Your Wallet</CardTitle>
                            <CardDescription>
                                Connect your Aptos wallet to {NETWORKS.find((n) => n.id === currentNetwork)?.displayName} to start
                                sending stablecoins
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Button onClick={connectWallet} disabled={isConnecting} className="w-full h-12" size="lg">
                                {isConnecting ? (
                                    <>
                                        <LoadingSpinner size="sm" className="mr-2" />
                                        Connecting...
                                    </>
                                ) : (
                                    <>
                                        <Wallet className="w-5 h-5 mr-2" />
                                        Connect Petra Wallet
                                    </>
                                )}
                            </Button>
                            <p className="text-xs text-center text-muted-foreground">Supports Petra, Martian, and Fewcha wallets</p>
                        </CardContent>
                    </Card>
                </div>

                <NotificationToast {...notification} onClose={hideNotification} />
            </div>
        )
    }

    if (currentView === "history") {
        return (
            <div className="min-h-screen bg-background">
                <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
                    <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <Zap className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <h1 className="text-xl font-bold text-foreground">AptoSend</h1>
                        </div>
                        <div className="flex items-center space-x-3">
                            <ThemeToggle />
                            <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={handleNetworkChange} />
                            <Button variant="outline" size="sm" onClick={disconnectWallet}>
                                Disconnect
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="max-w-4xl mx-auto p-4">
                    <TransactionHistory transactions={transactionHistory} onBack={handleBackToDashboard} />
                </main>

                <NotificationToast {...notification} onClose={hideNotification} />
            </div>
        )
    }

    if (currentView === "transaction-status" && currentTransaction) {
        return (
            <div className="min-h-screen bg-background">
                <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
                    <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <Zap className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <h1 className="text-xl font-bold text-foreground">AptoSend</h1>
                        </div>
                        <div className="flex items-center space-x-3">
                            <ThemeToggle />
                            <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={handleNetworkChange} />
                            <Button variant="outline" size="sm" onClick={disconnectWallet}>
                                Disconnect
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="max-w-4xl mx-auto p-4">
                    <TransactionStatus
                        transaction={currentTransaction}
                        onBack={handleBackToDashboard}
                        onNewTransaction={handleNewTransaction}
                    />
                </main>

                <NotificationToast {...notification} onClose={hideNotification} />
            </div>
        )
    }

    if (currentView === "send") {
        return (
            <div className="min-h-screen bg-background">
                <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
                    <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <Zap className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <h1 className="text-xl font-bold text-foreground">AptoSend</h1>
                        </div>
                        <div className="flex items-center space-x-3">
                            <ThemeToggle />
                            <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={handleNetworkChange} />
                            <Button variant="outline" size="sm" onClick={disconnectWallet}>
                                Disconnect
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="max-w-4xl mx-auto p-4">
                    <SendForm
                        walletBalance={walletInfo?.balance || { usdc: 0, usdt: 0 }}
                        onBack={() => setCurrentView("dashboard")}
                        onSend={handleSendTransaction}
                    />
                </main>

                <NotificationToast {...notification} onClose={hideNotification} />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <h1 className="text-xl font-bold text-foreground">AptoSend</h1>
                    </div>
                    <div className="flex items-center space-x-3">
                        <ThemeToggle />
                        <NetworkSelector currentNetwork={currentNetwork} onNetworkChange={handleNetworkChange} />
                        <Button variant="outline" size="sm" onClick={disconnectWallet}>
                            Disconnect
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto p-4 space-y-6">
                {walletInfo?.isNewUser && !walletInfo?.gasStationActive && (
                    <GasStationBanner isNewUser={walletInfo.isNewUser} onActivate={handleActivateGasStation} />
                )}

                <Card className="shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Wallet className="w-5 h-5" />
                                <span>Wallet Balance</span>
                            </div>
                            {walletInfo?.gasStationActive &&
                                walletInfo?.freeTransactionsLeft &&
                                walletInfo.freeTransactionsLeft > 0 && (
                                    <Badge variant="secondary" className="bg-accent/10 text-accent">
                                        {walletInfo.freeTransactionsLeft} free left
                                    </Badge>
                                )}
                        </CardTitle>
                        <CardDescription>
                            Connected: {walletInfo?.name} • {walletInfo?.address} •{" "}
                            {NETWORKS.find((n) => n.id === currentNetwork)?.displayName}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors">
                                <p className="text-2xl font-bold text-foreground">${walletInfo?.balance.usdc.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">USDC</p>
                            </div>
                            <div className="text-center p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors">
                                <p className="text-2xl font-bold text-foreground">${walletInfo?.balance.usdt.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">USDT</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card
                        className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
                        onClick={() => setCurrentView("send")}
                    >
                        <CardContent className="p-6 text-center space-y-4">
                            <div className="mx-auto w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg">
                                <Send className="w-6 h-6 text-primary-foreground" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg">Send Stablecoins</h3>
                                <p className="text-sm text-muted-foreground text-balance">Transfer USDC or USDT to any Aptos address</p>
                            </div>
                            <Button className="w-full">Start Transfer</Button>
                        </CardContent>
                    </Card>

                    <Card
                        className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
                        onClick={() => setCurrentView("history")}
                    >
                        <CardContent className="p-6 text-center space-y-4">
                            <div className="mx-auto w-12 h-12 bg-accent rounded-full flex items-center justify-center shadow-lg">
                                <History className="w-6 h-6 text-accent-foreground" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg">Transaction History</h3>
                                <p className="text-sm text-muted-foreground text-balance">View your recent transfers and status</p>
                            </div>
                            <Button variant="outline" className="w-full bg-transparent">
                                View History
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <Card className="bg-gradient-to-r from-accent/5 to-primary/5 border-accent/20 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                            <p className="text-sm">
                                <span className="font-medium">AptoSend MVP</span> - Currently running on Aptos{" "}
                                {NETWORKS.find((n) => n.id === currentNetwork)?.displayName} with enhanced security
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </main>

            <NotificationToast {...notification} onClose={hideNotification} />
        </div>
    )
}
