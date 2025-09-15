"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export type NotificationType = "success" | "error" | "info"

interface NotificationToastProps {
  type: NotificationType
  title: string
  message: string
  isVisible: boolean
  onClose: () => void
  duration?: number
}

export function NotificationToast({
  type,
  title,
  message,
  isVisible,
  onClose,
  duration = 5000,
}: NotificationToastProps) {
  const [shouldRender, setShouldRender] = useState(isVisible)

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true)
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      return () => clearTimeout(timer)
    } else {
      const timer = setTimeout(() => setShouldRender(false), 300)
      return () => clearTimeout(timer)
    }
  }, [isVisible, duration, onClose])

  if (!shouldRender) return null

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case "error":
        return <XCircle className="w-5 h-5 text-destructive" />
      case "info":
        return <AlertCircle className="w-5 h-5 text-accent" />
    }
  }

  const getBorderColor = () => {
    switch (type) {
      case "success":
        return "border-green-200 dark:border-green-800"
      case "error":
        return "border-destructive/20"
      case "info":
        return "border-accent/20"
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm">
      <Card
        className={cn(
          "transition-all duration-300 shadow-lg",
          getBorderColor(),
          isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0",
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            {getIcon()}
            <div className="flex-1 space-y-1">
              <h4 className="font-semibold text-sm">{title}</h4>
              <p className="text-xs text-muted-foreground">{message}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
