import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

// firebase.client.ts eklentisinin sağladığı örneklere erişim (yalnızca istemci).
export function useFirebase(): { auth: Auth; db: Firestore } {
  const nuxt = useNuxtApp()
  return { auth: nuxt.$firebaseAuth as Auth, db: nuxt.$firestore as Firestore }
}
