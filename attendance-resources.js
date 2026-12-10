(() => {
  "use strict";
  if (window.__lqAttendanceResourcesLoaded) return;
  window.__lqAttendanceResourcesLoaded = true;
  const topics = [
    ["Alfabetização","atividades de alfabetização para crianças"],
    ["Consciência fonológica","consciência fonológica rimas sílabas sons iniciais"],
    ["Leitura","leitura compreensão interpretação de texto infantil"],
    ["Escrita","atividades de escrita ortografia produção textual infantil"],
    ["Matemática","raciocínio lógico jogos educativos matemática infantil"],
    ["Atenção e memória","jogos de atenção concentração e memória para crianças"],
    ["Coordenação motora","coordenação motora fina atividades pedagógicas"],
    ["Funções executivas","jogos de funções executivas para crianças"]
  ];
  const css = `.lq-session-resources{margin:15px 0 4px;border:1px solid #dce8e0;border-radius:12px;background:#fbfdfb;overflow:hidden}.lq-session-resources-trigger{display:flex;width:100%;align-items:center;gap:11px;padding:13px 14px;border:0;background:transparent;text-align:left;color:#254b38;cursor:pointer}.lq-session-resources-icon{display:grid;width:34px;height:34px;flex:0 0 34px;place-items:center;border-radius:9px;background:#eaf3ec;font-size:16px}.lq-session-resources-copy{display:grid;flex:1;gap:2px}.lq-session-resources-copy strong{font-size:12px}.lq-session-resources-copy small{color:#849188;font-size:10px}.lq-session-resources-panel{padding:0 14px 14px;border-top:1px solid #e8efe9}.lq-session-resources-panel[hidden]{display:none}.lq-session-resources-intro{margin:11px 0;color:#718078;font-size:10px}.lq-session-resource-chips{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 12px}.lq-session-resource-chip{padding:7px 10px;border:1px solid #dfe9e1;border-radius:999px;background:#fff;color:#42644d;font-size:10px;cursor:pointer}.lq-session-resource-search{display:flex;gap:8px}.lq-session-resource-search input{min-width:0;flex:1;padding:10px 11px;border:1px solid #dce6df;border-radius:8px;background:#fff;font-size:12px}.lq-session-resource-search button{padding:0 14px;border:0;border-radius:8px;background:#286346;color:#fff;font-size:11px;font-weight:700;cursor:pointer}.lq-session-resource-foot{margin:9px 0 0;color:#929d95;font-size:9px;line-height:1.5}@media(max-width:520px){.lq-session-resource-search{flex-direction:column}.lq-session-resource-search button{min-height:39px}}`;
  function searchYouTube(q){if(q && q.trim()) window.open("https://www.youtube.com/results?search_query="+encodeURIComponent(q.trim()),"_blank","noopener,noreferrer");}
  function enhance(form){
    if(!form || form.dataset.lqResourcesReady==="true") return;
    const field=form.elements.activities?.closest(".field") || form.elements.activities?.parentElement;
    if(!field) return;
    if(!document.getElementById("lq-session-resources-css")){const style=document.createElement("style");style.id="lq-session-resources-css";style.textContent=css;document.head.appendChild(style);}
    const section=document.createElement("section");section.className="lq-session-resources";
    section.innerHTML='<button type="button" class="lq-session-resources-trigger" aria-expanded="false"><span class="lq-session-resources-icon">▶</span><span class="lq-session-resources-copy"><strong>Vídeos e recursos para esta atividade</strong><small>Pesquise sugestões educativas no YouTube.</small></span><span aria-hidden="true">⌄</span></button><div class="lq-session-resources-panel" hidden><p class="lq-session-resources-intro">Escolha um tema ou pesquise uma atividade específica.</p><div class="lq-session-resource-chips"></div><form class="lq-session-resource-search" role="search"><input type="search" aria-label="Pesquisar vídeos" placeholder="Ex.: jogo de rimas para crianças"><button type="submit">Buscar vídeos ↗</button></form><p class="lq-session-resource-foot">Os resultados abrem em outra aba. Nenhum vídeo é carregado até você escolher assistir.</p></div>';
    field.insertAdjacentElement("afterend",section);
    const panel=section.querySelector(".lq-session-resources-panel"),toggle=section.querySelector(".lq-session-resources-trigger"),input=section.querySelector("input");
    topics.forEach(([label,q])=>{const b=document.createElement("button");b.type="button";b.className="lq-session-resource-chip";b.textContent=label;b.addEventListener("click",()=>searchYouTube(q));section.querySelector(".lq-session-resource-chips").appendChild(b);});
    toggle.addEventListener("click",()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)input.focus({preventScroll:true});});
    section.querySelector("form").addEventListener("submit",e=>{e.preventDefault();searchYouTube(input.value);});
    form.dataset.lqResourcesReady="true";
  }
  const scan=()=>document.querySelectorAll("#attendance-form").forEach(enhance);
  scan();const root=document.getElementById("app-root")||document.body;const observer=new MutationObserver(scan);observer.observe(root,{childList:true,subtree:true});window.__lqAttendanceResourcesObserver=observer;
})();