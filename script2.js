import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-analytics.js";
import {
  getAuth,
  GithubAuthProvider,
  GoogleAuthProvider,
  signInWithRedirect,
  signInWithPopup,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-database.js";

// ================= КОНФИГУРАЦИЯ =================
const firebaseConfig = {
    apiKey: "AIzaSyBqnrIPnoMm8ZQKP8iPgW1jpQdzWtYBLb8",
    authDomain: "muuur1242.firebaseapp.com",
    databaseURL: "https://muuur1242-default-rtdb.firebaseio.com",
    projectId: "muuur1242",
    storageBucket: "muuur1242.firebasestorage.app",
    messagingSenderId: "594721313944",
    appId: "1:594721313944:web:e4792dc4198f6583d1aced",
    measurementId: "G-DHLKG8FFLM"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getDatabase(app);

// DOM Элементы
const emailToggleBtn = document.getElementById("email-toggle-btn");
const emailPanel = document.getElementById("email-panel");
const emailInput = document.getElementById("email-link-input");
const passwordInput = document.getElementById("password-input");
const emailMsg = document.getElementById("email-panel-msg");
const emailBackBtn = document.getElementById("email-back-btn");

// ================= ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =================

// Универсальная функция входа через провайдера (Google / GitHub)
async function loginWithProvider(provider, usePopup = false) {
  try {
    if (usePopup) {
      await signInWithPopup(auth, provider);
    } else {
      await signInWithRedirect(auth, provider);
    }
  } catch (error) {
    console.error("Ошибка входа:", error.code, error.message);
    
    // Обработка популярных ошибок
    switch (error.code) {
      case "auth/popup-blocked":
        alert("Браузер заблокировал всплывающее окно. Разрешите popup или выберите вход без окна.");
        break;
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        // Игнорируем, пользователь сам закрыл
        break;
      case "auth/operation-not-allowed":
        alert("Этот способ входа не включён в Firebase Console.");
        break;
      case "auth/unauthorized-domain":
        alert("Домен не авторизован в Firebase Console (Authorized domains).");
        break;
      default:
        alert(`Ошибка входа: ${error.message}`);
    }
  }
}

// ================= ОБРАБОТЧИКИ КНОПОК ВХОДА =================

// GitHub (с выбором popup/redirect)
document.getElementById("github-login-btn")?.addEventListener("click", () => {
  const modeSelect = document.getElementById("github-login-mode");
  const usePopup = modeSelect && modeSelect.value === "popup";
  loginWithProvider(new GithubAuthProvider(), usePopup);
});

// Восстановление выбора режима GitHub
const githubModeSelect = document.getElementById("github-login-mode");
if (githubModeSelect) {
  const saved = localStorage.getItem("githubLoginMode");
  if (saved === "popup" || saved === "redirect") githubModeSelect.value = saved;
  githubModeSelect.addEventListener("change", () => {
    localStorage.setItem("githubLoginMode", githubModeSelect.value);
  });
}

// Google
document.getElementById("google-login-btn")?.addEventListener("click", () => {
  loginWithProvider(new GoogleAuthProvider(), true); // Используем popup для Google
});

// Обработка возврата после редиректа
getRedirectResult(auth)
  .then((result) => {
    if (result) console.log("Вход после редиректа выполнен:", result.user);
  })
  .catch((error) => {
    console.error("Ошибка после редиректа:", error.code, error.message);
    if (error.code !== 'auth/popup-closed-by-user') {
      alert("Ошибка после возврата: " + error.message);
    }
  });

// ================= ПАНЕЛЬ EMAIL =================

if (emailToggleBtn && emailPanel) {
  emailToggleBtn.addEventListener("click", () => {
    emailPanel.classList.toggle("open");
    // Добавляем класс для скрытия кнопок соцсетей (для CSS)
    document.getElementById("auth-block")?.classList.toggle(
      "email-open", 
      emailPanel.classList.contains("open")
    );
  });
}

if (emailBackBtn && emailPanel) {
  emailBackBtn.addEventListener("click", () => {
    emailPanel.classList.remove("open");
    document.getElementById("auth-block")?.classList.remove("email-open");
    if (emailMsg) emailMsg.textContent = "";
  });
}

// Регистрация по Email
document.getElementById("email-register-btn")?.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    emailMsg.textContent = "Введите email и пароль";
    return;
  }

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    // Firebase автоматически авторизует после регистрации
    console.log("Аккаунт создан и выполнен вход");
  } catch (error) {
    console.error("Ошибка регистрации:", error.code);
    emailMsg.textContent = `Ошибка: ${error.message}`;
  }
});

// Вход по Email и паролю
document.getElementById("email-password-login-btn")?.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    emailMsg.textContent = "Введите email и пароль";
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    console.log("Вход по паролю выполнен");
  } catch (error) {
    console.error("Ошибка входа:", error.code);
    emailMsg.textContent = `Ошибка: ${error.message}`;
  }
});

// Вход без пароля (Email Link)
document.getElementById("passwordless-btn")?.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  if (!email) {
    emailMsg.textContent = "Введите email";
    return;
  }

  const actionCodeSettings = {
    url: "https://muuur133.github.io/", // Убедитесь, что этот домен добавлен в Firebase
    handleCodeInApp: true
  };

  try {
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    window.localStorage.setItem("emailForSignIn", email);
    emailMsg.textContent = "Ссылка для входа отправлена! Проверьте почту.";
  } catch (error) {
    console.error("Ошибка отправки ссылки:", error.code);
    emailMsg.textContent = `Ошибка: ${error.message}`;
  }
});

// Завершение входа по ссылке
if (isSignInWithEmailLink(auth, window.location.href)) {
  let email = window.localStorage.getItem("emailForSignIn");
  if (!email) {
    email = window.prompt("Подтвердите ваш Email для входа");
  }
  if (email) {
    signInWithEmailLink(auth, email, window.location.href)
      .then(() => {
        window.localStorage.removeItem("emailForSignIn");
        console.log("Вход по ссылке выполнен");
      })
      .catch((error) => {
        console.error("Ошибка входа по ссылке:", error.code);
        alert("Ошибка входа по ссылке: " + error.message);
      });
  }
}

// ================= ВЫХОД =================

document.getElementById("logout-btn")?.addEventListener("click", () => {
  signOut(auth).catch((error) => console.error("Ошибка выхода:", error));
});

// ================= БАЗА ДАННЫХ И СИНХРОНИЗАЦИЯ UI =================

const itemsList = document.getElementById("items-list");
const addForm = document.getElementById("add-form");

// Следим за состоянием авторизации
onAuthStateChanged(auth, (user) => {
  if (user) {
    document.body.classList.add("logged-in");
    console.log("Авторизован:", user.uid);
    loadItems();
  } else {
    document.body.classList.remove("logged-in");
    if (itemsList) itemsList.innerHTML = "";
    if (emailPanel) emailPanel.classList.remove("open");
    document.getElementById("auth-block")?.classList.remove("email-open");
  }
});

// Чтение данных из Realtime DB
function loadItems() {
  const itemsRef = ref(db, "items");

  onValue(itemsRef, (snapshot) => {
    if (!itemsList) return;
    itemsList.innerHTML = "";
    const data = snapshot.val();

    if (data) {
      Object.entries(data).forEach(([key, item]) => {
        const li = document.createElement("li");
        // Выводим имя и описание. Можно добавить красивую верстку.
        li.innerHTML = `<strong>${item.name}</strong><br>${item.desc}`;
        itemsList.appendChild(li);
      });
    } else {
      itemsList.innerHTML = "<li>Пока нет записей</li>";
    }
  });
}

// Добавление записи в Realtime DB
if (addForm) {
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // Защита: если пользователь не авторизован, не даем отправить
    if (!auth.currentUser) {
      alert("Ошибка: сначала войдите в аккаунт!");
      return;
    }

    const name = document.getElementById("item-name").value.trim();
    const desc = document.getElementById("item-desc").value.trim();

    if (!name || !desc) return; // Простая валидация

    const itemsRef = ref(db, "items");
    push(itemsRef, {
      name: name,
      desc: desc,
      author: auth.currentUser.uid, // Записываем UID автора
      createdAt: serverTimestamp()
    })
      .then(() => {
        console.log("Запись добавлена");
        addForm.reset();
      })
      .catch((error) => {
        console.error("Ошибка добавления:", error.code);
        alert("Не удалось добавить запись: " + error.message);
      });
  });
}
