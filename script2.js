// Используем стабильную версию Firebase SDK 10.12.2 для избежания ошибок кодировки
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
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
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ================= КОНФИГУРАЦИЯ =================
// ⚠️ ВАЖНО: Убедитесь, что здесь ваши реальные ключи от проекта eirion-e33e6
const firebaseConfig = {
    apiKey: "ВАШ_API_KEY", // Вставьте ваш ключ
    authDomain: "eirion-e33e6.firebaseapp.com",
    databaseURL: "https://eirion-e33e6-default-rtdb.firebaseio.com", // Проверьте регион!
    projectId: "eirion-e33e6",
    storageBucket: "eirion-e33e6.firebasestorage.app",
    messagingSenderId: "ВАШ_MESSAGING_SENDER_ID", // Вставьте ваш ID
    appId: "ВАШ_APP_ID" // Вставьте ваш App ID
};

const app = initializeApp(firebaseConfig);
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

async function loginWithProvider(provider, usePopup = false) {
  try {
    if (usePopup) {
      await signInWithPopup(auth, provider);
    } else {
      await signInWithRedirect(auth, provider);
    }
  } catch (error) {
    console.error("Ошибка входа:", error.code, error.message);
    
    switch (error.code) {
      case "auth/popup-blocked":
        alert("Браузер заблокировал всплывающее окно. Разрешите popup или выберите вход без окна.");
        break;
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        break; 
      case "auth/operation-not-allowed":
        alert("Этот способ входа не включён в Firebase Console.");
        break;
      case "auth/unauthorized-domain":
        alert("Домен не авторизован в Firebase Console (Authorized domains).");
        break;
      case "auth/network-request-failed":
        alert("Ошибка сети. Проверьте подключение к интернету или отключите VPN/блокировщики.");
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
  loginWithProvider(new GoogleAuthProvider(), true); // Используем popup
});

// Обработка возврата после редиректа
getRedirectResult(auth)
  .then((result) => {
    if (result) console.log("Вход после редиректа выполнен:", result.user);
  })
  .catch((error) => {
    console.error("Ошибка после редиректа:", error.code, error.message);
    if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
      alert("Ошибка после возврата: " + error.message);
    }
  });

// ================= ПАНЕЛЬ EMAIL =================

if (emailToggleBtn && emailPanel) {
  emailToggleBtn.addEventListener("click", () => {
    emailPanel.classList.toggle("open");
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
    url: "https://anton30303.github.io/",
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

function loadItems() {
  const itemsRef = ref(db, "items");

  onValue(itemsRef, (snapshot) => {
    if (!itemsList) return;
    itemsList.innerHTML = "";
    const data = snapshot.val();

    if (data) {
      Object.entries(data).forEach(([key, item]) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${item.name}</strong><br>${item.desc}`;
        itemsList.appendChild(li);
      });
    } else {
      itemsList.innerHTML = "<li>Пока нет записей</li>";
    }
  });
}

if (addForm) {
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!auth.currentUser) {
      alert("Ошибка: сначала войдите в аккаунт!");
      return;
    }

    const name = document.getElementById("item-name").value.trim();
    const desc = document.getElementById("item-desc").value.trim();

    if (!name || !desc) return;

    const itemsRef = ref(db, "items");
    push(itemsRef, {
      name: name,
      desc: desc,
      author: auth.currentUser.uid,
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
