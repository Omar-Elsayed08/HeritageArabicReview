import { useMemo, useState } from "react"
import { Check, RotateCcw, Shuffle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { VOCABULARY_CARDS } from "@/data/vocabulary"
import { cn } from "@/lib/utils"

type Mark = Record<string, "correct" | "incorrect">

export function VocabularyFlashcards({ marks, onMarks }: { marks: Mark; onMarks: (marks: Mark) => void }) {
  const [position, setPosition] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [onlyMissed, setOnlyMissed] = useState(false)
  const [order, setOrder] = useState<number[]>(() => VOCABULARY_CARDS.map((_, i) => i))
  const cards = useMemo(() => {
    const indexes = onlyMissed ? order.filter((i) => marks[VOCABULARY_CARDS[i].arabic] !== "correct") : order
    return indexes.map((i) => VOCABULARY_CARDS[i])
  }, [marks, onlyMissed, order])
  const index = position
  const card = cards[index]
  const mastered = Object.values(marks).filter((mark) => mark === "correct").length

  function advance(mark: "correct" | "incorrect") {
    if (!card) return
    onMarks({ ...marks, [card.arabic]: mark })
    setFlipped(false)
    setPosition((current) => current + (onlyMissed && mark === "correct" ? 0 : 1))
  }

  function shuffle() {
    const next = [...order]
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setOrder(next)
    setPosition(0)
    setFlipped(false)
  }

  return <div className="mx-auto max-w-3xl space-y-5 pb-5">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">Vocabulary practice</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">Flashcards</h2><p className="mt-1 text-sm text-muted-foreground">Try to recall the meaning, flip the card, then mark it for yourself.</p></div>
      <div className="text-right text-xs text-muted-foreground"><span className="font-semibold text-foreground">{mastered}</span> of {VOCABULARY_CARDS.length} marked correct</div>
    </div>
    <div className="flex items-center gap-3"><Progress value={cards.length ? ((Math.min(index, cards.length) + (flipped ? 0.5 : 0)) / cards.length) * 100 : 100} className="h-2 flex-1"/><span className="text-xs tabular-nums text-muted-foreground">{card ? `${index + 1} / ${cards.length}` : "Done"}</span></div>
    <Card className="overflow-hidden rounded-3xl border-primary/15 bg-gradient-to-br from-card via-card to-primary/[0.07] shadow-[0_18px_54px_-36px_rgba(29,61,51,0.36)]">
      <CardContent className="p-4 sm:p-8">
        {card ? <button type="button" onClick={() => setFlipped((value) => !value)} aria-label={flipped ? "Show Arabic word" : "Flip card to reveal meaning"} className="flex min-h-[280px] w-full flex-col items-center justify-center rounded-2xl border border-border/70 bg-background/80 px-5 py-8 text-center transition hover:border-primary/35 sm:min-h-[340px]">
          <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">{flipped ? "Meaning · tap to flip back" : "Arabic · tap to reveal"}</span>
          <span dir={flipped ? "ltr" : "rtl"} className={cn("mt-6 max-w-full text-balance", flipped ? "text-2xl font-medium sm:text-3xl" : "font-arabic text-5xl leading-relaxed text-primary sm:text-6xl")}>{flipped ? card.english : card.arabic}</span>
          <span className="mt-8 text-xs text-muted-foreground">Card {index + 1} of {cards.length}</span>
        </button> : <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center"><span className="text-xl font-semibold">You’ve reviewed these cards.</span><p className="text-sm text-muted-foreground">Everything in this set is marked correct.</p><Button variant="outline" onClick={() => { setPosition(0); setFlipped(false) }}><RotateCcw className="size-4"/>Review again</Button></div>}
      </CardContent>
    </Card>
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant={onlyMissed ? "default" : "outline"} className="min-h-11" onClick={() => { setOnlyMissed((value) => !value); setPosition(0); setFlipped(false) }}><RotateCcw className="size-4"/>{onlyMissed ? "Review all cards" : "Review not marked correct"}</Button>
      <Button variant="outline" className="min-h-11" onClick={shuffle}><Shuffle className="size-4"/>Shuffle</Button>
    </div>
    {card && flipped && <div className="grid grid-cols-2 gap-3"><Button variant="outline" className="min-h-14 border-rose-300 text-rose-800 hover:bg-rose-50" onClick={() => advance("incorrect")}><X className="size-4"/>Incorrect</Button><Button className="min-h-14" onClick={() => advance("correct")}><Check className="size-4"/>Correct</Button></div>}
  </div>
}
