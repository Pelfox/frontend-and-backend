import type { NextFunction, Request, Response } from 'express';
import type { User } from './models/user.js';

type Role = 'Guest' | 'User' | 'Seller' | 'Admin';

const roleHierarchy: Record<Role, number> = {
  Guest: 0,
  User: 1,
  Seller: 2,
  Admin: 3,
};

export const requireRole = (minimumRole: Role) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user?.role || 'Guest';
    
    if (req.user?.isBlocked) {
      return res.status(403).json({ message: 'Пользователь заблокирован' });
    }

    if (roleHierarchy[userRole] >= roleHierarchy[minimumRole]) {
      next();
    } else {
      res.status(403).json({ message: 'Недостаточно прав для выполнения действия' });
    }
  };
};
