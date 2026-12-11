/* ============================================================
   ПЕРЕМЕННЫЕ И БАЗА
   ============================================================ */
:root {
  --bg-color: #0f172a; 
  --surface-color: rgba(30, 41, 59, 0.7); 
  --border-color: rgba(255, 255, 255, 0.1);
  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  
  --accent-color: #3b82f6; 
  --accent-hover: #2563eb;
  --danger-color: #ef4444; 
  --success-color: #10b981; 
  
  --radius: 12px;
  --shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: var(--bg-color);
  background-image: 
    radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 40%),
    radial-gradient(circle at 90% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 40%);
  color: var(--text-main);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-x: hidden;
}

/* ============================================================
   ЗАГОЛОВОК
   ============================================================ */
#login-title {
  margin-top: 8vh;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--text-main);
  transition: var(--transition);
  text-align: center;
}

body.logged-in #login-title {
  opacity: 0;
  transform: translateY(-20px);
  pointer-events: none;
  position: absolute;
}

/* ============================================================
   ГЛАВНЫЕ КОНТЕЙНЕРЫ
   ============================================================ */
#auth-block, #app-content {
  background: var(--surface-color);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 30px;
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: var(--transition);
  z-index: 10;
}

#auth-block {
  margin-top: 30px;
}

#app-content {
  max-width: 600px;
  opacity: 0;
  transform: translateY(20px);
  pointer-events: none;
  position: absolute;
}

body.logged-in #auth-block {
  display: none; 
}

body.logged-in #app-content {
  opacity: 1;
  transform: translateY(30px);
  pointer-events: auto;
  position: relative;
}

/* ============================================================
   КНОПКИ
   ============================================================ */
button {
  padding: 14px 20px;
  font-size: 15px;
  font-weight: 600;
  font-family: inherit;
  color: #fff;
  background-color: var(--accent-color);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: var(--transition);
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

button:hover {
  background-color: var(--accent-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

button:active {
  transform: translateY(0);
}

/* Специфичные кнопки */
#logout-btn {
  background-color: transparent;
  color: var(--text-muted);
  border: 1px solid var(--border-color);
  width: auto;
  align-self: flex-end;
  padding: 8px 16px;
  font-size: 14px;
}

#logout-btn:hover {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--danger-color);
  border-color: rgba(239, 68, 68, 0.3);
  box-shadow: none;
}

#email-toggle-btn {
  background-color: transparent;
  border: 1px solid var(--border-color);
}

#email-toggle-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
  box-shadow: none;
}

#passwordless-btn {
  background-color: transparent;
  color: var(--text-muted);
  font-size: 14px;
  padding: 8px;
}

#passwordless-btn:hover {
  color: var(--text-main);
  background-color: transparent;
  text-decoration: underline;
  box-shadow: none;
}

#email-register-btn {
  background-color: var(--success-color);
}

#email-register-btn:hover {
  background-color: #059669;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.back-btn {
  background-color: transparent;
  color: var(--text-muted);
  border: 1px solid var(--border-color);
  width: auto;
  align-self: flex-start;
  padding: 8px 16px;
  font-size: 14px;
}

.back-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--text-main);
  box-shadow: none;
}

/* ============================================================
   GITHUB СТРОКА
   ============================================================ */
.github-login-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

#github-login-mode {
  padding: 12px 16px;
  font-family: inherit;
  font-size: 14px;
  color: var(--text-main);
  background-color: rgba(15, 23, 42, 0.6);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  outline: none;
  cursor: pointer;
  transition: var(--transition);
  appearance: none;
  background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
  background-repeat: no-repeat;
  background-position: right 16px top 50%;
  background-size: 12px auto;
}

#github-login-mode:focus {
  border-color: var(--accent-color);
}

#github-login-mode option {
  background-color: var(--bg-color);
  color: var(--text-main);
}

/* ============================================================
   ПАНЕЛЬ EMAIL
   ============================================================ */
#email-panel {
  display: none;
  flex-direction: column;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
  animation: fadeIn 0.3s ease;
}

#email-panel.open {
  display: flex;
}

#email-panel h3 {
  font-size: 16px;
  margin-bottom: 4px;
  color: var(--text-main);
  text-align: center;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ============================================================
   ИНПУТЫ И ФОРМЫ
   ============================================================ */
input {
  width: 100%;
  padding: 14px 16px;
  font-family: inherit;
  font-size: 15px;
  color: var(--text-main);
  background-color: rgba(15, 23, 42, 0.6);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  outline: none;
  transition: var(--transition);
}

input::placeholder {
  color: var(--text-muted);
}

input:focus {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}

#email-panel-msg {
  font-size: 14px;
  text-align: center;
  color: var(--text-muted);
  min-height: 20px;
}

/* ============================================================
   БЛОК ДАННЫХ
   ============================================================ */
#add-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 8px;
}

#items-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 4px;
}

#items-list li {
  padding: 16px;
  background-color: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 15px;
  line-height: 1.5;
  transition: var(--transition);
}

#items-list li:hover {
  background-color: rgba(255, 255, 255, 0.06);
}

/* ============================================================
   СКРОЛЛБАР
   ============================================================ */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted);
}

/* ============================================================
   АДАПТИВНОСТЬ
   ============================================================ */
@media (max-width: 600px) {
  #auth-block, #app-content {
    padding: 20px;
    border-radius: 0;
    border-left: none;
    border-right: none;
    max-width: 100%;
    width: 100vw;
    box-sizing: border-box;
  }
  
  body {
    background-image: none;
  }
  
  body.logged-in #app-content {
    transform: translateY(10px);
    position: relative;
  }
}
