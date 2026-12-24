"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState("Bella Institute")
  const [supportEmail, setSupportEmail] = useState("support@bellainstitute.com")
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    console.log("[v0] Saving admin settings")
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage platform settings and configuration.</p>
      </div>

      {saved && (
        <Alert className="bg-primary/10 border-primary/20">
          <AlertDescription className="text-foreground">Settings saved successfully!</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="siteName" className="text-sm font-medium">
              Site Name
            </label>
            <Input id="siteName" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
          </div>

          <div className="space-y-2">
            <label htmlFor="supportEmail" className="text-sm font-medium">
              Support Email
            </label>
            <Input
              id="supportEmail"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave}>Save Settings</Button>
    </div>
  )
}
