"use client"

import { useState, useEffect, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SafeSpaceLogo } from "@/components/safespace-logo"
import { LogOut, Send, BarChart3, Flame, Calendar, Moon, Sun, Menu, X, Trash2, Settings, Pencil } from "lucide-react"

const moods = [
  { value: 1, label: "Very Low", emoji: "😞", bg: "bg-red-100 text-red-700 border-red-200 hover:bg-red-150", active: "bg-red-500 text-red-50 border-red-500" },
  { value: 2, label: "Low", emoji: "😟", bg: "bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-150", active: "bg-orange-500 text-orange-50 border-orange-500" },
  { value: 3, label: "Okay", emoji: "😐", bg: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-150", active: "bg-amber-500 text-amber-50 border-amber-500" },
  { value: 4, label: "Good", emoji: "😊", bg: "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-150", active: "bg-emerald-500 text-emerald-50 border-emerald-500" },
  { value: 5, label: "Great", emoji: "🤩", bg: "bg-teal-100 text-teal-700 border-teal-200 hover:bg-teal-150", active: "bg-teal-600 text-teal-50 border-teal-600" },
]

function moodEmoji(v: number) {
  return moods.find(m => m.value === v)?.emoji ?? "😐"
}

function moodColor(v: number) {
  const c = ["", "bg-red-400", "bg-orange-400", "bg-amber-400", "bg-emerald-400", "bg-teal-500"]
  return c[v] || "bg-muted"
}

function moodBorder(v: number) {
  const b = ["", "border-l-red-400", "border-l-orange-400", "border-l-amber-400", "border-l-emerald-400", "border-l-teal-500"]
  return b[v] || ""
}

export function DashboardView() {
  const [mood, setMood] = useState<number | null>(null)
  const [journal, setJournal] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [greeting, setGreeting] = useState("day")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState("")
  const { user, entries, logout, addEntry, deleteEntry, updateEntry, darkMode, toggleDarkMode, isLoading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const h = new Date().getHours()
    if (h < 12) setGreeting("morning")
    else if (h < 17) setGreeting("afternoon")
    else setGreeting("evening")
  }, [])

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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (mood === null) return

    const label = moods.find(m => m.value === mood)?.label ?? String(mood)
    await addEntry(label, mood, journal)
    setMood(null)
    setJournal("")
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  function startEdit(id: string, currentJournal: string) {
    setEditingId(id)
    setEditText(currentJournal)
  }

  async function saveEdit() {
    if (editingId) {
      await updateEntry(editingId, editText)
      setEditingId(null)
      setEditText("")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <SafeSpaceLogo />
          {/* desktop nav */}
          <div className="hidden sm:flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.push("/summary")}>
              <BarChart3 className="size-4" />
              Insights
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.push("/settings")}>
              <Settings className="size-4" />
              Settings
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

          {/* mobile hamburger */}
          <button className="sm:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* mobile dropdown */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t bg-card px-4 py-3 flex flex-col gap-2">
            <Button variant="outline" size="sm" className="justify-start" onClick={() => { router.push("/summary"); setMobileMenuOpen(false) }}>
              <BarChart3 className="size-4" /> Insights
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-serif text-foreground sm:text-3xl">
              Good {greeting}, {user.name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Take a moment to check in with yourself.</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
              <Flame className="size-4 text-accent-foreground" />
              <span className="text-sm font-semibold">{entries.length}</span>
              <span className="text-xs text-muted-foreground">check-ins</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
              <Calendar className="size-4 text-primary" />
              <span className="text-xs text-muted-foreground">Today</span>
            </div>
          </div>
        </div>

        {/* mood form */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-serif">How are you feeling?</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <Label className="mb-2 block text-sm">Select your mood</Label>
                <div className="grid grid-cols-5 gap-2">
                  {moods.map(m => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setMood(m.value)}
                      className={`flex flex-col items-center gap-1 rounded-lg border-2 py-3 transition-all duration-150 ${
                        mood === m.value ? m.active + " scale-[1.04] shadow-md" : m.bg
                      }`}
                    >
                      <span className="text-2xl sm:text-3xl">{m.emoji}</span>
                      <span className="text-[10px] font-medium sm:text-xs">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="journal" className="mb-1.5 block text-sm">
                  Journal <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  id="journal"
                  placeholder="What's on your mind today..."
                  value={journal}
                  onChange={e => setJournal(e.target.value)}
                  className="min-h-24 resize-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={mood === null} className="h-10 sm:px-6">
                  <Send className="size-4" />
                  Submit
                </Button>
                {submitted && (
                  <p className="text-sm text-primary font-medium" role="status">Recorded!</p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* entries */}
        {entries.length > 0 ? (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-serif">Recent Check-Ins</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => router.push("/summary")}>
                  View all
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {[...entries].reverse().slice(0, 5).map(entry => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-3 rounded-lg border border-l-4 ${moodBorder(entry.moodValue)} p-3 transition-colors hover:bg-secondary/40`}
                  >
                    <div className={`flex size-10 flex-shrink-0 items-center justify-center rounded-lg ${moodColor(entry.moodValue)}/15 text-xl`}>
                      {moodEmoji(entry.moodValue)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{entry.mood}</span>
                        <span className="text-xs text-muted-foreground">{entry.date}</span>
                      </div>
                      {editingId === entry.id ? (
                        <div className="mt-1 flex gap-2">
                          <input
                            className="flex-1 text-xs border rounded px-2 py-1 bg-background"
                            value={editText}
                            onChange={e => setEditText(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") saveEdit() }}
                          />
                          <button onClick={saveEdit} className="text-xs text-primary font-medium">Save</button>
                          <button onClick={() => setEditingId(null)} className="text-xs text-muted-foreground">Cancel</button>
                        </div>
                      ) : entry.journal ? (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{entry.journal}</p>
                      ) : null}
                    </div>
                    <div className="flex flex-shrink-0 gap-1">
                      <button
                        onClick={() => startEdit(entry.id, entry.journal)}
                        className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        aria-label="Edit entry"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        onClick={async () => await deleteEntry(entry.id)}
                        className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <span className="text-4xl">🌱</span>
              <p className="text-muted-foreground">No check-ins yet. Use the form above to log your first mood!</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
