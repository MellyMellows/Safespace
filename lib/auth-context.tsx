"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

type User = {
  name: string
  email: string
}

type MoodEntry = {
  id: string
  mood: string
  moodValue: number
  journal: string
  date: string
}

type AuthResult = { success: true } | { success: false; error: string }

type AuthContextType = {
  user: User | null
  entries: MoodEntry[]
  darkMode: boolean
  isLoading: boolean
  isDemo: boolean
  login: (email: string, password: string) => Promise<AuthResult>
  register: (name: string, email: string, password: string) => Promise<AuthResult>
  logout: () => Promise<void>
  addEntry: (mood: string, moodValue: number, journal: string) => Promise<void>
  deleteEntry: (id: string) => Promise<void>
  updateEntry: (id: string, journal: string) => Promise<void>
  toggleDarkMode: () => void
  updateProfile: (name: string, email: string) => Promise<AuthResult>
  changePassword: (newPw: string) => Promise<AuthResult>
  resetPassword: (email: string) => Promise<AuthResult>
}

const AuthContext = createContext<AuthContextType | null>(null)

// Demo account credentials
const DEMO_EMAIL = "demo@safespace.app"
const DEMO_PASSWORD = "demo1234"
const DEMO_USER: User = { name: "Jamie Rivera", email: DEMO_EMAIL }
const DEMO_ENTRIES: MoodEntry[] = [
  { id: "1",  mood: "Okay",     moodValue: 3, journal: "Back to work after the weekend. Coffee is keeping me going.", date: "Mon, Feb 3" },
  { id: "2",  mood: "Good",     moodValue: 4, journal: "Had a really solid gym session after work. Feeling more energised.", date: "Tue, Feb 4" },
  { id: "3",  mood: "Low",      moodValue: 2, journal: "Rough morning — missed the bus and spilled coffee on my shirt.", date: "Wed, Feb 5" },
  { id: "4",  mood: "Okay",     moodValue: 3, journal: "Slowly getting back on track. Took a short walk at lunch.", date: "Thu, Feb 6" },
  { id: "5",  mood: "Good",     moodValue: 4, journal: "Finished a big project at work. Huge relief.", date: "Fri, Feb 7" },
  { id: "6",  mood: "Great",    moodValue: 5, journal: "Weekend brunch with friends. Laughed a lot, felt really present.", date: "Sat, Feb 8" },
  { id: "7",  mood: "Good",     moodValue: 4, journal: "Quiet Sunday. Cooked a proper meal and read for an hour.", date: "Sun, Feb 9" },
  { id: "8",  mood: "Okay",     moodValue: 3, journal: "Monday again. Nothing bad, just low motivation.", date: "Mon, Feb 10" },
  { id: "9",  mood: "Very Low", moodValue: 1, journal: "Got some difficult news from home. Hard day to get through.", date: "Tue, Feb 11" },
  { id: "10", mood: "Low",      moodValue: 2, journal: "Still feeling heavy from yesterday. Kept to myself mostly.", date: "Wed, Feb 12" },
  { id: "11", mood: "Okay",     moodValue: 3, journal: "Called mum in the evening. That helped more than I expected.", date: "Thu, Feb 13" },
  { id: "12", mood: "Good",     moodValue: 4, journal: "Valentine's Day — had a nice evening, made pasta from scratch.", date: "Fri, Feb 14" },
  { id: "13", mood: "Great",    moodValue: 5, journal: "Long hike with the group. Fresh air and great views. Needed this.", date: "Sat, Feb 15" },
  { id: "14", mood: "Good",     moodValue: 4, journal: "Productive Sunday reset — cleaned the flat, meal prepped, early night.", date: "Sun, Feb 16" },
  { id: "15", mood: "Okay",     moodValue: 3, journal: "Decent day at work. Nothing exciting but nothing stressful either.", date: "Mon, Feb 17" },
  { id: "16", mood: "Good",     moodValue: 4, journal: "Team lunch today. Nice to catch up with colleagues properly.", date: "Tue, Feb 18" },
  { id: "17", mood: "Good",     moodValue: 4, journal: "Yoga class in the evening left me feeling calm and stretched out.", date: "Wed, Feb 19" },
  { id: "18", mood: "Okay",     moodValue: 3, journal: "Bit tired. Long meeting in the afternoon drained me.", date: "Thu, Feb 20" },
  { id: "19", mood: "Great",    moodValue: 5, journal: "Got positive feedback from my manager. Feeling valued and motivated.", date: "Fri, Feb 21" },
  { id: "20", mood: "Good",     moodValue: 4, journal: "Slept in, had a slow morning. Really restorative.", date: "Sat, Feb 22" },
  { id: "21", mood: "Good",     moodValue: 4, journal: "Movie night at home. Good film, great snacks.", date: "Sun, Feb 23" },
  { id: "22", mood: "Okay",     moodValue: 3, journal: "Month-end crunch at work starting. Managing it okay so far.", date: "Mon, Feb 24" },
  { id: "23", mood: "Low",      moodValue: 2, journal: "Overloaded with tasks. Felt like I was barely keeping up.", date: "Tue, Feb 25" },
  { id: "24", mood: "Okay",     moodValue: 3, journal: "Took a proper lunch break away from my desk. Small but it helped.", date: "Wed, Feb 26" },
  { id: "25", mood: "Good",     moodValue: 4, journal: "Caught up on the backlog. Feeling more in control now.", date: "Thu, Feb 27" },
  { id: "26", mood: "Great",    moodValue: 5, journal: "Last day of February. Reflected on the month — overall pretty good.", date: "Fri, Feb 28" },
  { id: "27", mood: "Good",     moodValue: 4, journal: "First day of March. Fresh start energy.", date: "Sat, Mar 1" },
  { id: "28", mood: "Good",     moodValue: 4, journal: "Had a productive morning and a nice walk outside.", date: "Mon, Mar 3" },
  { id: "29", mood: "Okay",     moodValue: 3, journal: "Feeling okay, a bit tired but staying positive.", date: "Tue, Mar 4" },
  { id: "30", mood: "Great",    moodValue: 5, journal: "Great day — everything clicked. Caught up with an old friend too.", date: "Wed, Mar 5" },
  { id: "31", mood: "Good",     moodValue: 4, journal: "Feeling grounded. Looking forward to the weekend.", date: "Thu, Mar 6" },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [entries, setEntries] = useState<MoodEntry[]>([])
  const [darkMode, setDarkMode] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Initialize: check for Supabase session or demo mode
  useEffect(() => {
    async function init() {
      // Check dark mode preference
      const dark = localStorage.getItem("ss_dark") === "true"
      setDarkMode(dark)
      if (dark) document.documentElement.classList.add("dark")

      // Check for demo mode first
      const demoMode = localStorage.getItem("ss_demo") === "true"
      if (demoMode) {
        setIsDemo(true)
        setUser(DEMO_USER)
        const savedEntries = localStorage.getItem("ss_demo_entries")
        setEntries(savedEntries ? JSON.parse(savedEntries) : DEMO_ENTRIES)
        setIsLoading(false)
        return
      }

      // Check for Supabase session
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        // Fetch profile
        const { data: profile } = await supabase
          .from("profiles")
          .select("name, email")
          .eq("id", session.user.id)
          .single()

        if (profile) {
          setUser({ name: profile.name || "", email: profile.email || session.user.email || "" })
        } else {
          setUser({ name: "", email: session.user.email || "" })
        }

        // Fetch entries
        const { data: entriesData } = await supabase
          .from("mood_entries")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: true })

        if (entriesData) {
          setEntries(entriesData.map(e => ({
            id: e.id,
            mood: e.mood,
            moodValue: e.mood_value,
            journal: e.journal || "",
            date: e.entry_date,
          })))
        }
      }

      setIsLoading(false)
    }

    init()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        setUser(null)
        setEntries([])
        setIsDemo(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  // Save demo entries to localStorage
  useEffect(() => {
    if (isDemo && entries.length > 0) {
      localStorage.setItem("ss_demo_entries", JSON.stringify(entries))
    }
  }, [entries, isDemo])

  function toggleDarkMode() {
    setDarkMode(prev => {
      const next = !prev
      localStorage.setItem("ss_dark", String(next))
      if (next) document.documentElement.classList.add("dark")
      else document.documentElement.classList.remove("dark")
      return next
    })
  }

  async function login(email: string, password: string): Promise<AuthResult> {
    // Demo account - use localStorage
    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setIsDemo(true)
      setUser(DEMO_USER)
      const savedEntries = localStorage.getItem("ss_demo_entries")
      setEntries(savedEntries ? JSON.parse(savedEntries) : DEMO_ENTRIES)
      localStorage.setItem("ss_demo", "true")
      return { success: true }
    }

    // Real account - use Supabase
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      return { success: false, error: error.message }
    }

    if (data.user) {
      // Fetch profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, email")
        .eq("id", data.user.id)
        .single()

      setUser({ name: profile?.name || "", email: profile?.email || email })

      // Fetch entries
      const { data: entriesData } = await supabase
        .from("mood_entries")
        .select("*")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: true })

      if (entriesData) {
        setEntries(entriesData.map(e => ({
          id: e.id,
          mood: e.mood,
          moodValue: e.mood_value,
          journal: e.journal || "",
          date: e.entry_date,
        })))
      }
    }

    return { success: true }
  }

  async function register(name: string, email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/dashboard`,
        data: { name },
      },
    })

    if (error) {
      return { success: false, error: error.message }
    }

    // User needs to confirm email
    return { success: true }
  }

  async function logout() {
    if (isDemo) {
      localStorage.removeItem("ss_demo")
      setIsDemo(false)
    } else {
      await supabase.auth.signOut()
    }
    setUser(null)
    setEntries([])
    router.push("/")
  }

  async function addEntry(mood: string, moodValue: number, journal: string) {
    const entryDate = new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })

    if (isDemo) {
      // Demo mode - use localStorage
      const entry: MoodEntry = {
        id: Date.now().toString(),
        mood,
        moodValue,
        journal,
        date: entryDate,
      }
      setEntries(prev => [...prev, entry])
      return
    }

    // Real mode - use Supabase
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    const { data, error } = await supabase
      .from("mood_entries")
      .insert({
        user_id: session.user.id,
        mood,
        mood_value: moodValue,
        journal,
        entry_date: entryDate,
      })
      .select()
      .single()

    if (data && !error) {
      setEntries(prev => [...prev, {
        id: data.id,
        mood: data.mood,
        moodValue: data.mood_value,
        journal: data.journal || "",
        date: data.entry_date,
      }])
    }
  }

  async function deleteEntry(id: string) {
    if (isDemo) {
      setEntries(prev => prev.filter(e => e.id !== id))
      return
    }

    const { error } = await supabase.from("mood_entries").delete().eq("id", id)
    if (!error) {
      setEntries(prev => prev.filter(e => e.id !== id))
    }
  }

  async function updateEntry(id: string, journal: string) {
    if (isDemo) {
      setEntries(prev => prev.map(e => e.id === id ? { ...e, journal } : e))
      return
    }

    const { error } = await supabase.from("mood_entries").update({ journal }).eq("id", id)
    if (!error) {
      setEntries(prev => prev.map(e => e.id === id ? { ...e, journal } : e))
    }
  }

  async function updateProfile(name: string, email: string): Promise<AuthResult> {
    if (isDemo) {
      setUser(prev => prev ? { ...prev, name, email } : null)
      return { success: true }
    }

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return { success: false, error: "Not logged in" }

    const { error } = await supabase
      .from("profiles")
      .update({ name, email })
      .eq("id", session.user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    setUser(prev => prev ? { ...prev, name, email } : null)
    return { success: true }
  }

  async function changePassword(newPw: string): Promise<AuthResult> {
    if (isDemo) {
      return { success: false, error: "Cannot change password in demo mode" }
    }

    const { error } = await supabase.auth.updateUser({ password: newPw })
    if (error) {
      return { success: false, error: error.message }
    }
    return { success: true }
  }

  async function resetPassword(email: string): Promise<AuthResult> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) {
      return { success: false, error: error.message }
    }
    return { success: true }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        entries,
        darkMode,
        isLoading,
        isDemo,
        login,
        register,
        logout,
        addEntry,
        deleteEntry,
        updateEntry,
        toggleDarkMode,
        updateProfile,
        changePassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
