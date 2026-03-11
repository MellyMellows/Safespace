"use client"

import { useState, useEffect, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SafeSpaceLogo } from "@/components/safespace-logo"
import { ArrowLeft, Moon, Sun, Eye, EyeOff } from "lucide-react"

export function SettingsView() {
  const { user, darkMode, toggleDarkMode, updateProfile, changePassword, isLoading: authLoading, isDemo } = useAuth()
  const router = useRouter()

  const [name, setName] = useState(user?.name ?? "")
  const [email, setEmail] = useState(user?.email ?? "")
  const [profileMsg, setProfileMsg] = useState("")
  const [profileLoading, setProfileLoading] = useState(false)

  const [newPw, setNewPw] = useState("")
  const [confirmPw, setConfirmPw] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [pwMsg, setPwMsg] = useState("")
  const [pwError, setPwError] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) router.push("/")
  }, [user, router, authLoading])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!user) return null

  async function handleProfile(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      setProfileMsg("Please fill in both fields.")
      return
    }
    setProfileLoading(true)
    const result = await updateProfile(name, email)
    setProfileLoading(false)
    if (result.success) {
      setProfileMsg("Profile updated!")
    } else {
      setProfileMsg(result.error || "Failed to update profile.")
    }
    setTimeout(() => setProfileMsg(""), 3000)
  }

  async function handlePassword(e: FormEvent) {
    e.preventDefault()
    setPwMsg("")
    setPwError(false)

    if (!newPw || !confirmPw) {
      setPwMsg("Fill in all password fields.")
      setPwError(true)
      return
    }
    if (newPw.length < 6) {
      setPwMsg("New password must be at least 6 characters.")
      setPwError(true)
      return
    }
    if (newPw !== confirmPw) {
      setPwMsg("New passwords don't match.")
      setPwError(true)
      return
    }

    setPwLoading(true)
    const result = await changePassword(newPw)
    setPwLoading(false)

    if (result.success) {
      setPwMsg("Password changed!")
      setPwError(false)
      setNewPw("")
      setConfirmPw("")
      setTimeout(() => setPwMsg(""), 3000)
    } else {
      setPwMsg(result.error || "Failed to change password.")
      setPwError(true)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <SafeSpaceLogo />
          <Button variant="outline" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="size-4" /> Back
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
        <h1 className="text-2xl font-serif">Settings</h1>

        {/* profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="settings-name">Name</Label>
                <Input id="settings-name" value={name} onChange={e => setName(e.target.value)} className="h-10" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="settings-email">Email</Label>
                <Input id="settings-email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="h-10" />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" size="sm" disabled={profileLoading}>
                  {profileLoading ? "Saving..." : "Save Changes"}
                </Button>
                {profileMsg && <p className="text-sm text-primary">{profileMsg}</p>}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* change password */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePassword} className="flex flex-col gap-4">
              {isDemo && (
                <p className="text-sm text-muted-foreground">Password changes are disabled in demo mode.</p>
              )}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="new-pw">New Password</Label>
                <Input id="new-pw" type={showPw ? "text" : "password"} value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="At least 6 characters" className="h-10" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="confirm-new-pw">Confirm New Password</Label>
                <Input id="confirm-new-pw" type={showPw ? "text" : "password"} value={confirmPw} onChange={e => setConfirmPw(e.target.value)} className="h-10" />
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" size="sm" disabled={pwLoading || isDemo}>
                  {pwLoading ? "Updating..." : "Update Password"}
                </Button>
                {pwMsg && <p className={`text-sm ${pwError ? "text-destructive" : "text-primary"}`}>{pwMsg}</p>}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Switch between light and dark themes</p>
              </div>
              <button
                onClick={toggleDarkMode}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${darkMode ? "bg-primary" : "bg-secondary"}`}
                aria-label="Toggle dark mode"
              >
                <span className={`inline-flex size-5 items-center justify-center rounded-full bg-card shadow transition-transform ${darkMode ? "translate-x-6" : "translate-x-1"}`}>
                  {darkMode ? <Moon className="size-3" /> : <Sun className="size-3" />}
                </span>
              </button>
            </div>
          </CardContent>
        </Card>

        
      </main>
    </div>
  )
}
