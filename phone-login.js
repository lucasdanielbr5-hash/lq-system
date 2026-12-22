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
const identifier = document.getElementById("login-email");
const password = document.getElementById("login-password");
const submit = document.getElementById("login-submit");
const status = document.getElementById("lq-turnstile-status");

function normalizePhone(value) {
  const raw = String(value || "").trim();
  if (!raw || raw.includes("@") || !/^[+\d\s().-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) {
    if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return "+" + digits;
    return null;
  }
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return "+" + digits;
  if (digits.length === 10 || digits.length === 11) return "+55" + digits;
  return null;
}

// Reabre o ambiente profissional após confirmar a sessão persistida.
(async () => {
  if (sessionStorage.getItem("lq-phone-login-verified") !== "1") return;
  try {
    const { data: sessionData, error: sessionCheckError } = await supabase.auth.getSession();
    if (sessionCheckError || !sessionData?.session?.access_token) {
      sessionStorage.removeItem("lq-phone-login-verified");
      return;
    }
    const { data: userData, error: userCheckError } = await supabase.auth.getUser();
    if (userCheckError || !userData?.user?.id) {
      sessionStorage.removeItem("lq-phone-login-verified");
      return;
    }
    let attempts = 0;
    const revealWorkspace = () => {
      const authView = document.getElementById("auth-view");
      const workspace = document.getElementById("workspace");
      if (!authView || !workspace) {
        attempts += 1;
        if (attempts < 40) window.setTimeout(revealWorkspace, 250);
        return;
      }
      workspace.hidden = false;
      workspace.classList.remove("is-hidden");
      workspace.style.removeProperty("display");
      authView.classList.add("is-hidden");
      authView.hidden = true;
      sessionStorage.removeItem("lq-phone-login-verified");
    };
    revealWorkspace();
  } catch (_) {
    sessionStorage.removeItem("lq-phone-login-verified");
  }
})();

if (form && identifier && password && submit) {
  form.addEventListener("submit", async (event) => {
    const rawIdentifier = String(identifier.value || "").trim();
    if (rawIdentifier.includes("@")) return;

    const phone = normalizePhone(rawIdentifier);
    event.preventDefault();
    event.stopImmediatePropagation();

    if (!phone) {
      if (status) status.textContent = "Informe um celular válido com DDD.";
      return;
    }

    const captchaToken = window.__lqTurnstileToken || "";
    if (!captchaToken) {
      if (status) status.textContent = "Conclua a verificação de segurança antes de entrar.";
      return;
    }

    submit.disabled = true;
    const previousLabel = submit.textContent;
    submit.textContent = "Entrando...";
    if (status) status.textContent = "";

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/phone-login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_KEY
        },
        body: JSON.stringify({
          phone,
          password: password.value,
          captchaToken
        })
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.error || "Telefone ou senha incorretos. Tente novamente.");
      }
      if (!result?.access_token || !result?.refresh_token) {
        throw new Error("Não foi possível concluir o acesso. Tente novamente.");
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token
      });
      if (sessionError) throw sessionError;

      const { data: verifiedUser, error: verifyError } = await supabase.auth.getUser();
      if (verifyError || !verifiedUser?.user?.id) {
        throw verifyError || new Error("A sessão foi criada, mas não foi possível confirmar sua conta.");
      }

      sessionStorage.setItem("lq-phone-login-verified", "1");
      window.location.reload();
    } catch (error) {
      if (status) status.textContent = error?.message || "Não foi possível entrar. Tente novamente.";
      submit.disabled = false;
      submit.textContent = previousLabel;
    } finally {
      window.__lqTurnstileToken = "";
      try {
        if (window.turnstile) window.turnstile.reset();
      } catch (_) {}
    }
  }, true);
}
