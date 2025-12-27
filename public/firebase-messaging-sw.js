
// This file must be in the public directory.

// Give the service worker access to Firebase Messaging.
importScripts('https://www.gstatic.com/firebasejs/9.15.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.15.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker
// "Firebase SDK loaded in the service worker."
const firebaseConfig = {
    "projectId": "donatewise-j9idf",
    "appId": "1:172243413198:web:9f66ca85b82856dfbd489f",
    "storageBucket": "donatewise-j9idf.firebasestorage.app",
    "apiKey": "AIzaSyAIgYWxb2lSjxHnV9Fvy12mjR7TM0Qbyd8",
    "authDomain": "donatewise-j9idf.firebaseapp.com",
    "databaseURL": "https://donatewise-j9idf-default-rtdb.asia-southeast1.firebasedatabase.app/",
    "messagingSenderId": "172243413198"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Handle incoming messages.
messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: payload.notification.icon || '/icon-192x192.png'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});


// Custom listener for push events to handle different payload types.
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push event received.');

    let notificationTitle = 'SadaqahLink';
    let notificationOptions = {
        body: 'You have a new notification.',
        icon: '/icon-192x192.png',
        badge: '/icon-72x72.png'
    };

    if (event.data) {
        try {
            // Try to parse as JSON (for notifications from Cloud Functions)
            const payload = event.data.json();
            notificationTitle = payload.notification.title || notificationTitle;
            notificationOptions.body = payload.notification.body || notificationOptions.body;
            notificationOptions.icon = payload.notification.icon || notificationOptions.icon;
        } catch (e) {
            // If it fails, treat it as plain text (for test messages from console)
            console.log('[Service Worker] Payload is not JSON, treating as text.');
            notificationOptions.body = event.data.text();
        }
    }

    event.waitUntil(
        self.registration.showNotification(notificationTitle, notificationOptions)
    );
});
