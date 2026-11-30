import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface ClaimedAdminRecord {
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
}

// In-memory claimed account fallback (used only when ADMIN_EMAIL / ADMIN_PASSWORD env vars are not set).
// Configured process.env credentials always take precedence.
let claimedAdmin: ClaimedAdminRecord | null = null;
const revokedTokens = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function hashPassword(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvCredentials(): { email: string; password: string } | null {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const envPassword = process.env.ADMIN_PASSWORD || '';
  if (envEmail && envPassword) {
    return { email: envEmail, password: envPassword };
  }
  return null;
}

function signSessionToken(payload: { email: string; name: string }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      email: payload.email,
      name: payload.name,
      exp: Date.now() + 1000 * 60 * 60 * 12,
      jti: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifySessionToken(token: string): { email: string; name: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      email?: string;
      name?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;

    const envCreds = getEnvCredentials();
    const activeEmail = envCreds ? envCreds.email : claimedAdmin?.email;
    if (!activeEmail || !safeEqualStrings(parsed.email.toLowerCase(), activeEmail)) {
      return null;
    }
    return {
      email: activeEmail,
      name: parsed.name || activeEmail.split('@')[0],
    };
  } catch {
    return null;
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (!rec || now > rec.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return false;
  }
  rec.count += 1;
  return rec.count > 20;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const envCreds = getEnvCredentials();
    const configured = Boolean(envCreds || claimedAdmin);
    res.json({
      configured,
      needsSetup: !configured,
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    if (getEnvCredentials() || claimedAdmin) {
      return res.status(403).json({
        error: 'Owner login is already configured and locked. Please sign in instead.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt).toString('hex');
    const displayName = name || email.split('@')[0];

    claimedAdmin = {
      name: displayName,
      email,
      salt,
      passwordHash: hash,
    };

    const token = signSessionToken({ email, name: displayName });
    return res.status(201).json({
      token,
      user: { name: displayName, email },
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        error: 'Too many login attempts. Please wait a few minutes and try again.',
      });
    }

    const envCreds = getEnvCredentials();
    if (!envCreds && !claimedAdmin) {
      return res.status(409).json({
        error: 'Login credentials have not been set up yet. Complete initial setup first.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    if (envCreds) {
      const emailOk = safeEqualStrings(email, envCreds.email);
      const passOk = safeEqualStrings(password, envCreds.password);
      if (!emailOk || !passOk) {
        return res.status(401).json({
          error: 'Invalid email or password. Only the authorized account can sign in.',
        });
      }
      const displayName = email.split('@')[0];
      const token = signSessionToken({ email: envCreds.email, name: displayName });
      return res.json({ token, user: { name: displayName, email: envCreds.email } });
    }

    if (claimedAdmin) {
      const emailOk = safeEqualStrings(email, claimedAdmin.email);
      const candidateBuf = hashPassword(password, claimedAdmin.salt);
      const expectedBuf = Buffer.from(claimedAdmin.passwordHash, 'hex');
      const passOk =
        candidateBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(candidateBuf, expectedBuf);

      if (!emailOk || !passOk) {
        return res.status(401).json({
          error: 'Invalid email or password. Only the authorized account can sign in.',
        });
      }
      const token = signSessionToken({ email: claimedAdmin.email, name: claimedAdmin.name });
      return res.json({
        token,
        user: { name: claimedAdmin.name, email: claimedAdmin.email },
      });
    }

    return res.status(401).json({ error: 'Invalid email or password.' });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = header.slice('Bearer '.length).trim();
    const verified = verifySessionToken(token);
    if (!verified) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    return res.json({ user: verified });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      revokedTokens.add(header.slice('Bearer '.length).trim());
    }
    return res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Karar Matab server running on port ${PORT}`);
  });
}

startServer();
