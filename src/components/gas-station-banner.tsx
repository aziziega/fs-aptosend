"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Fuel, X, Sparkles } from "lucide-react"

interface GasStationBannerProps {
  isNewUser?: boolean
  onActivate?: () => void
}

export function GasStationBanner({ isNewUser = true, onActivate }: GasStationBannerProps) {
  const [isVisible, setIsVisible] = useState(isNewUser)
  const [isActivated, setIsActivated] = useState(false)

  const handleActivate = () => {
    setIsActivated(true)
    onActivate?.()
    // Auto-hide after activation
    setTimeout(() => setIsVisible(false), 3000)
  }

  if (!isVisible) return null

  return (
    <Card className="bg-gradient-to-r from-accent/10 to-primary/10 border-accent/20 relative overflow-hidden">
      <CardContent className="p-4">
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-6 w-6 p-0"
          onClick={() => setIsVisible(false)}
        >
          <X className="h-3 w-3" />
        </Button>

        <div className="flex items-center space-x-3 pr-8">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
              <Fuel className="w-5 h-5 text-accent-foreground" />
            </div>
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-sm">Gas Station Active</h4>
              <Badge variant="secondary" className="bg-accent/20 text-accent text-xs">
                <Sparkles className="w-3 h-3 mr-1" />
                FREE
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {isActivated
                ? "Your next 3 transactions are gas-free! Welcome to AptoSend."
                : "Get your first 3 transactions for free as a new user."}
            </p>
          </div>

          {!isActivated && (
            <Button size="sm" onClick={handleActivate} className="flex-shrink-0">
              Activate
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
