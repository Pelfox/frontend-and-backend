const form = document.getElementById('note-form');
const list = document.getElementById('notes-list');

/**
 * Utility-функция для загрузки заметок из localStorage.
 *
 * @returns Массив строк - загруженные заметки.
 */
function getLocalNotes(): string[] {
  return JSON.parse(localStorage.getItem('notes') || '[]');
}

/**
 * Utility-функция для обновления локально-сохранённых строк в localStorage.
 *
 * @param notes Массив строк из заметок для сохранения.
 */
function setLocalNotes(notes: string[]) {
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
    .map((note) => `<li>${note}</li>`)
    .join('');
}

/**
 * Функция для добавления новой заметки и обновления их внутреннего хранилища.
 *
 * @param text Текст новой заметки для добавления.
 */
function addNote(text: string) {
  const notes = getLocalNotes();
  notes.push(text);

  setLocalNotes(notes);
  loadNotes();
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();

  const submittedForm = event.currentTarget as HTMLFormElement;
  const formData = new FormData(submittedForm);

  const text = formData.get('text')?.toString();
  if (!text || text.trim().length === 0) {
    console.error('Введённый текст пуст.');
    return;
  }

  addNote(text.trim());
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
