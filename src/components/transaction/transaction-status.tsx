"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock, ExternalLink, ArrowLeft, Copy } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { SendTransactionData } from "./send-form"

export type TransactionStatus = "pending" | "success" | "failed"

export interface Transaction {
  id: string
  hash?: string
  status: TransactionStatus
  data: SendTransactionData
  timestamp: Date
  errorMessage?: string
}

interface TransactionStatusProps {
  transaction: Transaction
  onBack: () => void
  onNewTransaction: () => void
}

export function TransactionStatus({ transaction, onBack, onNewTransaction }: TransactionStatusProps) {
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (transaction.status === "pending") {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev
          return prev + Math.random() * 15
        })
      }, 500)

      return () => clearInterval(interval)
    } else {
      setProgress(100)
    }
  }, [transaction.status])

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const getStatusIcon = () => {
    switch (transaction.status) {
      case "pending":
        return <Clock className="w-8 h-8 text-accent animate-pulse" />
      case "success":
        return <CheckCircle className="w-8 h-8 text-green-500" />
      case "failed":
        return <XCircle className="w-8 h-8 text-destructive" />
    }
  }

  const getStatusColor = () => {
    switch (transaction.status) {
      case "pending":
        return "bg-accent/10 border-accent/20"
      case "success":
        return "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
      case "failed":
        return "bg-destructive/10 border-destructive/20"
    }
  }

  const getStatusText = () => {
    switch (transaction.status) {
      case "pending":
        return "Processing Transaction"
      case "success":
        return "Transaction Successful"
      case "failed":
        return "Transaction Failed"
    }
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
          <h2 className="text-2xl font-bold text-foreground">Transaction Status</h2>
          <p className="text-muted-foreground">Track your stablecoin transfer</p>
        </div>
      </div>

      {/* Status Card */}
      <Card className={getStatusColor()}>
        <CardContent className="p-8 text-center space-y-6">
          <div className="flex justify-center">{getStatusIcon()}</div>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold">{getStatusText()}</h3>
            {transaction.status === "pending" && (
              <p className="text-muted-foreground">Your transaction is being processed on the Aptos network</p>
            )}
            {transaction.status === "success" && (
              <p className="text-muted-foreground">Your stablecoins have been successfully transferred</p>
            )}
            {transaction.status === "failed" && (
              <p className="text-muted-foreground">
                {transaction.errorMessage || "Transaction failed. Please try again."}
              </p>
            )}
          </div>

          {transaction.status === "pending" && (
            <div className="space-y-2">
              <Progress value={progress} className="w-full max-w-md mx-auto" />
              <p className="text-sm text-muted-foreground">Estimated completion: ~30 seconds</p>
            </div>
          )}

          {transaction.status === "success" && (
            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              Confirmed on Aptos
            </Badge>
          )}
        </CardContent>
      </Card>

      {/* Transaction Details */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction Details</CardTitle>
          <CardDescription>Summary of your transfer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Amount</p>
              <p className="text-lg font-semibold">
                {transaction.data.amount.toFixed(2)} {transaction.data.token}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Network Fee</p>
              <p className="text-lg font-semibold">{transaction.data.estimatedFee} APT</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Recipient Address</p>
            <div className="flex items-center space-x-2 p-2 bg-muted rounded-md">
              <code className="text-sm flex-1 truncate">{transaction.data.recipientAddress}</code>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.data.recipientAddress)}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {transaction.hash && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Transaction Hash</p>
              <div className="flex items-center space-x-2 p-2 bg-muted rounded-md">
                <code className="text-sm flex-1 truncate">{transaction.hash}</code>
                <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.hash!)}>
                  <Copy className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <a
                    href={`https://explorer.aptoslabs.com/txn/${transaction.hash}?network=testnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Timestamp</p>
            <p className="text-sm">{transaction.timestamp.toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        {transaction.status === "success" && (
          <Button onClick={onNewTransaction} className="flex-1">
            Send Another Transaction
          </Button>
        )}
        {transaction.status === "failed" && (
          <Button onClick={onNewTransaction} className="flex-1">
            Try Again
          </Button>
        )}
        <Button variant="outline" onClick={onBack} className="flex-1 bg-transparent">
          Back to Dashboard
        </Button>
      </div>

      {/* Copy Feedback */}
      {copied && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>Copied to clipboard!</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
