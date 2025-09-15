"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, Globe, TestTube, Code } from "lucide-react"

export type NetworkType = "mainnet" | "testnet" | "devnet"

interface NetworkConfig {
  id: NetworkType
  name: string
  displayName: string
  icon: React.ReactNode
  color: string
  rpcUrl: string
  explorerUrl: string
}

const NETWORKS: NetworkConfig[] = [
  {
    id: "mainnet",
    name: "mainnet",
    displayName: "Mainnet",
    icon: <Globe className="w-4 h-4" />,
    color: "bg-green-500",
    rpcUrl: "https://fullnode.mainnet.aptoslabs.com/v1",
    explorerUrl: "https://explorer.aptoslabs.com",
  },
  {
    id: "testnet",
    name: "testnet",
    displayName: "Testnet",
    icon: <TestTube className="w-4 h-4" />,
    color: "bg-blue-500",
    rpcUrl: "https://fullnode.testnet.aptoslabs.com/v1",
    explorerUrl: "https://explorer.aptoslabs.com/?network=testnet",
  },
  {
    id: "devnet",
    name: "devnet",
    displayName: "Devnet",
    icon: <Code className="w-4 h-4" />,
    color: "bg-purple-500",
    rpcUrl: "https://fullnode.devnet.aptoslabs.com/v1",
    explorerUrl: "https://explorer.aptoslabs.com/?network=devnet",
  },
]

interface NetworkSelectorProps {
  currentNetwork: NetworkType
  onNetworkChange: (network: NetworkType) => void
  className?: string
}

export function NetworkSelector({ currentNetwork, onNetworkChange, className }: NetworkSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)

  const current = NETWORKS.find((n) => n.id === currentNetwork) || NETWORKS[1] // Default to testnet

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={`h-8 ${className}`}>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${current.color}`} />
            <span className="hidden sm:inline">{current.displayName}</span>
            <span className="sm:hidden">{current.displayName.slice(0, 3)}</span>
            <ChevronDown className="w-3 h-3" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {NETWORKS.map((network) => (
          <DropdownMenuItem
            key={network.id}
            onClick={() => {
              onNetworkChange(network.id)
              setIsOpen(false)
            }}
            className="flex items-center space-x-3 cursor-pointer"
          >
            <div className={`w-2 h-2 rounded-full ${network.color}`} />
            {network.icon}
            <div className="flex-1">
              <div className="font-medium">{network.displayName}</div>
              <div className="text-xs text-muted-foreground">
                {network.id === "mainnet" ? "Production" : network.id === "testnet" ? "Testing" : "Development"}
              </div>
            </div>
            {currentNetwork === network.id && (
              <Badge variant="secondary" className="text-xs">
                Active
              </Badge>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { NETWORKS, type NetworkConfig }
