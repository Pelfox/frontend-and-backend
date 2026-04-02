import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import webPush from 'web-push';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Сгенерированные VAPID-ключи
const publicVapidKey =
  'BDKw9KtAhKZ9FEpOjAwJB79WeJ173MfmQcHzL4ILMKFKGGhBxBsupWw4IGeUa3mcXG6V_hSVLcQtNGLLxCLbDyA';
const privateVapidKey = 'RHqJ7EVKANLncPCrYQVGGtIE0bKMLVOK4xU5XHWcE8o';

webPush.setVapidDetails(
  'mailto:contact@pelfox.dev',
  publicVapidKey,
  privateVapidKey,
);

let subscriptions: webPush.PushSubscription[] = [];

app.post('/subscribe', (req, res) => {
  const subscription = req.body;

  const existing = subscriptions.find(
    (sub) => sub.endpoint === subscription.endpoint,
  );
  if (!existing) {
    subscriptions.push(subscription);
  }

  res.status(201).json({ message: 'Подписка успешно оформлена' });
});

app.post('/unsubscribe', (req, res) => {
  const subscription = req.body;
  subscriptions = subscriptions.filter(
    (sub) => sub.endpoint !== subscription.endpoint,
  );
  res.status(200).json({ message: 'Отписка успешно выполнена' });
});

// Настройка Socket.IO
io.on('connection', (socket) => {
  console.log('Пользователь подключился:', socket.id);

  socket.on('newTask', (taskData) => {
    console.log('Новая задача получена:', taskData);

    // Оповещаем всех подключенных клиентов (включая отправителя) о добавлении задачи
    io.emit('taskAdded', taskData);

    // Рассылаем push-уведомления всем подписанным пользователям
    const payload = JSON.stringify({
      title: 'Новая задача!',
      body: `Добавлена задача: ${taskData}`,
    });

    const notifications = subscriptions.map((sub) =>
      webPush.sendNotification(sub, payload).catch((err) => {
        console.error(
          'Ошибка отправки push-уведомления, возможно подписка устарела:',
          err,
        );
        // Удаляем невалидные подписки
        if (err.statusCode === 410 || err.statusCode === 404) {
          subscriptions = subscriptions.filter(
            (s) => s.endpoint !== sub.endpoint,
          );
        }
      }),
    );

    Promise.all(notifications);
  });

  socket.on('disconnect', () => {
    console.log('Пользователь отключился:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
