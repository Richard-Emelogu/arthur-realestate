import './styles.css'
import { liveProperties } from './propertyService'
import type { Property } from './types'

// ─── NAVBAR ──────────────────────────────────────────────────────────────────
const nav = document.getElementById('navbar')
if (nav) {
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60))
}
const hamburger = document.getElementById('hamburger') as HTMLButtonElement | null
if (hamburger) {
  hamburger.addEventListener('click', () =>
    document.getElementById('mobile-nav')?.classList.add('open'))
}
const mobClose = document.getElementById('mob-close') as HTMLButtonElement | null
if (mobClose) {
  mobClose.addEventListener('click', () =>
    document.getElementById('mobile-nav')?.classList.remove('open'))
}

// ─── RENDER ──────────────────────────────────────────────────────────────────
function renderCard(p: Property): string {
  const badge = p.type === 'sale' ? '<span class="prop-badge b-sale">For Sale</span>'
              : p.type === 'rent' ? '<span class="prop-badge b-rent">For Rent</span>'
              : '<span class="prop-badge b-land">Land</span>'
  const img = p.images?.[0]
    ? `<img src="${p.images[0]}" alt="${p.name}" class="slide-img" style="width:100%;height:100%;object-fit:cover;"/>`
    : `<span style="font-size:3rem">${p.type === 'sale' ? '🏡' : p.type === 'rent' ? '🏢' : '🌿'}</span>`

  const hasVideo = !!p.videoUrl
  const specs = [
    p.beds  ? `<span class="spec">🛏 ${p.beds} Beds</span>` : '',
    p.baths ? `<span class="spec">🚿 ${p.baths} Baths</span>` : '',
    `<span class="spec">📐 ${p.size}</span>`,
    hasVideo ? `<span class="spec" style="color:var(--color-crimson)">🎥 Video</span>` : ''
  ].filter(Boolean).join('')

  const featuredBadge = p.featured
    ? `<span class="prop-badge" style="position:absolute;top:0;right:0;background:var(--color-ink);color:var(--color-crimson);border-bottom:1px solid var(--color-crimson);border-left:1px solid var(--color-crimson);font-size:0.55rem;letter-spacing:0.15em;padding:0.3rem 0.7rem;">FEATURED</span>` : ''

  return `
  <div class="prop-card" data-type="${p.type}" data-id="${p.id}">
    <div class="prop-img">
      ${img}${badge}${featuredBadge}
      ${hasVideo ? `<div class="video-play-hint">▶ View Video</div>` : ''}
    </div>
    <div class="prop-body">
      <div class="prop-price">${p.price}</div>
      <div class="prop-name">${p.name}</div>
      <div class="prop-loc">📍 ${p.location}</div>
      <div class="prop-specs">${specs}</div>
      ${p.description ? `<p style="font-size:0.78rem;color:var(--color-ash);margin-bottom:1.25rem;line-height:1.65;">${p.description.slice(0,100)}${p.description.length>100?'…':''}</p>` : ''}
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <a href="contact.html?property=${encodeURIComponent(p.name)}" class="btn-outline" style="flex:1;justify-content:center;font-size:0.65rem;padding:0.65rem;">Enquire →</a>
        ${hasVideo ? `<button class="btn-primary video-btn" data-video="${p.videoUrl}" style="font-size:0.65rem;padding:0.65rem 1rem;">▶ Video</button>` : ''}
      </div>
    </div>
  </div>`
}

function renderEmpty(filter: string): string {
  return `<div style="grid-column:1/-1;text-align:center;padding:5rem 1rem;">
    <p style="font-size:3rem;margin-bottom:1rem;">${filter === 'land' ? '🌿' : '🏠'}</p>
    <p style="color:var(--color-ash);font-size:0.9rem;">No ${filter === 'all' ? '' : filter + ' '}properties found.<br>Check back soon or <a href="contact.html" style="color:var(--color-crimson)">send us an enquiry</a>.</p>
  </div>`
}

// ─── VIDEO MODAL ─────────────────────────────────────────────────────────────
function openVideoModal(url: string): void {
  const existing = document.getElementById('video-modal')
  if (existing) existing.remove()

  const modal = document.createElement('div')
  modal.id = 'video-modal'
  modal.style.cssText = `position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;padding:1.5rem;`
  modal.innerHTML = `
    <div style="position:relative;width:100%;max-width:900px;">
      <button id="vid-close" style="position:absolute;top:-2.5rem;right:0;background:none;border:none;color:#fff;font-size:1.5rem;cursor:pointer;font-family:sans-serif;">✕ Close</button>
      <video src="${url}" controls autoplay style="width:100%;max-height:80vh;background:#000;display:block;"></video>
    </div>`
  document.body.appendChild(modal)
  document.getElementById('vid-close')!.addEventListener('click', () => modal.remove())
  modal.addEventListener('click', e => { if (e.target === modal) modal.remove() })
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
let allProperties: Property[] = []
let activeFilter = 'all'
const grid = document.getElementById('listings-grid')!

grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--color-ash);">
  <div style="width:36px;height:36px;border:2px solid var(--color-crimson);border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto 1rem;"></div>
  Loading properties…
</div>`

// Add spin keyframe
const style = document.createElement('style')
style.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`
document.head.appendChild(style)

const unsub = liveProperties(props => {
  allProperties = props
  renderGrid()
})

function renderGrid(): void {
  const filtered = activeFilter === 'all'
    ? allProperties
    : allProperties.filter(p => p.type === activeFilter)

  grid.innerHTML = filtered.length ? filtered.map(renderCard).join('') : renderEmpty(activeFilter)

  // Attach video button listeners
  grid.querySelectorAll('.video-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const url = (btn as HTMLElement).dataset.video!
      openVideoModal(url)
    })
  })
}

// Filter buttons
document.querySelectorAll('.fb').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.fb').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    activeFilter = (btn as HTMLElement).dataset.filter || 'all'
    renderGrid()
  })
})

window.addEventListener('beforeunload', unsub)
export {}
