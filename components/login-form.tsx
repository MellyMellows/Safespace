"use client"

import { useState, useEffect, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SafeSpaceLogo } from "@/components/safespace-logo"
import { RotatingQuotes } from "@/components/rotating-quotes"
import { AlertCircle, Eye, EyeOff } from "lucide-react"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotMsg, setForgotMsg] = useState("")
  const { login, resetPassword, user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard")
    }
  }, [user, authLoading, router])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.")
      return
    }

    setIsLoading(true)
    const result = await login(email, password)
    setIsLoading(false)

    if (result.success) {
      router.push("/dashboard")
    } else {
      setError(result.error || "Invalid email or password.")
    }
  }

  async function handleForgot(e: FormEvent) {
    e.preventDefault()
    if (!forgotEmail.trim()) return
    const result = await resetPassword(forgotEmail)
    if (result.success) {
      setForgotMsg("Check your email for a password reset link.")
    } else {
      setForgotMsg(result.error || "Could not send reset email.")
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary">
        <div className="flex flex-1 flex-col justify-between p-10">
          <SafeSpaceLogo variant="light" />

          <div className="flex flex-col items-center justify-center px-8">
            <p className="mb-6 text-sm text-primary-foreground/60 tracking-wide uppercase">Reflection</p>
            <div className="w-full max-w-md rounded-2xl bg-primary-foreground/6 border border-primary-foreground/10 p-8">
              <RotatingQuotes />
            </div>
          </div>

          <p className="text-sm text-primary-foreground/30">
            Your safe space for mental wellness.
          </p>
        </div>
      </div>

      {/* right side */}
      <div className="flex flex-1 flex-col bg-background">
        <div className="flex items-center justify-between p-6 lg:justify-end">
          <div className="lg:hidden">
            <SafeSpaceLogo />
          </div>
          <Link
            href="/register"
            className="rounded-lg border px-4 py-2 text-sm text-muted-foreground hover:bg-secondary transition-colors"
          >
            Create account
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h1 className="text-3xl font-serif text-foreground">Welcome back</h1>
              <p className="mt-2 text-muted-foreground">
                Sign in to continue your wellness journey
              </p>
            </div>

            {/* forgot password overlay */}
            {forgotOpen ? (
              <div className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold">Reset Password</h2>
                <p className="text-sm text-muted-foreground">Enter the email you signed up with and we{"'"}ll reset it for you.</p>
                <form onSubmit={handleForgot} className="flex flex-col gap-3">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    className="h-11"
                  />
                  {forgotMsg && (
                    <p className={`text-sm ${forgotMsg.includes("reset to") ? "text-primary" : "text-destructive"}`}>{forgotMsg}</p>
                  )}
                  <Button type="submit" className="h-11">Reset Password</Button>
                </form>
                <button
                  onClick={() => { setForgotOpen(false); setForgotMsg("") }}
                  className="text-sm text-primary hover:underline"
                >
                  Back to sign in
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  {error && (
                    <div role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                      <AlertCircle className="size-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <button
                        type="button"
                        onClick={() => setForgotOpen(true)}
                        className="text-xs text-muted-foreground hover:text-primary"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPw ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label={showPw ? "Hide password" : "Show password"}
                      >
                        {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="mt-2 h-11 w-full" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                  {"Don't have an account? "}
                  <Link href="/register" className="font-medium text-primary hover:underline">
                    Get started
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
