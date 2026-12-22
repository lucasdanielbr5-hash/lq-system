import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://teujmiojdyytzpavritf.supabase.co";
const SUPABASE_KEY = "sb_publishable_lfMn6nqaoC02uFF2XkRTCQ_cS11MkGW";
const STORAGE_KEY = "sb-teujmiojdyytzpavritf-auth-token";
const MASTER_EMAIL = "contato@legadoqueensina.com.br";
const PANEL_ID = "lq-professor-account-link-panel";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storageKey: STORAGE_KEY,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const styles = `
#${PANEL_ID} { margin-top:18px; }
#${PANEL_ID} .lq-link-intro { color:var(--muted,#728078); font-size:12px; margin:4px 0 0; }
#${PANEL_ID} .lq-link-metrics { display:flex; flex-wrap:wrap; gap:10px; margin:15px 0; }
#${PANEL_ID} .lq-link-metric { border:1px solid var(--line,#e1e8e3); border-radius:10px; padding:9px 12px; background:var(--surface-soft,#f8faf8); font-size:11px; color:var(--muted,#728078); }
#${PANEL_ID} .lq-link-metric strong { color:var(--ink,#1d312b); margin-left:5px; }
#${PANEL_ID} .lq-link-search { max-width:430px; margin:10px 0 14px; }
#${PANEL_ID} .lq-link-list { display:grid; gap:9px; }
#${PANEL_ID} .lq-link-row { display:flex; gap:14px; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:12px 14px; border:1px solid var(--line,#e1e8e3); border-radius:12px; background:var(--surface,#fff); }
#${PANEL_ID} .lq-link-person { min-width:200px; flex:1; display:grid; gap:3px; }
#${PANEL_ID} .lq-link-person strong { font-size:12px; color:var(--ink,#1d312b); }
#${PANEL_ID} .lq-link-person small { font-size:10px; color:var(--muted,#728078); overflow-wrap:anywhere; }
#${PANEL_ID} .lq-link-actions { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
#${PANEL_ID} .lq-link-actions select { min-width:190px; max-width:260px; }
#${PANEL_ID} .lq-link-status { display:inline-flex; align-items:center; gap:5px; font-size:10px; font-weight:800; color:#2b776e; }
#${PANEL_ID} .lq-link-status.is-inactive { color:#a4574c; }
#${PANEL_ID} .lq-link-note { font-size:11px; color:var(--muted,#728078); padding:10px 0 0; }
#${PANEL_ID} .lq-link-empty, #${PANEL_ID} .lq-link-error { padding:15px; border:1px dashed var(--line-strong,#d2ddd5); border-radius:10px; color:var(--muted,#728078); font-size:12px; }
#${PANEL_ID} .lq-link-error { color:#a4574c; border-color:#e8c9c4; }
@media(max-width:640px) {
  #${PANEL_ID} .lq-link-actions { width:100%; }
  #${PANEL_ID} .lq-link-actions select { max-width:none; width:100%; }
}
`;

let isMaster = false;
let currentRoot = null;
let cachedProfiles = [];
let cachedTeacherProfiles = [];
let loading = false;

function injectStyles() {
  if (document.getElementById("lq-professor-account-link-styles")) return;
  const style = document.createElement("style");
  style.id = "lq-professor-account-link-styles";
  style.textContent = styles;
  document.head.appendChild(style);
}

async function checkMaster() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return false;
  return String(data.user.email || "").trim().toLowerCase() === MASTER_EMAIL;
}

function activeExpiry(profile) {
  if (!profile?.access_expires_at) return true;
  const value = new Date(profile.access_expires_at).getTime();
  return Number.isFinite(value) && value >= Date.now();
}

function renderPanel() {
  const panel = document.getElementById(PANEL_ID);
  if (!panel) return;
  const list = panel.querySelector(".lq-link-list");
  const metrics = panel.querySelector(".lq-link-metrics");
  const query = String(panel.querySelector("#lq-link-search")?.value || "").trim().toLowerCase();

  const linksByUser = new Map();
  for (const teacher of cachedTeacherProfiles) {
    if (teacher.user_id) {
      const key = String(teacher.user_id);
      if (!linksByUser.has(key)) linksByUser.set(key, []);
      linksByUser.get(key).push(teacher);
    }
  }

  const eligibleAccounts = cachedProfiles.filter((profile) => {
    if (profile.is_master || ["master", "admin"].includes(String(profile.role || "").toLowerCase())) return false;
    return true;
  }).filter((profile) => {
    const text = [profile.full_name, profile.name, profile.email].join(" ").toLowerCase();
    return !query || text.includes(query);
  });

  const linkedCount = cachedProfiles.filter((p) => (linksByUser.get(String(p.id)) || []).some((t) => t.ativo)).length;
  const unlinkedCount = cachedProfiles.filter((p) => !linksByUser.has(String(p.id)) && !p.is_master).length;
  const inactiveCount = cachedProfiles.filter((p) => (linksByUser.get(String(p.id)) || []).length && !(linksByUser.get(String(p.id)) || []).some((t) => t.ativo)).length;

  metrics.innerHTML = `
    <span class="lq-link-metric">Com vínculo ativo <strong>${linkedCount}</strong></span>
    <span class="lq-link-metric">Sem vínculo <strong>${unlinkedCount}</strong></span>
    <span class="lq-link-metric">Vínculo inativo <strong>${inactiveCount}</strong></span>
  `;

  const orphanProfiles = cachedTeacherProfiles.filter((teacher) => !teacher.user_id);
  if (!eligibleAccounts.length) {
    list.innerHTML = '<div class="lq-link-empty">Nenhuma conta encontrada.</div>';
    return;
  }

  list.innerHTML = eligibleAccounts.map((profile) => {
    const id = String(profile.id);
    const links = linksByUser.get(id) || [];
    const link = links.find((item) => item.ativo) || links[0] || null;
    const name = profile.full_name || profile.name || profile.email || "Conta sem nome";
    const blockedNote = profile.blocked ? " · bloqueada no painel" : (!activeExpiry(profile) ? " · acesso vencido" : "");
    if (link) {
      const status = link.ativo
        ? '<span class="lq-link-status">Vínculo ativo</span>'
        : '<span class="lq-link-status is-inactive">Vínculo inativo</span>';
      const action = link.ativo
        ? `<button type="button" class="button button-secondary" data-unlink-user="${escapeHtml(id)}" data-teacher-id="${escapeHtml(link.id)}">Desvincular</button>`
        : `<button type="button" class="button button-primary" data-activate-user="${escapeHtml(id)}" data-teacher-id="${escapeHtml(link.id)}">Ativar vínculo</button>`;
      return `
        <div class="lq-link-row">
          <div class="lq-link-person">
            <strong>${escapeHtml(name)}</strong>
            <small>${escapeHtml(profile.email || "Sem e-mail")}${escapeHtml(blockedNote)}</small>
          </div>
          <div class="lq-link-actions">${status}${action}</div>
        </div>`;
    }

    const options = orphanProfiles.map((teacher) =>
      `<option value="${escapeHtml(teacher.id)}">${escapeHtml(teacher.nome)} · perfil existente</option>`
    ).join("");
    return `
      <div class="lq-link-row">
        <div class="lq-link-person">
          <strong>${escapeHtml(name)}</strong>
          <small>${escapeHtml(profile.email || "Sem e-mail")}${escapeHtml(blockedNote)} · sem perfil vinculado</small>
        </div>
        <div class="lq-link-actions">
          <select aria-label="Perfil de professor" data-link-select="${escapeHtml(id)}">
            <option value="">Criar novo perfil para esta conta</option>
            ${options}
          </select>
          <button type="button" class="button button-primary" data-link-user="${escapeHtml(id)}">Vincular conta</button>
        </div>
      </div>`;
  }).join("");
}

async function loadLinks() {
  if (!isMaster || loading) return;
  loading = true;
  const panel = document.getElementById(PANEL_ID);
  const list = panel?.querySelector(".lq-link-list");
  if (list) list.innerHTML = '<div class="lq-link-empty">Carregando contas e perfis…</div>';
  try {
    const [profilesResult, teachersResult] = await Promise.all([
      supabase.from("profiles")
        .select("id,email,full_name,name,phone,specialty,bio,photo_url,avatar_url,blocked,is_master,role,access_expires_at")
        .order("created_at", { ascending: false })
        .limit(1000),
      supabase.from("professores")
        .select("id,user_id,nome,especialidade,bio,foto,ativo,cargo,licenca_expira_em")
        .order("created_at", { ascending: false })
        .limit(1000)
    ]);
    if (profilesResult.error) throw profilesResult.error;
    if (teachersResult.error) throw teachersResult.error;
    cachedProfiles = profilesResult.data || [];
    cachedTeacherProfiles = teachersResult.data || [];
    renderPanel();
  } catch (error) {
    console.error("[Vínculo de professores]", error);
    if (list) list.innerHTML = `<div class="lq-link-error">Não foi possível carregar os vínculos. ${escapeHtml(error?.message || error)}</div>`;
  } finally {
    loading = false;
  }
}

async function linkAccount(userId, teacherId) {
  const account = cachedProfiles.find((p) => String(p.id) === String(userId));
  if (!account) throw new Error("Conta não encontrada. Atualize a lista.");
  const linked = cachedTeacherProfiles.find((p) => String(p.user_id || "") === String(userId));
  if (linked) throw new Error("Esta conta já possui um vínculo de professor.");

  if (teacherId) {
    const { data, error } = await supabase.from("professores")
      .update({ user_id: userId, ativo: true })
      .eq("id", teacherId)
      .is("user_id", null)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Este perfil já foi vinculado a outra conta. Atualize a lista.");
  } else {
    const name = account.full_name || account.name || String(account.email || "").split("@")[0] || "Professor";
    const { error } = await supabase.from("professores").insert({
      nome: name,
      user_id: userId,
      especialidade: account.specialty || null,
      bio: account.bio || null,
      foto: account.photo_url || account.avatar_url || null,
      cargo: "Professor",
      ativo: true,
      licenca_inicio: new Date().toISOString(),
      licenca_expira_em: account.access_expires_at ? String(account.access_expires_at).slice(0, 10) : null
    });
    if (error) throw error;
  }
}

async function unlinkAccount(userId, teacherId) {
  const { error } = await supabase.from("professores")
    .update({ user_id: null })
    .eq("id", teacherId)
    .eq("user_id", userId);
  if (error) throw error;
}

async function activateLink(userId, teacherId) {
  const { error } = await supabase.from("professores")
    .update({ ativo: true })
    .eq("id", teacherId)
    .eq("user_id", userId);
  if (error) throw error;
}

function attachPanel(root) {
  if (!isMaster || !root || !root.isConnected) return;
  if (document.getElementById(PANEL_ID)) return;
  injectStyles();
  const panel = document.createElement("section");
  panel.id = PANEL_ID;
  panel.className = "panel";
  panel.innerHTML = `
    <header class="panel-header">
      <div>
        <h2>Vínculo das contas com professores</h2>
        <p class="lq-link-intro">Somente contas vinculadas a um perfil de professor ativo conseguem entrar no sistema. Contas Google novas aparecem aqui sem vínculo.</p>
      </div>
      <button type="button" class="button button-secondary" data-refresh-links>Atualizar</button>
    </header>
    <label class="field lq-link-search">
      <span>Buscar conta</span>
      <input id="lq-link-search" type="search" placeholder="Nome ou e-mail do usuário">
    </label>
    <div class="lq-link-metrics"></div>
    <div class="lq-link-list"><div class="lq-link-empty">Carregando contas…</div></div>
    <p class="lq-link-note">Ao vincular uma conta, o sistema associa o ID autenticado ao campo de usuário do perfil do professor. O vínculo pode ser desfeito aqui. Bloqueios administrativos e vencimentos continuam sendo respeitados.</p>
  `;
  root.insertAdjacentElement("afterend", panel);
  panel.addEventListener("input", (event) => {
    if (event.target?.id === "lq-link-search") renderPanel();
  });
  panel.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-refresh-links")) {
      await loadLinks();
      return;
    }
    const oldText = button.textContent;
    button.disabled = true;
    try {
      if (button.hasAttribute("data-link-user")) {
        const id = button.getAttribute("data-link-user");
        const select = Array.from(panel.querySelectorAll("[data-link-select]")).find((el) => el.getAttribute("data-link-select") === id);
        await linkAccount(id, select?.value || null);
      } else if (button.hasAttribute("data-unlink-user")) {
        await unlinkAccount(button.getAttribute("data-unlink-user"), button.getAttribute("data-teacher-id"));
      } else if (button.hasAttribute("data-activate-user")) {
        await activateLink(button.getAttribute("data-activate-user"), button.getAttribute("data-teacher-id"));
      } else return;
      await loadLinks();
    } catch (error) {
      console.error("[Vínculo de professores]", error);
      alert(error?.message || "Não foi possível atualizar o vínculo.");
      button.disabled = false;
      button.textContent = oldText;
    }
  });
  loadLinks();
}

let masterObserver = null;

async function refreshMasterState() {
  const nextMaster = await checkMaster();
  if (!nextMaster) {
    isMaster = false;
    if (masterObserver) {
      masterObserver.disconnect();
      masterObserver = null;
    }
    document.getElementById(PANEL_ID)?.remove();
    return;
  }

  isMaster = true;
  if (!masterObserver) {
    masterObserver = new MutationObserver(() => {
      const root = document.getElementById("master-teachers-root");
      if (root && !document.getElementById(PANEL_ID)) attachPanel(root);
    });
    masterObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
  const root = document.getElementById("master-teachers-root");
  if (root && !document.getElementById(PANEL_ID)) attachPanel(root);
}

async function boot() {
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") {
      isMaster = false;
      if (masterObserver) {
        masterObserver.disconnect();
        masterObserver = null;
      }
      document.getElementById(PANEL_ID)?.remove();
      return;
    }
    window.setTimeout(() => {
      refreshMasterState().catch((error) => console.error("[Vínculo de professores]", error));
    }, 0);
  });
  await refreshMasterState();
}

boot().catch((error) => console.error("[Vínculo de professores]", error));
