(()=>{"use strict";
const URL="https://jeqiadabjefnnvckxpjp.supabase.co";
const KEY="sb_publishable_gGXsGMMAQ5Vltu2Jkm0kSA_mW4fxlew";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=v=>Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
let db=null,user=null,memberships=[],organizations=[],orgId="",busy=false,loadedClients=[],loadedProposals=[];
const roles=["owner","manager","analyst"];
function note(msg,error=false){const el=$("liveNotice");if(!el)return;el.textContent=msg;el.className="notice"+(error?" warn":"");el.hidden=!msg}
function pageShell(){
 const nav=$("nav"),content=$("content");
 if(!nav||!content||!window.supabase)return;
 pages.live="Operação conectada";
 if(!nav.querySelector('[data-page="live"]')){
  const b=document.createElement("button");b.type="button";b.dataset.page="live";b.innerHTML='<span class="ico">◈</span>Operação conectada';nav.appendChild(b);
 }
 const baseRender=window.render;
 if(typeof baseRender==="function"){
  window.render=function(k="overview"){
   if(k==="live"){document.getElementById("crumb").textContent="Operação conectada";nav.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x.dataset.page==="live"));renderLive();return}
   return baseRender(k);
  };
 }
 db=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 db.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"&&$("content")?.dataset.live==="1")renderLive()});
}
function renderLive(){
 const el=$("content");if(!el)return;el.dataset.live="1";
 el.innerHTML='<div class="pagehead"><div><div class="eyebrow">Vitrine · Dados reais do Supabase</div><h1>Operação conectada</h1><p>Clientes e propostas salvos no banco, protegidos pelas permissões da organização.</p></div><button class="btn light" id="liveRefresh" type="button">Atualizar dados ↻</button></div><div id="liveNotice" class="notice" role="status" aria-live="polite" hidden></div><section class="card panel"><div class="panelhead"><h2>Organização ativa</h2><span id="liveRole">Verificando acesso…</span></div><div class="field"><label for="liveOrg">Espaço de trabalho</label><select id="liveOrg" style="max-width:420px;width:100%"><option>Carregando…</option></select></div></section><div class="stats sectiongap"><article class="card stat"><div class="stathead">Clientes cadastrados</div><strong id="liveClientCount">—</strong><small>Registros persistentes</small></article><article class="card stat"><div class="stathead">Propostas</div><strong id="liveProposalCount">—</strong><small>Rascunhos e aprovações</small></article><article class="card stat"><div class="stathead">Aguardando análise</div><strong id="livePendingCount">—</strong><small>Exigem decisão humana</small></article><article class="card stat"><div class="stathead">Limite mensal proposto</div><strong id="liveBudgetTotal" style="font-size:20px">—</strong><small>Não é gasto realizado</small></article></div><div class="gridmain sectiongap"><section class="card panel"><div class="panelhead"><h2>Clientes</h2><span>Banco de dados</span></div><form id="liveClientForm" class="formgrid"><div class="field full"><label for="liveCompany">Nome da empresa</label><input id="liveCompany" name="company_name" maxlength="160" required placeholder="Nome da empresa"></div><div class="field"><label for="liveIndustry">Segmento</label><input id="liveIndustry" name="industry" maxlength="100" placeholder="Ex.: comércio"></div><div class="field"><label for="liveSize">Porte</label><select id="liveSize" name="company_size"><option value="">Não informado</option><option value="mei">MEI</option><option value="micro">Microempresa</option><option value="small">Pequena</option><option value="medium">Média</option><option value="large">Grande</option></select></div><div class="field full"><button class="btn lime" type="submit">Cadastrar cliente</button></div></form><div class="toolbar sectiongap"><input id="liveClientSearch" type="search" placeholder="Buscar empresa ou segmento…" aria-label="Buscar clientes"></div><div id="liveClients" class="sectiongap"><div class="empty">Carregando clientes…</div></div></section><section class="card panel"><div class="panelhead"><h2>Nova proposta</h2><span>Registro interno</span></div><form id="liveProposalForm" class="formgrid"><div class="field full"><label for="liveClientSelect">Cliente</label><select id="liveClientSelect" name="client_id" required><option value="">Cadastre ou carregue um cliente</option></select></div><div class="field full"><label for="liveTitle">Título da proposta</label><input id="liveTitle" name="title" maxlength="180" required placeholder="Ex.: Plano de captação de contatos"></div><div class="field"><label for="livePlatform">Canal</label><select id="livePlatform" name="platform"><option value="meta_ads">Meta Ads</option><option value="google_ads">Google Ads</option><option value="youtube">YouTube</option></select></div><div class="field"><label for="liveObjective">Objetivo</label><select id="liveObjective" name="objective"><option value="leads">Leads</option><option value="sales">Vendas</option><option value="traffic">Tráfego</option><option value="awareness">Reconhecimento</option><option value="engagement">Engajamento</option></select></div><div class="field full"><label for="liveBudget">Limite mensal sugerido (R$)</label><input id="liveBudget" name="proposed_monthly_budget" type="number" min="1" step="0.01" required placeholder="Ex.: 800"></div><div class="field full"><label for="liveRationale">Justificativa (opcional)</label><textarea id="liveRationale" name="rationale" maxlength="2000" placeholder="Contexto e escopo da proposta"></textarea></div><div class="field full"><button class="btn lime" type="submit">Salvar como rascunho</button></div></form><p class="security"><b>Importante:</b> salvar uma proposta não cria anúncios, não conecta contas, não publica campanhas e não realiza pagamentos. Qualquer execução futura exige autorização apropriada e revisão humana.</p></section></div><section class="card panel sectiongap"><div class="panelhead"><h2>Acesso ao portal do cliente</h2><span>Vínculo individual</span></div><p class="security">Um responsável autorizado deve primeiro criar ou convidar a pessoa em Supabase → Authentication → Users. Depois, copie o UUID do usuário e associe-o à empresa. Não use e-mail como identificador e nunca compartilhe senhas ou chaves.</p><form id="portalMembershipForm" class="formgrid"><div class="field"><label for="portalClientSelect">Empresa</label><select id="portalClientSelect" name="client_id" required><option value="">Selecione uma empresa</option></select></div><div class="field"><label for="portalUserId">UUID do usuário autenticado</label><input id="portalUserId" name="user_id" type="text" inputmode="text" autocomplete="off" spellcheck="false" maxlength="36" placeholder="00000000-0000-0000-0000-000000000000" pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89aAbB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}" required></div><div class="field full"><button class="btn lime" id="portalMembershipSubmit" type="submit">Vincular usuário à empresa</button><small class="status">Somente responsáveis com função owner ou manager podem criar vínculos. O banco valida a organização e o usuário autenticado.</small></div></form><div id="portalMembershipNotice" class="notice" role="status" aria-live="polite" hidden></div></section><section class="card panel sectiongap"><div class="panelhead"><h2>Propostas registradas</h2><span>Dados persistentes</span></div><div class="toolbar"><input id="liveProposalSearch" type="search" placeholder="Buscar proposta ou cliente…" aria-label="Buscar propostas"><select id="liveProposalStatus" aria-label="Filtrar propostas por status"><option value="all">Todos os status</option><option value="draft">Rascunho</option><option value="pending_approval">Aguardando aprovação</option><option value="approved">Aprovada</option><option value="rejected">Rejeitada</option><option value="withdrawn">Retirada</option></select></div><div id="liveProposals"><div class="empty">Carregando propostas…</div></div><div id="liveProposalDetail" class="sectiongap" hidden aria-live="polite"></div></section><section class="card panel sectiongap"><div class="panelhead"><h2>Histórico de decisões</h2><span>Auditoria da organização</span></div><div id="liveDecisionHistory"><div class="empty">Carregando histórico…</div></div></section>';
 $("liveRefresh").addEventListener("click",loadData);
 $("liveOrg").addEventListener("change",e=>{orgId=e.target.value;loadData()});
 $("liveClientForm").addEventListener("submit",createClient);
 $("liveProposalForm").addEventListener("submit",createProposal);
 $("portalMembershipForm").addEventListener("submit",createPortalMembership);
 $("liveProposals").addEventListener("click",submitProposalForApproval);
 $("liveClientSearch").addEventListener("input",renderClients);
 $("liveProposalSearch").addEventListener("input",renderProposals);
 $("liveProposalStatus").addEventListener("change",renderProposals);
 loadData();
}
async function loadData(){
 if(busy)return;busy=true;
 try{
  note("Verificando sua sessão e as permissões da organização…");
  const {data:{session},error:sessionError}=await db.auth.getSession();
  if(sessionError||!session){note("Sessão não encontrada. Entre novamente no painel administrativo.",true);return}
  const {data:authData,error:userError}=await db.auth.getUser();
  if(userError||!authData.user||authData.user.id!==session.user.id){note("Não foi possível validar a sessão. Entre novamente.",true);return}
  user=authData.user;
  const {data:rows,error}=await db.from("organization_members").select("organization_id,role").eq("user_id",user.id);
  if(error)throw error;
  memberships=(rows||[]).filter(x=>roles.includes(String(x.role||"").toLowerCase()));
  if(!memberships.length){note("Sua conta não possui uma função administrativa autorizada nesta organização.",true);return}
  const ids=[...new Set(memberships.map(x=>x.organization_id))];
  const {data:orgRows,error:orgError}=await db.from("organizations").select("id,name").in("id",ids);
  if(orgError)throw orgError;
  organizations=orgRows||[];
  if(!orgId||!ids.includes(orgId))orgId=memberships[0].organization_id;
  const org=$("liveOrg");org.innerHTML=organizations.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join("");
  org.value=orgId;
  const role=memberships.find(x=>x.organization_id===orgId)?.role||"equipe";
  $("liveRole").textContent="Acesso: "+role;
  const [clientsResult,proposalsResult,approvalResult,auditResult]=await Promise.all([
   db.from("clients").select("id,company_name,industry,company_size,stage,created_at").eq("organization_id",orgId).order("created_at",{ascending:false}),
   db.from("campaign_proposals").select("id,client_id,title,platform,objective,proposed_monthly_budget,status,rationale,created_at").eq("organization_id",orgId).order("created_at",{ascending:false}),
   db.from("approval_events").select("id,proposal_id,actor_id,decision,note,created_at").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(20),
   db.from("audit_events").select("id,actor_id,event_type,entity_type,entity_id,details,created_at").eq("organization_id",orgId).order("created_at",{ascending:false}).limit(20)
  ]);
  if(clientsResult.error)throw clientsResult.error;
  if(proposalsResult.error)throw proposalsResult.error;
  if(approvalResult.error)throw approvalResult.error;
  if(auditResult.error)throw auditResult.error;
  const clients=clientsResult.data||[],proposals=proposalsResult.data||[];
  renderDecisionHistory(approvalResult.data||[],auditResult.data||[],proposals);
  loadedClients=clients;loadedProposals=proposals;
  $("liveClientCount").textContent=clients.length;
  $("liveProposalCount").textContent=proposals.length;
  $("livePendingCount").textContent=proposals.filter(p=>p.status==="pending_approval").length;
  $("liveBudgetTotal").textContent=money(proposals.filter(p=>p.status!=="rejected"&&p.status!=="withdrawn").reduce((a,p)=>a+Number(p.proposed_monthly_budget||0),0));
  $("liveClientSelect").innerHTML='<option value="">Selecione uma empresa</option>'+clients.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.company_name)+'</option>').join("");
  $("portalClientSelect").innerHTML='<option value="">Selecione uma empresa</option>'+clients.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.company_name)+'</option>').join("");
  const canManagePortal=["owner","manager"].includes(String(role).toLowerCase());
  $("portalMembershipSubmit").disabled=!canManagePortal||clients.length===0;
  if(!canManagePortal){$("portalMembershipNotice").textContent="Sua função não permite criar vínculos. Peça a um owner ou manager.";$("portalMembershipNotice").hidden=false;}
  renderClients();
  renderProposals();
  note("Conexão ativa. Os dados exibidos foram carregados do Supabase.");
 }catch(e){note("Não foi possível carregar os dados: "+(e?.message||"erro inesperado")+". Verifique as permissões e tente atualizar.",true)}
 finally{busy=false}
}
function renderClients(){
 const q=($("liveClientSearch")?.value||"").trim().toLocaleLowerCase("pt-BR");
 const rows=loadedClients.filter(c=>[c.company_name,c.industry,c.stage].some(v=>String(v||"").toLocaleLowerCase("pt-BR").includes(q)));
 $("liveClients").innerHTML=rows.length?tableHtml(["Empresa","Segmento","Porte","Etapa"],rows.map(c=>'<tr><td><b>'+esc(c.company_name)+'</b></td><td>'+esc(c.industry||"—")+'</td><td>'+esc(c.company_size||"—")+'</td><td>'+esc(c.stage||"—")+'</td></tr>').join("")):('<div class="empty">'+(loadedClients.length?"Nenhum cliente corresponde à busca.":"Nenhum cliente cadastrado. Use o formulário acima para adicionar o primeiro.")+'</div>');
}
function renderProposals(){
 const q=($("liveProposalSearch")?.value||"").trim().toLocaleLowerCase("pt-BR");
 const status=$("liveProposalStatus")?.value||"all";
 const rows=loadedProposals.filter(p=>{
  const company=loadedClients.find(c=>c.id===p.client_id)?.company_name||"";
  return (status==="all"||p.status===status)&&[p.title,company,p.platform,p.objective,p.status].some(v=>String(v||"").toLocaleLowerCase("pt-BR").includes(q));
 }).sort((a,b)=>{
  const priority={pending_approval:0,draft:1,approved:2,rejected:3,withdrawn:4};
  return (priority[a.status]??5)-(priority[b.status]??5)||new Date(b.created_at||0)-new Date(a.created_at||0);
 });
 $("liveProposals").innerHTML=rows.length?tableHtml(["Proposta","Cliente","Canal","Objetivo","Limite proposto","Status","Ação"],rows.map(p=>{const c=loadedClients.find(x=>x.id===p.client_id);const action='<button type="button" class="btn light" data-view-proposal="'+esc(p.id)+'">Ver detalhes</button> '+(p.status==="draft"?'<button type="button" class="btn light" data-submit-proposal="'+esc(p.id)+'">Enviar para aprovação</button>':(p.status==="pending_approval"?"Aguardando responsável":""));return '<tr><td><b>'+esc(p.title)+'</b></td><td>'+esc(c?.company_name||"Cliente")+'</td><td>'+esc(String(p.platform||"").replaceAll("_"," "))+'</td><td>'+esc(p.objective)+'</td><td>'+money(p.proposed_monthly_budget)+'</td><td>'+statusTag(p.status)+'</td><td>'+action+'</td></tr>'}).join("")):('<div class="empty">'+(loadedProposals.length?"Nenhuma proposta corresponde aos filtros.":"Nenhuma proposta registrada nesta organização.")+'</div>');
}
async function submitProposalForApproval(e){
 const detailButton=e.target.closest("[data-view-proposal]");
 if(detailButton){showProposalDetails(detailButton.dataset.viewProposal);return}
 const button=e.target.closest("[data-submit-proposal]");
 if(!button||busy)return;
 const proposalId=button.dataset.submitProposal;
 if(!proposalId||!orgId||!user?.id)return;
 busy=true;button.disabled=true;
 try{
  const {data,error}=await db.from("campaign_proposals").update({status:"pending_approval"}).eq("id",proposalId).eq("organization_id",orgId).eq("status","draft").select("id").maybeSingle();
  if(error)throw error;
  if(!data)throw new Error("A proposta mudou ou sua conta não tem permissão para enviá-la.");
  note("Proposta enviada para análise. Nenhuma campanha foi publicada.");
 }catch(err){note("Não foi possível enviar a proposta: "+(err?.message||"erro inesperado"),true)}
 finally{busy=false;await loadData()}
}
function showProposalDetails(proposalId){
 const p=loadedProposals.find(x=>x.id===proposalId);
 const panel=$("liveProposalDetail");
 if(!panel||!p)return;
 const client=loadedClients.find(x=>x.id===p.client_id);
 const created=p.created_at?new Date(p.created_at).toLocaleString("pt-BR"):"—";
 const platform=String(p.platform||"").replaceAll("_"," ");
 const objective=String(p.objective||"").replaceAll("_"," ");
 panel.hidden=false;
 panel.innerHTML='<div class="panelhead"><h2>Detalhes da proposta</h2><button type="button" class="btn light" id="closeProposalDetail">Fechar</button></div><div class="formgrid"><div class="field"><label>Proposta</label><p><b>'+esc(p.title)+'</b></p></div><div class="field"><label>Cliente</label><p>'+esc(client?.company_name||"Cliente não encontrado")+'</p></div><div class="field"><label>Canal</label><p>'+esc(platform)+'</p></div><div class="field"><label>Objetivo</label><p>'+esc(objective)+'</p></div><div class="field"><label>Limite mensal sugerido</label><p><b>'+money(p.proposed_monthly_budget)+'</b></p></div><div class="field"><label>Situação</label><p>'+statusTag(p.status)+'</p></div><div class="field full"><label>Justificativa e escopo</label><p>'+esc(p.rationale||"Nenhuma justificativa informada.")+'</p></div><div class="field full"><label>Criada em</label><p>'+esc(created)+'</p></div></div><p class="security"><b>Registro informativo:</b> esta proposta não representa uma campanha ativa, não publica anúncios e não gera gastos.</p>';
 $("closeProposalDetail").addEventListener("click",()=>{panel.hidden=true;panel.innerHTML=""});
 panel.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function renderDecisionHistory(approvals,audits,proposals){
 const names=new Map(proposals.map(p=>[p.id,p.title]));
 const rows=[
  ...approvals.map(x=>({at:x.created_at,type:x.decision==="approved"?"Proposta aprovada":"Proposta rejeitada",title:names.get(x.proposal_id)||"Proposta",note:x.note||""})),
  ...audits.map(x=>({at:x.created_at,type:String(x.event_type||"Evento").replaceAll("_"," "),title:x.entity_type||"Registro",note:x.details&&typeof x.details==="object"?JSON.stringify(x.details):String(x.details||"")}))
 ].sort((a,b)=>new Date(b.at)-new Date(a.at)).slice(0,25);
 $("liveDecisionHistory").innerHTML=rows.length?tableHtml(["Data","Evento","Registro","Detalhes"],rows.map(x=>'<tr><td>'+esc(x.at?new Date(x.at).toLocaleString("pt-BR"):"—")+'</td><td>'+esc(x.type)+'</td><td>'+esc(x.title)+'</td><td>'+esc(x.note||"—")+'</td></tr>').join("")):'<div class="empty">Ainda não há decisões ou eventos de auditoria registrados.</div>';
}
function tableHtml(headers,rows){return '<div class="tablewrap"><table class="table"><thead><tr>'+headers.map(x=>"<th>"+x+"</th>").join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div>'}
function statusTag(s){const labels={draft:"Rascunho",pending_approval:"Aguardando aprovação",approved:"Aprovada",rejected:"Rejeitada",withdrawn:"Retirada"};const cls=s==="approved"?"ok":s==="pending_approval"?"pending":s==="rejected"?"off":"";return '<span class="tag '+cls+'">'+(labels[s]||esc(s))+'</span>'}
async function createClient(e){
 e.preventDefault();if(busy)return;const f=e.currentTarget;const data=Object.fromEntries(new FormData(f));
 if(!data.company_name.trim()){note("Informe o nome da empresa.",true);return}
 busy=true;const button=f.querySelector('button[type="submit"]');button.disabled=true;
 try{const {error}=await db.from("clients").insert({organization_id:orgId,company_name:data.company_name.trim(),industry:data.industry.trim()||null,company_size:data.company_size||null,created_by:user.id});if(error)throw error;f.reset();note("Cliente cadastrado no Supabase.");}
 catch(err){note("Não foi possível cadastrar o cliente: "+(err?.message||"erro inesperado"),true)}
 finally{busy=false;button.disabled=false;await loadData()}
}
async function createPortalMembership(e){
 e.preventDefault();if(busy)return;
 const f=e.currentTarget;const d=Object.fromEntries(new FormData(f));
 const uuid=String(d.user_id||"").trim();
 const validUuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
 const role=memberships.find(x=>x.organization_id===orgId)?.role;
 const status=$("portalMembershipNotice");
 status.hidden=true;status.textContent="";
 if(!["owner","manager"].includes(String(role||"").toLowerCase())){status.textContent="Somente owner ou manager pode criar vínculos.";status.hidden=false;return}
 if(!d.client_id||!validUuid){status.textContent="Selecione uma empresa e informe um UUID válido do usuário autenticado.";status.hidden=false;return}
 busy=true;const button=$("portalMembershipSubmit");button.disabled=true;
 try{
  const {error}=await db.from("client_portal_memberships").insert({organization_id:orgId,client_id:d.client_id,user_id:uuid,created_by:user.id});
  if(error)throw error;
  f.reset();status.textContent="Usuário vinculado à empresa. O acesso fica limitado às informações autorizadas pelas políticas do banco.";status.hidden=false;
 }catch(err){
  status.textContent=err?.code==="23505"?"Esse usuário já possui vínculo com essa empresa.":"Não foi possível criar o vínculo. Confirme o UUID, a empresa e as permissões do responsável.";
  status.hidden=false;
 }finally{busy=false;button.disabled=false;await loadData()}
}
async function createProposal(e){
 e.preventDefault();if(busy)return;const f=e.currentTarget;const d=Object.fromEntries(new FormData(f));
 const budget=Number(d.proposed_monthly_budget);
 if(!d.client_id||!d.title.trim()||!Number.isFinite(budget)||budget<=0){note("Preencha cliente, título e um limite mensal válido.",true);return}
 busy=true;const button=f.querySelector('button[type="submit"]');button.disabled=true;
 try{const {error}=await db.from("campaign_proposals").insert({organization_id:orgId,client_id:d.client_id,title:d.title.trim(),platform:d.platform,objective:d.objective,proposed_monthly_budget:budget,status:"draft",rationale:d.rationale.trim()||null,created_by:user.id});if(error)throw error;f.reset();note("Proposta salva como rascunho no Supabase. Nenhuma campanha foi publicada.");}
 catch(err){note("Não foi possível salvar a proposta: "+(err?.message||"erro inesperado"),true)}
 finally{busy=false;button.disabled=false;await loadData()}
}
pageShell();
})();