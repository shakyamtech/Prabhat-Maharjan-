/**
 * Firebase Firestore Cloud Sync - Prabhat Maharjan Studio
 * Connects CMSStore to Cloud Firestore so tracks, shows, gallery,
 * and bookings sync in real-time across all devices globally.
 */

let firestoreDb = null;

async function getFirestoreInstance() {
  if (firestoreDb) return firestoreDb;
  if (!window.FIREBASE_READY || !window.FIREBASE_CONFIG) return null;
  try {
    const { initializeApp, getApps, getApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
    const { getFirestore } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    
    const app = getApps().length > 0 ? getApp() : initializeApp(window.FIREBASE_CONFIG);
    firestoreDb = getFirestore(app);
    return firestoreDb;
  } catch (err) {
    console.warn('Firestore initialization failed:', err);
    return null;
  }
}

window.firebaseSync = {
  async saveCollection(key, data) {
    try {
      const db = await getFirestoreInstance();
      if (!db) return false;
      const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
      await setDoc(doc(db, 'studio_cms', key), {
        items: data,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return true;
    } catch (err) {
      console.warn(`Firestore save [${key}] failed:`, err);
      return false;
    }
  },

  async loadCollection(key) {
    try {
      const db = await getFirestoreInstance();
      if (!db) return null;
      const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
      const snap = await getDoc(doc(db, 'studio_cms', key));
      if (snap.exists()) {
        const d = snap.data();
        return d.items || null;
      }
      return null;
    } catch (err) {
      console.warn(`Firestore load [${key}] failed:`, err);
      return null;
    }
  },

  async listenCollection(key, callback) {
    try {
      const db = await getFirestoreInstance();
      if (!db) return null;
      const { doc, onSnapshot } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
      return onSnapshot(doc(db, 'studio_cms', key), (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          if (d.items && typeof callback === 'function') {
            callback(d.items);
          }
        }
      }, (err) => {
        console.warn(`Firestore listen [${key}] error:`, err);
      });
    } catch (err) {
      console.warn(`Firestore listen [${key}] failed:`, err);
      return null;
    }
  }
};
