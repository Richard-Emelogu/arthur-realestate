import {
  collection, addDoc, getDocs, getDoc, doc,
  updateDoc, deleteDoc, query, where, orderBy, onSnapshot,
  type Unsubscribe
} from 'firebase/firestore'
import {
  ref, uploadBytesResumable, getDownloadURL, deleteObject
} from 'firebase/storage'
import { db, storage } from './firebase'
import type { Property } from './types'

const COL = 'properties'

// ── UPLOAD FILE (image or video) ─────────────────────────────────────────────
export function uploadFile(
  file: File,
  path: string,
  onProgress: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path)
    const task = uploadBytesResumable(storageRef, file)
    task.on(
      'state_changed',
      snap => onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      reject,
      async () => resolve(await getDownloadURL(task.snapshot.ref))
    )
  })
}

// ── DELETE FILE ──────────────────────────────────────────────────────────────
export async function deleteFile(url: string): Promise<void> {
  try {
    const r = ref(storage, url)
    await deleteObject(r)
  } catch { /* already deleted or not found */ }
}

// ── CREATE PROPERTY ──────────────────────────────────────────────────────────
export async function createProperty(data: Omit<Property, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, COL), data)
  return docRef.id
}

// ── UPDATE PROPERTY ──────────────────────────────────────────────────────────
export async function updateProperty(id: string, data: Partial<Property>): Promise<void> {
  await updateDoc(doc(db, COL, id), data as Record<string, unknown>)
}

// ── DELETE PROPERTY ──────────────────────────────────────────────────────────
export async function deleteProperty(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id))
}

// ── GET ALL PROPERTIES (one-time) ────────────────────────────────────────────
export async function getAllProperties(): Promise<Property[]> {
  const snap = await getDocs(query(collection(db, COL), orderBy('createdAt', 'desc')))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Property))
}

// ── GET SINGLE PROPERTY ──────────────────────────────────────────────────────
export async function getProperty(id: string): Promise<Property | null> {
  const snap = await getDoc(doc(db, COL, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } as Property : null
}

// ── LIVE LISTENER — all available properties ─────────────────────────────────
export function liveProperties(callback: (props: Property[]) => void): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('status', '==', 'available'),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Property)))
  })
}

// ── LIVE LISTENER — hero featured properties ─────────────────────────────────
export function liveHeroProperties(callback: (props: Property[]) => void): Unsubscribe {
  const q = query(
    collection(db, COL),
    where('heroFeature', '==', true),
    where('status', '==', 'available'),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Property)))
  })
}
