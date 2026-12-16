/* Vitrine admin status clarity — informational only; does not change data or permissions. */
(() => {
  "use strict";
  const root = document.getElementById("content");
  if (!root || !("MutationObserver" in window)) return;
  const styles = document.createElement("style");
  styles.textContent = ".vt-status-strip{display:flex;gap:10px;align-items:flex-start;padding:13px 15px;margin:0 0 18px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--card,#fff);font-size:12px;line-height:1.5}.vt-status-strip strong{display:block;margin-bottom:2px;font-size:12px}.vt-status-dot{width:9px;height:9px;flex:0 0 9px;border-radius:50%;margin-top:4px;background:#9a9a9a}.vt-status-strip[data-kind=connected] .vt-status-dot{background:#269b62}.vt-status-strip[data-kind=demo] .vt-status-dot{background:#c58b24}.vt-status-strip[data-kind=pending] .vt-status-dot{background:#8a79bd}.vt-status-copy{color:var(--muted,#666)}@media(max-width:600px){.vt-status-strip{padding:11px 12px}}";
  document.head.appendChild(styles);
  function getStatus() {
    const title=(root.querySelector("h1")?.textContent||"").trim().toLocaleLowerCase("pt-BR");
    if (/opera[cç][aã]o conectada|banco de dados/.test(title))
      return {kind:"connected",label:"Conectado ao Supabase",detail:"Esta área consulta dados persistentes conforme as permissões da sua conta. Uma operação só é concluída quando o banco confirma."};
    if (/integra[cç][oõ]es|relat[oó]rios/.test(title))
      return {kind:"pending",label:"Integração ou dados reais ainda indisponíveis",detail:"As plataformas de anúncios não estão conectadas nesta versão. Indicadores reais não serão inventados; não há publicação de campanhas por esta tela."};
    if (/diagn[oó]stico|automa[cç][oõ]es|tarefas|empresas|campanhas|aprova[cç][oõ]es|or[cç]amentos|solicita[cç][oõ]es|dados/.test(title))
      return {kind:"demo",label:"Demonstração local",detail:"As alterações desta seção ficam neste navegador e não são sincronizadas com o Supabase. Use apenas dados fictícios; não representam execução comercial."};
    return {kind:"demo",label:"Área demonstrativa",detail:"Confira o aviso de cada recurso antes de utilizá-lo. Dados de exemplo ou alterações locais não equivalem a registros persistentes nem a operações externas."};
  }
  function paint() {
    const old=root.querySelector(":scope > .vt-status-strip");
    if(old) old.remove();
    if(!root.firstElementChild) return;
    const s=getStatus(), strip=document.createElement("aside");
    strip.className="vt-status-strip"; strip.dataset.kind=s.kind;
    strip.setAttribute("role","status");
    const dot=document.createElement("span"); dot.className="vt-status-dot"; dot.setAttribute("aria-hidden","true");
    const copy=document.createElement("span"), strong=document.createElement("strong"), detail=document.createElement("span");
    strong.textContent=s.label; detail.className="vt-status-copy"; detail.textContent=s.detail;
    copy.append(strong,detail); strip.append(dot,copy); root.insertBefore(strip,root.firstElementChild);
  }
  const observer=new MutationObserver(()=>{if(!root.querySelector(":scope > .vt-status-strip")) paint();});
  observer.observe(root,{childList:true}); paint();
})();