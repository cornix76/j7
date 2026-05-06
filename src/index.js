import axios from 'axios';

export default () => {
  // Задача 1: добавить форму в DOM
  const container = document.querySelector('.container');
  const h2 = container.querySelector('h2');

  const form = document.createElement('form');
  form.innerHTML = `
    <div class="mb-3">
      <label for="task" class="form-label">Задача</label>
      <input autocomplete="off" type="text" name="task" class="form-control" id="task" placeholder="Введите задачу">
    </div>
    <div class="mb-3">
      <label for="deadline" class="form-label">Крайний срок</label>
      <input autocomplete="off" type="text" name="deadline" class="form-control" id="deadline" placeholder="Введите дату и время">
    </div>
    <button type="submit" class="btn btn-primary" id="submit-btn">Добавить задачу</button>
  `;

  // Вставляем форму после h2
  h2.insertAdjacentElement('afterend', form);

  // Находим элементы
  const taskInput = form.querySelector('#task');
  const deadlineInput = form.querySelector('#deadline');
  const submitBtn = form.querySelector('#submit-btn');

  // Функция валидации задачи
  const validateTask = (value) => /^[A-ZА-Я].*/.test(value);

  // Функция валидации даты (формат ДД.ММ.ГГГГ ЧЧ:ММ)
  const validateDeadline = (value) => {
    const regex = /^(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2})$/;
    if (!regex.test(value)) return false;

    const [, day, month, year, hours, minutes] = value.match(regex);
    const date = new Date(`${year}-${month}-${day}T${hours}:${minutes}:00`);

    return !Number.isNaN(date);
  };

  // Функция обновления стилей инпутов и кнопки
  const updateStyles = () => {
    const taskValid = validateTask(taskInput.value);
    const deadlineValid = validateDeadline(deadlineInput.value);

    // Задача 3: стили инпутов
    if (taskInput.value === '') {
      taskInput.classList.remove('input-valid', 'input-invalid');
    } else {
      taskInput.classList.add(taskValid ? 'input-valid' : 'input-invalid');
      taskInput.classList.remove(taskValid ? 'input-invalid' : 'input-valid');
    }

    if (deadlineInput.value === '') {
      deadlineInput.classList.remove('input-valid', 'input-invalid');
    } else {
      deadlineInput.classList.add(deadlineValid ? 'input-valid' : 'input-invalid');
      deadlineInput.classList.remove(deadlineValid ? 'input-invalid' : 'input-valid');
    }

    // Задача 4: анимация кнопки
    if (taskValid && deadlineValid && taskInput.value !== '' && deadlineInput.value !== '') {
      submitBtn.classList.add('bounce-animation');
    } else {
      submitBtn.classList.remove('bounce-animation');
    }
  };

  // Слушаем изменения в инпутах
  taskInput.addEventListener('input', updateStyles);
  deadlineInput.addEventListener('input', updateStyles);

  // Задача 2: отправка формы
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const taskValid = validateTask(taskInput.value);
    const deadlineValid = validateDeadline(deadlineInput.value);

    if (!taskValid || !deadlineValid) return;

    try {
      await axios.post('/tasks', {
        task: taskInput.value,
        deadline: deadlineInput.value,
      });

      // Показываем модальное окно
      const modal = document.querySelector('#successModal');
      const backdrop = document.querySelector('.modal-backdrop');

      modal.style.display = 'block';
      modal.classList.add('show');
      if (backdrop) backdrop.style.display = 'block';

      // Через 3 секунды закрываем
      setTimeout(() => {
        modal.style.display = 'none';
        modal.classList.remove('show');
        if (backdrop) backdrop.style.display = 'none';
      }, 3000);

      // Очищаем форму
      taskInput.value = '';
      deadlineInput.value = '';
      updateStyles();
    } catch (error) {
      console.error('Ошибка отправки:', error);
    }
  });
};
