import './styles.css'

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

const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target) } })
}, { threshold: 0.1 })
document.querySelectorAll('.rv').forEach(el => obs.observe(el))

const cobs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target as HTMLElement
      const end = parseInt(el.dataset.count!); const suf = el.dataset.suffix || ''
      let v = 0; const step = (end / 1600) * 16
      const iv = setInterval(() => { v += step; if (v >= end) { v = end; clearInterval(iv) } el.textContent = Math.floor(v) + suf }, 16)
      cobs.unobserve(el)
    }
  })
}, { threshold: 0.5 })
document.querySelectorAll('[data-count]').forEach(el => cobs.observe(el))

export {}
