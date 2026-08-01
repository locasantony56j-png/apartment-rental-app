import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, FieldValue, Firestore } from 'firebase-admin/firestore';
import { createServer as createViteServer } from 'vite';
import { readFileSync, existsSync } from 'fs';

// Helper for ESM/CJS compatibility
let __filename: string;
let __dirname: string;

try {
  __filename = fileURLToPath(import.meta.url);
  __dirname = path.dirname(__filename);
} catch (e) {
  // Fallback for CJS
  __filename = (global as any).__filename || '';
  __dirname = (global as any).__dirname || process.cwd();
}

// Read firebase config
let firebaseConfig: any = {};
try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (existsSync(configPath)) {
    firebaseConfig = JSON.parse(readFileSync(configPath, 'utf-8'));
  } else {
    console.warn('Warning: firebase-applet-config.json not found in', process.cwd());
  }
} catch (error) {
  console.error('Error reading firebase-applet-config.json:', error);
}

// Initialize Firebase Admin
let db: Firestore;
let auth: Auth;

try {
  if (!getApps().length) {
    // Use the explicit projectId from the config to avoid using the host project's default credentials
    // which might not have Firestore enabled or might be a different project.
    if (firebaseConfig.projectId) {
      initializeApp({
        projectId: firebaseConfig.projectId,
        storageBucket: firebaseConfig.storageBucket,
      });
      console.log('Firebase Admin initialized with project:', firebaseConfig.projectId);
    } else {
      // Fallback to defaults if config is missing (unlikely)
      initializeApp();
      console.log('Firebase Admin initialized with environment defaults');
    }
  }
  
  auth = getAuth();
  // We still use the database ID from config if present, but fallback to (default)
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  db = getFirestore(dbId);
  console.log('Firestore initialized with database ID:', dbId);
} catch (error) {
  console.error('Failed to initialize Firebase Admin SDK:', error);
}

async function startServer() {
  console.log('Starting Express server...');
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // Test Firestore connectivity after start
  if (db) {
    db.collection('health_check').doc('ping').set({ last_ping: new Date() })
      .then(() => console.log('Firestore write test successful'))
      .catch(err => console.error('Firestore write test failed:', err));
  }

  // API Health Check
  app.get('/api/health', async (req, res) => {
    const health: any = { 
      status: 'ok', 
      firebase: 'unknown',
      projectId: firebaseConfig.projectId,
      databaseId: firebaseConfig.firestoreDatabaseId
    };
    try {
      if (db) {
        await db.collection('health_check').doc('ping').get();
        health.firebase = 'connected';
      }
    } catch (e: any) {
      health.firebase = 'error';
      health.firebase_error = e.message;
    }
    res.json(health);
  });

  // API Routes
  app.post('/api/track-click', async (req, res) => {
    const { referralCode } = req.body;
    try {
      const snap = await db.collection('users').where('referralCode', '==', referralCode).limit(1).get();
      if (!snap.empty) {
        const userRef = snap.docs[0].ref;
        await userRef.update({
          clicks: FieldValue.increment(1)
        });
        res.json({ success: true });
      } else {
        res.status(404).json({ error: 'Referral code not found' });
      }
    } catch (error: any) {
      console.error('Error tracking click:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/auth/verify-managed-user', async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    try {
      const snap = await db.collection('users').where('email', '==', normalizedEmail).where('password', '==', password).limit(1).get();
      if (!snap.empty) {
        // Match found!
        const userData = snap.docs[0].data();
        res.json({ success: true, userData });
      } else {
        res.status(401).json({ error: 'Invalid email or password' });
      }
    } catch (error: any) {
      console.error('Error verifying user:', error);
      const isPermissionError = error.message?.includes('PERMISSION_DENIED') || error.code === 7 || error.message?.includes('SERVICE_DISABLED');
      res.status(isPermissionError ? 403 : 500).json({ 
        error: error.message,
        code: error.code,
        isPermissionError,
        projectId: process.env.GOOGLE_CLOUD_PROJECT || 'ais-asia-southeast1-b27acdbfe9'
      });
    }
  });

  app.post('/api/admin/create-user', async (req, res) => {
    const { email, password, name, role } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    
    try {
      let userRecord;
      try {
        userRecord = await auth.getUserByEmail(normalizedEmail);
        // Update password if user exists
        await auth.updateUser(userRecord.uid, {
          password: password,
          displayName: name
        });
      } catch (err: any) {
        if (err.code === 'auth/user-not-found') {
          userRecord = await auth.createUser({
            email: normalizedEmail,
            password,
            displayName: name
          });
        } else {
          throw err;
        }
      }

      // Update Firestore
      const userRef = db.collection('users').doc(userRecord.uid);
      await userRef.set({
        email: normalizedEmail,
        name,
        role,
        referralCode: req.body.referralCode || Math.random().toString(36).substring(2, 8).toUpperCase(),
        password, // Storing for convenience as requested, though not ideal
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });

      res.json({ success: true, uid: userRecord.uid });
    } catch (error: any) {
      console.error('Error managing user:', error);
      res.status(500).json({ 
        error: error.message,
        code: error.code || 'unknown'
      });
    }
  });

  app.post('/api/admin/delete-user', async (req, res) => {
    const { email } = req.body;
    try {
      const userRecord = await auth.getUserByEmail(email);
      await auth.deleteUser(userRecord.uid);
      
      // Delete from Firestore
      const snap = await db.collection('users').where('email', '==', email).get();
      const batch = db.batch();
      snap.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();

      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true'
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  }).on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use`);
    } else {
      console.error('Server error:', err);
    }
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
