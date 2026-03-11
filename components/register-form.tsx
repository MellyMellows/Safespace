"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SafeSpaceLogo } from "@/components/safespace-logo"
import { RotatingQuotes } from "@/components/rotating-quotes"
import { AlertCircle, Eye, EyeOff } from "lucide-react"

export function RegisterForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const router = useRouter()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")

    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Please fill in all fields.")
      return
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email.")
      return
    }

    setIsLoading(true)
    const result = await register(name, email, password)
    setIsLoading(false)

    if (result.success) {
      setSuccess(true)
    } else {
      setError(result.error || "An account with this email already exists.")
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary">
        <div className="flex flex-1 flex-col justify-between p-10">
          <SafeSpaceLogo variant="light" />

          <div className="flex flex-col items-center justify-center px-8">
            <p className="mb-6 text-sm text-primary-foreground/60 tracking-wide uppercase">Start your journey</p>
            <div className="w-full max-w-md rounded-2xl bg-primary-foreground/[0.06] border border-primary-foreground/10 p-8">
              <RotatingQuotes />
            </div>

            <div className="mt-8 flex flex-col gap-2 text-sm text-primary-foreground/50">
              <p>Track your mood daily</p>
              <p>Journal your thoughts privately</p>
              <p>Get personalized wellness tips</p>
            </div>
          </div>

          <p className="text-sm text-primary-foreground/30">
            Free forever. No credit card needed.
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
            href="/"
            className="rounded-lg border px-4 py-2 text-sm text-muted-foreground hover:bg-secondary transition-colors"
          >
            Sign in
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h1 className="text-3xl font-serif text-foreground">Create your account</h1>
              <p className="mt-2 text-muted-foreground">Start tracking your wellness today</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                  <AlertCircle className="size-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="reg-email">Email</Label>
                <Input id="reg-email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="h-11" />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="reg-pw">Password</Label>
                <div className="relative">
                  <Input id="reg-pw" type={showPw ? "text" : "password"} placeholder="At least 6 characters" value={password} onChange={e => setPassword(e.target.value)} className="h-11 pr-10" />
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

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="reg-pw2">Confirm Password</Label>
                <Input id="reg-pw2" type={showPw ? "text" : "password"} placeholder="Re-enter password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="h-11" />
              </div>

              <Button type="submit" size="lg" className="mt-2 h-11 w-full" disabled={isLoading}>
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            {success ? (
              <div className="mt-6 rounded-lg bg-primary/10 p-4 text-center">
                <p className="text-sm text-primary font-medium">Check your email to confirm your account!</p>
                <p className="mt-2 text-xs text-muted-foreground">Then you can sign in.</p>
              </div>
            ) : (
              <p className="mt-8 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/" className="font-medium text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
