(() => {
  if (window.__lqAttendanceActivityPopups) return;

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  const style = document.createElement("style");
  style.id = "lq-attendance-activity-popups-style";
  style.textContent = `
    .attendance-activity-launchers{display:flex;flex-wrap:wrap;gap:9px;margin:13px 0 2px}
    .attendance-activity-launcher{display:inline-flex;align-items:center;gap:8px;min-height:39px;padding:9px 13px;border:1px solid #dce7df;border-radius:9px;background:#fff;color:#315b43;font:700 10px inherit;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}
    .attendance-activity-launcher:hover{border-color:#a9c9b0;background:#f5faf6;transform:translateY(-1px)}
    .attendance-activity-launcher--assessment{color:#365e82;border-color:#dce7f0}
    .attendance-activity-launcher--assessment:hover{border-color:#b6cde0;background:#f5f9fc}
    .attendance-activity-launcher span{font-size:16px;line-height:1}
    .lq-activity-modal{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:18px;background:rgba(21,35,28,.48);backdrop-filter:blur(3px)}
    .lq-activity-modal[hidden]{display:none}
    .lq-activity-dialog{display:flex;width:min(620px,100%);max-height:min(86vh,760px);flex-direction:column;overflow:hidden;border:1px solid #e2e9e3;border-radius:16px;background:#fff;box-shadow:0 24px 70px rgba(18,39,27,.24)}
    .lq-activity-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:19px 21px 15px;border-bottom:1px solid #edf1ed}
    .lq-activity-dialog-kicker{margin:0 0 5px;color:#78917e;font-size:8px;font-weight:850;letter-spacing:.13em;text-transform:uppercase}
    .lq-activity-dialog-head h2{margin:0;color:#294334;font-size:18px;line-height:1.3}
    .lq-activity-dialog-head p{margin:5px 0 0;color:#819087;font-size:10px;line-height:1.5}
    .lq-activity-close{display:grid;width:32px;height:32px;flex:0 0 32px;place-items:center;border:1px solid #e8eee9;border-radius:9px;background:#fff;color:#64756a;font-size:19px;cursor:pointer}
    .lq-activity-dialog-body{display:grid;gap:13px;overflow:auto;padding:18px 21px 20px}
    .lq-activity-dialog-body label{display:grid;gap:6px;color:#526457;font-size:10px;font-weight:750}
    .lq-activity-dialog-body input,.lq-activity-dialog-body textarea{width:100%;min-width:0;padding:10px 11px;border:1px solid #dfe8e1;border-radius:9px;background:#fcfdfc;color:#33463a;font:400 11px/1.55 inherit;outline:0}
    .lq-activity-dialog-body textarea{min-height:76px;resize:vertical}
    .lq-activity-dialog-body input:focus,.lq-activity-dialog-body textarea:focus{border-color:#8eb49a;box-shadow:0 0 0 3px rgba(77,132,91,.1);background:#fff}
    .lq-activity-dialog-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .lq-activity-dialog-foot{display:flex;justify-content:flex-end;gap:8px;padding:13px 21px;border-top:1px solid #edf1ed;background:#fbfcfb}
    .lq-activity-dialog-foot button{min-height:36px;padding:8px 13px;border:1px solid #dce6de;border-radius:8px;background:#fff;color:#526457;font-size:10px;font-weight:750;cursor:pointer}
    .lq-activity-dialog-foot .lq-activity-save{border-color:#326b49;background:#326b49;color:#fff}
    .lq-activity-dialog-foot .lq-activity-save:hover{background:#28583c}
    @media(max-width:560px){.lq-activity-modal{padding:9px}.lq-activity-dialog{max-height:92vh;border-radius:13px}.lq-activity-dialog-head,.lq-activity-dialog-body{padding-left:15px;padding-right:15px}.lq-activity-dialog-grid{grid-template-columns:1fr}.attendance-activity-launchers{display:grid;grid-template-columns:1fr 1fr}.attendance-activity-launcher{justify-content:center;padding:9px 7px;font-size:9px}}
  `;
  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.className = "lq-activity-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <section class="lq-activity-dialog" role="dialog" aria-modal="true" aria-labelledby="lq-activity-title">
      <header class="lq-activity-dialog-head">
        <div><p class="lq-activity-dialog-kicker" data-activity-kind-label>REGISTRO DA SESSÃO</p><h2 id="lq-activity-title">Registrar atividade</h2><p>Preencha os detalhes e volte ao atendimento sem sair desta etapa.</p></div>
        <button type="button" class="lq-activity-close" data-activity-close aria-label="Fechar">×</button>
      </header>
      <div class="lq-activity-dialog-body">
        <label>Nome da atividade<input type="text" data-activity-name placeholder="Ex.: Leitura guiada com pistas visuais" maxlength="160"></label>
        <label>Objetivo / habilidade trabalhada<textarea data-activity-objective placeholder="O que esta proposta pretende desenvolver?"></textarea></label>
        <div class="lq-activity-dialog-grid">
          <label>Materiais utilizados<textarea data-activity-materials placeholder="Ex.: cartões, imagens, fichas..."></textarea></label>
          <label>Como foi realizada?<textarea data-activity-method placeholder="Descreva brevemente a aplicação."></textarea></label>
        </div>
        <label>Resposta e desempenho do aluno<textarea data-activity-response placeholder="Como o aluno participou? Que estratégias utilizou?"></textarea></label>
        <label>Resultado / observações<textarea data-activity-result placeholder="Avanços, dificuldades, nível de ajuda e próximos passos..."></textarea></label>
      </div>
      <footer class="lq-activity-dialog-foot">
        <button type="button" data-activity-cancel>Cancelar</button>
        <button type="button" class="lq-activity-save" data-activity-save>Salvar e voltar ao atendimento</button>
      </footer>
    </section>`;
  document.body.appendChild(modal);

  let activeForm = null;
  let activeKind = "intervention";
  let previousFocus = null;
  const field = name => modal.querySelector("[data-activity-" + name + "]");
  const close = () => {
    modal.hidden = true;
    activeForm = null;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true});
  };
  const open = (form, kind, trigger) => {
    activeForm = form;
    activeKind = kind;
    previousFocus = trigger;
    const isAssessment = kind === "assessment";
    modal.querySelector("[data-activity-kind-label]").textContent = isAssessment ? "REGISTRO DE AVALIAÇÃO" : "REGISTRO DE INTERVENÇÃO";
    modal.querySelector("#lq-activity-title").textContent = isAssessment ? "Registrar prova ou avaliação" : "Registrar intervenção";
    modal.querySelector(".lq-activity-dialog-head p").textContent = isAssessment
      ? "Registre a aplicação e o desempenho observado, sem sair do atendimento."
      : "Registre a proposta aplicada e volte ao atendimento sem perder o preenchimento.";
    modal.querySelector("[data-activity-save]").textContent = isAssessment ? "Salvar avaliação e voltar" : "Salvar intervenção e voltar";
    modal.querySelectorAll("input,textarea").forEach(input => input.value = "");
    field("name").placeholder = isAssessment ? "Ex.: Consciência fonológica — identificação de rimas" : "Ex.: Leitura guiada com pistas visuais";
    modal.hidden = false;
    requestAnimationFrame(() => field("name").focus());
  };

  const appendToAttendance = (form, data) => {
    const source = form.elements.activities;
    if (!source) return false;
    const lines = [
      (activeKind === "assessment" ? "AVALIAÇÃO: " : "INTERVENÇÃO: ") + data.name,
      data.objective ? "Objetivo: " + data.objective : "",
      data.materials ? "Materiais: " + data.materials : "",
      data.method ? "Aplicação: " + data.method : "",
      data.response ? "Resposta do aluno: " + data.response : "",
      data.result ? "Resultado/observações: " + data.result : ""
    ].filter(Boolean);
    const editor = form.querySelector(".attendance-rich-content[contenteditable='true']");
    if (editor) {
      const separator = document.createElement("div");
      separator.textContent = "";
      const heading = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = lines.shift();
      heading.appendChild(strong);
      editor.append(separator, heading);
      lines.forEach(line => {
        const row = document.createElement("div");
        row.textContent = line;
        editor.appendChild(row);
      });
      editor.dispatchEvent(new Event("input", {bubbles:true}));
    } else {
      const existing = String(source.value || "").trim();
      source.value = (existing ? existing + "\n\n" : "") + lines.join("\n");
      source.dispatchEvent(new Event("input", {bubbles:true}));
      source.dispatchEvent(new Event("change", {bubbles:true}));
    }
    source.removeAttribute("aria-invalid");
    form.querySelector('[data-error-for="activities"]')?.replaceChildren();
    return true;
  };

  modal.addEventListener("click", event => {
    if (event.target === modal || event.target.closest("[data-activity-close],[data-activity-cancel]")) close();
    if (event.target.closest("[data-activity-save]")) {
      if (!activeForm) return;
      const data = {
        name: field("name").value.trim(),
        objective: field("objective").value.trim(),
        materials: field("materials").value.trim(),
        method: field("method").value.trim(),
        response: field("response").value.trim(),
        result: field("result").value.trim()
      };
      if (!data.name) {
        field("name").focus();
        field("name").setCustomValidity("Informe o nome da atividade.");
        field("name").reportValidity();
        field("name").setCustomValidity("");
        return;
      }
      if (appendToAttendance(activeForm, data)) close();
    }
  });
  document.addEventListener("keydown", event => {
    if (modal.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "Tab") {
      const focusable = Array.from(modal.querySelectorAll("button,input,textarea")).filter(el => !el.disabled);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  const enhance = form => {
    if (!form || form.dataset.activityPopupsReady === "true") return;
    const activitySource = form.elements.activities;
    if (!activitySource) return;
    const wrapper = activitySource.closest(".field") || activitySource.parentElement;
    if (!wrapper) return;
    const launchers = document.createElement("div");
    launchers.className = "attendance-activity-launchers";
    launchers.innerHTML = `
      <button type="button" class="attendance-activity-launcher" data-open-intervention><span>＋</span> Registrar intervenção</button>
      <button type="button" class="attendance-activity-launcher attendance-activity-launcher--assessment" data-open-assessment><span>＋</span> Registrar prova / avaliação</button>`;
    wrapper.insertAdjacentElement("afterend", launchers);
    launchers.querySelector("[data-open-intervention]").addEventListener("click", event => open(form, "intervention", event.currentTarget));
    launchers.querySelector("[data-open-assessment]").addEventListener("click", event => open(form, "assessment", event.currentTarget));
    form.dataset.activityPopupsReady = "true";
  };

  const scan = () => document.querySelectorAll("#attendance-form").forEach(enhance);
  const observer = new MutationObserver(scan);
  const root = document.getElementById("app-root") || document.body;
  observer.observe(root, {childList:true,subtree:true});
  window.__lqAttendanceActivityPopups = observer;
  scan();
})();

// Complemento: mantém cada registro salvo como um item que pode ser aberto
// novamente para visualizar todos os campos preenchidos.
(() => {
  const modal = document.querySelector(".lq-activity-modal");
  const form = document.querySelector("#attendance-form");
  if (!modal || !form || modal.dataset.savedViewerReady) return;
  modal.dataset.savedViewerReady = "true";
  const fieldNames = ["name","objective","materials","method","response","result"];
  const get = key => modal.querySelector("[data-activity-" + key + "]");
  const launcherHost = form.querySelector(".attendance-activity-launchers");
  if (!launcherHost) return;
  const list = document.createElement("div");
  list.className = "attendance-saved-activities";
  launcherHost.insertAdjacentElement("afterend", list);
  const records = [];
  const render = () => {
    list.replaceChildren();
    records.forEach((record, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "attendance-saved-activity";
      const info = document.createElement("span");
      const title = document.createElement("strong");
      const kind = document.createElement("small");
      const action = document.createElement("em");
      title.textContent = record.name;
      kind.textContent = record.kind === "assessment" ? "Prova / avaliação" : "Intervenção";
      action.textContent = "Visualizar →";
      info.append(title, kind); button.append(info, action);
      button.addEventListener("click", () => {
        fieldNames.forEach(key => {
          const input = get(key);
          if (input) { input.value = record[key] || ""; input.readOnly = true; input.classList.add("lq-activity-readonly"); }
        });
        modal.querySelector("#lq-activity-title").textContent = "Visualizar " + (record.kind === "assessment" ? "avaliação" : "intervenção");
        modal.querySelector("[data-activity-save]").hidden = true;
        modal.querySelector(".lq-activity-dialog-head p").textContent = "Conteúdo completo registrado neste atendimento.";
        modal.hidden = false;
        modal.dataset.viewingSaved = String(index);
      });
      list.append(button);
    });
  };
  document.addEventListener("click", event => {
    const save = event.target.closest("[data-activity-save]");
    if (save && !modal.hidden) {
      const record = { kind: modal.querySelector("[data-activity-kind-label]").textContent.includes("AVALIAÇÃO") ? "assessment" : "intervention" };
      fieldNames.forEach(key => record[key] = get(key)?.value?.trim() || "");
      if (record.name) { records.push(record); setTimeout(render, 0); }
    }
    const launcher = event.target.closest("[data-open-intervention],[data-open-assessment]");
    if (launcher) {
      modal.dataset.viewingSaved = "";
      fieldNames.forEach(key => { const input = get(key); if (input) { input.readOnly = false; input.classList.remove("lq-activity-readonly"); } });
      modal.querySelector("[data-activity-save]").hidden = false;
      modal.querySelector(".lq-activity-dialog-head p").textContent = launcher.matches("[data-open-assessment]") ? "Registre a aplicação e o desempenho observado, sem sair do atendimento." : "Registre a proposta aplicada e volte ao atendimento sem sair desta etapa.";
    }
    if (event.target.closest("[data-activity-close],[data-activity-cancel]") || event.target === modal) {
      modal.dataset.viewingSaved = "";
      modal.querySelector("[data-activity-save]").hidden = false;
    }
  }, true);
  const style = document.createElement("style");
  style.textContent = ".attendance-saved-activities{display:grid;gap:8px;margin-top:12px}.attendance-saved-activity{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:11px 13px;border:1px solid #dfe9e1;border-radius:10px;background:#f8fbf8;color:#31513b;text-align:left;cursor:pointer}.attendance-saved-activity strong{display:block;font-size:11px}.attendance-saved-activity small{display:block;margin-top:4px;color:#7a8b7e;font-size:9px}.attendance-saved-activity em{font-size:9px;font-style:normal;color:#52765b}.lq-activity-readonly{background:#f7faf7!important;color:#405b48!important}";
  document.head.appendChild(style);
})();
(() => {
  const setup = () => {
    const modal=document.querySelector(".lq-activity-modal");
    const form=document.querySelector("#attendance-form");
    if(!modal||!form||modal.dataset.savedViewerReady==="true") return;
    const launchers=form.querySelector(".attendance-activity-launchers");
    if(!launchers) return;
    modal.dataset.savedViewerReady="true";
    const names=["name","objective","materials","method","response","result"];
    const get=k=>modal.querySelector("[data-activity-"+k+"]");
    const records=form.__lqSavedActivityRecords=form.__lqSavedActivityRecords||[];
    const list=document.createElement("div");list.className="attendance-saved-activities";
    launchers.insertAdjacentElement("afterend",list);
    const render=()=>{
      list.replaceChildren();
      records.forEach((record,index)=>{
        const btn=document.createElement("button");btn.type="button";btn.className="attendance-saved-activity";
        const info=document.createElement("span"),title=document.createElement("strong"),meta=document.createElement("small"),action=document.createElement("em");
        title.textContent=record.name;meta.textContent=record.kind==="assessment"?"Prova / avaliação":"Intervenção";action.textContent="Visualizar →";
        info.append(title,meta);btn.append(info,action);
        btn.addEventListener("click",()=>{
          names.forEach(k=>{const el=get(k);el.value=record[k]||"";el.readOnly=true;el.classList.add("lq-activity-readonly");});
          modal.querySelector("#lq-activity-title").textContent="Visualizar "+(record.kind==="assessment"?"avaliação":"intervenção");
          modal.querySelector(".lq-activity-dialog-head p").textContent="Conteúdo completo registrado neste atendimento.";
          modal.querySelector("[data-activity-save]").hidden=true;modal.hidden=false;modal.dataset.viewingSaved=String(index);
        });
        list.append(btn);
      });
    };
    document.addEventListener("click",e=>{
      const save=e.target.closest("[data-activity-save]");
      if(save&&!modal.hidden){
        const record={kind:modal.querySelector("[data-activity-kind-label]").textContent.includes("AVALIAÇÃO")?"assessment":"intervention"};
        names.forEach(k=>record[k]=get(k)?.value?.trim()||"");
        if(record.name){records.push(record);setTimeout(render,0);}
      }
      if(e.target.closest("[data-open-intervention],[data-open-assessment]")){
        modal.dataset.viewingSaved="";
        names.forEach(k=>{const el=get(k);el.readOnly=false;el.classList.remove("lq-activity-readonly");});
        modal.querySelector("[data-activity-save]").hidden=false;
      }
      if(e.target.closest("[data-activity-close],[data-activity-cancel]")||e.target===modal){
        if(modal.dataset.viewingSaved!==undefined)modal.dataset.viewingSaved="";
        modal.querySelector("[data-activity-save]").hidden=false;
      }
    },true);
    const css=document.createElement("style");
    css.textContent=".attendance-saved-activities{display:grid;gap:8px;margin-top:12px}.attendance-saved-activity{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:11px 13px;border:1px solid #dfe9e1;border-radius:10px;background:#f8fbf8;color:#31513b;text-align:left;cursor:pointer}.attendance-saved-activity strong{display:block;font-size:11px}.attendance-saved-activity small{display:block;margin-top:4px;color:#7a8b7e;font-size:9px}.attendance-saved-activity em{font-size:9px;font-style:normal;color:#52765b}.lq-activity-readonly{background:#f7faf7!important;color:#405b48!important}";
    document.head.appendChild(css);render();
  };
  const observer=new MutationObserver(setup);
  observer.observe(document.body,{childList:true,subtree:true});
  setup();
})();