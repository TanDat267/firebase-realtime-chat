# Firebase Realtime Chat Demo

Frontend demo of **realtime chat + presence** patterns (Firebase Realtime Database listeners + push-ready structure) described on my CV.

## Features
- Live message room with Firebase Realtime Database
- Online presence indicator
- Local fallback mode (BroadcastChannel) if Firebase config is missing — so recruiters can still try the UI

## Setup
1. Create a Firebase project → Realtime Database
2. Copy web config into `public/firebase-config.js`
3. Serve `public/`:
```bash
npx serve public
```

## Stack
JavaScript · Firebase Realtime Database · Presence · Chat UX

## Author
[Nguyen Tan Dat](https://github.com/TanDat267) · [Online CV](https://tandat267.github.io/cv/)
