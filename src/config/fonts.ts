// Practice-font registry. Invariant 4: components never branch per-font —
// adding/removing a font is a one-line edit here. All faces are OFL and
// self-hosted via @fontsource (see OFL.txt).
export type FontCategory = 'print' | 'cursive' | 'signature'

export type PracticeFont = {
  id: string
  label: string
  family: string
  category: FontCategory
}

export const FONT_CATEGORIES: { id: FontCategory; label: string }[] = [
  { id: 'print', label: 'Print' },
  { id: 'cursive', label: 'Cursive' },
  { id: 'signature', label: 'Signature & fancy' },
]

export const FONTS: PracticeFont[] = [
  // Print
  { id: 'andika', label: 'Andika (clean print)', family: 'Andika', category: 'print' },
  { id: 'patrick-hand', label: 'Patrick Hand (friendly)', family: 'Patrick Hand', category: 'print' },
  { id: 'kalam', label: 'Kalam (casual)', family: 'Kalam', category: 'print' },
  { id: 'caveat', label: 'Caveat (bouncy notes)', family: 'Caveat', category: 'print' },
  { id: 'gochi-hand', label: 'Gochi Hand (cute)', family: 'Gochi Hand', category: 'print' },
  // Cursive
  { id: 'playwrite', label: 'Playwrite (schoolbook cursive)', family: 'Playwrite US Modern', category: 'cursive' },
  { id: 'playwrite-italic', label: 'Playwrite Italic (BFH-style)', family: 'Playwrite IT Moderna', category: 'cursive' },
  { id: 'dancing-script', label: 'Dancing Script (flowing)', family: 'Dancing Script', category: 'cursive' },
  { id: 'sacramento', label: 'Sacramento (gentle bridge)', family: 'Sacramento', category: 'cursive' },
  { id: 'grand-hotel', label: 'Grand Hotel (warm retro)', family: 'Grand Hotel', category: 'cursive' },
  // Signature & fancy
  { id: 'great-vibes', label: 'Great Vibes (elegant)', family: 'Great Vibes', category: 'signature' },
  { id: 'allura', label: 'Allura (graceful)', family: 'Allura', category: 'signature' },
  { id: 'alex-brush', label: 'Alex Brush (brush pen)', family: 'Alex Brush', category: 'signature' },
  { id: 'mr-dafoe', label: 'Mr Dafoe (bold signature)', family: 'Mr Dafoe', category: 'signature' },
  { id: 'yellowtail', label: 'Yellowtail (retro brush)', family: 'Yellowtail', category: 'signature' },
  { id: 'homemade-apple', label: 'Homemade Apple (real pen)', family: 'Homemade Apple', category: 'signature' },
  { id: 'la-belle-aurore', label: 'La Belle Aurore (delicate)', family: 'La Belle Aurore', category: 'signature' },
]

export const DEFAULT_FONT_ID = 'andika'

export function getFont(id: string): PracticeFont {
  return FONTS.find((f) => f.id === id) ?? FONTS[0]
}
