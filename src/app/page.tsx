'use client'

import { useMemo, useState } from 'react'
import { getRandomQuestion } from './questions'

const keysToKana: Record<string, string> = {
  '1': 'ぬ',
  '2': 'ふ',
  '3': 'あ',
  '4': 'う',
  '5': 'え',
  '6': 'お',
  '7': 'や',
  '8': 'ゆ',
  '9': 'よ',
  '0': 'わ',
  '-': 'ほ',
  '^': 'へ',

  q: 'た',
  w: 'て',
  e: 'い',
  r: 'す',
  t: 'か',
  y: 'ん',
  u: 'な',
  i: 'に',
  o: 'ら',
  p: 'せ',
  '@': '゛',
  '[': '゜',

  a: 'ち',
  s: 'と',
  d: 'し',
  f: 'は',
  g: 'き',
  h: 'く',
  j: 'ま',
  k: 'の',
  l: 'り',
  ';': 'れ',
  ':': 'け',
  ']': 'む',

  z: 'つ',
  x: 'さ',
  c: 'そ',
  v: 'ひ',
  b: 'こ',
  n: 'み',
  m: 'も',
  ',': 'ね',
  '.': 'る',
  '/': 'め',
  _: 'ろ',

  'Shift+0': 'を',
}

const kanaToKeys: Record<string, string[]> = {
  あ: ['3'],
  い: ['e'],
  う: ['4'],
  え: ['5'],
  お: ['6'],

  か: ['t'],
  き: ['g'],
  く: ['h'],
  け: [':'],
  こ: ['b'],
  が: ['t', '@'],
  ぎ: ['g', '@'],
  ぐ: ['h', '@'],
  げ: [':', '@'],
  ご: ['b', '@'],

  さ: ['x'],
  し: ['d'],
  す: ['r'],
  せ: ['p'],
  そ: ['c'],
  ざ: ['x', '@'],
  じ: ['d', '@'],
  ず: ['r', '@'],
  ぜ: ['p', '@'],
  ぞ: ['c', '@'],

  た: ['q'],
  ち: ['a'],
  つ: ['z'],
  て: ['w'],
  と: ['s'],
  だ: ['q', '@'],
  ぢ: ['a', '@'],
  づ: ['z', '@'],
  で: ['w', '@'],
  ど: ['s', '@'],

  な: ['u'],
  に: ['i'],
  ぬ: ['1'],
  ね: [','],
  の: ['k'],

  は: ['f'],
  ひ: ['v'],
  ふ: ['2'],
  へ: ['^'],
  ほ: ['-'],
  ば: ['f', '@'],
  び: ['v', '@'],
  ぶ: ['2', '@'],
  べ: ['^', '@'],
  ぼ: ['-', '@'],
  ぱ: ['f', '['],
  ぴ: ['v', '['],
  ぷ: ['2', '['],
  ぺ: ['^', '['],
  ぽ: ['-', '['],

  ま: ['j'],
  み: ['n'],
  む: [']'],
  め: ['/'],
  も: ['m'],

  や: ['7'],
  ゆ: ['8'],
  よ: ['9'],

  ら: ['o'],
  り: ['l'],
  る: ['.'],
  れ: [';'],
  ろ: ['_'],

  わ: ['0'],
  を: ['Shift+0'],

  ん: ['y'],
}

function keyToken(e: React.KeyboardEvent) {
  // For single-char keys, prefer the literal (e.g. "3", "e", ":", "@", "[")
  // If Shift is held on a letter, tag it so we can distinguish cases like "Shift+o" (used for を).
  if (e.key.length === 1) {
    if (e.shiftKey && /[a-z0]/i.test(e.key)) return `Shift+${e.key.toLowerCase()}`
    return e.key
  }
  return e.key // e.g., "Enter"
}

const kanaBySeqDesc = Object.entries(kanaToKeys).sort((a, b) => b[1].length - a[1].length)

function tokensToKana(tokens: string[]) {
  let out = ''
  let i = 0
  while (i < tokens.length) {
    let matched: { kana: string; len: number } | undefined
    for (const [kana, seq] of kanaBySeqDesc) {
      if (i + seq.length <= tokens.length && seq.every((t, j) => t === tokens[i + j])) {
        matched = { kana, len: seq.length }
        break
      }
    }
    if (!matched) break
    out += matched.kana
    i += matched.len
  }
  const trailing = tokens.length - i
  return out + (trailing > 0 ? '?'.repeat(trailing) : '')
}

function kanaLengthFromScore(score: number) {
  let length = 1
  let threshold = 10
  let total = 0

  while (score >= total + threshold) {
    total += threshold
    length++
    threshold += 10
  }

  return length
}

export default function HomePage() {
  const [score, setScore] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState<string>(getRandomQuestion(1))
  const [currentInput, setCurrentInput] = useState<string[]>([])
  const [lastInput, setLastInput] = useState<string[]>([])
  const [isLastCorrect, setIsLastCorrect] = useState<boolean>()
  const [isFocused, setIsFocused] = useState(false)

  const lastTypedKana = lastInput.length > 0 ? tokensToKana(lastInput) : undefined
  const typedKana = currentInput.length > 0 ? tokensToKana(currentInput) : undefined

  const requiredInput = useMemo(() => currentQuestion.split('').flatMap(k => kanaToKeys[k] ?? []), [currentQuestion])
  const canSubmit = !!currentInput.length

  function handleSubmit() {
    const isCorrect = requiredInput.length === currentInput.length && requiredInput.every((k, i) => k === currentInput[i])

    if (isCorrect) {
      setScore(s => s + 1)
      setIsLastCorrect(isCorrect)
      setCurrentQuestion(getRandomQuestion(kanaLengthFromScore(score + 1)))
    } else {
      setCurrentQuestion(getRandomQuestion(kanaLengthFromScore(score)))
    }

    setCurrentInput([])

    setLastInput(currentInput)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const keyId = keyToken(e)

    if (keyId === 'Enter') {
      if (canSubmit) handleSubmit()
      return
    }

    if (keyId === 'Backspace') {
      setCurrentInput(prev => prev.slice(0, -1))
      return
    }

    if (!keysToKana[keyId]) return // ignore non-JIS keys
    setCurrentInput(prev => [...prev, keyId])
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-100">
      <div className="w-full max-w-md text-center space-y-6">
        <div className="bg-neutral-900 p-6 rounded-xl shadow border border-neutral-800">
          <div className="text-6xl font-bold mb-2">{currentQuestion}</div>
          <div className="text-neutral-400">{`Score: ${score}`}</div>
        </div>

        <div
          role="textbox"
          tabIndex={0}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          className="w-full text-center text-2xl p-4 border-2 border-neutral-700 rounded-lg bg-neutral-800 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-400 focus:border-neutral-500 select-none flex items-center justify-center min-h-16"
        >
          {currentInput.length > 0 ? (
            <span className="text-3xl leading-none tracking-wider">{typedKana}</span>
          ) : isFocused ? (
            <span className="text-3xl leading-none opacity-0">{''}</span>
          ) : (
            <span className="text-3xl leading-none opacity-60">{'Click here and type…'}</span>
          )}
        </div>

        <button
          onClick={() => canSubmit && handleSubmit()}
          disabled={!canSubmit}
          className="mt-3 w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-800"
        >
          {'Submit'}
        </button>
      </div>
    </main>
  )
}
