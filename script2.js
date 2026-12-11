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
// Ключи взяты с вашего скриншота
const firebaseConfig = {
    apiKey: "AIzaSyBFqj14hDzC5gMYhjiGRei3ieOKkl12jkk",
    authDomain: "eirion-e33e6.firebaseapp.com",
    databaseURL: "https://eirion-e33e6-default-rtdb.firebaseio.com",
    projectId: "eirion-e33e6",
    storageBucket: "eirion-e33e6.firebasestorage.app",
    messagingSenderId: "124485171591",
    appId: "1:124485171591:web:aa381f08f75c4a5994bb22",
    measurementId: "G-2ZFNT68R04"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const emailToggleBtn = document.getElementById("email-toggle-btn");
const emailPanel = document.getElementById("email-panel");
const emailInput = document.getElementById("email-link-input");
const passwordInput = document.getElementById("password-input");
const emailMsg = document.getElementById("email-panel-msg");
const emailBackBtn = document.getElementById("email-back-btn");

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
        alert("Ошибка сети. Проверьте интернет или отключите VPN/блокировщики.");
        break;
      default:
        alert(`Ошибка: ${error.message}`);
    }
  }
}

document.getElementById("github-login-btn")?.addEventListener("click", () => {
  const modeSelect = document.getElementById("github-login-mode");
  loginWithProvider(new GithubAuthProvider(), modeSelect && modeSelect.value === "popup");
});

const githubModeSelect = document.getElementById("github-login-mode");
if (githubModeSelect) {
  const saved = localStorage.getItem("githubLoginMode");
  if (saved === "popup" || saved === "redirect") githubModeSelect.value = saved;
  githubModeSelect.addEventListener("change", () => localStorage.setItem("githubLoginMode", githubModeSelect.value));
}

document.getElementById("google-login-btn")?.addEventListener("click", () => {
  loginWithProvider(new GoogleAuthProvider(), true);
});

getRedirectResult(auth).catch((error) => {
  console.error("Ошибка после редиректа:", error.code, error.message);
});

if (emailToggleBtn && emailPanel) {
  emailToggleBtn.addEventListener("click", () => {
    emailPanel.classList.toggle("open");
    document.getElementById("auth-block")?.classList.toggle("email-open", emailPanel.classList.contains("open"));
  });
}

if (emailBackBtn && emailPanel) {
  emailBackBtn.addEventListener("click", () => {
    emailPanel.classList.remove("open");
    document.getElementById("auth-block")?.classList.remove("email-open");
    if (emailMsg) emailMsg.textContent = "";
  });
}

document.getElementById("email-register-btn")?.addEventListener("click", async () => {
  const email = emailInput.value.trim(), password = passwordInput.value;
  if (!email || !password) return emailMsg.textContent = "Введите email и пароль";
  try {
    await createUserWithEmailAndPassword(auth, email, password);
  } catch (error) {
    emailMsg.textContent = `Ошибка: ${error.message}`;
  }
});

document.getElementById("email-password-login-btn")?.addEventListener("click", async () => {
  const email = emailInput.value.trim(), password = passwordInput.value;
  if (!email || !password) return emailMsg.textContent = "Введите email и пароль";
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    emailMsg.textContent = `Ошибка: ${error.message}`;
  }
});

document.getElementById("passwordless-btn")?.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  if (!email) return emailMsg.textContent = "Введите email";
  try {
    await sendSignInLinkToEmail(auth, email, { url: "https://anton30303.github.io/", handleCodeInApp: true });
    window.localStorage.setItem("emailForSignIn", email);
    emailMsg.textContent = "Ссылка для входа отправлена!";
  } catch (error) {
    emailMsg.textContent = `Ошибка: ${error.message}`;
  }
});

if (isSignInWithEmailLink(auth, window.location.href)) {
  let email = window.localStorage.getItem("emailForSignIn") || window.prompt("Подтвердите ваш Email для входа");
  if (email) {
    signInWithEmailLink(auth, email, window.location.href)
      .then(() => window.localStorage.removeItem("emailForSignIn"))
      .catch((error) => alert("Ошибка входа по ссылке: " + error.message));
  }
}

document.getElementById("logout-btn")?.addEventListener("click", () => {
  signOut(auth).catch((error) => console.error("Ошибка выхода:", error));
});

const itemsList = document.getElementById("items-list");
const addForm = document.getElementById("add-form");

onAuthStateChanged(auth, (user) => {
  if (user) {
    document.body.classList.add("logged-in");
    loadItems();
  } else {
    document.body.classList.remove("logged-in");
    if (itemsList) itemsList.innerHTML = "";
    if (emailPanel) emailPanel.classList.remove("open");
    document.getElementById("auth-block")?.classList.remove("email-open");
  }
});

function loadItems() {
  onValue(ref(db, "items"), (snapshot) => {
    if (!itemsList) return;
    itemsList.innerHTML = "";
    const data = snapshot.val();
    if (data) {
      Object.values(data).forEach((item) => {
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
    if (!auth.currentUser) return alert("Ошибка: сначала войдите в аккаунт!");
    const name = document.getElementById("item-name").value.trim();
    const desc = document.getElementById("item-desc").value.trim();
    if (!name || !desc) return;

    push(ref(db, "items"), {
      name, desc,
      author: auth.currentUser.uid,
      createdAt: serverTimestamp()
    }).then(() => addForm.reset())
      .catch((error) => alert("Не удалось добавить запись: " + error.message));
  });
}
