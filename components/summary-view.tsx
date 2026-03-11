"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SafeSpaceLogo } from "@/components/safespace-logo"
import { LogOut, ArrowLeft, TrendingUp, BarChart3, Heart, Lightbulb, Moon, Sun, Menu, X, Settings } from "lucide-react"

function moodLabel(v: number) {
  const labels = ["", "Very Low", "Low", "Neutral", "Good", "Very Good"]
  return labels[v] || "Unknown"
}

function moodEmoji(v: number) {
  const e = ["", "😞", "😟", "😐", "😊", "🤩"]
  return e[v] || "😐"
}

function moodColor(v: number) {
  const c = ["", "bg-red-400", "bg-orange-400", "bg-amber-400", "bg-emerald-400", "bg-teal-500"]
  return c[v] || "bg-muted"
}

function getAdvice(avg: number) {
  if (avg <= 2) return {
    title: "Let's take it gentle",
    emoji: "🧡",
    message: "It looks like things have been tough recently. That takes courage to face. Consider reaching out to someone you trust, even a small conversation can lighten things.",
    tips: [
      "Talk to someone you trust today",
      "Try the 5-4-3-2-1 grounding technique",
      "Allow yourself rest without guilt",
      "Write down 3 small things you did today",
    ],
  }
  if (avg <= 3) return {
    title: "Building steady ground",
    emoji: "🌱",
    message: "You're in a balanced place. Small consistent habits often matter more than big changes. Try weaving tiny moments of joy into your routine.",
    tips: [
      "Start your day with 5 min of quiet breathing",
      "Take a short walk outside",
      "Drink an extra glass of water",
      "Write one thing you're looking forward to",
    ],
  }
  if (avg <= 4) return {
    title: "Riding the momentum",
    emoji: "✨",
    message: "You're doing well! Your entries show positive momentum. Now is a great time to reflect on what's working and lean into those habits.",
    tips: [
      "Journal about what made your day good",
      "Share a kind word with someone",
      "Try a new creative activity",
      "Set one small goal for tomorrow",
    ],
  }
  return {
    title: "You're thriving!",
    emoji: "🌟",
    message: "Wonderful! You're in a great place. This is the perfect time to strengthen your routines and share your energy with others.",
    tips: [
      "Write a gratitude note to someone",
      "Try teaching a skill you enjoy",
      "Challenge yourself with something new",
      "Celebrate this streak - you earned it!",
    ],
  }
}

const boosters = [
  { emoji: "🚶", title: "Go for a walk", desc: "Even 10 minutes can help" },
  { emoji: "🎵", title: "Listen to music", desc: "Put on something uplifting" },
  { emoji: "📓", title: "Journal freely", desc: "Write without judgment for 5 min" },
  { emoji: "☕", title: "Mindful break", desc: "Make tea or coffee slowly" },
  { emoji: "💬", title: "Text a friend", desc: "Small connection goes a long way" },
  { emoji: "🌿", title: "Step outside", desc: "Fresh air does wonders" },
]

export function SummaryView() {
  const { user, entries, logout, darkMode, toggleDarkMode, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [aiAdvice, setAiAdvice] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(false)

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

  const hasEntries = entries.length > 0
  const avg = hasEntries ? entries.reduce((s, e) => s + e.moodValue, 0) / entries.length : 0
  const high = hasEntries ? Math.max(...entries.map(e => e.moodValue)) : 0
  const low = hasEntries ? Math.min(...entries.map(e => e.moodValue)) : 0
  const advice = getAdvice(avg)

  async function fetchAiAdvice() {
    setAiLoading(true)
    setAiError(false)
    try {
      const res = await fetch("/api/wellness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      })
      if (!res.ok) throw new Error("bad response")
      const data = await res.json()
      setAiAdvice(data.advice)
    } catch {
      setAiError(true)
    } finally {
      setAiLoading(false)
    }
  }

  const distribution = [1, 2, 3, 4, 5].map(v => ({
    value: v,
    count: entries.filter(e => e.moodValue === v).length,
  }))
  const maxCount = Math.max(...distribution.map(d => d.count), 1)

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <SafeSpaceLogo />
          <div className="hidden sm:flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="size-4" /> Dashboard
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.push("/settings")}>
              <Settings className="size-4" /> Settings
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleDarkMode} className="size-9" aria-label="Toggle dark mode">
              {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5">
              <div className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {user.name.charAt(0)}
              </div>
              <span className="text-sm font-medium">{user.name.split(" ")[0]}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={logout} className="size-9">
              <LogOut className="size-4" />
              <span className="sr-only">Sign out</span>
            </Button>
          </div>

          <button className="sm:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="sm:hidden border-t bg-card px-4 py-3 flex flex-col gap-2">
            <Button variant="outline" size="sm" className="justify-start" onClick={() => { router.push("/dashboard"); setMobileMenuOpen(false) }}>
              <ArrowLeft className="size-4" /> Dashboard
            </Button>
            <Button variant="outline" size="sm" className="justify-start" onClick={() => { router.push("/settings"); setMobileMenuOpen(false) }}>
              <Settings className="size-4" /> Settings
            </Button>
            <Button variant="outline" size="sm" className="justify-start" onClick={toggleDarkMode}>
              {darkMode ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {darkMode ? "Light mode" : "Dark mode"}
            </Button>
            <Button variant="outline" size="sm" className="justify-start text-destructive" onClick={logout}>
              <LogOut className="size-4" /> Sign out
            </Button>
          </div>
        )}
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-serif text-foreground sm:text-3xl">Wellness Insights</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your mood analysis and personalized recommendations</p>
        </div>

        {!hasEntries ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <span className="text-4xl">📊</span>
              <div>
                <p className="font-medium">No insights yet</p>
                <p className="text-sm text-muted-foreground mt-1">Log your first mood check-in to start seeing your wellness trends here.</p>
              </div>
              <Button onClick={() => router.push("/dashboard")}>Go to Dashboard</Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Card>
                <CardContent className="flex items-center gap-3 py-4">
                  <TrendingUp className="size-5 text-primary" />
                  <div>
                    <p className="text-xl font-bold">{avg.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Avg Mood</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-3 py-4">
                  <Heart className="size-5 text-primary" />
                  <div>
                    <p className="text-xl font-bold">{entries.length}</p>
                    <p className="text-xs text-muted-foreground">Check-Ins</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-3 py-4">
                  <span className="text-xl">{moodEmoji(high)}</span>
                  <div>
                    <p className="text-xl font-bold">{moodLabel(high)}</p>
                    <p className="text-xs text-muted-foreground">Best</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-3 py-4">
                  <span className="text-xl">{moodEmoji(Math.round(avg))}</span>
                  <div>
                    <p className="text-xl font-bold">{moodLabel(Math.round(avg))}</p>
                    <p className="text-xs text-muted-foreground">Trend</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* timeline */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-serif flex items-center gap-2">
                    <BarChart3 className="size-4 text-primary" />
                    Mood Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end gap-1.5" style={{ minHeight: "140px" }}>
                    {entries.map(entry => (
                      <div key={entry.id} className="group flex flex-1 flex-col items-center gap-1">
                        <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                          {moodEmoji(entry.moodValue)}
                        </span>
                        <div
                          className={`w-full rounded-t ${moodColor(entry.moodValue)} transition-opacity group-hover:opacity-80`}
                          style={{ height: `${entry.moodValue * 24}px` }}
                        />
                        <span className="text-[9px] text-muted-foreground">{entry.date.split(",")[0]}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2">
                    <span>Low: {moodEmoji(low)} {moodLabel(low)}</span>
                    <span>High: {moodEmoji(high)} {moodLabel(high)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* distribution */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-serif flex items-center gap-2">
                    <TrendingUp className="size-4 text-primary" />
                    Mood Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    {distribution.map(item => (
                      <div key={item.value} className="flex items-center gap-2">
                        <span className="w-20 flex items-center gap-1.5 text-sm">
                          <span>{moodEmoji(item.value)}</span>
                          {moodLabel(item.value)}
                        </span>
                        <div className="flex-1 h-7 rounded bg-secondary overflow-hidden">
                          <div
                            className={`h-full rounded ${moodColor(item.value)} flex items-center`}
                            style={{ width: `${maxCount > 0 ? Math.max((item.count / maxCount) * 100, item.count > 0 ? 8 : 0) : 0}%` }}
                          >
                            {item.count > 0 && <span className="pl-2 text-xs font-semibold text-white">{item.count}</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ai advice */}
            <Card className="border-primary/20">
              <CardHeader className="bg-primary/5 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 font-serif">
                    <Lightbulb className="size-5 text-primary" />
                    {aiAdvice ? "AI Wellness Insight" : advice.title} <span>{advice.emoji}</span>
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchAiAdvice}
                    disabled={aiLoading}
                    className="text-xs"
                  >
                    {aiLoading ? "Thinking..." : aiAdvice ? "Refresh" : "Get AI Advice"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-5">
                {aiAdvice ? (
                  <div className="text-sm leading-relaxed whitespace-pre-line">{aiAdvice}</div>
                ) : aiError ? (
                  <div>
                    <p className="text-sm text-destructive mb-3">Could not get AI advice right now. Here are some suggestions based on your mood:</p>
                    <p className="text-sm leading-relaxed mb-4">{advice.message}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {advice.tips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-2 rounded-lg border p-3 text-sm">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                          <span className="leading-relaxed">{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm leading-relaxed mb-4">{advice.message}</p>
                    <p className="text-sm font-semibold mb-2">Things you can try:</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {advice.tips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-2 rounded-lg border p-3 text-sm">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                          <span className="leading-relaxed">{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* boosters */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-serif">Quick Mood Boosters</CardTitle>
                <p className="text-sm text-muted-foreground">Simple things to try right now</p>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {boosters.map(b => (
                    <div key={b.title} className="flex items-start gap-3 rounded-lg border p-3 hover:bg-secondary/40 transition-colors">
                      <span className="text-xl mt-0.5">{b.emoji}</span>
                      <div>
                        <p className="text-sm font-medium">{b.title}</p>
                        <p className="text-xs text-muted-foreground">{b.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <div className="flex justify-center pb-4">
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="size-4" /> Back to Dashboard
          </Button>
        </div>
      </main>
    </div>
  )
}
