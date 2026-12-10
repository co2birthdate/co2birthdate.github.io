export type Row = { date: string; ppm: number }
export type Chart = { start: string; ppm: number[]; lo: number; hi: number }
export type Facts = { latest: Row; range: { min: Row; max: Row }; emitted: [number, number][]; chart: Chart }
export type Site = { url: string; name: string; base: string }
export type DateView = {
  date: string
  title: string
  pageUrl: string
  ogDescription: string
  ppmText: string
  changeText: string
  chartLabel: string
  chartX: string
  chartY: string
  shieldSrc: string
  shieldAlt: string
  codeHtml: string
  codeMarkdown: string
  xHref: string
  facebookHref: string
  linkedinHref: string
  shareText: string
  emittedText: string
  emittedClass: string
}

export function percentChange(from: number, to: number): string
export function dateView(date: string, ppm: number, facts: Facts, site: Site): DateView
export const VIEW_KEYS: (keyof DateView)[]
export function markerView(): DateView
export function fillTemplate(parts: string[], view: DateView): string
