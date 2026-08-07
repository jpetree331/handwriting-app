// Practice content registry (Invariant 4: components never branch per-item).
// Lines are pangrams, drills, or original/public-domain text — no copyrighted
// quotes.

export type PracticeItem = {
  id: string
  label: string
  text: string
}

export type PracticeSet = {
  id: string
  label: string
  items: PracticeItem[]
}

export const PRACTICE_SETS: PracticeSet[] = [
  {
    id: 'pangrams',
    label: 'Pangrams',
    items: [
      { id: 'fox', label: 'Quick brown fox', text: 'The quick brown fox jumps over the lazy dog.' },
      { id: 'sphinx', label: 'Sphinx', text: 'Sphinx of black quartz, judge my vow.' },
      { id: 'liquor-jugs', label: 'Liquor jugs', text: 'Pack my box with five dozen liquor jugs.' },
    ],
  },
  {
    id: 'letters',
    label: 'Letters',
    items: [
      { id: 'lower', label: 'Lowercase a–z', text: 'a b c d e f g h i j k l m\nn o p q r s t u v w x y z' },
      { id: 'upper', label: 'Uppercase A–Z', text: 'A B C D E F G H I J K L M\nN O P Q R S T U V W X Y Z' },
      { id: 'tricky', label: 'Tricky pairs', text: 'bd pq mn uv ao ce gq ftl' },
    ],
  },
  {
    id: 'numbers',
    label: 'Numbers',
    items: [
      { id: 'digits', label: 'Digits 0–9', text: '0 1 2 3 4 5 6 7 8 9' },
      { id: 'tens', label: 'Counting by tens', text: '10 20 30 40 50 60 70 80 90 100' },
    ],
  },
  {
    id: 'words',
    label: 'Common words',
    items: [
      { id: 'small', label: 'Small words', text: 'the and for you that with have this from they' },
      { id: 'days', label: 'Days', text: 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday' },
      { id: 'months', label: 'Months', text: 'January February March April May June July August September October November December' },
    ],
  },
  {
    id: 'lines',
    label: 'Short lines',
    items: [
      { id: 'fresh-page', label: 'A fresh page', text: 'A quiet morning and a fresh page.' },
      { id: 'little', label: 'Little by little', text: 'Little by little, letter by letter.' },
      { id: 'home', label: 'Feels like home', text: 'Practice until the pen feels like home.' },
      { id: 'feathers', label: 'Hope (Dickinson)', text: 'Hope is the thing with feathers.' },
    ],
  },
]

/** The sentinel practice "set" for Jo's own text. */
export const CUSTOM_SET_ID = 'custom'

/** The sentinel practice "set" for her saved paragraphs. */
export const SAVED_SET_ID = 'saved'

/** How many saved paragraphs we keep before Save disables. */
export const SAVED_TEXTS_MAX = 50

export const DEFAULT_SET_ID = PRACTICE_SETS[0].id

export function getSet(id: string): PracticeSet {
  return PRACTICE_SETS.find((s) => s.id === id) ?? PRACTICE_SETS[0]
}
