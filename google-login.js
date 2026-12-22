import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://teujmiojdyytzpavritf.supabase.co";
const SUPABASE_KEY = "sb_publishable_lfMn6nqaoC02uFF2XkRTCQ_cS11MkGW";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storageKey: "sb-teujmiojdyytzpavritf-auth-token",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

const form = document.getElementById("login-form");
const submit = document.getElementById("login-submit");
if (form && submit && !document.getElementById("login-google")) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = "login-google";
  button.className = "button button-secondary button-wide lq-google-login";
  button.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"/></svg><span>Continuar com Google</span>';
  button.style.cssText = "display:flex;align-items:center;justify-content:center;gap:11px;margin-top:12px;background:#fff;border-color:#dfe6e1;color:#24382e;";
  button.querySelector("svg").style.cssText = "width:19px;height:19px;flex:none";
  submit.insertAdjacentElement("afterend", button);
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.querySelector("span").textContent = "Conectando ao Google...";
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: "https://sistema.legadoqueensina.com.br/"
        }
      });
      if (error) throw error;
    } catch (error) {
      const status = document.getElementById("lq-turnstile-status");
      if (status) status.textContent = error?.message || "Não foi possível iniciar o acesso com Google.";
      button.disabled = false;
      button.querySelector("span").textContent = "Continuar com Google";
    }
  });
}

// Contas novas aguardam a aprovação do pagamento antes de entrar no sistema.
// A validação também roda ao restaurar uma sessão já existente (INITIAL_SESSION),
// para que uma conta pendente não continue usando uma sessão antiga.
const pendingNoticeKey = "lq_access_pending_notice";
if (sessionStorage.getItem(pendingNoticeKey) === "1") {
  sessionStorage.removeItem(pendingNoticeKey);
  const status = document.getElementById("lq-turnstile-status");
  if (status) status.textContent = "Cadastro recebido! Seu acesso será liberado após a confirmação do pagamento pelo administrador.";
}

const checkedAuthUsers = new Set();
supabase.auth.onAuthStateChange((event, session) => {
  if (!["SIGNED_IN", "INITIAL_SESSION"].includes(event) || !session) return;
  const userId = String(session.user?.id || "");
  if (userId && checkedAuthUsers.has(userId)) return;
  if (userId) checkedAuthUsers.add(userId);

  // A conta master nunca passa pela fila de aprovação.
  if (String(session.user?.email || "").trim().toLowerCase() === "contato@legadoqueensina.com.br") return;

  window.setTimeout(async () => {
    try {
      const { data: allowed, error } = await supabase.rpc("professor_pode_acessar_sistema");
      if (error) {
        console.error("Não foi possível validar a aprovação da conta:", error);
        return;
      }
      if (allowed !== true) {
        sessionStorage.setItem(pendingNoticeKey, "1");
        await supabase.auth.signOut();
        window.location.replace("/");
      }
    } catch (error) {
      console.error("Falha ao validar o acesso:", error);
    }
  }, 0);
});
