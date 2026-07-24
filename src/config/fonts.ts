// Practice-font registry. Invariant 4: components never branch per-font —
// adding/removing a font is a one-line edit here.
export type FontCategory = 'print' | 'cursive'

export type PracticeFont = {
  id: string
  label: string
  family: string
  category: FontCategory
}

export const FONTS: PracticeFont[] = [
  // Print
  { id: 'andika', label: 'Andika (clean print)', family: 'Andika', category: 'print' },
  { id: 'patrick-hand', label: 'Patrick Hand (friendly)', family: 'Patrick Hand', category: 'print' },
  { id: 'kalam', label: 'Kalam (casual)', family: 'Kalam', category: 'print' },
  // Cursive
  { id: 'playwrite', label: 'Playwrite (schoolbook cursive)', family: 'Playwrite US Modern', category: 'cursive' },
  { id: 'dancing-script', label: 'Dancing Script (flowing)', family: 'Dancing Script', category: 'cursive' },
  { id: 'sacramento', label: 'Sacramento (gentle bridge)', family: 'Sacramento', category: 'cursive' },
]

export const DEFAULT_FONT_ID = 'andika'

export function getFont(id: string): PracticeFont {
  return FONTS.find((f) => f.id === id) ?? FONTS[0]
}
