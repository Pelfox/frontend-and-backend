import { Router } from 'express';
import { authMiddleware } from '../auth.middleware.js';
import { requireRole } from '../role.middleware.js';
import { getAllUsers, findUserById, updateUser, deleteUser } from '../userStorage.js';

export const usersRouter: Router = Router();

usersRouter.use(authMiddleware);
usersRouter.use(requireRole('Admin'));

usersRouter.get('/', (req, res) => {
  const users = getAllUsers().map(({ password_hash, ...rest }) => rest);
  res.status(200).json(users);
});

usersRouter.get('/:id', (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }
  const { password_hash, ...rest } = user;
  res.status(200).json(rest);
});

usersRouter.put('/:id', (req, res) => {
  const updated = updateUser(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }
  const { password_hash, ...rest } = updated;
  res.status(200).json(rest);
});

usersRouter.delete('/:id', (req, res) => {
  const success = deleteUser(req.params.id);
  if (!success) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }
  res.status(204).send();
});
