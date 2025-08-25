import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCtq9bMYGnBcXu9ykP_uzQla2GTzFfj6MA",
  authDomain: "star-braids-d4e90.firebaseapp.com",
  projectId: "star-braids-d4e90",
  storageBucket: "star-braids-d4e90.appspot.com",
  messagingSenderId: "785872587925",
  appId: "1:785872587925:web:44602ac209b9b8c69ddf9c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const form = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const email = form.email.value.trim();
  const password = form.password.value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "painel.html";
  } catch (error) {
    loginError.textContent = "Usuário ou senha inválidos.";
    console.error("Erro no login:", error);
  }
});
