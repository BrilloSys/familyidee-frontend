export interface TotemChoice {
  id?: string
  englishName: string
  vernac: string
  meaning?: string
  isCustom?: boolean
}

export const builtInTotems: TotemChoice[] = [
  { vernac: 'ndlovu', englishName: 'Elephant' },
  { vernac: 'ngwenya', englishName: 'Crocodile' },
  { vernac: 'iBhubesi', englishName: 'Lion' },
  { vernac: 'uKhozi', englishName: 'Eagle' },
  { vernac: 'iNgwe', englishName: 'Leopard' },
  { vernac: 'iNyathi', englishName: 'Buffalo' },
  { vernac: 'uBhejane', englishName: 'Rhino' },
  { vernac: 'iMpala', englishName: 'Impala' },
  { vernac: 'uFudu', englishName: 'Tortoise' },
  { vernac: 'iMvubu', englishName: 'Hippo' },
  { vernac: 'iDube', englishName: 'Zebra' },
  { vernac: 'iNdwe', englishName: 'Blue crane' },
]

export function totemImage(key?: string | null) {
  const totem = builtInTotems.find(item => item.vernac.toLowerCase() === key?.toLowerCase())
  return totem ? `/images/totems/${totem.vernac}.svg` : undefined
}
