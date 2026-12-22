import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Yalnızca istemcide çalışır (*.client.ts). Yapılandırma runtimeConfig'den okunur.
export default defineNuxtPlugin(() => {
  const { firebase } = useRuntimeConfig().public
  const app = getApps().length ? getApp() : initializeApp({ ...firebase, apiKey: firebase.apiKey || 'demo-key', projectId: firebase.projectId || 'demo-project' })
  return {
    provide: {
      firebaseAuth: getAuth(app),
      firestore: getFirestore(app)
    }
  }
})
