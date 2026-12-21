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
  if (raw.startsWith("+")) return "+" + digits;
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return "+" + digits;
  if (digits.length === 10 || digits.length === 11) return "+55" + digits;
  return null;
}

if (form && identifier && password && submit) {
  form.addEventListener("submit", async (event) => {
    const phone = normalizePhone(identifier.value);
    if (!phone) return;

    event.preventDefault();
    event.stopImmediatePropagation();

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
      const { error } = await supabase.auth.signInWithPassword({
        phone,
        password: password.value
      });
      if (error) throw error;
      window.location.reload();
    } catch (error) {
      if (status) {
        status.textContent = error?.message === "Invalid login credentials"
          ? "Telefone ou senha incorretos. Confira se o telefone está cadastrado na sua conta."
          : (error?.message || "Não foi possível entrar. Tente novamente.");
      }
      submit.disabled = false;
      submit.textContent = previousLabel;
    }
  }, true);
}
