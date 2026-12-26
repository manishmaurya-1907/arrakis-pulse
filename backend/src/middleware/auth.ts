import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserProfile } from '../types';

export interface AuthRequest extends Request {
  user?: UserProfile;
}

export function attachOptionalUser(req: AuthRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, env.jwtSecret) as UserProfile;
      req.user = payload;
    } catch {
      // Ignore invalid token in optional mode
    }
  }
  next();
}

export function signUserToken(user: UserProfile): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      callsign: user.callsign,
      role: user.role,
      department: user.department,
      clearanceLevel: user.clearanceLevel,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
    },
    env.jwtSecret,
    { expiresIn: '24h' }
  );
}
