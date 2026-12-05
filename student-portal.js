import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";
const SUPABASE_URL = "https://teujmiojdyytzpavritf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRldWptaW9qZHl5dHpwYXZyaXRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc5NTYxMjUsImV4cCI6MjEwMzUzMjEyNX0.rGLzx-B1bdrlcaa9_gAOHrDv52UGHQfg-dquLJtyIk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: "lqe-student-portal-session-v1",
  },
});
const root = document.getElementById("app-root") || document.body;
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const dateLabel = (value) => {
  if (!value) return "Data não informada";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "Data não informada" : new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "long", year: "numeric",
  }).format(date);
};
function renderShell(content) {
  root.innerHTML = `
    <style>
      :root{color-scheme:light;font-family:Nunito,"Trebuchet MS",Arial,sans-serif;color:#233b59;background:#f2f7ff}
      *{box-sizing:border-box}body{margin:0;min-width:320px;min-height:100vh;background:linear-gradient(145deg,#eff6ff 0%,#f3fbf7 52%,#fff7e9 100%)}
      button,input{font:inherit}button{cursor:pointer}
      .kid-shell{min-height:100vh;position:relative;overflow:hidden;padding:24px 16px 50px}
      .kid-shell:before,.kid-shell:after{content:"";position:fixed;border-radius:50%;pointer-events:none;z-index:0}
      .kid-shell:before{width:360px;height:360px;right:-180px;top:-160px;background:#dcecff}
      .kid-shell:after{width:280px;height:280px;left:-150px;bottom:-150px;background:#fff0c9}
      .kid-wrap{position:relative;z-index:1;width:min(900px,100%);margin:0 auto}
      .kid-brand{display:flex;align-items:center;gap:12px;margin:3px 0 24px}
      .kid-brand-mark{display:grid;place-items:center;width:44px;height:44px;border-radius:15px;background:#fff;box-shadow:0 6px 18px #385e8a16;font-size:23px}
      .kid-brand-copy strong{display:block;color:#234c78;font-size:15px;letter-spacing:-.02em}
      .kid-brand-copy small{display:block;margin-top:3px;color:#8195aa;font-size:9px;font-weight:800;letter-spacing:.12em}
      .kid-login-card,.kid-card{border:1px solid #e2ebf4;border-radius:24px;background:#fff;box-shadow:0 16px 45px #31557d12}
      .kid-login-card{width:min(440px,100%);margin:6vh auto 0;padding:clamp(24px,5vw,42px)}
      .kid-sparkle{font-size:34px}.kid-login-card h1{margin:8px 0;color:#234c78;font-size:clamp(27px,6vw,36px);line-height:1.12;letter-spacing:-.04em}
      .kid-lead{margin:0 0 26px;color:#71869b;font-size:13px;line-height:1.7}
      .kid-field{display:grid;gap:7px;margin:0 0 16px}.kid-field label{color:#526b83;font-size:11px;font-weight:800}
      .kid-field input{width:100%;min-height:48px;padding:12px 14px;border:1.5px solid #dce7f1;border-radius:13px;background:#fbfdff;color:#29435d;font-size:14px;outline:none}
      .kid-field input:focus{border-color:#79acd8;box-shadow:0 0 0 4px #dceeff}
      .kid-button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:47px;padding:12px 18px;border:0;border-radius:13px;background:#3f82bd;color:#fff;font-size:13px;font-weight:900;box-shadow:0 6px 14px #3f82bd2c}
      .kid-button:hover{background:#316fa8}.kid-button:disabled{opacity:.6;cursor:wait}
      .kid-button-wide{width:100%}.kid-error{margin:13px 0 0;padding:11px 13px;border:1px solid #f1d2cf;border-radius:12px;background:#fff4f2;color:#a24e48;font-size:11px;line-height:1.55}
      .kid-hint{margin:18px 0 0;color:#9aa9b8;font-size:10px;line-height:1.6;text-align:center}
      .kid-top{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}
      .kid-logout{min-height:36px;padding:8px 12px;border:1px solid #e0eaf3;border-radius:11px;background:#fff;color:#68819a;font-size:10px;font-weight:800}
      .kid-welcome{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px;margin-bottom:16px;padding:23px 24px;border-radius:25px;background:linear-gradient(115deg,#e4f1ff,#e8f8ef 78%);overflow:hidden}
      .kid-welcome:after{content:"✦";position:absolute;right:110px;top:12px;color:#f0bd50;font-size:26px;opacity:.8}
      .kid-welcome small{color:#6384a3;font-size:9px;font-weight:900;letter-spacing:.15em}
      .kid-welcome h1{margin:7px 0 5px;color:#264f79;font-size:clamp(25px,5vw,36px);letter-spacing:-.04em;line-height:1.12}
      .kid-welcome p{margin:0;color:#66829b;font-size:12px}
      .kid-avatar{display:grid;place-items:center;width:82px;height:82px;overflow:hidden;border:4px solid #fff;border-radius:27px;background:#fff;color:#4c83b4;font-size:32px;font-weight:900;box-shadow:0 7px 18px #527e9c20}
      .kid-avatar img{width:100%;height:100%;object-fit:cover}
      .kid-profile{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:16px}
      .kid-profile-item{padding:15px 17px;border:1px solid #e6edf5;border-radius:17px;background:#fff}
      .kid-profile-item small{display:block;margin-bottom:5px;color:#8a9caf;font-size:9px;font-weight:900;letter-spacing:.1em;text-transform:uppercase}
      .kid-profile-item strong{display:block;color:#3b5875;font-size:13px}
      .kid-section-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:25px 2px 12px}
      .kid-section-heading h2{margin:0;color:#315a80;font-size:19px;letter-spacing:-.03em}
      .kid-section-heading p{margin:3px 0 0;color:#8498ab;font-size:10px}
      .kid-count{padding:6px 10px;border-radius:30px;background:#fff0cb;color:#9b742b;font-size:9px;font-weight:900}
      .kid-entry-list{display:grid;gap:11px}
      .kid-entry{padding:17px 18px;border:1px solid #e5edf5;border-radius:18px;background:#fff;box-shadow:0 5px 18px #31557d0b}
      .kid-entry-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
      .kid-entry-date{color:#8a9daf;font-size:9px;font-weight:800}
      .kid-entry-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#fff2d9;font-size:17px}
      .kid-entry h3{margin:0 0 7px;color:#375b7e;font-size:14px}
      .kid-entry p{margin:0;color:#6e8397;font-size:12px;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere}
      .kid-empty{padding:28px 20px;border:1px dashed #d6e4f0;border-radius:19px;background:#ffffffaa;text-align:center}
      .kid-empty span{font-size:28px}.kid-empty strong{display:block;margin:8px 0 4px;color:#547390;font-size:13px}
      .kid-empty p{margin:0;color:#8ca0b2;font-size:10px;line-height:1.6}
      .kid-footer{margin:24px 0 0;color:#9aa9b8;font-size:9px;text-align:center}
      @media(max-width:560px){.kid-shell{padding:16px 12px 32px}.kid-brand{margin-bottom:14px}.kid-login-card{margin:8vh auto 0;border-radius:20px}.kid-welcome{grid-template-columns:minmax(0,1fr) 62px;padding:18px 16px;border-radius:20px}.kid-avatar{width:62px;height:62px;border-radius:20px;font-size:25px}.kid-profile{gap:8px}.kid-profile-item{padding:12px}.kid-profile-item strong{font-size:11px}.kid-section-heading h2{font-size:17px}.kid-entry{padding:14px}}
    </style>
    <main class="kid-shell"><div class="kid-wrap">
      <header class="kid-brand"><span class="kid-brand-mark">🌟</span><span class="kid-brand-copy"><strong>Legado que Ensina</strong><small>MEU ESPAÇO DE APRENDIZAGEM</small></span></header>
      ${content}
      <footer class="kid-footer">Um espaço preparado com carinho para acompanhar suas conquistas ✨</footer>
    </div></main>`;
}
function showLogin(message = "") {
  renderShell(`
    <section class="kid-login-card">
      <div class="kid-sparkle">🎒✨</div>
      <h1>Que bom ter você aqui!</h1>
      <p class="kid-lead">Entre no seu espaço com o usuário e a senha que seu professor preparou para você.</p>
      <form id="kid-login-form">
        <div class="kid-field"><label for="kid-login">Seu usuário</label><input id="kid-login" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="28" placeholder="Digite seu usuário"></div>
        <div class="kid-field"><label for="kid-password">Sua senha</label><input id="kid-password" name="password" type="password" autocomplete="current-password" required placeholder="Digite sua senha"></div>
        <button class="kid-button kid-button-wide" id="kid-login-button" type="submit">Entrar no meu espaço <span>🚀</span></button>
        <div id="kid-login-error">${message ? `<p class="kid-error">${escapeHTML(message)}</p>` : ""}</div>
      </form>
      <p class="kid-hint">Não sabe seu usuário ou senha? Peça ajuda ao seu responsável ou professor.</p>
    </section>`);
  document.getElementById("kid-login-form")?.addEventListener("submit", login);
}
async function callPortal(action, token) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/student-portal`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ action }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Não foi possível carregar seu espaço.");
  return data;
}
async function login(event) {
  event.preventDefault();
  const button = document.getElementById("kid-login-button");
  const loginName = document.getElementById("kid-login").value.trim().toLowerCase();
  const password = document.getElementById("kid-password").value;
  const errorRoot = document.getElementById("kid-login-error");
  if (!/^[a-z0-9._-]{4,28}$/.test(loginName)) {
    errorRoot.innerHTML = '<p class="kid-error">Confira seu usuário e tente novamente.</p>';
    return;
  }
  button.disabled = true;
  button.textContent = "Abrindo seu espaço…";
  errorRoot.replaceChildren();
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${loginName}@aluno.legadoqueensina.com.br`,
      password,
    });
    if (error) throw error;
    if (data.user?.app_metadata?.role !== "student_portal") {
      await supabase.auth.signOut();
      throw new Error("Este acesso não é de aluno. Confira o usuário com seu professor.");
    }
    await loadPortal(data.session.access_token);
  } catch (error) {
    errorRoot.innerHTML = `<p class="kid-error">${escapeHTML(error.message || "Não foi possível entrar. Confira seus dados.")}</p>`;
    button.disabled = false;
    button.innerHTML = 'Entrar no meu espaço <span>🚀</span>';
  }
}
function renderPortal(data) {
  const student = data.student || {};
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const photo = /^https?:\/\//i.test(String(student.photo_url || "")) ? `<img src="${escapeHTML(student.photo_url)}" alt="">` : "🙂";
  const age = student.birth_date ? (() => {
    const birth = new Date(`${student.birth_date}T12:00:00`);
    if (Number.isNaN(birth.getTime())) return "";
    const today = new Date();
    let value = today.getFullYear() - birth.getFullYear();
    if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) value--;
    return value >= 0 && value < 120 ? `${value} anos` : "";
  })() : "";
  const entriesHTML = entries.length ? entries.map((entry) => `
    <article class="kid-entry">
      <div class="kid-entry-head"><span class="kid-entry-date">${escapeHTML(dateLabel(entry.record_date))}</span><span class="kid-entry-icon">🧩</span></div>
      <h3>${escapeHTML(entry.title)}</h3>
      <p>${escapeHTML(entry.content)}</p>
    </article>`).join("") : `
      <div class="kid-empty"><span>🌱</span><strong>Sua jornada está começando!</strong><p>Quando seu professor compartilhar um resumo de atendimento, ele vai aparecer aqui.</p></div>`;
  renderShell(`
    <div class="kid-top"><span></span><button type="button" class="kid-logout" id="kid-logout">Sair do meu espaço</button></div>
    <section class="kid-welcome">
      <div><small>OLÁ, QUE BOM VER VOCÊ!</small><h1>${escapeHTML(student.name || "Estudante")} 👋</h1><p>Este é seu cantinho para acompanhar sua caminhada.</p></div>
      <div class="kid-avatar">${photo}</div>
    </section>
    <div class="kid-section-heading"><div><h2>Meu perfil</h2><p>Algumas informações sobre você</p></div><span class="kid-count">🌟 Meu espaço</span></div>
    <section class="kid-profile">
      <div class="kid-profile-item"><small>Nome</small><strong>${escapeHTML(student.name || "—")}</strong></div>
      <div class="kid-profile-item"><small>Idade</small><strong>${escapeHTML(age || "—")}</strong></div>
      <div class="kid-profile-item"><small>Escola</small><strong>${escapeHTML(student.school || "—")}</strong></div>
      <div class="kid-profile-item"><small>Turma</small><strong>${escapeHTML(student.grade || "—")}</strong></div>
    </section>
    <div class="kid-section-heading"><div><h2>O que fizemos juntos?</h2><p>Resumos dos atendimentos compartilhados com você</p></div><span class="kid-count">${entries.length} ${entries.length === 1 ? "registro" : "registros"}</span></div>
    <section class="kid-entry-list">${entriesHTML}</section>`);
  document.getElementById("kid-logout")?.addEventListener("click", async () => {
    await supabase.auth.signOut();
    showLogin();
  });
}
async function loadPortal(token) {
  const data = await callPortal("get_portal_data", token);
  renderPortal(data);
}
async function boot() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return showLogin();
  if (data.session.user?.app_metadata?.role !== "student_portal") {
    await supabase.auth.signOut();
    return showLogin("Entre com o usuário e a senha de aluno fornecidos pelo professor.");
  }
  try { await loadPortal(data.session.access_token); }
  catch (error) {
    await supabase.auth.signOut();
    showLogin(error.message || "Não foi possível abrir seu espaço. Peça ajuda ao professor.");
  }
}
boot();
