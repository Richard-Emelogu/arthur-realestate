import './styles.css'
import { liveHeroProperties, liveProperties } from './propertyService'
import type { Property } from './types'

//LOADER 
function initLoader(): Promise<void> {
  return new Promise(resolve => {
    const loader = document.getElementById('loader')
    const bar    = document.getElementById('loader-bar')
    if (!loader || !bar) { resolve(); return }
    let prog = 0
    const iv = setInterval(() => {
      prog += Math.random() * 5 + 1
      if (prog >= 100) {
        prog = 100; clearInterval(iv)
        setTimeout(() => { loader.classList.add('out'); resolve() }, 450)
      }
      bar.style.width = prog + '%'
    }, 40)
  })
}
// NAVBAR
function initNavbar(): void {
  const nav = document.getElementById('navbar')
  const hamburger = document.getElementById('hamburger')
  const mobileNav = document.getElementById('mobile-nav')
  const mobClose = document.getElementById('mob-close')

  if (!nav || !hamburger || !mobileNav) return

  // Navbar scroll effect
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 60)
  })

  // OPEN MENU
  function openMenu() {
    mobileNav.classList.add('open')
    document.body.style.overflow = 'hidden'

    hamburger.classList.add('active')
  }

  // CLOSE MENU
  function closeMenu() {
    mobileNav.classList.remove('open')
    document.body.style.overflow = ''

    hamburger.classList.remove('active')
  }

  // Hamburger click
  hamburger.addEventListener('click', openMenu)

  // X close button
  mobClose?.addEventListener('click', closeMenu)

  // Close when clicking links
  document.querySelectorAll('#mobile-nav a').forEach(link => {
    link.addEventListener('click', closeMenu)
  })

  // Close when tapping outside
  mobileNav.addEventListener('click', (e) => {
    if (e.target === mobileNav) {
      closeMenu()
    }
  })

  // ESC key support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu()
    }
  })
}

// TYPEWRITER Function
function typewriter(el: HTMLElement, text: string, onDone: () => void): void {
  let i = 0
  function tick() {
    if (i <= text.length) {
      el.innerHTML = text.slice(0, i).replace(/\n/g, '<br>') + '<span class="hero-cursor"></span>'
      i++
      const prev = text[i - 2] ?? ''
      setTimeout(tick, prev === ',' ? 260 : prev === '\n' ? 320 : 46)
    } else { onDone() }
  }
  setTimeout(tick, 300)
}

// HERO SLIDESHOW 
let slideIdx = 0
let slideTimer: ReturnType<typeof setInterval> | null = null

function buildFallback(): void {
  const bg = document.getElementById('hero-slideshow-bg')
  if (!bg) return
  bg.innerHTML = `<div class="hero-slide active"><div class="slide-placeholder"></div><div class="slide-overlay"></div></div>`
}

function initSlideshow(props: Property[]): void {
  if (slideTimer) { clearInterval(slideTimer); slideTimer = null }
  slideIdx = 0
  const bg   = document.getElementById('hero-slideshow-bg')
  const dots = document.getElementById('hero-dots')
  if (!bg || !dots) return
  if (!props.length) { buildFallback(); dots.innerHTML = ''; return }

  bg.innerHTML = props.map((p, i) => {
    const img = p.images?.[0] || ''
    const badge = p.type === 'sale' ? 'For Sale' : p.type === 'rent' ? 'For Rent' : 'Land'
    return `
    <div class="hero-slide${i === 0 ? ' active' : ''}">
      ${img
        ? `<img src="${img}" alt="${p.name}" class="slide-img"/>`
        : `<div class="slide-placeholder"></div>`}
      <div class="slide-overlay"></div>
      <div class="slide-caption">
        <span class="slide-badge">${badge}</span>
        <div class="slide-name">${p.name}</div>
        <div class="slide-price">${p.price}</div>
        <div class="slide-loc">📍 ${p.location}</div>
      </div>
    </div>`
  }).join('')

  dots.innerHTML = props.map((_, i) =>
    `<button class="hero-dot${i === 0 ? ' active' : ''}" data-i="${i}"></button>`).join('')

  dots.querySelectorAll('.hero-dot').forEach(btn =>
    btn.addEventListener('click', () => goSlide(Number((btn as HTMLElement).dataset.i))))

  if (props.length > 1) {
    slideTimer = setInterval(() => goSlide((slideIdx + 1) % props.length), 5500)
  }
}

function goSlide(n: number): void {
  document.querySelectorAll('.hero-slide')[slideIdx]?.classList.remove('active')
  document.querySelectorAll('.hero-dot')[slideIdx]?.classList.remove('active')
  slideIdx = n
  document.querySelectorAll('.hero-slide')[slideIdx]?.classList.add('active')
  document.querySelectorAll('.hero-dot')[slideIdx]?.classList.add('active')
}

//TOUCH SWIPE FOR HERO SLIDESHOW 
function initSwipeSupport(): void {
  const hero = document.getElementById('hero')
  if (!hero) return

  let startX = 0
  let endX = 0

  hero.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX
  }, { passive: true })

  hero.addEventListener('touchend', (e) => {
    endX = e.changedTouches[0].clientX
    const diff = startX - endX
    const threshold = 50

    if (Math.abs(diff) > threshold) {
      const slides = document.querySelectorAll('.hero-slide')
      if (diff > 0 && slideIdx < slides.length - 1) {
        goSlide(slideIdx + 1)
      } else if (diff < 0 && slideIdx > 0) {
        goSlide(slideIdx - 1)
      }
    }
  }, { passive: true })
}

// FEATURED LISTINGS ON HOME PAGE
function renderFeaturedCard(p: Property): string {
  const badge = p.type === 'sale'
    ? '<span class="prop-badge b-sale">For Sale</span>'
    : p.type === 'rent'
    ? '<span class="prop-badge b-rent">For Rent</span>'
    : '<span class="prop-badge b-land">Land</span>'
  const img = p.images?.[0]
    ? `<img src="${p.images[0]}" alt="${p.name}" class="slide-img" style="width:100%;height:100%;object-fit:cover;"/>`
    : `<span style="font-size:3rem">${p.type === 'land' ? '🌿' : '🏡'}</span>`
  const specs = [
    p.beds  ? `<span class="spec">🛏 ${p.beds} Beds</span>` : '',
    p.baths ? `<span class="spec">🚿 ${p.baths} Baths</span>` : '',
    `<span class="spec">📐 ${p.size}</span>`
  ].filter(Boolean).join('')

  return `
  <div class="prop-card">
    <div class="prop-img">${img}${badge}</div>
    <div class="prop-body">
      <div class="prop-price">${p.price}</div>
      <div class="prop-name">${p.name}</div>
      <div class="prop-loc">📍 ${p.location}</div>
      <div class="prop-specs">${specs}</div>
      <a href="contact.html?property=${encodeURIComponent(p.name)}"
         class="btn-outline"
         style="width:100%;justify-content:center;font-size:0.65rem;padding:0.65rem;">
        Enquire →
      </a>
    </div>
  </div>`
}

function initFeaturedListings(): void {
  const grid = document.getElementById('home-listings')
  if (!grid) return

  liveProperties(props => {
    const featured = props.filter(p => p.featured).slice(0, 3)
    grid.innerHTML = featured.length
      ? featured.map(renderFeaturedCard).join('')
      : `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--color-ash);">
           No featured properties yet — add some from the
           <a href="admin.html" style="color:var(--color-crimson)">admin panel</a>.
         </div>`
  })
}

// REVEAL
function initReveal(): void {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target) }
    })
  }, { threshold: 0.1 })
  document.querySelectorAll('.rv').forEach(el => obs.observe(el))
}

//COUNTERS 
function initCounters(): void {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el  = e.target as HTMLElement
        const end = parseInt(el.dataset.count!)
        const suf = el.dataset.suffix || ''
        let v = 0
        const step = (end / 1600) * 16
        const iv = setInterval(() => {
          v += step
          if (v >= end) { v = end; clearInterval(iv) }
          el.textContent = Math.floor(v) + suf
        }, 16)
        obs.unobserve(el)
      }
    })
  }, { threshold: 0.5 })
  document.querySelectorAll('[data-count]').forEach(el => obs.observe(el))
}

//BOOT 
async function main() {
  initNavbar()
  initSwipeSupport()
  buildFallback() // shows immediately while Firebase loads

  // Subscribe to hero images from Firebase (updates live)
  const unsubHero     = liveHeroProperties(props => initSlideshow(props))

  await initLoader()

  // Animate hero text in sequence
  const tag     = document.getElementById('hero-tag')
  const heading = document.getElementById('hero-heading')
  const sub     = document.getElementById('hero-sub')
  const actions = document.getElementById('hero-actions')
  const stats   = document.getElementById('hero-stats')

  if (!heading) return

  tag?.classList.add('in')

  typewriter(heading, 'Property Sales\n& Management\nin Aba, Abia State', () => {
    setTimeout(() => sub?.classList.add('in'),     100)
    setTimeout(() => actions?.classList.add('in'), 260)
    setTimeout(() => stats?.classList.add('in'),   420)
  })

  initReveal()
  initCounters()
  initFeaturedListings()

  window.addEventListener('beforeunload', unsubHero)
}

main()
export {}
