(() => {
  if (window.__lqAttendanceActivityPopups) return;

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));

  const style = document.createElement("style");
  style.id = "lq-attendance-activity-popups-style";
  style.textContent = `
    .attendance-activity-launchers{display:flex;flex-wrap:wrap;gap:9px;margin:13px 0 2px}
    .attendance-activity-launcher{display:inline-flex;align-items:center;gap:8px;min-height:39px;padding:9px 13px;border:1px solid var(--ds-border-color);border-radius:9px;background:var(--ds-surface);color:var(--ds-brand);font:700 10px inherit;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}
    .attendance-activity-launcher:hover{border-color:var(--ds-border-strong);background:var(--ds-brand-soft);transform:translateY(-1px)}
    .attendance-activity-launcher--assessment{color:var(--ds-info);border-color:var(--ds-info-soft)}
    .attendance-activity-launcher--assessment:hover{border-color:var(--ds-info);background:var(--ds-info-soft)}
    .attendance-activity-launcher span{font-size:16px;line-height:1}
    .lq-activity-modal{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:18px;background:var(--ds-overlay);backdrop-filter:blur(3px)}
    .lq-activity-modal[hidden]{display:none}
    .lq-activity-dialog{display:flex;width:min(620px,100%);max-height:min(86vh,760px);flex-direction:column;overflow:hidden;border:1px solid var(--ds-border-color);border-radius:16px;background:var(--ds-surface);box-shadow:var(--ds-modal-shadow)}
    .lq-activity-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:19px 21px 15px;border-bottom:1px solid var(--ds-border-color)}
    .lq-activity-dialog-kicker{margin:0 0 5px;color:var(--ds-muted);font-size:8px;font-weight:850;letter-spacing:.13em;text-transform:uppercase}
    .lq-activity-dialog-head h2{margin:0;color:var(--ds-title);font-size:18px;line-height:1.3}
    .lq-activity-dialog-head p{margin:5px 0 0;color:var(--ds-muted);font-size:10px;line-height:1.5}
    .lq-activity-close{display:grid;width:32px;height:32px;flex:0 0 32px;place-items:center;border:1px solid var(--ds-border-color);border-radius:9px;background:var(--ds-surface);color:var(--ds-muted);font-size:19px;cursor:pointer}
    .lq-activity-dialog-body{display:grid;gap:13px;overflow:auto;padding:18px 21px 20px}
    .lq-activity-dialog-body label{display:grid;gap:6px;color:var(--ds-text-secondary);font-size:10px;font-weight:750}
    .lq-activity-dialog-body input,.lq-activity-dialog-body textarea{width:100%;min-width:0;padding:10px 11px;border:1px solid var(--ds-border-color);border-radius:9px;background:var(--ds-surface-soft);color:var(--ds-text-secondary);font:400 11px/1.55 inherit;outline:0}
    .lq-activity-dialog-body textarea{min-height:76px;resize:vertical}
    .lq-activity-dialog-body input:focus,.lq-activity-dialog-body textarea:focus{border-color:var(--ds-brand);box-shadow:0 0 0 3px var(--ds-focus-soft);background:var(--ds-surface)}
    .lq-activity-dialog-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .lq-activity-dialog-foot{display:flex;justify-content:flex-end;gap:8px;padding:13px 21px;border-top:1px solid var(--ds-border-color);background:var(--ds-surface-soft)}
    .lq-activity-dialog-foot button{min-height:36px;padding:8px 13px;border:1px solid var(--ds-border-color);border-radius:8px;background:var(--ds-surface);color:var(--ds-text-secondary);font-size:10px;font-weight:750;cursor:pointer}
    .lq-activity-dialog-foot .lq-activity-save{border-color:var(--ds-brand);background:var(--ds-brand);color:var(--ds-button-text)}
    .lq-activity-dialog-foot .lq-activity-save:hover{background:var(--ds-brand-hover)}
    .attendance-saved-activities{display:grid;gap:8px;margin-top:12px}
    .attendance-saved-activity{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 13px;border:1px solid var(--ds-border-color);border-radius:10px;background:var(--ds-surface-soft);color:var(--ds-brand)}
    .attendance-saved-activity strong{display:block;font-size:11px}
    .attendance-saved-activity small{display:block;margin-top:4px;color:var(--ds-muted);font-size:9px}
    .lq-history-activity{margin:12px 0;padding:14px;border:1px solid var(--ds-border-color);border-radius:12px;background:var(--ds-surface-soft);color:var(--ds-text-secondary)}
    .lq-history-activity__top{display:flex;align-items:center;gap:9px;margin-bottom:10px}
    .lq-history-activity__kind{padding:4px 7px;border-radius:6px;background:var(--ds-brand-soft);color:var(--ds-brand);font-size:9px;font-weight:800}
    .lq-history-activity--assessment .lq-history-activity__kind{background:var(--ds-info-soft);color:var(--ds-info)}
    .lq-history-activity__name{font-size:12px;font-weight:800;overflow-wrap:anywhere}
    .lq-history-activity__fields{display:grid;gap:9px}
    .lq-history-activity__field{padding-top:8px;border-top:1px solid var(--ds-border-color)}
    .lq-history-activity__field strong{display:block;margin-bottom:3px;color:var(--ds-muted);font-size:9px}
    .lq-history-activity__field p{margin:0;color:var(--ds-text-secondary);font-size:11px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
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

  const keys = ["name","objective","materials","method","response","result"];
  const labels = {name:"Nome",objective:"Objetivo / habilidade",materials:"Materiais utilizados",method:"Como foi realizada",response:"Resposta e desempenho do aluno",result:"Resultado / observações"};
  const field = name => modal.querySelector("[data-activity-" + name + "]");
  let activeForm = null;
  let activeKind = "intervention";
  let previousFocus = null;

  const getSource = form => form?.elements?.activities || form?.querySelector('[name="activities"]');
  const getEditor = form => form?.querySelector(".attendance-rich-content[contenteditable='true']");
  const readRecords = text => {
    const records = [];
    const re = /\[\[LQ_ACTIVITY:(assessment|intervention)\]\]([\s\S]*?)\[\[\/LQ_ACTIVITY\]\]/g;
    let match;
    while ((match = re.exec(String(text || "")))) {
      const record = {kind:match[1]};
      const body = match[2];
      keys.forEach(key => {
        const label = "【" + labels[key] + "】";
        const start = body.indexOf(label);
        if (start < 0) { record[key] = ""; return; }
        const valueStart = start + label.length;
        let end = body.length;
        keys.forEach(other => {
          if (other === key) return;
          const next = body.indexOf("【" + labels[other] + "】", valueStart);
          if (next >= 0 && next < end) end = next;
        });
        record[key] = body.slice(valueStart,end).trim();
      });
      if (record.name) records.push(record);
    }
    return records;
  };

  const makeBlock = record => {
    const kindLabel = record.kind === "assessment" ? "AVALIAÇÃO" : "INTERVENÇÃO";
    return "\n\n[[LQ_ACTIVITY:" + record.kind + "]]\n" +
      keys.map(key => "【" + labels[key] + "】\n" + (record[key] || "")).join("\n") +
      "\n[[/LQ_ACTIVITY]]\n";
  };

  const renderFormattedText = value => escapeHTML(value)
    .replace(/__([^_\n]+)__/g,"<u>$1</u>")
    .replace(/\*([^*\n]+)\*/g,"<strong>$1</strong>")
    .replace(/_([^_\n]+)_/g,"<em>$1</em>")
    .replace(/~([^~\n]+)~/g,"<s>$1</s>")
    .replace(/\n/g,"<br>");

  const renderHistoryCard = record => {
    const card = document.createElement("section");
    card.className = "lq-history-activity" + (record.kind === "assessment" ? " lq-history-activity--assessment" : "");
    const top = document.createElement("div"); top.className = "lq-history-activity__top";
    const kind = document.createElement("span"); kind.className = "lq-history-activity__kind";
    kind.textContent = record.kind === "assessment" ? "AVALIAÇÃO" : "INTERVENÇÃO";
    const name = document.createElement("strong"); name.className = "lq-history-activity__name"; name.textContent = record.name;
    top.append(kind,name); card.appendChild(top);
    const fields = document.createElement("div"); fields.className = "lq-history-activity__fields";
    keys.slice(1).forEach(key => {
      if (!record[key]) return;
      const item = document.createElement("div"); item.className = "lq-history-activity__field";
      const title = document.createElement("strong"); title.textContent = labels[key];
      const value = document.createElement("p"); value.innerHTML = renderFormattedText(record[key]);
      item.append(title,value); fields.appendChild(item);
    });
    card.appendChild(fields);
    return card;
  };

  const renderHistoryBlocks = root => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.includes("[[LQ_ACTIVITY:")) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest("script,style,textarea,input,.lq-activity-modal,.lq-history-activity")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const raw = node.nodeValue;
      const re = /\[\[LQ_ACTIVITY:(assessment|intervention)\]\]([\s\S]*?)\[\[\/LQ_ACTIVITY\]\]/g;
      let last = 0, match, changed = false;
      const fragment = document.createDocumentFragment();
      while ((match = re.exec(raw))) {
        changed = true;
        if (match.index > last) fragment.appendChild(document.createTextNode(raw.slice(last,match.index)));
        const parsed = readRecords(match[0])[0];
        if (parsed) fragment.appendChild(renderHistoryCard(parsed));
        last = re.lastIndex;
      }
      if (changed) {
        if (last < raw.length) fragment.appendChild(document.createTextNode(raw.slice(last)));
        node.parentNode?.replaceChild(fragment,node);
      }
    });
  };

  const renderSessionList = form => {
    const source = getSource(form);
    const editor = getEditor(form);
    const host = form.querySelector(".attendance-activity-launchers");
    if (!host) return;
    let list = form.querySelector(".attendance-saved-activities");
    const records = readRecords(source?.value || editor?.innerText || "");
    if (!records.length) { list?.remove(); return; }
    if (!list) { list = document.createElement("div"); list.className = "attendance-saved-activities"; host.insertAdjacentElement("afterend",list); }
    list.replaceChildren();
    records.forEach(record => {
      const row = document.createElement("div"); row.className = "attendance-saved-activity";
      const copy = document.createElement("div");
      const title = document.createElement("strong"); title.textContent = record.name;
      const meta = document.createElement("small"); meta.textContent = record.kind === "assessment" ? "Prova / avaliação salva no atendimento" : "Intervenção salva no atendimento";
      copy.append(title,meta); row.appendChild(copy); list.appendChild(row);
    });
  };

  const close = () => {
    modal.hidden = true;
    activeForm = null;
    modal.querySelector("[data-activity-save]").hidden = false;
    modal.querySelectorAll("input,textarea").forEach(input => { input.readOnly = false; input.classList.remove("lq-activity-readonly"); });
    if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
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
    modal.querySelector("[data-activity-save]").hidden = false;
    modal.querySelectorAll("input,textarea").forEach(input => { input.value = ""; input.readOnly = false; input.classList.remove("lq-activity-readonly"); });
    field("name").placeholder = isAssessment ? "Ex.: Consciência fonológica — identificação de rimas" : "Ex.: Leitura guiada com pistas visuais";
    modal.hidden = false;
    requestAnimationFrame(() => field("name").focus());
  };

  const appendToAttendance = (form, record) => {
    const source = getSource(form);
    const editor = getEditor(form);
    const block = makeBlock(record);
    if (editor) {
      const row = document.createElement("div");
      row.textContent = block;
      editor.appendChild(row);
      editor.dispatchEvent(new Event("input",{bubbles:true}));
    } else if (source) {
      source.value = String(source.value || "") + block;
      source.dispatchEvent(new Event("input",{bubbles:true}));
      source.dispatchEvent(new Event("change",{bubbles:true}));
    } else return false;
    source?.removeAttribute("aria-invalid");
    form.querySelector('[data-error-for="activities"]')?.replaceChildren();
    renderSessionList(form);
    return true;
  };

  modal.addEventListener("click", event => {
    if (event.target === modal || event.target.closest("[data-activity-close],[data-activity-cancel]")) { close(); return; }
    if (!event.target.closest("[data-activity-save]")) return;
    if (!activeForm) return;
    const record = {kind:activeKind};
    keys.forEach(key => record[key] = field(key).value.trim());
    if (!record.name) {
      field("name").focus();
      field("name").setCustomValidity("Informe o nome da atividade.");
      field("name").reportValidity();
      field("name").setCustomValidity("");
      return;
    }
    if (appendToAttendance(activeForm,record)) close();
  });

  document.addEventListener("keydown", event => {
    if (modal.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "Tab") {
      const focusable = Array.from(modal.querySelectorAll("button,input,textarea")).filter(el => !el.disabled && !el.hidden);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  const enhance = form => {
    if (!form || form.dataset.activityPopupsReady === "true") return;
    if (!getSource(form) && !getEditor(form)) return;
    const source = getSource(form);
    const wrapper = source?.closest(".field") || source?.parentElement || getEditor(form)?.parentElement;
    if (!wrapper) return;
    const launchers = document.createElement("div");
    launchers.className = "attendance-activity-launchers";
    launchers.innerHTML = `
      <button type="button" class="attendance-activity-launcher" data-open-intervention><span>＋</span> Registrar intervenção</button>
      <button type="button" class="attendance-activity-launcher attendance-activity-launcher--assessment" data-open-assessment><span>＋</span> Registrar prova / avaliação</button>`;
    wrapper.insertAdjacentElement("afterend",launchers);
    launchers.querySelector("[data-open-intervention]").addEventListener("click",event => open(form,"intervention",event.currentTarget));
    launchers.querySelector("[data-open-assessment]").addEventListener("click",event => open(form,"assessment",event.currentTarget));
    form.dataset.activityPopupsReady = "true";
    renderSessionList(form);
  };

  const scan = () => {
    document.querySelectorAll("#attendance-form").forEach(enhance);
    renderHistoryBlocks(document.body);
  };
  const observer = new MutationObserver(scan);
  observer.observe(document.getElementById("app-root") || document.body,{childList:true,subtree:true,characterData:true});
  window.__lqAttendanceActivityPopups = observer;
  scan();
})();