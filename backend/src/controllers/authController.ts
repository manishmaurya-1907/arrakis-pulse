import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { AuthRequest, signUserToken } from '../middleware/auth';
import { UserProfile } from '../types';

const toPublicUser = (u: { password?: string } & UserProfile): UserProfile => ({
  id: u.id,
  email: u.email,
  fullName: u.fullName,
  callsign: u.callsign,
  role: u.role,
  department: u.department,
  clearanceLevel: u.clearanceLevel,
  isActive: u.isActive,
  lastLoginAt: u.lastLoginAt,
});

export function login(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const found = store.users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  );

  if (!found || !found.isActive) {
    res.status(401).json({ error: 'Invalid credentials or account deactivated.' });
    return;
  }

  found.lastLoginAt = new Date().toISOString();
  const profile = toPublicUser(found);
  const token = signUserToken(profile);

  store.addAudit(profile.callsign, 'USER_LOGIN', 'users', profile.id, `Session issued for ${profile.email} (${profile.role}).`);

  res.json({ token, user: profile, mode: store.getStorageMode() });
}

export function getMe(req: AuthRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  res.json({ user: req.user });
}
