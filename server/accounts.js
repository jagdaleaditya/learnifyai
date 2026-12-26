import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const projectId = process.env.FIREBASE_PROJECT_ID;
const app = projectId ? initializeApp({projectId}) : null;

export async function account(req,res,next) {
  if (!app) return res.status(503).json({error:'Configure Firebase on the server to enable account services.'});
  const token = req.get('Authorization')?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return res.status(401).json({error:'Sign in to use this feature.'});
  try {
    req.identity = await getAuth(app).verifyIdToken(token);
  } catch {
    return res.status(401).json({error:'Sign in again to continue.'});
  }
  next();
}

// Store a single, explicitly requested backup. Firestore credentials stay server-side.
export async function backup(req,res) {
  const id = Buffer.from(req.identity.uid).toString('base64url');
  const ref = getFirestore(app).collection('learnifyBackups').doc(id);
  if(req.method==='GET'){
    const snapshot = await ref.get();
    return snapshot.exists ? res.json(JSON.parse(snapshot.get('payload'))) : res.status(404).json({error:'No cloud backup found.'});
  }
  if(!Array.isArray(req.body?.courses) || !req.body.contents) return res.sendStatus(400);
  const payload = JSON.stringify(req.body);
  if(Buffer.byteLength(payload)>950000) return res.status(413).json({error:'Workspace exceeds the backup limit.'});
  await ref.set({payload,updatedAt:new Date()});
  res.json({ok:true});
}
