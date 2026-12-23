import { useEffect, useState } from 'react'

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/** Types `text` out grapheme by grapheme (safe for Indic scripts). */
export function TextBubble({ text, onDone }: { text: string; onDone?: () => void }) {
  const [shown, setShown] = useState(0)
  const graphemes = Array.from(segmenter.segment(text), (s) => s.segment)

  useEffect(() => {
    const id = setInterval(() => {
      setShown((n) => {
        if (n + 1 >= graphemes.length) clearInterval(id)
        return n + 1
      })
    }, 35)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  useEffect(() => {
    if (shown >= graphemes.length && graphemes.length > 0) onDone?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown])

  return (
    <div className="bubble" role="status" aria-live="polite">
      {graphemes.slice(0, shown).join('')}
    </div>
  )
}
