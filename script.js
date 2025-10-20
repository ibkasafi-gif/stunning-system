const BIN_ID = "68f62981ae596e708f1f0a9c";
const API_KEY = "$2a$10$.xFWk6CMEQ3TfojwOgm1ve1fmctbC4n7UFLKP20/GnsgXqP08HFD.";
const BASE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

const ordersUl = document.getElementById('orders-ul');
const addBtn = document.getElementById('add-btn');
const inputs = document.querySelectorAll("#order-title, #order-price, #order-desc, #order-telegram");

// --- Enter для перехода между полями ---
inputs.forEach((input, index) => {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const nextInput = inputs[index + 1];
      if (nextInput) nextInput.focus();
      else addBtn.click(); // если последняя строка → добавить заказ
    }
  });
});

// --- Загрузка заказов ---
async function loadOrders() {
  try {
    const res = await fetch(BASE_URL, { headers: { "X-Master-Key": API_KEY } });
    const data = await res.json();
    const orders = data.record.orders || [];
    renderOrders(orders);
  } catch (err) {
    console.error("Ошибка загрузки заказов:", err);
  }
}

// --- Добавление заказа ---
async function addOrder(title, price, desc, telegram) {
  try {
    const res = await fetch(BASE_URL, { headers: { "X-Master-Key": API_KEY } });
    const data = await res.json();
    const orders = data.record.orders || [];

    const telegramNick = telegram.replace(/^@/, '');
    orders.push({ title, price, desc, telegram: telegramNick });

    await fetch(BASE_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": API_KEY
      },
      body: JSON.stringify({ orders })
    });

    loadOrders();
  } catch (err) {
    console.error("Ошибка добавления заказа:", err);
  }
}

// --- Рендер заказов ---
function renderOrders(orders) {
  ordersUl.innerHTML = '';
  if (!orders.length) {
    ordersUl.innerHTML = '<p style="text-align:center; color:#777;">Список заказов пуст</p>';
    return;
  }

  orders.forEach((order, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="card-header">
        <span>${order.title}</span>
        <span>${order.price}₽</span>
      </div>
      <div class="card-body">
        <p>${order.desc}</p>
        <button class="telegram-btn">Связаться в Telegram</button>
        <button class="delete-btn">Удалить</button>
      </div>
    `;

    // раскрытие карточки
    li.querySelector('.card-header').addEventListener('click', () => {
      li.classList.toggle('active');
    });

    // кнопка Telegram
    li.querySelector('.telegram-btn').addEventListener('click', () => {
      window.open(`https://t.me/${order.telegram}`, '_blank');
    });

    // кнопка удаления
    li.querySelector('.delete-btn').addEventListener('click', async (e) => {
      e.stopPropagation();
      orders.splice(index, 1);
      try {
        await fetch(BASE_URL, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Master-Key": API_KEY
          },
          body: JSON.stringify({ orders })
        });
        loadOrders();
      } catch (err) {
        console.error("Ошибка удаления заказа:", err);
      }
    });

    ordersUl.appendChild(li);
  });
}

// --- Обработчик кнопки "Добавить" ---
addBtn.addEventListener('click', () => {
  const title = document.getElementById('order-title').value.trim();
  const price = document.getElementById('order-price').value.trim();
  const desc = document.getElementById('order-desc').value.trim();
  const telegram = document.getElementById('order-telegram').value.trim();

  if (!title || !price || !desc || !telegram) {
    alert('Заполните все поля!');
    return;
  }

  addOrder(title, price, desc, telegram);

  // очищаем поля
  document.getElementById('order-title').value = '';
  document.getElementById('order-price').value = '';
  document.getElementById('order-desc').value = '';
  document.getElementById('order-telegram').value = '';
  inputs[0].focus();
});

// --- Инициализация ---
loadOrders();
