import { io } from 'socket.io-client';

const socket = io('http://localhost:3001');

socket.on('taskAdded', (taskData: string) => {
  alert(`Новая задача: ${taskData}`);
});

const form = document.getElementById('note-form');
const list = document.getElementById('notes-list');

interface Note {
  id: string;
  text: string;
  reminder?: number;
}

/**
 * Utility-функция для загрузки заметок из localStorage.
 *
 * @returns Массив объектов - загруженные заметки.
 */
function getLocalNotes(): Note[] {
  // Для совместимости со старыми данными
  const notes = JSON.parse(localStorage.getItem('notes') || '[]');
  return notes.map((n: any) =>
    typeof n === 'string' ? { id: crypto.randomUUID(), text: n } : n,
  );
}

/**
 * Utility-функция для обновления локально-сохранённых строк в localStorage.
 *
 * @param notes Массив объектов из заметок для сохранения.
 */
function setLocalNotes(notes: Note[]) {
  localStorage.setItem('notes', JSON.stringify(notes));
}

/**
 * Функция для загрузки и отображения заметок внутри элемента.
 */
function loadNotes() {
  if (!list) {
    console.error('Элемент для списка заметок не найден.');
    return;
  }
  list.innerHTML = getLocalNotes()
    .map(
      (note) =>
        `<li>${note.text}${note.reminder ? ` (Напоминание: ${new Date(note.reminder).toLocaleString()})` : ''}</li>`,
    )
    .join('');
}

/**
 * Функция для добавления новой заметки и обновления их внутреннего хранилища.
 *
 * @param text Текст новой заметки для добавления.
 * @param reminder Timestamp напоминания.
 */
function addNote(text: string, reminder?: number) {
  const notes = getLocalNotes();
  const id = crypto.randomUUID();
  const note: Note = { id, text, reminder };
  notes.push(note);

  setLocalNotes(notes);
  loadNotes();

  socket.emit('newTask', text);

  if (reminder) {
    fetch('http://localhost:3001/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, text, reminder }),
    }).catch(console.error);
  }
}

const publicVapidKey =
  'BDKw9KtAhKZ9FEpOjAwJB79WeJ173MfmQcHzL4ILMKFKGGhBxBsupWw4IGeUa3mcXG6V_hSVLcQtNGLLxCLbDyA';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function subscribeToPush() {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
  });

  await fetch('http://localhost:3001/subscribe', {
    method: 'POST',
    body: JSON.stringify(subscription),
    headers: {
      'content-type': 'application/json',
    },
  });
  console.log('Подписаны на push-уведомления');
}

async function unsubscribeFromPush() {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    await subscription.unsubscribe();
    await fetch('http://localhost:3001/unsubscribe', {
      method: 'POST',
      body: JSON.stringify(subscription),
      headers: {
        'content-type': 'application/json',
      },
    });
    console.log('Отписаны от push-уведомлений');
  }
}

const pushControls = document.createElement('div');
pushControls.className = 'row';
pushControls.style.marginBottom = '1rem';
pushControls.innerHTML = `
  <button class="col-6" id="btn-subscribe">Включить уведомления</button>
  <button class="col-6" id="btn-unsubscribe">Отключить уведомления</button>
`;
if (form && form.parentNode) {
  form.parentNode.insertBefore(pushControls, form);
}

document.getElementById('btn-subscribe')?.addEventListener('click', (e) => {
  e.preventDefault();
  subscribeToPush();
});
document.getElementById('btn-unsubscribe')?.addEventListener('click', (e) => {
  e.preventDefault();
  unsubscribeFromPush();
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();

  const submittedForm = event.currentTarget as HTMLFormElement;
  const formData = new FormData(submittedForm);

  const text = formData.get('text')?.toString();
  const reminderDate = formData.get('reminder')?.toString();

  if (!text || text.trim().length === 0) {
    console.error('Введённый текст пуст.');
    return;
  }

  let reminderTimestamp: number | undefined;
  if (reminderDate) {
    reminderTimestamp = new Date(reminderDate).getTime();
  }

  addNote(text.trim(), reminderTimestamp);
  submittedForm.reset();
});

// Первоначальная подгрузка данных.
loadNotes();

// Регистрация Service Worker.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        type: 'module',
      });
      console.log('ServiceWorker зарегистрирован:', registration.scope);
    } catch (error) {
      console.error('Ошибка регистрации ServiceWorker:', error);
    }
  });
}
