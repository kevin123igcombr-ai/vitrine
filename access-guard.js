(()=>{"use strict";
const SUPABASE_URL="https://jeqiadabjefnnvckxpjp.supabase.co";
const SUPABASE_KEY="sb_publishable_gGXsGMMAQ5Vltu2Jkm0kSA_mW4fxlew";
const allowedRoles=["owner","manager","analyst"];
const style=document.createElement("style");
style.textContent="#vtAccessGate{position:fixed;inset:0;z-index:2147483000;background:#f4f5ef;color:#191a17;display:grid;place-items:center;padding:20px;font:14px/1.5 Arial,sans-serif}#vtAccessGate *{box-sizing:border-box}#vtAccessGate .box{width:min(440px,100%);background:#fff;border:1px solid #e4e6dc;border-radius:18px;padding:28px;box-shadow:0 20px 60px #17181518}#vtAccessGate h1{font-size:25px;margin:8px 0}#vtAccessGate p{color:#6f7268;font-size:13px}#vtAccessGate label{display:block;font-weight:700;font-size:12px;margin:14px 0 6px}#vtAccessGate input{width:100%;height:44px;border:1px solid #dfe1d8;border-radius:8px;padding:0 12px;font-size:14px}#vtAccessGate button{border:0;border-radius:8px;background:#171815;color:white;padding:12px 16px;font-weight:700;cursor:pointer;margin-top:16px}#vtAccessGate button:disabled{opacity:.55}#vtAccessGate .status{padding:10px 12px;border-radius:8px;background:#f2f5e9;color:#4d5f2f;min-height:38px;margin-top:12px;font-size:12px}#vtAccessGate .status.error{background:#fff0ee;color:#9d4037}#vtAccessGate .brand{font-weight:900;letter-spacing:.16em;font-size:19px}#vtAccessGate .brand span{color:#86a63d}#vtAccessGate .hidden{display:none!important}#vtAccessGate.hidden{display:none!important}";
style.textContent+="#vtStaffLogout{position:fixed;right:18px;bottom:18px;z-index:2147482999;background:#171815;color:#d9fa72;border:0;border-radius:9px;padding:11px 15px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px #0002}#vtStaffLogout.hidden{display:none!important}";
document.head.appendChild(style);
const gate=document.createElement("section");gate.id="vtAccessGate";gate.innerHTML='<div class="box"><div class="brand">VITRINE<span>.</span></div><h1>Acesso da equipe</h1><p>Entre com uma conta autorizada pela organização. Clientes devem usar exclusivamente o Portal do Cliente.</p><form id="vtAccessForm"><label for="vtAccessEmail">E-mail</label><input id="vtAccessEmail" type="email" autocomplete="username" required><label for="vtAccessPassword">Senha</label><input id="vtAccessPassword" type="password" autocomplete="current-password" required><button id="vtAccessSubmit" type="submit">Entrar no painel</button></form><div id="vtAccessStatus" class="status" role="status" aria-live="polite">Verificando autorização…</div><button id="vtAccessLogout" class="hidden" type="button">Sair</button></div>';
document.body.appendChild(gate);
const logoutButton=document.createElement("button");logoutButton.id="vtStaffLogout";logoutButton.className="hidden";logoutButton.type="button";logoutButton.textContent="Sair do painel";document.body.appendChild(logoutButton);
const $=id=>document.getElementById(id);
let sb=null,authVersion=0,loginInProgress=false;
function withTimeout(promise,label){return Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error(label+" demorou mais de 15 segundos.")),15000))])}
function status(msg,error=false){$("vtAccessStatus").textContent=msg;$("vtAccessStatus").classList.toggle("error",error)}
function showGate(){gate.classList.remove("hidden");gate.style.removeProperty("display");gate.style.removeProperty("visibility");document.body.style.overflow="hidden";}
function hideGate(){gate.classList.add("hidden");gate.style.setProperty("display","none","important");gate.style.setProperty("visibility","hidden","important");}
async function authorize(session){
 const version=++authVersion;
 try{
  if(!session||!session.user||!session.user.id){showGate();$("vtAccessForm").classList.remove("hidden");$("vtStaffLogout").classList.add("hidden");status("Sessão não encontrada. Entre novamente.",true);return false}
  status("Conta confirmada. Consultando suas permissões…");
  const {data:members,error}=await withTimeout(sb.from("organization_members").select("organization_id,role").eq("user_id",session.user.id),"A consulta das permissões");
  if(version!==authVersion)return false;
  if(error){showGate();$("vtAccessForm").classList.remove("hidden");$("vtStaffLogout").classList.add("hidden");status("Erro ao consultar permissões: "+(error.message||"erro de consulta"),true);return false}
  const permitted=(members||[]).some(m=>allowedRoles.includes(String(m.role||"").trim().toLowerCase()));
  if(!permitted){showGate();$("vtAccessForm").classList.remove("hidden");$("vtStaffLogout").classList.add("hidden");status("Conta autenticada, mas nenhuma permissão de equipe autorizada foi encontrada. Peça ao responsável para revisar o vínculo da conta.",true);return false}
  status("Permissão confirmada. Abrindo painel…");
  hideGate();$("vtStaffLogout").classList.remove("hidden");document.body.style.overflow="";
  return true;
 }catch(e){showGate();$("vtAccessForm").classList.remove("hidden");$("vtStaffLogout").classList.add("hidden");status(e&&e.message?e.message:"Falha ao consultar as permissões.",true);return false}
}
async function start(){
 if(!window.supabase){status("O serviço de autenticação não carregou. Atualize a página.",true);$("vtAccessSubmit").disabled=true;return}
 sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 $("vtAccessForm").addEventListener("submit",async e=>{e.preventDefault();if(loginInProgress)return;loginInProgress=true;$("vtAccessSubmit").disabled=true;status("Validando conta e permissões…");try{const {data,error}=await withTimeout(sb.auth.signInWithPassword({email:$("vtAccessEmail").value.trim(),password:$("vtAccessPassword").value}),"O login");if(error){status("Não foi possível entrar. Confira as credenciais e tente novamente.",true);return}await authorize(data.session)}catch(err){status(err&&err.message?err.message:"Falha inesperada no login. Tente novamente.",true)}finally{loginInProgress=false;$("vtAccessSubmit").disabled=false}});
 logoutButton.addEventListener("click",()=>sb.auth.signOut());
 sb.auth.onAuthStateChange((event,session)=>{
  if(event==="SIGNED_OUT"){authVersion++;showGate();$("vtAccessForm").classList.remove("hidden");$("vtStaffLogout").classList.add("hidden");status("Sessão encerrada. Entre com sua conta de equipe.");}
 });
 const {data:{session},error}=await sb.auth.getSession();
 if(error){if(!loginInProgress)status("Não foi possível verificar a sessão. Entre novamente.",true)}else if(session){if(!loginInProgress)await authorize(session)}else if(!loginInProgress){status("Entre com sua conta de equipe.")}
}
start();
})();