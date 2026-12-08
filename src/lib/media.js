export function mediaUrl(path) {
  const src = path?.trim()
  if (!src) return undefined
  if (/^https?:\/\//i.test(src)) return src
  return import.meta.env.BASE_URL + src.replace(/^\.\/|^\//, '')
}

export function getChapterCover(chapter) {
  return chapter.cover ?? chapter.items.find((item) => item.type === 'image')
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
