import { useEffect, useMemo, useState } from "react"
import { Check, RotateCcw, Shuffle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { FINAL_VOCABULARY_CARDS, VOCABULARY_CARDS } from "@/data/vocabulary"
import { cn } from "@/lib/utils"
import { usePersistentState } from "@/lib/storage"

type Mark = Record<string, "correct" | "incorrect">

export function VocabularyFlashcards({ marks, onMarks, finalOnly = false }: { marks: Mark; onMarks: (marks: Mark) => void; finalOnly?: boolean }) {
  const vocabularyCards = finalOnly ? FINAL_VOCABULARY_CARDS : VOCABULARY_CARDS
  const progressKey = finalOnly ? "ahq-final-vocabulary-progress" : "ahq-vocabulary-progress"
  const [savedProgress, setSavedProgress] = usePersistentState(progressKey, {
    position: 0,
    order: vocabularyCards.map((_, i) => i),
    reviewPile: false,
  })
  const [position, setPosition] = useState(() => Math.min(Math.max(0, savedProgress.position), vocabularyCards.length))
  const [flipped, setFlipped] = useState(false)
  const [reviewPile, setReviewPile] = useState(savedProgress.reviewPile)
  const [order, setOrder] = useState<number[]>(() => {
    const savedOrder = savedProgress.order.length === vocabularyCards.length ? savedProgress.order : vocabularyCards.map((_, i) => i)
    return savedOrder.filter((i) => marks[vocabularyCards[i].arabic] !== "correct")
  })
  const cards = useMemo(() => {
    const indexes = reviewPile ? order.filter((i) => marks[vocabularyCards[i].arabic] === "incorrect") : order
    return indexes.map((i) => vocabularyCards[i])
  }, [marks, reviewPile, order, vocabularyCards])
  const index = position
  const card = cards[index]
  const mastered = vocabularyCards.filter(({ arabic }) => marks[arabic] === "correct").length
  const completed = vocabularyCards.filter(({ arabic }) => marks[arabic] === "correct" || marks[arabic] === "incorrect").length

  useEffect(() => {
    setSavedProgress({ position, order, reviewPile })
  }, [position, order, reviewPile, setSavedProgress])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!card) return
      if (event.key === "ArrowUp") {
        event.preventDefault()
        setFlipped(true)
      } else if (event.key === "ArrowRight" && flipped) {
        event.preventDefault()
        advance("correct")
      } else if (event.key === "ArrowLeft" && flipped) {
        event.preventDefault()
        advance("incorrect")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [card, flipped])

  function advance(mark: "correct" | "incorrect") {
    if (!card) return
    onMarks({ ...marks, [card.arabic]: mark })
    setFlipped(false)
    if (mark === "correct") {
      setOrder((current) => current.filter((i) => vocabularyCards[i].arabic !== card.arabic))
      setPosition((current) => Math.min(current, Math.max(0, order.length - 1)))
    } else {
      setPosition((current) => current + 1)
    }
  }

  function shuffle() {
    const next = order.filter((i) => marks[vocabularyCards[i].arabic] !== "correct")
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    setOrder(next)
    setPosition(0)
    setFlipped(false)
  }

  function resetAll() {
    if (!window.confirm("Reset all vocabulary progress? This will clear every correct and review mark.")) return
    onMarks({})
    setOrder(vocabularyCards.map((_, i) => i))
    setPosition(0)
    setReviewPile(false)
    setFlipped(false)
  }

  return <div className="mx-auto max-w-3xl space-y-5 pb-5">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">{finalOnly ? "Final exam review" : "Vocabulary practice"}</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">{finalOnly ? "Final vocabulary flashcards" : "Flashcards"}</h2><p className="mt-1 text-sm text-muted-foreground">Try to recall the meaning, flip the card, then mark it for yourself.</p></div>
      <div className="text-right text-xs text-muted-foreground"><span className="font-semibold text-foreground">{completed}</span> completed · <span className="font-semibold text-foreground">{Math.max(0, vocabularyCards.length - completed)}</span> remaining<br /><span>{mastered} correct</span></div>
    </div>
    <div className="flex items-center gap-3"><Progress value={cards.length ? ((Math.min(index, cards.length) + (flipped ? 0.5 : 0)) / cards.length) * 100 : 100} className="h-2 flex-1"/><span className="text-xs tabular-nums text-muted-foreground">{card ? `${index + 1} / ${cards.length}` : "Done"}</span></div>
    <Card className="overflow-hidden rounded-3xl border-primary/15 bg-gradient-to-br from-card via-card to-primary/[0.07] shadow-[0_18px_54px_-36px_rgba(29,61,51,0.36)]">
      <CardContent className="p-4 sm:p-8">
        {card ? <div className="flashcard-scene">
          <button type="button" onClick={() => setFlipped((value) => !value)} aria-label={flipped ? `Meaning: ${card.english}. Flip to Arabic.` : `Arabic: ${card.arabic}. Flip to reveal meaning.`} aria-pressed={flipped} className="flashcard-toggle">
            <span className={cn("flashcard-inner", flipped && "is-flipped")}>
              <span className="flashcard-face flashcard-front">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Arabic · tap to reveal</span>
                <span dir="rtl" className="mt-6 max-w-full text-balance font-arabic text-5xl leading-relaxed text-primary sm:text-6xl">{card.arabic}</span>
                <span className="mt-8 text-xs text-muted-foreground">Card {index + 1} of {cards.length}</span>
              </span>
              <span className="flashcard-face flashcard-back" aria-hidden={!flipped}>
                <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Meaning · tap to flip back</span>
                <span dir="ltr" className="mt-6 max-w-full text-balance text-2xl font-medium sm:text-3xl">{card.english}</span>
                <span className="mt-8 text-xs text-muted-foreground">Card {index + 1} of {cards.length}</span>
              </span>
            </span>
          </button>
        </div> : <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center"><span className="text-xl font-semibold">{reviewPile ? "Your review pile is clear." : "You’ve reviewed these cards."}</span><p className="text-sm text-muted-foreground">{reviewPile ? "No cards are marked for review." : "You’ve reached the end of this set."}</p><Button variant="outline" onClick={() => { setPosition(0); setFlipped(false) }}><RotateCcw className="size-4"/>Review again</Button></div>}
      </CardContent>
    </Card>
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant={reviewPile ? "default" : "outline"} className="min-h-11" onClick={() => { setReviewPile((value) => !value); setPosition(0); setFlipped(false) }}><RotateCcw className="size-4"/>{reviewPile ? "All cards" : `Review pile (${Object.values(marks).filter((mark) => mark === "incorrect").length})`}</Button>
      <Button variant="outline" className="min-h-11" onClick={shuffle}><Shuffle className="size-4"/>Shuffle</Button>
      <Button variant="outline" className="min-h-11 text-rose-700 hover:bg-rose-50 hover:text-rose-800" onClick={resetAll}><RotateCcw className="size-4"/>Reset all</Button>
    </div>
    {card && flipped && <div className="grid grid-cols-2 gap-3"><Button className="min-h-14 border border-rose-700 bg-rose-600 font-semibold text-white shadow-sm hover:bg-rose-700" onClick={() => advance("incorrect")}><X className="size-5"/>Add to review pile</Button><Button className="min-h-14 border border-emerald-700 bg-emerald-600 font-semibold text-white shadow-sm hover:bg-emerald-700" onClick={() => advance("correct")}><Check className="size-5"/>Correct</Button></div>}
  </div>
}
