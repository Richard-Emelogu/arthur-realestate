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

// Pre-fill from URL
const params = new URLSearchParams(location.search)
const prop   = params.get('property')
if (prop) {
  const sel = document.getElementById('subject') as HTMLSelectElement | null
  const msg = document.getElementById('message') as HTMLTextAreaElement | null
  if (sel) sel.value = 'property-enquiry'
  if (msg) msg.value = `Hello, I am interested in the "${prop}" listing. Please send me more details.`
}

// Form validation
const form    = document.getElementById('contact-form') as HTMLFormElement | null
const success = document.getElementById('form-success')

function check(id: string, fn: (v: string) => boolean): boolean {
  const el  = document.getElementById(id) as HTMLInputElement | null
  const err = document.getElementById(id + '-err')
  if (!el || !err) return false
  const ok  = fn(el.value.trim())
  err.classList.toggle('show', !ok)
  el.style.borderColor = ok ? '' : '#e57373'
  return ok
}

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault()
    const ok = [
      check('name',    v => v.length >= 2),
      check('email',   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
      check('phone',   v => v.replace(/\D/g,'').length >= 10),
      check('message', v => v.length >= 10)
    ].every(Boolean)
    if (ok) {
      const btn = form.querySelector('button[type=submit]') as HTMLButtonElement | null
      if (btn) {
        btn.textContent = 'Sending…'
        btn.disabled = true
      }
      setTimeout(() => {
        form.reset()
        if (btn) {
          btn.textContent = 'Send Message'
          btn.disabled = false
        }
        if (success) {
          success.classList.add('show')
          setTimeout(() => success.classList.remove('show'), 6000)
        }
      }, 1200)
    }
  })
}

document.getElementById('whatsapp-btn')?.addEventListener('click', () =>
  window.open(`https://wa.me/2347086180415?text=${encodeURIComponent('Hello Arthur Real Estate Ltd, I am interested in your properties.')}`, '_blank'))

document.getElementById('maps-btn')?.addEventListener('click', () =>
  window.open('https://maps.google.com?q=5+Nicholas+Avenue+Aba+Abia+State+Nigeria', '_blank'))

const rvObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target) } })
}, { threshold: 0.1 })
document.querySelectorAll('.rv').forEach(el => rvObs.observe(el))

export {}
