"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Send, AlertCircle, CheckCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface SendFormProps {
  walletBalance: {
    usdc: number
    usdt: number
  }
  onBack: () => void
  onSend: (data: SendTransactionData) => void
}

export interface SendTransactionData {
  token: "USDC" | "USDT"
  recipientAddress: string
  amount: number
  estimatedFee: number
}

export function SendForm({ walletBalance, onBack, onSend }: SendFormProps) {
  const [selectedToken, setSelectedToken] = useState<"USDC" | "USDT">("USDC")
  const [recipientAddress, setRecipientAddress] = useState("")
  const [amount, setAmount] = useState("")
  const [isValidating, setIsValidating] = useState(false)
  const [addressError, setAddressError] = useState("")
  const [amountError, setAmountError] = useState("")

  // Mock fee calculation - in real implementation, this would call Aptos SDK
  const estimatedFee = 0.001 // APT

  const validateAddress = (address: string) => {
    // Basic Aptos address validation (0x followed by 64 hex characters)
    const aptosAddressRegex = /^0x[a-fA-F0-9]{64}$/
    if (!address) {
      setAddressError("Recipient address is required")
      return false
    }
    if (!aptosAddressRegex.test(address)) {
      setAddressError("Invalid Aptos address format")
      return false
    }
    setAddressError("")
    return true
  }

  const validateAmount = (amountStr: string) => {
    const numAmount = Number.parseFloat(amountStr)
    const maxBalance = selectedToken === "USDC" ? walletBalance.usdc : walletBalance.usdt

    if (!amountStr) {
      setAmountError("Amount is required")
      return false
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setAmountError("Amount must be greater than 0")
      return false
    }
    if (numAmount > maxBalance) {
      setAmountError(`Insufficient balance. Max: ${maxBalance.toFixed(2)} ${selectedToken}`)
      return false
    }
    if (numAmount < 0.01) {
      setAmountError("Minimum amount is 0.01")
      return false
    }
    setAmountError("")
    return true
  }

  const handleAddressChange = (value: string) => {
    setRecipientAddress(value)
    if (value) {
      validateAddress(value)
    } else {
      setAddressError("")
    }
  }

  const handleAmountChange = (value: string) => {
    setAmount(value)
    if (value) {
      validateAmount(value)
    } else {
      setAmountError("")
    }
  }

  const handleMaxClick = () => {
    const maxBalance = selectedToken === "USDC" ? walletBalance.usdc : walletBalance.usdt
    const maxSendable = Math.max(0, maxBalance - 0.01) // Leave small buffer
    setAmount(maxSendable.toFixed(2))
    validateAmount(maxSendable.toString())
  }

  const handleSend = () => {
    const isAddressValid = validateAddress(recipientAddress)
    const isAmountValid = validateAmount(amount)

    if (isAddressValid && isAmountValid) {
      const sendData: SendTransactionData = {
        token: selectedToken,
        recipientAddress,
        amount: Number.parseFloat(amount),
        estimatedFee,
      }
      onSend(sendData)
    }
  }

  const isFormValid = recipientAddress && amount && !addressError && !amountError

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Send Stablecoins</h2>
          <p className="text-muted-foreground">Transfer tokens to any Aptos address</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Send className="w-5 h-5" />
            <span>Transfer Details</span>
          </CardTitle>
          <CardDescription>Enter the recipient details and amount to send</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Token Selection */}
          <div className="space-y-2">
            <Label htmlFor="token">Select Token</Label>
            <Select value={selectedToken} onValueChange={(value: "USDC" | "USDT") => setSelectedToken(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USDC">
                  <div className="flex items-center justify-between w-full">
                    <span>USDC</span>
                    <span className="text-muted-foreground ml-4">Balance: ${walletBalance.usdc.toFixed(2)}</span>
                  </div>
                </SelectItem>
                <SelectItem value="USDT">
                  <div className="flex items-center justify-between w-full">
                    <span>USDT</span>
                    <span className="text-muted-foreground ml-4">Balance: ${walletBalance.usdt.toFixed(2)}</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Recipient Address */}
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient Address</Label>
            <Input
              id="recipient"
              placeholder="0x1234567890abcdef..."
              value={recipientAddress}
              onChange={(e) => handleAddressChange(e.target.value)}
              className={addressError ? "border-destructive" : ""}
            />
            {addressError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{addressError}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className={amountError ? "border-destructive pr-16" : "pr-16"}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1 h-8 px-2 text-xs"
                onClick={handleMaxClick}
              >
                MAX
              </Button>
            </div>
            {amountError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{amountError}</AlertDescription>
              </Alert>
            )}
          </div>

          {/* Transaction Summary */}
          {amount && !amountError && (
            <Card className="bg-muted/50">
              <CardContent className="p-4 space-y-3">
                <h4 className="font-medium text-sm">Transaction Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-medium">
                      {Number.parseFloat(amount).toFixed(2)} {selectedToken}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network Fee</span>
                    <span className="font-medium">~{estimatedFee} APT</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-medium">
                    <span>Total to Send</span>
                    <span>
                      {Number.parseFloat(amount).toFixed(2)} {selectedToken}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Send Button */}
          <Button onClick={handleSend} disabled={!isFormValid || isValidating} className="w-full h-12" size="lg">
            <Send className="w-5 h-5 mr-2" />
            {isValidating ? "Validating..." : `Send ${selectedToken}`}
          </Button>

          {/* Info */}
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Transactions on Aptos Testnet are fast and have very low fees. Your transfer will be processed within
              seconds.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
