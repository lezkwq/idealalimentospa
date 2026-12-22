const narrow = matchMedia('(max-width: 920px)')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const header = document.querySelector<HTMLElement>('.header')!
const menu = document.querySelector<HTMLButtonElement>('#menu-button')!
const nav = document.querySelector<HTMLElement>('#nav')!
const floating = document.querySelector<HTMLAnchorElement>('.floating')!
const heroSection = document.querySelector<HTMLElement>('#inicio')
const viewer = document.querySelector<HTMLDialogElement>('#photo-viewer')

const suppressedBy = document.querySelectorAll<HTMLElement>('#linha-torresmo, #revenda, #rh, #contato')

function updateFloating() {
  const heroAbove = heroSection && heroSection.getBoundingClientRect().bottom <= 0
  const nearOtherContact = Array.from(suppressedBy).some(block => {
    const rect = block.getBoundingClientRect()
    return rect.top < innerHeight && rect.bottom > 0
  })
  floating.hidden = !heroAbove || nearOtherContact || header.hasAttribute('data-open') || Boolean(viewer?.open)
}

function setMenu(open: boolean) {
  header.toggleAttribute('data-open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? 'Fechar' : 'Menu'
  nav.inert = narrow.matches && !open
  updateFloating()
}

function syncMenu() {
  header.toggleAttribute('data-menu-ready', narrow.matches)
  if (narrow.matches && nav.contains(document.activeElement)) {
    menu.hidden = false
    menu.focus()
  }
  if (!narrow.matches && document.activeElement === menu) nav.querySelector('a')?.focus()
  menu.hidden = !narrow.matches
  setMenu(false)
}

syncMenu()
narrow.addEventListener('change', syncMenu)
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
nav.addEventListener('click', event => {
  const link = (event.target as Element).closest('a')
  if (!narrow.matches || !link) return
  const target = document.getElementById(link.hash.slice(1))
  if (target) {
    target.tabIndex = -1
    target.focus({ preventScroll: true })
  }
  setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.hasAttribute('data-open')) {
    setMenu(false)
    menu.focus()
  }
})

let floatingFrame = 0
function scheduleFloating() {
  if (floatingFrame) return
  floatingFrame = requestAnimationFrame(() => {
    floatingFrame = 0
    updateFloating()
  })
}
window.addEventListener('scroll', scheduleFloating, { passive: true })
window.addEventListener('resize', scheduleFloating)
header.addEventListener('transitionend', scheduleFloating)

const photoPan = document.querySelector<HTMLElement>('#photo-pan')
const photoZoom = document.querySelector<HTMLButtonElement>('#photo-zoom')

if (viewer && photoPan && photoZoom && typeof viewer.showModal === 'function') {
  let trigger: HTMLAnchorElement | undefined
  let scrollYBefore = 0

  const setZoom = (zoomed: boolean) => {
    viewer.toggleAttribute('data-zoomed', zoomed)
    photoZoom.textContent = zoomed ? 'Ver foto inteira' : 'Ampliar'
    photoPan.scrollTo({ left: 0, top: 0, behavior: 'instant' })
  }

  document.querySelectorAll<HTMLAnchorElement>('a[data-photo]').forEach(link => {
    link.setAttribute('role', 'button')
    link.setAttribute('aria-haspopup', 'dialog')
    link.setAttribute('aria-controls', viewer.id)
    link.addEventListener('keydown', event => {
      if (event.key !== ' ') return
      event.preventDefault()
      if (!event.repeat) link.click()
    })
    link.addEventListener('click', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || viewer.open) return
      const original = link.querySelector('img')
      if (!original) return
      const enlarged = new Image(original.width, original.height)
      enlarged.src = link.href
      enlarged.alt = original.alt
      trigger = link
      scrollYBefore = window.scrollY
      photoPan.replaceChildren(enlarged)
      viewer.showModal()
      event.preventDefault()
      updateFloating()
    })
  })

  photoZoom.addEventListener('click', () => setZoom(!viewer.hasAttribute('data-zoomed')))
  viewer.addEventListener('close', () => {
    setZoom(false)
    photoPan.replaceChildren()
    trigger?.focus({ preventScroll: true })
    window.scrollTo({ top: scrollYBefore, behavior: 'instant' })
    trigger = undefined
    updateFloating()
  })
}

if (typeof IntersectionObserver === 'function' && typeof Element.prototype.animate === 'function') {
  const effects = new Set<Animation>()
  reducedMotion.addEventListener('change', event => {
    if (event.matches) effects.forEach(effect => effect.cancel())
  })
  const observer = new IntersectionObserver(entries => {
    let stagger = 0
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (reducedMotion.matches || target.contains(document.activeElement)) continue
      const effect = target.animate(
        [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 380, delay: Math.min(60, stagger), easing: 'ease-out', fill: 'backwards' },
      )
      effects.add(effect)
      effect.onfinish = effect.oncancel = () => effects.delete(effect)
      stagger += 30
    }
  }, { threshold: .15 })
  document.querySelectorAll('[data-reveal]').forEach(node => observer.observe(node))
}

const track = document.querySelector<HTMLElement>('#launch-track')!
const slides = Array.from(track.querySelectorAll('li'))
const previous = document.querySelector<HTMLButtonElement>('#previous')!
const next = document.querySelector<HTMLButtonElement>('#next')!
const range = document.querySelector<HTMLElement>('#range')!

function maxScroll() {
  return track.scrollWidth - track.clientWidth
}

function positions() {
  const end = maxScroll()
  return [...new Set(slides.map(slide => Math.min(end, slide.offsetLeft)))]
}

function updateCarousel() {
  const left = track.scrollLeft
  const right = left + track.clientWidth
  const fullyVisible = slides.flatMap((slide, index) =>
    slide.offsetLeft >= left - 2 && slide.offsetLeft + slide.offsetWidth <= right + 2 ? [index + 1] : [],
  )
  if (fullyVisible.length) {
    const start = fullyVisible[0]
    const end = fullyVisible.at(-1)
    const text = `${start === end ? start : `${start} a ${end}`} de ${slides.length}`
    if (range.textContent !== text) range.textContent = text
  }
  previous.disabled = left <= 2
  next.disabled = left >= maxScroll() - 2
}

function destination(left: number, immediate = false) {
  track.scrollTo({ left, behavior: immediate || reducedMotion.matches ? 'instant' : 'smooth' })
}

function step(direction: -1 | 1) {
  const current = track.scrollLeft
  const stops = positions()
  const stop = direction === 1
    ? stops.find(left => left > current + 2)
    : stops.findLast(left => left < current - 2)
  if (stop !== undefined) destination(stop)
}

previous.addEventListener('click', () => step(-1))
next.addEventListener('click', () => step(1))
track.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  if (event.key === 'Home' || event.key === 'End') destination(event.key === 'Home' ? 0 : maxScroll())
  else step(event.key === 'ArrowLeft' ? -1 : 1)
})

let drag: { id: number; x: number; left: number } | undefined
track.addEventListener('dragstart', event => event.preventDefault())
track.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  if (event.clientY >= track.getBoundingClientRect().top + track.clientHeight) return
  drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft }
})
track.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id || !event.buttons) return
  const delta = event.clientX - drag.x
  if (!track.hasAttribute('data-dragging') && Math.abs(delta) < 5) return
  track.setPointerCapture(event.pointerId)
  track.setAttribute('data-dragging', '')
  track.scrollLeft = drag.left - delta
})
function endDrag(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.id) return
  drag = undefined
  if (!track.hasAttribute('data-dragging')) return
  track.removeAttribute('data-dragging')
  if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
  const current = track.scrollLeft
  const closest = positions().reduce((a,b) => Math.abs(a - current) <= Math.abs(b - current) ? a : b)
  destination(closest)
}
window.addEventListener('pointerup', endDrag)
track.addEventListener('pointercancel', endDrag)
track.addEventListener('lostpointercapture', endDrag)
track.addEventListener('scroll', updateCarousel, { passive: true })
window.addEventListener('resize', updateCarousel)
if (typeof ResizeObserver === 'function') new ResizeObserver(updateCarousel).observe(track)
const controls = document.querySelector<HTMLElement>('.carousel__controls')!
controls.hidden = false
controls.parentElement?.setAttribute('data-enhanced', '')
updateCarousel()
