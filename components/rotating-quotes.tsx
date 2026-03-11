"use client"

import { useState, useEffect } from "react"

const quotes = [
  { text: "The wound is the place where the Light enters you.", author: "Rumi" },
  { text: "Hope is the thing with feathers that perches in the soul.", author: "Emily Dickinson" },
  { text: "There is a crack in everything, that's how the light gets in.", author: "Leonard Cohen" },
  { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "You do not have to be good. You only have to let the soft animal of your body love what it loves.", author: "Mary Oliver" },
  { text: "Keep your face always toward the sunshine, and shadows will fall behind you.", author: "Walt Whitman" },
  { text: "Not all those who wander are lost.", author: "J.R.R. Tolkien" },
]

export function RotatingQuotes() {
  const [idx, setIdx] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out
      setIsVisible(false)
      
      // After fade out, change quote and fade in
      setTimeout(() => {
        setIdx(prev => (prev + 1) % quotes.length)
        setIsVisible(true)
      }, 500)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  const current = quotes[idx]

  return (
    <div className="overflow-hidden">
      <div className="relative h-36 md:h-40 flex flex-col items-center justify-center text-center">
        <div
          className="transition-opacity duration-500 ease-in-out"
          style={{ opacity: isVisible ? 1 : 0 }}
        >
          <blockquote className="text-lg font-serif leading-relaxed text-primary-foreground/90 md:text-xl">
            {`"${current.text}"`}
          </blockquote>
          <cite className="mt-3 block text-sm not-italic text-primary-foreground/50">
            {"-- "}{current.author}
          </cite>
        </div>
      </div>

      {/* dots */}
      <div className="mt-4 flex justify-center gap-1.5">
        {quotes.map((_, i) => (
          <div
            key={i}
            className="h-1 rounded-full bg-primary-foreground/20 transition-all duration-300"
            style={{
              width: i === idx ? "18px" : "6px",
              opacity: i === idx ? 0.7 : 0.3,
            }}
          />
        ))}
      </div>
    </div>
  )
}
