const narrow = matchMedia('(max-width: 920px)')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const header = document.querySelector<HTMLElement>('.header')!
const menu = document.querySelector<HTMLButtonElement>('#menu-button')!
const nav = document.querySelector<HTMLElement>('#nav')!
const floating = document.querySelector<HTMLAnchorElement>('.floating')!
const heroSection = document.querySelector<HTMLElement>('#inicio')

const suppressedBy = document.querySelectorAll<HTMLElement>('#linha-torresmo, .history__present, #revenda, #rh, #contato')

function updateFloating() {
  const heroAbove = heroSection && heroSection.getBoundingClientRect().bottom <= 0
  const nearOtherContact = Array.from(suppressedBy).some(block => {
    const rect = block.getBoundingClientRect()
    return rect.top < innerHeight && rect.bottom > 0
  })
  floating.hidden = !heroAbove || nearOtherContact || header.hasAttribute('data-open')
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
        [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 650, delay: Math.min(120, stagger), easing: 'ease-out', fill: 'backwards' },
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

function maxScroll() {
  return track.scrollWidth - track.clientWidth
}

function positions() {
  const end = maxScroll()
  const start = slides[0]?.offsetLeft ?? 0
  return [...new Set(slides.map(slide => Math.min(end, slide.offsetLeft - start)))]
}

function destination(left: number) {
  track.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' })
}

function step(direction: -1 | 1) {
  const current = track.scrollLeft
  const stops = positions()
  const stop = direction === 1
    ? stops.find(left => left > current + 2)
    : stops.findLast(left => left < current - 2)
  if (stop !== undefined) destination(stop)
}

const launchControls = document.querySelector<HTMLElement>('#launch-controls')
const launchPrev = document.querySelector<HTMLButtonElement>('#launch-prev')
const launchNext = document.querySelector<HTMLButtonElement>('#launch-next')
const launchDots = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-launch-dot]'))

function updateLaunchControls() {
  if (!launchControls || !launchPrev || !launchNext) return
  const stops = positions()
  const current = stops.reduce((best, stop, index) => (
    Math.abs(stop - track.scrollLeft) < Math.abs(stops[best] - track.scrollLeft) ? index : best
  ), 0)
  launchPrev.disabled = track.scrollLeft <= 2
  launchNext.disabled = track.scrollLeft >= maxScroll() - 2
  launchDots.forEach((dot, index) => {
    if (index === current) dot.setAttribute('aria-current', 'true')
    else dot.removeAttribute('aria-current')
  })
}

if (launchControls && launchPrev && launchNext) {
  launchControls.dataset.ready = ''
  launchPrev.addEventListener('click', () => step(-1))
  launchNext.addEventListener('click', () => step(1))
  launchDots.forEach(dot => dot.addEventListener('click', () => {
    const slide = slides[Number(dot.dataset.launchDot)]
    if (slide) destination(Math.min(maxScroll(), slide.offsetLeft - (slides[0]?.offsetLeft ?? 0)))
  }))
  track.addEventListener('scroll', updateLaunchControls, { passive: true })
  window.addEventListener('resize', updateLaunchControls)
  updateLaunchControls()
}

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
