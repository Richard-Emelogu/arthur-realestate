import './styles.css'
import './admin.css'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth'
import {
  getAllProperties,
  createProperty,
  updateProperty,
  deleteProperty,
  uploadFile,
  deleteFile
} from './propertyService'
import { auth } from './firebase'
import type { Property, PropertyType } from './types'

// ─── STATE ───────────────────────────────────────────────────────────────────
let properties: Property[]  = []
let editingId:  string|null = null
let uploadedImages: string[] = []
let uploadedVideo:  string   = ''

// ─── DOM HELPERS ─────────────────────────────────────────────────────────────
const $  = (id: string) => document.getElementById(id)
const show = (id: string) => { const el = $(id); if (el) el.style.display = '' }
const hide = (id: string) => { const el = $(id); if (el) el.style.display = 'none' }
const val  = (id: string) => ($(id) as HTMLInputElement)?.value.trim() || ''
const setVal = (id: string, v: string) => { const el = $(id) as HTMLInputElement; if (el) el.value = v }
const setChecked = (id: string, v: boolean) => { const el = $(id) as HTMLInputElement; if (el) el.checked = v }

// ─── MOBILE NAV (shared with main.ts) ───────────────────────────────────────
function initMobileNav(): void {
  document.getElementById('hamburger')?.addEventListener('click', () =>
    document.getElementById('mobile-nav')?.classList.add('open'))
  document.getElementById('mob-close')?.addEventListener('click', () =>
    document.getElementById('mobile-nav')?.classList.remove('open'))
  document.querySelectorAll('#mobile-nav a').forEach(a =>
    a.addEventListener('click', () => document.getElementById('mobile-nav')?.classList.remove('open')))
}

// Initialize mobile nav
initMobileNav()

// ─── AUTH ────────────────────────────────────────────────────────────────────
onAuthStateChanged(auth, user => {
  if (user) { 
    hide('login-screen')
    show('admin-app')
    // Show welcome message
    const welcomeMsg = $('welcome-msg')
    if (welcomeMsg) {
      welcomeMsg.textContent = `Welcome, ${user.displayName || user.email || 'Admin'}!`
    }
    loadProperties() 
  }
  else      { 
    show('login-screen')
    hide('admin-app') 
  }
})

// ─── LOGIN FORM ──────────────────────────────────────────────────────────────
const loginForm = $('login-form') as HTMLFormElement | null
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
    e.preventDefault()
    const btn = $('login-btn') as HTMLButtonElement | null
    const err = $('login-err')
    if (btn) { btn.textContent = 'Signing in…'; btn.disabled = true }
    if (err) err.textContent = ''
    try {
      const email = val('login-email')
      // Support both email and phone/name as username by using fixed email
      const authEmail = email.includes('@') ? email : `${email}@arthur.ng`
      await signInWithEmailAndPassword(auth, authEmail, val('login-pass'))
    } catch (ex: unknown) {
      if (err) err.textContent = 'Invalid email or password.'
      if (btn) { btn.textContent = 'Sign In'; btn.disabled = false }
    }
  })
}

// ─── SIGNUP FORM ─────────────────────────────────────────────────────────────
const signupForm = $('signup-form') as HTMLFormElement | null
if (signupForm) {
  signupForm.addEventListener('submit', async e => {
    e.preventDefault()
    const btn = $('signup-btn') as HTMLButtonElement | null
    const err = $('login-err')
    if (btn) { btn.textContent = 'Creating account…'; btn.disabled = true }
    if (err) err.textContent = ''
    try {
      const name = val('signup-name')
      const email = val('signup-email')
      const pass = val('signup-pass')
      const userCred = await createUserWithEmailAndPassword(auth, email, pass)
      await updateProfile(userCred.user, { displayName: name })
    } catch (ex: unknown) {
      if (err) err.textContent = (ex as any)?.message || 'Failed to create account'
      if (btn) { btn.textContent = 'Create Account'; btn.disabled = false }
    }
  })
}

// ─── LOGIN TAB SWITCHING ─────────────────────────────────────────────────────
const tabs = document.querySelectorAll('.login-tab')
tabs.forEach(tab => {
  tab.addEventListener('click', (e) => {
    e.preventDefault()
    const target = (tab as HTMLButtonElement).dataset.tab
    
    // Remove active from all
    tabs.forEach(t => t.classList.remove('active'))
    document.querySelectorAll('.login-tab-content').forEach(c => c.classList.remove('active'))
    
    // Add active to selected
    tab.classList.add('active')
    const content = document.getElementById(`${target}-form`)
    if (content) content.classList.add('active')
  })
})

// ─── PASSWORD TOGGLE EYES ────────────────────────────────────────────────────
const togglePass = $('toggle-pass') as HTMLButtonElement | null
if (togglePass) {
  togglePass.addEventListener('click', (e) => {
    e.preventDefault()
    const input = $('login-pass') as HTMLInputElement | null
    if (input) {
      if (input.type === 'password') {
        input.type = 'text'
        togglePass.textContent = '🙈'
      } else {
        input.type = 'password'
        togglePass.textContent = '👁️'
      }
    }
  })
}

const toggleSignupPass = $('toggle-signup-pass') as HTMLButtonElement | null
if (toggleSignupPass) {
  toggleSignupPass.addEventListener('click', (e) => {
    e.preventDefault()
    const input = $('signup-pass') as HTMLInputElement | null
    if (input) {
      if (input.type === 'password') {
        input.type = 'text'
        toggleSignupPass.textContent = '🙈'
      } else {
        input.type = 'password'
        toggleSignupPass.textContent = '👁️'
      }
    }
  })
}

const logoutBtn = $('logout-btn') as HTMLButtonElement | null
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => signOut(auth))
}

// ─── LOAD PROPERTIES ─────────────────────────────────────────────────────────
async function loadProperties(): Promise<void> {
  const list = $('prop-list')
  if (list) list.innerHTML = `<div class="admin-loading">Loading properties…</div>`
  properties = await getAllProperties()
  renderList()
}

function renderList(): void {
  const list = $('prop-list')
  if (!list) return
  if (!properties.length) {
    list.innerHTML = `<div class="admin-empty">No properties yet. Click <strong>+ Add Property</strong> to get started.</div>`
    return
  }
  list.innerHTML = properties.map(p => {
    const img = p.images?.[0]
    const statusColor = p.status === 'available' ? '#4caf8a' : p.status === 'sold' ? '#e57373' : '#f0a04b'
    return `
    <div class="prop-row" data-id="${p.id}">
      <div class="prop-row-img">
        ${img ? `<img src="${img}" alt="${p.name}"/>` : `<div class="prop-row-placeholder">${p.type === 'land' ? '🌿' : '🏠'}</div>`}
        ${p.videoUrl ? '<span class="has-video-badge">▶</span>' : ''}
      </div>
      <div class="prop-row-info">
        <div class="prop-row-name">${p.name}</div>
        <div class="prop-row-meta">${p.price} · ${p.location}</div>
        <div class="prop-row-tags">
          <span class="tag-type">${p.type}</span>
          ${p.featured ? '<span class="tag-feat">Featured</span>' : ''}
          ${p.heroFeature ? '<span class="tag-hero">Hero</span>' : ''}
        </div>
      </div>
      <div class="prop-row-status" style="color:${statusColor}">${p.status}</div>
      <div class="prop-row-actions">
        <button class="adm-btn adm-btn-edit" onclick="window._editProp('${p.id}')">Edit</button>
        <button class="adm-btn adm-btn-del" onclick="window._deleteProp('${p.id}','${p.name.replace(/'/g,"\\'")}')">Delete</button>
      </div>
    </div>`
  }).join('')
}

// ─── OPEN FORM ────────────────────────────────────────────────────────────────
const addPropBtn = $('add-prop-btn') as HTMLButtonElement | null
if (addPropBtn) {
  addPropBtn.addEventListener('click', () => openForm(null))
}

function openForm(prop: Property | null): void {
  editingId = prop?.id || null
  uploadedImages = prop?.images || []
  uploadedVideo  = prop?.videoUrl || ''

  const formTitle = $('form-title')
  if (formTitle) formTitle.textContent = prop ? 'Edit Property' : 'Add New Property'

  setVal('f-name',      prop?.name        || '')
  setVal('f-price',     prop?.price       || '')
  setVal('f-location',  prop?.location    || '')
  setVal('f-size',      prop?.size        || '')
  setVal('f-beds',      String(prop?.beds  || ''))
  setVal('f-baths',     String(prop?.baths || ''))
  setVal('f-desc',      prop?.description  || '')
  setVal('f-features',  prop?.features?.join(', ') || '')
  
  const fType = $('f-type') as HTMLSelectElement | null
  if (fType) fType.value = prop?.type || 'sale'
  
  const fStatus = $('f-status') as HTMLSelectElement | null
  if (fStatus) fStatus.value = prop?.status || 'available'
  
  setChecked('f-featured',    !!prop?.featured)
  setChecked('f-hero-feature', !!prop?.heroFeature)

  renderImagePreviews()
  renderVideoPreview()
  resetProgress('img-progress')
  resetProgress('vid-progress')

  const overlay = $('prop-form-overlay')
  if (overlay) overlay.classList.add('open')
  document.body.style.overflow = 'hidden'
}

function closeForm(): void {
  const overlay = $('prop-form-overlay')
  if (overlay) overlay.classList.remove('open')
  document.body.style.overflow = ''
}

const formCancel = $('form-cancel') as HTMLButtonElement | null
if (formCancel) formCancel.addEventListener('click', closeForm)

const propFormOverlay = $('prop-form-overlay')
if (propFormOverlay) {
  propFormOverlay.addEventListener('click', e => {
    if (e.target === propFormOverlay) closeForm()
  })
}

// ─── IMAGE UPLOAD ─────────────────────────────────────────────────────────────
const fImages = $('f-images') as HTMLInputElement | null
if (fImages) {
  fImages.addEventListener('change', async (e) => {
    const files = Array.from((e.target as HTMLInputElement).files || [])
    if (!files.length) return
    const bar = $('img-progress')
    if (bar) bar.style.display = ''

    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      const path = `properties/${Date.now()}_${file.name.replace(/\s/g,'_')}`
      try {
        const url = await uploadFile(file, path, pct => {
          const inner = bar?.querySelector('.adm-prog-inner')
          const label = bar?.querySelector('.adm-prog-label')
          if (inner) inner.setAttribute('style', `width:${pct}%`)
          if (label) label.textContent = `Uploading image… ${pct}%`
        })
        uploadedImages.push(url)
        renderImagePreviews()
      } catch { alert('Image upload failed. Check Firebase Storage rules.') }
    }
    const label = bar?.querySelector('.adm-prog-label')
    if (label) label.textContent = '✓ Images uploaded'
    ;(e.target as HTMLInputElement).value = ''
  })
}

function renderImagePreviews(): void {
  const wrap = $('image-previews')
  if (!wrap) return
  wrap.innerHTML = uploadedImages.map((url, i) => `
    <div class="img-thumb-wrap">
      <img src="${url}" class="img-thumb" alt="property image"/>
      <button class="img-thumb-del" title="Remove" onclick="window._removeImg(${i})">✕</button>
      ${i === 0 ? '<span class="img-thumb-badge">Cover</span>' : ''}
    </div>`).join('')
}

// ─── VIDEO UPLOAD ─────────────────────────────────────────────────────────────
const fVideo = $('f-video') as HTMLInputElement | null
if (fVideo) {
  fVideo.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file || !file.type.startsWith('video/')) return
    if (file.size > 200 * 1024 * 1024) { alert('Video must be under 200MB.'); return }

    const bar = $('vid-progress')
    if (bar) bar.style.display = ''
    const path = `properties/videos/${Date.now()}_${file.name.replace(/\s/g,'_')}`
    try {
      uploadedVideo = await uploadFile(file, path, pct => {
        const inner = bar?.querySelector('.adm-prog-inner')
        const label = bar?.querySelector('.adm-prog-label')
        if (inner) inner.setAttribute('style', `width:${pct}%`)
        if (label) label.textContent = `Uploading video… ${pct}%`
      })
      const label = bar?.querySelector('.adm-prog-label')
      if (label) label.textContent = '✓ Video uploaded'
      renderVideoPreview()
    } catch { alert('Video upload failed. Check Firebase Storage rules.') }
    ;(e.target as HTMLInputElement).value = ''
  })
}

function renderVideoPreview(): void {
  const wrap = $('video-preview')
  if (!wrap) return
  if (uploadedVideo) {
    wrap.innerHTML = `
      <div style="position:relative;display:inline-block;">
        <video src="${uploadedVideo}" style="width:200px;height:120px;object-fit:cover;border:1px solid var(--color-border-dark);display:block;" controls></video>
        <button onclick="window._removeVideo()" style="position:absolute;top:4px;right:4px;background:var(--color-crimson);color:#fff;border:none;cursor:pointer;width:22px;height:22px;font-size:0.7rem;border-radius:50%;">✕</button>
      </div>`
  } else {
    wrap.innerHTML = '<p style="font-size:0.78rem;color:var(--color-ash);">No video uploaded</p>'
  }
}

function resetProgress(id: string): void {
  const bar = $(id)
  if (!bar) return
  bar.style.display = 'none'
  bar.querySelector('.adm-prog-inner')?.setAttribute('style', 'width:0%')
  const label = bar.querySelector('.adm-prog-label')
  if (label) label.textContent = ''
}

// Expose helpers to onclick attributes
;(window as unknown as Record<string,unknown>)._removeImg   = (i: number) => { uploadedImages.splice(i, 1); renderImagePreviews() }
;(window as unknown as Record<string,unknown>)._removeVideo = () => { uploadedVideo = ''; renderVideoPreview() }

// ─── SAVE PROPERTY ────────────────────────────────────────────────────────────
const propForm = $('prop-form') as HTMLFormElement | null
if (propForm) {
  propForm.addEventListener('submit', async (e) => {
    e.preventDefault()
    const btn = $('form-save') as HTMLButtonElement | null
    if (btn) { btn.textContent = 'Saving…'; btn.disabled = true }

    const fType = $('f-type') as HTMLSelectElement | null
    const fStatus = $('f-status') as HTMLSelectElement | null
    const fFeatured = $('f-featured') as HTMLInputElement | null
    const fHeroFeature = $('f-hero-feature') as HTMLInputElement | null

    const data: Omit<Property,'id'> = {
      name:        val('f-name'),
      price:       val('f-price'),
      location:    val('f-location'),
      size:        val('f-size'),
      beds:        parseInt(val('f-beds')) || undefined,
      baths:       parseInt(val('f-baths')) || undefined,
      description: val('f-desc'),
      features:    val('f-features').split(',').map(s => s.trim()).filter(Boolean),
      type:        (fType?.value || 'sale') as PropertyType,
      status:      (fStatus?.value || 'available') as Property['status'],
      featured:    fFeatured?.checked || false,
      heroFeature: fHeroFeature?.checked || false,
      images:      uploadedImages,
      videoUrl:    uploadedVideo || undefined,
      createdAt:   editingId ? (properties.find(p=>p.id===editingId)?.createdAt || Date.now()) : Date.now()
    }

    try {
      if (editingId) {
        await updateProperty(editingId, data)
        toast('Property updated ✓')
      } else {
        await createProperty(data)
        toast('Property added ✓')
      }
      closeForm()
      await loadProperties()
    } catch (err) {
      alert('Save failed: ' + String(err))
    } finally {
      if (btn) { btn.textContent = 'Save Property'; btn.disabled = false }
    }
  })
}

// ─── EDIT / DELETE ────────────────────────────────────────────────────────────
;(window as unknown as Record<string,unknown>)._editProp = async (id: string) => {
  const prop = properties.find(p => p.id === id)
  if (prop) openForm(prop)
}

;(window as unknown as Record<string,unknown>)._deleteProp = async (id: string, name: string) => {
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
  const prop = properties.find(p => p.id === id)
  if (prop) {
    // Clean up Storage files
    for (const url of (prop.images || [])) await deleteFile(url)
    if (prop.videoUrl) await deleteFile(prop.videoUrl)
  }
  await deleteProperty(id)
  toast('Property deleted')
  await loadProperties()
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function toast(msg: string): void {
  const t = document.createElement('div')
  t.className = 'adm-toast'
  t.textContent = msg
  document.body.appendChild(t)
  setTimeout(() => t.classList.add('show'), 10)
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400) }, 3000)
}

// ─── SEARCH ──────────────────────────────────────────────────────────────────
const searchInput = $('search-input') as HTMLInputElement | null
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const q = (e.target as HTMLInputElement).value.toLowerCase()
    properties.forEach(p => {
      const row = document.querySelector(`.prop-row[data-id="${p.id}"]`) as HTMLElement | null
      if (row) row.style.display = (p.name + p.location + p.price).toLowerCase().includes(q) ? '' : 'none'
    })
  })
}

export {}
