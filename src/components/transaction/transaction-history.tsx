"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Search, ExternalLink, Copy, CheckCircle, XCircle, Clock, Filter } from "lucide-react"
import type { Transaction } from "./transaction-status"

interface TransactionHistoryProps {
  transactions: Transaction[]
  onBack: () => void
}

export function TransactionHistory({ transactions, onBack }: TransactionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "success" | "failed" | "pending">("all")
  const [tokenFilter, setTokenFilter] = useState<"all" | "USDC" | "USDT">("all")
  const [copied, setCopied] = useState<string | null>(null)

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        const matchesSearch =
          tx.data.recipientAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.hash?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.id.toLowerCase().includes(searchQuery.toLowerCase())

        const matchesStatus = statusFilter === "all" || tx.status === statusFilter
        const matchesToken = tokenFilter === "all" || tx.data.token === tokenFilter

        return matchesSearch && matchesStatus && matchesToken
      })
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }, [transactions, searchQuery, statusFilter, tokenFilter])

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const getStatusIcon = (status: Transaction["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-accent" />
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "failed":
        return <XCircle className="w-4 h-4 text-destructive" />
    }
  }

  const getStatusBadge = (status: Transaction["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-accent/10 text-accent">
            Pending
          </Badge>
        )
      case "success":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Success</Badge>
      case "failed":
        return <Badge variant="destructive">Failed</Badge>
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Transaction History</h2>
          <p className="text-muted-foreground">View and track your stablecoin transfers</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Address, hash, or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Token Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Token</label>
              <Select value={tokenFilter} onValueChange={(value: any) => setTokenFilter(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tokens</SelectItem>
                  <SelectItem value="USDC">USDC</SelectItem>
                  <SelectItem value="USDT">USDT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between pt-2 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </p>
            {(searchQuery || statusFilter !== "all" || tokenFilter !== "all") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery("")
                  setStatusFilter("all")
                  setTokenFilter("all")
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transaction List */}
      <div className="space-y-4">
        {filteredTransactions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Clock className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">No Transactions Found</h3>
                  <p className="text-muted-foreground">
                    {transactions.length === 0
                      ? "You haven't made any transactions yet."
                      : "No transactions match your current filters."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredTransactions.map((transaction) => (
            <Card key={transaction.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between space-x-4">
                  {/* Transaction Info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(transaction.status)}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-lg">
                            {transaction.data.amount.toFixed(2)} {transaction.data.token}
                          </span>
                          {getStatusBadge(transaction.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">{transaction.timestamp.toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Recipient */}
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">To</p>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm bg-muted px-2 py-1 rounded">
                          {formatAddress(transaction.data.recipientAddress)}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            copyToClipboard(transaction.data.recipientAddress, `address-${transaction.id}`)
                          }
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        {copied === `address-${transaction.id}` && (
                          <span className="text-xs text-green-600">Copied!</span>
                        )}
                      </div>
                    </div>

                    {/* Transaction Hash */}
                    {transaction.hash && (
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Transaction Hash</p>
                        <div className="flex items-center space-x-2">
                          <code className="text-sm bg-muted px-2 py-1 rounded">{formatHash(transaction.hash)}</code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(transaction.hash!, `hash-${transaction.id}`)}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm" asChild>
                            <a
                              href={`https://explorer.aptoslabs.com/txn/${transaction.hash}?network=testnet`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </Button>
                          {copied === `hash-${transaction.id}` && (
                            <span className="text-xs text-green-600">Copied!</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Error Message */}
                    {transaction.status === "failed" && transaction.errorMessage && (
                      <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                        <p className="text-sm text-destructive">{transaction.errorMessage}</p>
                      </div>
                    )}
                  </div>

                  {/* Amount & Fee */}
                  <div className="text-right space-y-1">
                    <p className="text-lg font-semibold">
                      -{transaction.data.amount.toFixed(2)} {transaction.data.token}
                    </p>
                    <p className="text-xs text-muted-foreground">Fee: {transaction.data.estimatedFee} APT</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Summary Stats */}
      {transactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{transactions.length}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {transactions.filter((tx) => tx.status === "success").length}
                </p>
                <p className="text-sm text-muted-foreground">Success</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-accent">
                  {transactions.filter((tx) => tx.status === "pending").length}
                </p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-destructive">
                  {transactions.filter((tx) => tx.status === "failed").length}
                </p>
                <p className="text-sm text-muted-foreground">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
