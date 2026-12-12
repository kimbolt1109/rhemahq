(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))s(r);new MutationObserver(r=>{for(const i of r)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function n(r){const i={};return r.integrity&&(i.integrity=r.integrity),r.referrerPolicy&&(i.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?i.credentials="include":r.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(r){if(r.ep)return;r.ep=!0;const i=n(r);fetch(r.href,i)}})();const Oe=/[A-Za-z0-9À-ÿ_]+/g,Ne=/[^\sA-Za-z0-9À-ÿ_]/g;function H(e){if(!e)return{chars:0,words:0,punctuation:0,lines:0,tokens:0};const t=e.length,n=e.match(Oe)?.length??0,s=e.match(Ne)?.length??0,r=e.split(`
`).length,i=t/4,a=n+s*.75+Math.max(0,r-1)*.5,c=Math.max(0,Math.ceil((i+a)/2));return{chars:t,words:n,punctuation:s,lines:r,tokens:c}}function je(e){return H(e).tokens}let Z=0;function L(e="id"){Z=(Z+1)%65535;const t=Math.random().toString(36).slice(2,8);return`${e}_${Date.now().toString(36)}${Z.toString(36)}${t}`}const De={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function u(e){return e.replace(/[&<>"']/g,t=>De[t])}function Fe(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function Ge(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function Be(e){return Ge(Fe(e))}function Ue(e){const t=new Date(e),n=s=>String(s).padStart(2,"0");return`${t.getFullYear()}-${n(t.getMonth()+1)}-${n(t.getDate())} ${n(t.getHours())}:${n(t.getMinutes())}`}function z(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").replace(/^(\d)/,"_$1")||"prompt"}function Ke(e){return z(e).replace(/_([a-z0-9])/g,(n,s)=>s.toUpperCase())}function Ve(e){const t=Ke(e);return/^[a-z_$]/.test(t)?t:`prompt${t.charAt(0).toUpperCase()}${t.slice(1)}`}function ze(e,t,n){const s=new Blob([t],{type:`${n};charset=utf-8`}),r=URL.createObjectURL(s),i=document.createElement("a");i.href=r,i.download=e,document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(r),2e3)}async function Xe(e){try{if(navigator.clipboard&&window.isSecureContext)return await navigator.clipboard.writeText(e),!0}catch{}try{const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.appendChild(t),t.select();const n=document.execCommand("copy");return t.remove(),n}catch{return!1}}function Je(e){return new Promise(t=>setTimeout(t,e))}function He(e,t){return t<=0?0:Math.round(e/t*100)}const qe=6e6;function le(e){return e?e.match(/\s+|[^\s]+/g)??[]:[]}function We(e,t){const n=e.length,s=t.length,r=s+1,i=new Uint32Array((n+1)*r);for(let p=n-1;p>=0;p--)for(let m=s-1;m>=0;m--)e[p]===t[m]?i[p*r+m]=i[(p+1)*r+(m+1)]+1:i[p*r+m]=Math.max(i[(p+1)*r+m],i[p*r+(m+1)]);const a=[],c=(p,m)=>{const f=a[a.length-1];f&&f.type===p?f.text+=m:a.push({type:p,text:m})};let l=0,d=0;for(;l<n&&d<s;)e[l]===t[d]?(c("equal",e[l]),l++,d++):i[(l+1)*r+d]>=i[l*r+(d+1)]?(c("del",e[l]),l++):(c("add",t[d]),d++);for(;l<n;)c("del",e[l++]);for(;d<s;)c("add",t[d++]);return a}function Ye(e,t){const n=[];return e===t?[{type:"equal",text:e}]:(e&&n.push({type:"del",text:e}),t&&n.push({type:"add",text:t}),n)}function be(e,t){if(e===t)return e?[{type:"equal",text:e}]:[];const n=le(e),s=le(t);return n.length*s.length>qe?Ye(e,t):We(n,s)}function ye(e){let t=0,n=0,s=0;for(const a of e){const c=a.text.split(/\s+/).filter(Boolean).length;a.type==="add"?t+=c:a.type==="del"?n+=c:s+=c}const r=s+n,i=r+t===0?100:Math.round(s/(r+t)*100);return{added:t,removed:n,unchanged:s,similarity:i}}function xe(e){return e.map(t=>{const n=u(t.text);return t.type==="add"?`<span class="diff-add">${n}</span>`:t.type==="del"?`<span class="diff-del">${n}</span>`:n}).join("")}const Ze=[{id:"openai-gpt-5",label:"GPT-5",provider:"openai",providerLabel:"OpenAI",tier:"flagship",input:1.25,output:10,chatModel:"gpt-5"},{id:"openai-gpt-5-mini",label:"GPT-5 mini",provider:"openai",providerLabel:"OpenAI",tier:"mini",input:.25,output:2,chatModel:"gpt-5-mini"},{id:"openai-gpt-4.1",label:"GPT-4.1",provider:"openai",providerLabel:"OpenAI",tier:"flagship",input:2,output:8,chatModel:"gpt-4.1"},{id:"openai-gpt-4.1-mini",label:"GPT-4.1 mini",provider:"openai",providerLabel:"OpenAI",tier:"mini",input:.4,output:1.6,chatModel:"gpt-4.1-mini"},{id:"openai-gpt-4o",label:"GPT-4o",provider:"openai",providerLabel:"OpenAI",tier:"flagship",input:2.5,output:10,chatModel:"gpt-4o"},{id:"openai-gpt-4o-mini",label:"GPT-4o mini",provider:"openai",providerLabel:"OpenAI",tier:"mini",input:.15,output:.6,chatModel:"gpt-4o-mini"},{id:"anthropic-opus-4",label:"Claude Opus 4",provider:"anthropic",providerLabel:"Anthropic",tier:"flagship",input:15,output:75,chatModel:"claude-opus-4-20250514"},{id:"anthropic-sonnet-4",label:"Claude Sonnet 4",provider:"anthropic",providerLabel:"Anthropic",tier:"flagship",input:3,output:15,chatModel:"claude-sonnet-4-20250514"},{id:"anthropic-haiku-3.5",label:"Claude Haiku 3.5",provider:"anthropic",providerLabel:"Anthropic",tier:"mini",input:.8,output:4,chatModel:"claude-3-5-haiku-latest"},{id:"google-gemini-2.5-pro",label:"Gemini 2.5 Pro",provider:"gemini",providerLabel:"Google",tier:"flagship",input:1.25,output:10,chatModel:"gemini-2.5-pro"},{id:"google-gemini-2.5-flash",label:"Gemini 2.5 Flash",provider:"gemini",providerLabel:"Google",tier:"mini",input:.3,output:2.5,chatModel:"gemini-2.5-flash"},{id:"google-gemini-2.5-flash-lite",label:"Gemini 2.5 Flash-Lite",provider:"gemini",providerLabel:"Google",tier:"mini",input:.1,output:.4,chatModel:"gemini-2.5-flash-lite"}];function we(e,t,n){const s=Math.max(0,t)/1e6*e.input,r=Math.max(0,n)/1e6*e.output;return s+r}function ce(e,t,n,s){return we(e,t,n)*Math.max(0,s)}function Qe(e,t){return Ze.map(n=>({model:n,perCall:we(n,e,t),per1k:ce(n,e,t,1e3),per100k:ce(n,e,t,1e5)}))}function et(e){return Number.isFinite(e)?e!==0&&e<.01?`$${e.toFixed(4)}`:`$${e.toFixed(2)}`:"—"}function tt(e){if(!Number.isFinite(e))return"—";const t=e>=100||e>=1?2:4;return`$${e.toLocaleString("en-US",{minimumFractionDigits:t,maximumFractionDigits:t})}`}function nt(e){switch(e.type){case"json":return"Must be valid JSON";case"json-keys":return`JSON must contain keys: ${(e.keys??[]).join(", ")}`;case"not-regex":return`Must NOT match regex: ${e.pattern??""}`;case"word-count":return`Word count between ${e.min??0} and ${e.max??Number.MAX_SAFE_INTEGER}`;default:return"Unknown assertion"}}function st(e){const t=e.match(/```(?:json)?\s*([\s\S]*?)```/i);if(t)return t[1].trim();const n=e.search(/[[{]/);return n===-1?e.trim():e.slice(n).trim()}function de(e){const t=st(e);try{return{ok:!0,value:JSON.parse(t)}}catch(n){return{ok:!1,error:n instanceof Error?n.message:String(n)}}}function rt(e,t){let n=e;for(const s of t.split(".")){if(n===null||typeof n!="object")return;n=n[s]}return n}function ot(e){const t=(e??"").trim();if(!t)return{ok:!1,error:"Empty regex"};const n=t.match(/^\/(.+)\/([gimsuy]*)$/);try{return n?{ok:!0,regex:new RegExp(n[1],n[2].replace("g",""))}:{ok:!0,regex:new RegExp(t,"i")}}catch(s){return{ok:!1,error:s instanceof Error?s.message:"Invalid regex"}}}function it(e){const t=e.trim();return t?t.split(/\s+/).length:0}function $(e,t,n){return{assertionId:e.id,label:nt(e),pass:t,detail:n}}function at(e,t){switch(e.type){case"json":{const n=de(t??"");return n.ok?$(e,!0,"Parsed JSON successfully"):$(e,!1,`Invalid JSON: ${n.error}`)}case"json-keys":{const n=e.keys??[];if(n.length===0)return $(e,!1,"No keys configured");const s=de(t??"");if(!s.ok)return $(e,!1,`Output is not valid JSON: ${s.error}`);const r=n.filter(i=>rt(s.value,i)===void 0);return r.length===0?$(e,!0,`All keys present: ${n.join(", ")}`):$(e,!1,`Missing key(s): ${r.join(", ")}`)}case"not-regex":{const n=ot(e.pattern??"");if(!n.ok)return $(e,!1,`Bad regex — ${n.error}`);const s=n.regex.exec(t??"");return s?$(e,!1,`Matched forbidden pattern: "${s[0]}"`):$(e,!0,"No forbidden pattern found")}case"word-count":{const n=e.min??0,s=e.max??Number.MAX_SAFE_INTEGER,r=it(t??"");return r<n?$(e,!1,`${r} words is below minimum ${n}`):r>s?$(e,!1,`${r} words exceeds maximum ${s}`):$(e,!0,`${r} words within [${n}, ${s}]`)}default:return $(e,!1,`Unsupported assertion type: ${String(e.type)}`)}}function T(e,t={}){const n={id:`${e}_${Math.random().toString(36).slice(2,9)}`,type:e};switch(e){case"json":return n;case"json-keys":return{...n,keys:t.keys?.length?t.keys:["answer"]};case"not-regex":return{...n,pattern:t.pattern??"/sorry|as an AI|cannot/i"};case"word-count":return{...n,min:t.min??5,max:t.max??120};default:return n}}const te=/\{\{\s*([A-Za-z_][A-Za-z0-9_.-]*)\s*\}\}/g;function q(e){const t=new Set,n=[];if(!e)return n;for(const s of e.matchAll(te)){const r=s[1];t.has(r)||(t.add(r),n.push(r))}return n}function $e(e,t={}){const n=new Set;return{output:e.replace(te,(r,i)=>{const a=t[i];return a==null?(n.add(i),""):String(a)}),missing:[...n]}}function lt(e,t={}){const n=new Set;return{output:e.replace(te,(r,i)=>{const a=t[i];return a==null||a===""?(n.add(i),`‹${i}›`):String(a)}),missing:[...n]}}const ue=["triage","the","incoming","customer","request","into","structured","labels","then","draft","a","concise","actionable","reply","that","matches","our","support","tone","and","escalation","policy","for","each","priority","level","include","confidence","scores","and","categorize","issues","by","product","area","so","on-call","engineers","can","scan","them","quickly","always","answer","in","valid","JSON","when","asked","and","never","apologize","unnecessarily","keep","responses","under","five","sentences","unless","the","user","provides","long","context","json","to","consider","carefully"];function ct(e){const t=e.match(/\bkeys\b\s*[:=]?\s*\[?([^\]\n}]+)\]?/i);if(!t)return null;const n=t[1].split(/[,\s]+/).map(s=>s.replace(/["']/g,"").replace(/[.:]+$/,"").trim()).filter(s=>/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(s));return n.length?n.slice(0,12):null}function dt(e,t){const n=e.toLowerCase();if(/(count|number|score|confidence|total|latency|tokens|ms$)/.test(n))return Math.round(t()*1e3)/10;if(/(valid|ok|success|passed|complete)/.test(n))return!0;if(/(status|state|category|priority|sentiment|severity)/.test(n)){const s=["open","pending","resolved","urgent"];return s[Math.floor(t()*s.length)]}return/(url|link)/.test(n)?"https://example.test/item/42":/(error|reason|summary|answer|explanation|message|text|recommendation)/.test(n)?"Deterministic mock completion generated by PromptVault Git.":/(labels?|tags)/.test(n)?["billing","authentication"]:`mock:${e}`}function ut(e){const t=14+Math.floor(e()*40),n=[];for(let r=0;r<t;r++)n.push(ue[Math.floor(e()*ue.length)]);const s=n.join(" ");return s.charAt(0).toUpperCase()+s.slice(1)+"."}function pt(e,t){const n=Be(t),s=120+Math.floor(n()*480),r=e.prompt??"",i=/\bjson\b/i.test(r);let a;if(i){const c=ct(r)??["answer"],l={};for(const p of c)l[p]=dt(p,n);c.length>1&&n()<.15&&delete l[c[c.length-1]];const d=JSON.stringify(l,null,2);if(n()<.08){const p=d.lastIndexOf("}");a=`${d.slice(0,p)},
}`}else a=d}else{const c=ut(n);a=n()<.1?`Sorry, as an AI language model I cannot help with that. ${c}`:c}return{output:a,latencyMs:s,simulated:!0,model:"mock-deterministic-v1"}}function ne(e,t){const n=t.apiKeys[e]?.trim();if(!n){const s=e==="openai"?"OpenAI":e==="anthropic"?"Anthropic":"Google Gemini";throw new Error(`No ${s} API key configured. Open Provider settings to add one (stored locally only).`)}return n}async function se(e){let t="";try{const n=await e.text();try{const s=JSON.parse(n);t=s.error?.message??s.message??n}catch{t=n}}catch{t=e.statusText}return t=t.slice(0,400),`${e.status} ${e.statusText}${t?` — ${t}`:""}`}async function mt(e,t){const n=ne("openai",t),s=t.models.openai||"gpt-4o",r=[];e.system?.trim()&&r.push({role:"system",content:e.system}),r.push({role:"user",content:e.prompt});const i=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${n}`},body:JSON.stringify({model:s,messages:r})});if(!i.ok)throw new Error(`OpenAI request failed: ${await se(i)}`);const c=(await i.json()).choices?.[0]?.message?.content;if(typeof c!="string")throw new Error("OpenAI returned an empty response.");return c}async function ft(e,t){const n=ne("anthropic",t),s=t.models.anthropic||"claude-3-5-haiku-latest",r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":n,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:s,max_tokens:1024,...e.system?.trim()?{system:e.system}:{},messages:[{role:"user",content:e.prompt}]})});if(!r.ok)throw new Error(`Anthropic request failed: ${await se(r)}`);const a=((await r.json()).content??[]).filter(c=>c.type==="text").map(c=>c.text??"").join("");if(!a)throw new Error("Anthropic returned an empty response.");return a}async function vt(e,t){const n=ne("gemini",t),s=t.models.gemini||"gemini-2.5-flash",r=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(s)}:generateContent?key=${encodeURIComponent(n)}`,i=await fetch(r,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{role:"user",parts:[{text:e.prompt}]}],...e.system?.trim()?{systemInstruction:{parts:[{text:e.system}]}}:{},generationConfig:{maxOutputTokens:1024}})});if(!i.ok)throw new Error(`Gemini request failed: ${await se(i)}`);const c=((await i.json()).candidates?.[0]?.content?.parts??[]).map(l=>l.text??"").join("");if(!c)throw new Error("Gemini returned an empty response.");return c}async function gt(e,t,n){const s=performance.now();if(t.provider==="mock"){const i=pt(e,n.seed),a=n.delayMs!==void 0?n.delayMs:t.simulateLatency?i.latencyMs:0;return a>0&&await Je(a),{...i,latencyMs:Math.round(performance.now()-s)}}return{output:t.provider==="openai"?await mt(e,t):t.provider==="anthropic"?await ft(e,t):await vt(e,t),latencyMs:Math.round(performance.now()-s),simulated:!1,model:t.models[t.provider]}}function pe(e,t,n,s){const i=(e.assertions??[]).map(l=>{const d=at(l,t);return s?{...d,detail:`Provider error — ${s}`}:d}),a=i.filter(l=>l.pass).length,c=i.length===0?!0:a===i.length;return{caseId:e.id,caseName:e.name,output:t,latencyMs:n,error:s,results:i,pass:c}}async function ht(e){const{repoId:t,commits:n,cases:s,settings:r,delayMs:i,onProgress:a}=e,c=n.length*s.length;let l=0;const d={};for(const p of n){const m=Date.now(),f=[];for(const w of s){const{output:C}=$e(p.content,w.values??{}),S=`${t}:${p.id}:${w.id}`;let P;try{const E=await gt({prompt:C},r,i!==void 0?{seed:S,delayMs:i}:{seed:S});P=pe(w,E.output,E.latencyMs)}catch(E){const Y=E instanceof Error?E.message:String(E);P=pe(w,"",0,Y)}f.push(P),l++,a?.(l,c)}const g=f.reduce((w,C)=>w+C.results.length,0),x=f.reduce((w,C)=>w+C.results.filter(S=>S.pass).length,0);d[p.id]={commitId:p.id,version:p.version,provider:r.provider,startedAt:m,durationMs:Date.now()-m,rows:f,passed:x,total:g,score:He(x,g)}}return d}function bt(e,t){const n=t.passed-e.passed,s=t.score-e.score,r=n>0?"right":n<0?"left":"tie";return{left:e,right:t,deltaAssertions:n,deltaScore:s,winner:r}}const ke="Generated by PromptVault Git — do not edit by hand.";function yt(e){return e.replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${")}function xt(e){return e.replace(/\\/g,"\\\\").replace(/"""/g,'\\"""')}function Ae(e,t){return e==="typescript"?`${z(t)}_prompts.ts`:`${z(t)}_prompts.py`}function wt(e){const t=`${kt(e.promptName)}PromptVariables`,n=e.variables.length?e.variables.map(r=>`  /** {{${r}}} */
  ${r}: string;`).join(`
`):`  /** This prompt takes no variables. */
  readonly _?: never;`,s=e.variables.length?`export const PROMPT_VARIABLES = [
${e.variables.map(r=>`  "${r}",`).join(`
`)}
] as const;`:"export const PROMPT_VARIABLES = [] as const;";return[`// ${ke}`,`// Prompt: ${e.promptName}`,`// Commit: v${e.version}${e.commitMessage?` — "${e.commitMessage}"`:""}`,`// Exported: ${new Date(e.exportedAt??Date.now()).toISOString()}`,"",`export type ${t} = {`,n,"};","","export type PromptVariable = (typeof PROMPT_VARIABLES)[number];","",`export const PROMPT_VERSION = ${e.version} as const;`,s,"",`export const systemPrompt = \`${yt(e.content)}\`;`,"","const SLOT_RE = /\\{\\{\\s*([A-Za-z_][A-Za-z0-9_.\\-]*)\\s*\\}\\}/g;","",`export function renderPrompt(variables: Partial<${t}> = {}): string {`,"  return systemPrompt.replace(SLOT_RE, (_match, key: string) => {","    const value = (variables as Record<string, string | undefined>)[key];",'    return value === undefined || value === null ? "" : String(value);',"  });","}"].join(`
`)}function $t(e){const t=At(e.promptName),n=e.variables.length?`(${e.variables.map(i=>"'"+i+"'").join(", ")}${e.variables.length===1?",":""})`:"()",s=e.variables.length?e.variables.join(", "):"none",r=e.commitMessage?` — "${e.commitMessage}"`:"";return[`"${ke}"`,"",`Prompt: ${e.promptName}`,`Commit: v${e.version}${r}`,`Exported: ${new Date(e.exportedAt??Date.now()).toISOString()}`,`Variables: ${s}`,"","from __future__ import annotations","","import re","from typing import Mapping, Optional","",`PROMPT_VERSION = ${e.version}`,`PROMPT_VARIABLES = ${n}`,"",`SYSTEM_PROMPT = """${xt(e.content)}"""`,"",'_VARIABLE_RE = re.compile(r"\\{\\{\\s*([A-Za-z_][A-Za-z0-9_.\\-]*)\\s*\\}\\}")',"",`def ${t}(variables: Optional[Mapping[str, str]] = None) -> str:`,'    """Interpolate {{variable}} slots. Missing values resolve to empty string."""',"    values = dict(variables or {})","",'    def _replace(match: "re.Match[str]") -> str:',"        value = values.get(match.group(1))",'        return "" if value is None else str(value)',"","    return _VARIABLE_RE.sub(_replace, SYSTEM_PROMPT)","",`def build_${t.replace(/_prompt$/,"")}_request(variables: Optional[Mapping[str, str]], user_message: str) -> "dict":`,'    """Build an OpenAI-compatible chat request body for this prompt."""',"    return {",'        "model": "gpt-4o",','        "messages": [',`            {"role": "system", "content": ${t}(variables)},`,'            {"role": "user", "content": user_message},',"        ],","    }"].join(`
`)}function kt(e){const t=Ve(e);return t.charAt(0).toUpperCase()+t.slice(1)}function At(e){return z(e)}const Et="MCowBQYDK2VwAyEALtkAkDiYCS2M7SA1OflwcifpDgMoCTH8Pa2zgrKM0Jg",_t="=";function Ee(e){return new TextEncoder().encode(e)}function Lt(e){return new TextDecoder().decode(e)}function Ct(e){let t="";for(let s=0;s<e.length;s++)t+=String.fromCharCode(e[s]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function X(e){const t=e.trim().replace(/-/g,"+").replace(/_/g,"/");if(!/^[A-Za-z0-9+/]*={0,2}$/.test(t)||t.length===0)throw new Error("Invalid base64url input");const n=(4-t.length%4)%4,s=t+_t.repeat(n),r=atob(s),i=new Uint8Array(r.length);for(let l=0;l<r.length;l++)i[l]=r.charCodeAt(l);const a=Ct(i),c=e.trim().replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");if(a!==c)throw new Error("Non-canonical base64url input");return i}function St(e){const t=e.trim().toLowerCase();if(!/^[0-9a-f]+$/.test(t)||t.length%2!==0)throw new Error("Invalid hex input");const n=new Uint8Array(t.length/2);for(let s=0;s<n.length;s++)n[s]=Number.parseInt(t.slice(s*2,s*2+2),16);return n}const _e="ENT1",I=new Uint8Array([48,42,48,5,6,3,43,101,112,3,33,0]);function Q(e){const t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function Pt(e){let t;if(e instanceof Uint8Array)t=e;else{const n=e.trim();if(!n)throw new Error("Empty public key");if(n.includes("BEGIN PUBLIC KEY")){const s=n.replace(/-----BEGIN PUBLIC KEY-----/g,"").replace(/-----END PUBLIC KEY-----/g,"").replace(/\s+/g,"");t=X(s.replace(/\+/g,"-").replace(/\//g,"_"))}else/^[0-9a-fA-F]{64}$/.test(n)||/^[0-9a-fA-F]{88}$/.test(n)?t=St(n):t=X(n)}if(t.length===32){const n=new Uint8Array(I.length+32);return n.set(I,0),n.set(t,I.length),{spkiBytes:n,raw32Bytes:t}}if(t.length===I.length+32&&I.every((n,s)=>t[s]===n))return{spkiBytes:t,raw32Bytes:t.slice(I.length)};throw new Error(`Unsupported Ed25519 public key length: ${t.length}`)}function It(e){if(!e||typeof e!="object"||Array.isArray(e))return!1;const t=e;return!(t.v!==1||typeof t.jti!="string"||t.jti.trim().length===0||typeof t.product_id!="string"||t.product_id.trim().length===0||t.plan!=="pro_monthly"&&t.plan!=="pro_annual"&&t.plan!=="pro_lifetime"||typeof t.issued_at!="number"||!Number.isFinite(t.issued_at)||t.expires_at!==null&&(typeof t.expires_at!="number"||!Number.isFinite(t.expires_at))||t.grace_seconds!==void 0&&(typeof t.grace_seconds!="number"||!Number.isFinite(t.grace_seconds)||t.grace_seconds<0)||t.customer_ref!==void 0&&typeof t.customer_ref!="string")}async function Tt(e,t,n,s,r){const i=r.subtle!==void 0?r.subtle:globalThis.crypto?.subtle??null;if(i)try{const a=await i.importKey("spki",Q(n),{name:"Ed25519"},!1,["verify"]);return await i.verify("Ed25519",a,Q(t),Q(e))?"ok":"invalid_signature"}catch{}return r.fallbackVerify?await r.fallbackVerify(e,t,s)?"ok":"invalid_signature":"crypto_unsupported"}async function me(e,t){const n=typeof e=="string"?e.trim():"";if(!n)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"empty_token",message:"No license key provided."};const s=n.split(".");if(s.length!==3||s[0]!==_e||!s[1]||!s[2])return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_format",message:"Invalid license token format. Expected signed ENT1 token."};let r,i;try{r=X(s[1]),i=X(s[2])}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_format",message:"Malformed base64url encoding in license token."}}if(i.length!==64)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_signature",message:"Invalid Ed25519 signature length."};let a;try{a=JSON.parse(Lt(r))}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"malformed_payload",message:"License payload is not valid JSON."}}if(!It(a))return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"malformed_payload",message:"License payload is missing required entitlement claims."};let c;try{c=Pt(t.publicKey)}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_public_key",message:"Configured verification public key is invalid."}}const l=Ee(`${s[0]}.${s[1]}`),d=await Tt(l,i,c.spkiBytes,c.raw32Bytes,t);if(d==="crypto_unsupported")return{valid:!1,tier:"free",status:"crypto_unsupported",inGracePeriod:!1,reason:"crypto_unsupported",message:"Ed25519 verification is unavailable in this runtime and no fallback verifier was supplied."};if(d==="invalid_signature")return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_signature",message:"License signature verification failed."};if(a.product_id!==t.productId)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"wrong_product",message:`License is issued for product "${a.product_id}", not "${t.productId}".`,payload:a};if((t.revokedIds instanceof Set?t.revokedIds:new Set(t.revokedIds??[])).has(a.jti))return{valid:!1,tier:"free",status:"revoked",inGracePeriod:!1,reason:"revoked",message:"This license has been revoked.",payload:a};const m=t.nowSeconds??Math.floor(Date.now()/1e3),f=t.clockSkewSeconds??300;if(a.issued_at>m+f)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"not_yet_valid",message:"License issued_at timestamp is in the future.",payload:a};if(a.expires_at!==null&&m>a.expires_at){const g=Math.max(0,t.offlineGraceSeconds??a.grace_seconds??0),x=a.expires_at+g;return g>0&&m<=x?{valid:!0,tier:"pro",status:"grace",inGracePeriod:!0,graceEndsAt:x,message:"License expired; operating within configured offline grace period.",payload:a}:{valid:!1,tier:"free",status:"expired",inGracePeriod:!1,reason:"expired",message:"License has expired.",payload:a}}return{valid:!0,tier:"pro",status:"active",inGracePeriod:!1,message:"Pro license active.",payload:a}}const Mt=/(?:^|[^a-z0-9])(?:todo|placeholder|example\.com|your-store|changeme|xxx+)(?=$|[^a-z0-9])/i;function Rt(e,t){if(t)return t;const n=e.toLowerCase();return n.includes("polar.sh")?"polar":n.includes("lemonsqueezy.com")?"lemonsqueezy":n.includes("stripe.com")?"stripe":n.includes("gumroad.com")?"gumroad":n.includes("dodopayments.com")?"dodo":"custom"}function Ot(e){const t=(e.checkoutUrl??"").trim();if(!t)return{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_empty",ctaLabel:"Checkout not yet configured"};if(Mt.test(t))return{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_placeholder",ctaLabel:"Checkout not yet configured"};let n;try{n=new URL(t)}catch{return{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_invalid",ctaLabel:"Checkout not yet configured"}}return n.protocol!=="https:"?{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_requires_https",ctaLabel:"Checkout not yet configured"}:{configured:!0,state:"configured",provider:Rt(n.hostname,e.provider),url:n.toString(),ctaLabel:"Upgrade to Pro"}}const Nt="https://api.polar.sh/v1/customer-portal/license-keys/validate",re=/^(?:[A-Z0-9]+-)?[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i,jt="p90.polar-license.",Dt=7*86400,Ft=86400,Gt=600,Bt=8e3,Ut=2147483647,ee=new Map;function G(e,t){return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:e,message:t}}function fe(e){return{valid:!0,tier:"pro",status:"active",inGracePeriod:!1,message:e}}function ve(e){return{valid:!0,tier:"pro",status:"grace",inGracePeriod:!0,graceEndsAt:e,message:"Could not reach the license server; Pro stays unlocked offline for now."}}function B(e,t){return typeof e=="number"&&Number.isFinite(e)?Math.max(0,e):t}function Kt(e,t){return new RegExp(e.source,e.flags.replace(/[gy]/g,"")).test(t)}function Vt(e,t){return`${jt}${e}.${t??"any"}`}async function zt(e,t,n,s){try{const r=Ee(`${t}:${n??""}:${s.toUpperCase()}`),i=new Uint8Array(r.byteLength);i.set(r);const a=await e.digest("SHA-256",i.buffer);return Array.from(new Uint8Array(a),c=>c.toString(16).padStart(2,"0")).join("")}catch{return null}}async function Xt(e,t){try{const n=await e.get(t);if(typeof n!="string"||!n)return null;const s=JSON.parse(n);if(!s||typeof s!="object")return null;const r=s;if(typeof r.h!="string"||typeof r.checkedAt!="number"||!Number.isFinite(r.checkedAt))return null;const i={h:r.h,checkedAt:r.checkedAt};return typeof r.failedAt=="number"&&Number.isFinite(r.failedAt)&&(i.failedAt=r.failedAt),i}catch{return null}}async function ge(e,t,n){const s={h:n.h,checkedAt:n.checkedAt};n.failedAt!==void 0&&(s.failedAt=n.failedAt);try{await e.set(t,JSON.stringify(s))}catch{}}async function Jt(e,t){try{await e.remove(t)}catch{}}async function Ht(e,t,n,s){const r=typeof AbortController=="function"?new AbortController:null;let i;const a=new Promise(l=>{i=setTimeout(()=>{r?.abort(),l("unavailable")},s)}),c=(async()=>{const l={method:"POST",headers:{"content-type":"application/json",accept:"application/json"},body:n};r&&(l.signal=r.signal);const d=await e(t,l);if(d.status!==200&&d.status!==404)return"unavailable";let p;try{p=await d.json()}catch{return"unavailable"}const m=p&&typeof p=="object"?p:{};return d.status===404?m.error==="ResourceNotFound"?"not_found":"unavailable":m.status==="granted"?"granted":typeof m.status=="string"?"not_found":"unavailable"})().catch(()=>"unavailable");try{return await Promise.race([c,a])}finally{clearTimeout(i)}}function qt(e,t){const n=ee.get(e);if(n)return n;let s;try{s=t()}catch{s=Promise.resolve("unavailable")}const r=s.catch(()=>"unavailable").finally(()=>{ee.delete(e)});return ee.set(e,r),r}async function Wt(e,t){const n=typeof e=="string"?e.trim():"";if(!Kt(t.keyPattern??re,n))return G("invalid_format","That does not look like a license key. Paste the full key from your receipt.");if(typeof t.organizationId!="string"||!t.organizationId.trim())return G("not_configured","License key checking is not configured for this app.");const s=typeof t.nowSeconds=="number"&&Number.isFinite(t.nowSeconds)?t.nowSeconds:Math.floor(Date.now()/1e3),r=B(t.offlineGraceSeconds,Dt),i=B(t.revalidateAfterSeconds,Ft),a=B(t.retryAfterSeconds,Gt),c=Math.min(B(t.timeoutMs,Bt),Ut),l=t.subtle!==void 0?t.subtle:globalThis.crypto?.subtle??null,d=t.cache??null,p=Vt(t.organizationId,t.benefitId),m=d&&l?await zt(l,t.organizationId,t.benefitId,n):null,f=d&&m?await Xt(d,p):null,g=f&&f.h===m?s-f.checkedAt:null;if(g!==null&&g>=0&&g<i)return fe("Pro license active.");const x=f!==null&&g!==null&&g>=0&&g<=r;if(x&&f.failedAt!==void 0){const E=s-f.failedAt;if(E>=0&&E<a)return ve(f.checkedAt+r)}const w=t.fetchImpl??(typeof globalThis.fetch=="function"?(E,Y)=>globalThis.fetch(E,Y):null),C=n.toUpperCase(),S={key:C,organization_id:t.organizationId};t.benefitId&&(S.benefit_id=t.benefitId);const P=w?await qt(JSON.stringify([t.organizationId,t.benefitId||"",C]),()=>Ht(w,t.endpoint??Nt,JSON.stringify(S),c)):"unavailable";return P==="granted"?(d&&m&&await ge(d,p,{h:m,checkedAt:s}),fe("Pro license active.")):P==="not_found"?(d&&f&&f.h===m&&await Jt(d,p),G("license_not_found","This license key was not recognised. It may be mistyped, revoked or for a different product.")):x?(d&&await ge(d,p,{h:f.h,checkedAt:f.checkedAt,failedAt:s}),ve(f.checkedAt+r)):G("network_unavailable","Could not reach the license server. Check your connection and try again.")}async function Yt(e,t){const n=typeof e=="string"?e.trim():"";return n?n.startsWith(`${_e}.`)?me(e,t):t.polar?Wt(n,t.polar):re.test(n)?{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"not_configured",message:"License key checking is not configured for this app."}:me(e,t):{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"empty_token",message:"No license key provided."}}function Zt(e){return{get(t){try{return e.getItem(t)}catch{return null}},set(t,n){try{e.setItem(t,n)}catch{}},remove(t){try{e.removeItem(t)}catch{}}}}const D={organizationId:"8a2aefae-5871-4734-9932-ca4687e01007",proBenefitId:"21ce28d5-4de2-4b06-9242-f24cf40d8ff8",proCheckoutUrl:"https://buy.polar.sh/polar_cl_bGkBKcS9AoFBpmJ29TIG8Uggo6xzZatfWd11y4JyVtc",proName:"Sync Sanctuary Pro",proPriceLabel:"$19 once"};function Qt(e){const t=new URL(D.proCheckoutUrl);return t.searchParams.set("utm_source","app"),t.searchParams.set("utm_medium","upgrade"),t.searchParams.set("utm_campaign",e),t.toString()}const Le="18-promptvault-git",F=D.proName,oe=D.proPriceLabel,W=Qt(Le),en="https://rhemahq.com/apps/",tn="SSPRO-XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX";Ot({checkoutUrl:W});const nn="Staying on the free tier for now.";function sn(e){if(!e)return"monthly";const t=e.toLowerCase();return t.includes("lifetime")||t.includes("pass")?"lifetime":"monthly"}function rn(){try{return typeof localStorage>"u"?void 0:Zt(localStorage)}catch{return}}function K(e){return typeof e=="string"&&!e.startsWith("ENT1.")&&re.test(e)}function Ce(e,t){return{tier:"pro",kind:"lifetime",key:e,activatedAt:t*1e3,expiresAt:null,provider:"polar"}}async function Se(e,t){const n=await Yt(e.trim(),{productId:Le,publicKey:Et,nowSeconds:t?.nowSeconds,revokedIds:t?.revokedIds,subtle:t?.subtle,polar:{organizationId:D.organizationId,benefitId:D.proBenefitId,cache:rn(),fetchImpl:t?.fetchImpl,nowSeconds:t?.nowSeconds,subtle:t?.subtle}});return n.reason==="network_unavailable"?{...n,message:`${n.message} ${nn}`}:n}function Pe(e,t=Date.now()){return!e||e.tier!=="pro"||typeof e.key!="string"?!1:K(e.key)?!0:!(!e.key.startsWith("ENT1.")||typeof e.entitlementJti!="string"||!e.entitlementJti||typeof e.expiresAt=="number"&&t>=e.expiresAt)}async function on(e,t){const n=e.trim();if(!n)return{ok:!1,license:{tier:"free"},message:"Please enter your Sync Sanctuary Pro license key.",reason:"empty_token"};const s=await Se(n,t);if(!s.valid)return{ok:!1,license:{tier:"free"},message:s.message||"License verification failed.",reason:s.reason};if(!s.payload)return{ok:!0,license:Ce(n,Math.floor(Date.now()/1e3)),message:`${F} verified and activated.`};const r=sn(s.payload.plan);return{ok:!0,license:{tier:"pro",kind:r,key:n,activatedAt:s.payload.issued_at*1e3,expiresAt:typeof s.payload.expires_at=="number"?s.payload.expires_at*1e3:null,entitlementJti:s.payload.jti},message:r==="lifetime"?"Pro Lifetime verified and activated.":"Pro Monthly verified and activated."}}async function an(e,t){const n=e?.tier==="free"&&K(e.key);if(!n&&!Pe(e,Date.now()))return{license:{tier:"free"}};const s=e,r=await Se(s.key,t);return r.valid&&(r.payload||K(s.key))?{license:n?Ce(s.key,Math.floor(Date.now()/1e3)):s}:r.reason==="network_unavailable"&&K(s.key)?{license:{tier:"free",key:s.key,provider:"polar"},message:r.message}:{license:{tier:"free"}}}const Ie=3,ie=5,Te={label:`Get ${F} (${oe})`,href:W},ln=`Free tier limited to ${Ie} repos.`,cn=`Free tier limited to ${ie} test cases per prompt.`,Me="promptvault:state:v1",ae=`You are a precise support-triage assistant.

Task: {{user_query}}
Context: {{context_json}}

Return valid JSON with keys: answer, priority, confidence.
Keep the reply under 5 sentences and never apologize unnecessarily.`,o={repos:[],commits:[],cases:[],settings:Re(),license:{tier:"free"},selectedRepoId:null,activeTab:"editor",modal:null,licenseFeedback:"",toast:null,editorContent:"",editorMessage:"Working copy",editorBaseCommitId:null,historyLeftId:null,historyRightId:null,testResults:null,draftAssertions:[],estimatorOutputTokens:null,runProgress:null,running:!1};function Re(){return{provider:"mock",apiKeys:{openai:"",anthropic:"",gemini:""},models:{openai:"gpt-4o",anthropic:"claude-3-5-haiku-latest",gemini:"gemini-2.5-flash"},outputTokens:250,simulateLatency:!1}}function dn(){try{const e=localStorage.getItem(Me);if(!e)return;const t=JSON.parse(e);o.repos=t.repos??[],o.commits=t.commits??[],o.cases=t.cases??[],o.settings=t.settings??Re(),o.license=t.license??{tier:"free"},o.selectedRepoId=t.selectedRepoId??null,o.activeTab=t.activeTab??"editor"}catch{}}function k(){try{const e={repos:o.repos,commits:o.commits,cases:o.cases,settings:o.settings,license:o.license,selectedRepoId:o.selectedRepoId,activeTab:o.activeTab};localStorage.setItem(Me,JSON.stringify(e))}catch{}}function A(){return Pe(o.license)}function un(){if(o.repos.length>0)return;const e=Date.now(),t={id:L("repo"),name:"support-triage",description:"Customer support triage & JSON structured output prompt",createdAt:e-12e4,updatedAt:e},s={id:L("commit"),repoId:t.id,version:1,message:"Initial triage prompt",content:`You are a helpful support-triage assistant.

Task: {{user_query}}
Context: {{context_json}}

Answer clearly and concisely.`,createdAt:e-12e4},r={id:L("commit"),repoId:t.id,version:2,message:"Enforce strict JSON schema and conciseness",content:ae,createdAt:e-6e4},i={id:L("case"),repoId:t.id,name:"Billing refund request",values:{user_query:"Customer asks for a refund on duplicate invoice #4021",context_json:'{"plan":"pro","duplicateCharge":true}'},assertions:[T("json"),T("json-keys",{keys:["answer","priority","confidence"]})],createdAt:e-3e4};o.repos.push(t),o.commits.push(s,r),o.cases.push(i),o.selectedRepoId=t.id,o.editorContent=r.content,o.editorBaseCommitId=r.id,o.historyLeftId=s.id,o.historyRightId=r.id,k()}function pn(){return[...o.repos].sort((e,t)=>t.updatedAt-e.updatedAt)}function j(e){return o.commits.filter(t=>t.repoId===e).sort((t,n)=>t.version-n.version)}function R(e){const t=j(e);return t.length?t[t.length-1]:void 0}function V(e){return o.cases.filter(t=>t.repoId===e).sort((t,n)=>t.createdAt-n.createdAt)}function _(){return o.repos.find(e=>e.id===o.selectedRepoId)}function O(e){if(e)return o.commits.find(t=>t.id===e)}function b(e,t="info",n){o.toast={id:L("toast"),message:e,kind:t,action:n},y();const s=o.toast.id;setTimeout(()=>{o.toast?.id===s&&(o.toast=null,y())},n?1e4:3200)}function U(e){o.modal=e,o.licenseFeedback="",y()}function J(){o.modal=null,o.licenseFeedback="",y()}function mn(e){o.activeTab=e,k(),e==="tests"&&(o.testResults=null),y()}function v(e,t=document){const n=t.querySelector(e);if(!n)throw new Error(`Missing element: ${e}`);return n}function h(e,t=document){return t.querySelector(e)}function M(e,t="chip"){return`<span class="${t}">${u(e)}</span>`}const fn=[{id:"editor",label:"Editor"},{id:"history",label:"History & Diff"},{id:"estimator",label:"Estimator"},{id:"tests",label:"Tests"},{id:"export",label:"Export"}];function y(){const e=v("#app");e.innerHTML=`
    <div class="min-h-screen flex flex-col">
      ${vn()}
      <main class="mx-auto w-full max-w-7xl px-4 py-6 flex-1">
        ${gn()}
      </main>
      ${kn()}
      ${An()}
    </div>
  `,En()}function vn(){const e=pn().map(s=>`<option value="${s.id}" ${s.id===o.selectedRepoId?"selected":""}>${u(s.name)}</option>`).join(""),t=A()?'<span class="badge bg-emerald-500/20 text-emerald-300">Pro</span>':'<span class="badge bg-slate-500/20 text-slate-400">Free</span>',n=fn.map(s=>`<button data-tab="${s.id}" class="tab-btn ${s.id===o.activeTab?"tab-btn-active":""}">${s.label}</button>`).join("");return`
    <header class="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur sticky top-0 z-30">
      <div class="mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-2 font-semibold text-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-indigo-400"><path d="M12 2 20 7v10l-8 5-8-5V7l8-5Z" stroke="currentColor" stroke-width="1.6"/><path d="M12 22v-10" stroke="currentColor" stroke-width="1.6"/></svg>
          PromptVault Git
        </div>
        <select id="repoSelect" class="field max-w-[200px] py-1.5 text-sm">${e||'<option value="">— no repos —</option>'}</select>
        <button id="btnNewRepo" class="btn-primary py-1.5 text-sm">+ Repo</button>
        <nav class="flex items-center gap-1 bg-slate-900/60 rounded-lg p-0.5 border border-slate-800">${n}</nav>
        <div class="ml-auto flex items-center gap-2">
          ${t}
          <button id="btnProvider" class="btn-ghost py-1.5 text-sm">Provider</button>
          <button id="btnLicense" class="btn-ghost py-1.5 text-sm">License</button>
        </div>
      </div>
    </header>
  `}function gn(){switch(o.activeTab){case"editor":return hn();case"history":return bn();case"estimator":return yn();case"tests":return xn();case"export":return $n();default:return""}}function N(e="Select or create a prompt repo to begin."){return`
    <div class="panel p-10 text-center max-w-2xl mx-auto">
      <h2 class="text-xl font-semibold text-white mb-2">No repo selected</h2>
      <p class="text-slate-400 mb-4">${u(e)}</p>
      <button id="btnEmptyNewRepo" class="btn-primary">Create your first repo</button>
    </div>
  `}function hn(){const e=_();if(!e)return N();if(o.editorBaseCommitId===null){const s=R(e.id);o.editorContent=s?.content??"",o.editorBaseCommitId=s?.id??null,o.editorMessage="Working copy"}const t=q(o.editorContent),n=H(o.editorContent);return`
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="panel p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-white">${u(e.name)}</h2>
            <p class="text-xs text-slate-500">${u(e.description||"No description")}</p>
          </div>
          <span class="text-xs font-mono text-slate-400">base: ${u(R(e.id)?.version?`v${R(e.id).version}`:"—")}</span>
        </div>
        <div>
          <label class="label">Prompt content</label>
          <textarea id="editorContent" class="field h-72 font-mono">${u(o.editorContent)}</textarea>
        </div>
        <div>
          <label class="label">Commit message</label>
          <input id="editorMessage" class="field" value="${u(o.editorMessage)}" />
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="btnSaveCommit" class="btn-primary">Commit new version</button>
          <button id="btnResetEditor" class="btn-ghost">Reset to latest</button>
        </div>
        <div id="editorTokenSummary" class="text-xs text-slate-400">Tokens: ${n.tokens} · Chars: ${n.chars} · Words: ${n.words}</div>
        <div id="editorVars" class="flex flex-wrap gap-1"></div>
      </div>
      <div class="panel p-4 flex flex-col gap-3">
        <div>
          <h3 class="text-sm font-semibold text-slate-200 mb-2">Live preview (unresolved slots shown as ‹name›)</h3>
          <div id="editorPreview" class="code-block panel p-3 bg-slate-950/60 min-h-[120px]"></div>
        </div>
        <div>
          <h3 class="text-sm font-semibold text-slate-200 mb-2">Test input values (JSON)</h3>
          <textarea id="editorTestValues" class="field h-32 font-mono" placeholder='{"user_query":"...","context_json":"..."}'>${u("{}")}</textarea>
          <button id="btnPreviewWithValues" class="btn-ghost mt-2 text-xs">Preview with values</button>
          <div id="editorPreviewVals" class="code-block panel p-3 bg-slate-950/60 mt-2 min-h-[80px]"></div>
        </div>
        <div class="text-xs text-slate-500">${t.length?`Variables: ${t.map(s=>`{{${s}}}`).join(" ")}`:"No {{variables}} detected."}</div>
      </div>
    </div>
  `}function bn(){const e=_();if(!e)return N();const t=j(e.id);if(!t.length)return N("No commits yet.");(!o.historyLeftId||!t.find(c=>c.id===o.historyLeftId))&&(o.historyLeftId=t[Math.max(0,t.length-2)]?.id??t[0].id),(!o.historyRightId||!t.find(c=>c.id===o.historyRightId))&&(o.historyRightId=t[t.length-1].id);const n=c=>t.map(l=>`<option value="${l.id}" ${l.id===c?"selected":""}>v${l.version} — ${u(l.message)}</option>`).join(""),s=O(o.historyLeftId),r=O(o.historyRightId);let i='<div class="text-slate-500 text-sm">Pick two versions to compare.</div>',a="";if(s&&r){const c=be(s.content,r.content),l=ye(c);i=`<div class="code-block">${xe(c)}</div>`,a=`
      <div class="flex flex-wrap gap-3 text-xs">
        <span class="chip-green">+${l.added} words</span>
        <span class="chip-red">-${l.removed} words</span>
        <span class="chip">unchanged ${l.unchanged}</span>
        <span class="chip">similarity ${l.similarity}%</span>
      </div>
    `}return`
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="panel p-4 lg:col-span-1">
        <h3 class="text-sm font-semibold text-white mb-2">Commit history</h3>
        <div class="space-y-2 scroll-y max-h-[500px]">
          ${t.slice().reverse().map(c=>`<div class="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-emerald-300 font-semibold">v${c.version}</span>
                  <span class="text-[11px] text-slate-500">${Ue(c.createdAt)}</span>
                </div>
                <div class="text-sm text-slate-300 mt-1">${u(c.message)}</div>
                <pre class="text-[11px] text-slate-500 mt-1 line-clamp-3 whitespace-pre-wrap">${u(c.content.slice(0,240))}</pre>
              </div>`).join("")}
        </div>
      </div>
      <div class="panel p-4 lg:col-span-2 flex flex-col gap-3">
        <div class="flex flex-wrap items-end gap-3">
          <div class="flex-1 min-w-[200px]">
            <label class="label">Before (old)</label>
            <select id="historyLeft" class="field">${n(o.historyLeftId)}</select>
          </div>
          <div class="flex-1 min-w-[200px]">
            <label class="label">After (new)</label>
            <select id="historyRight" class="field">${n(o.historyRightId)}</select>
          </div>
          <button id="btnRenderDiff" class="btn-primary">Diff</button>
        </div>
        ${a}
        <div id="diffViewer" class="scroll-y rounded-lg border border-slate-800 bg-slate-950/60 p-4 max-h-[480px]">${i}</div>
      </div>
    </div>
  `}function yn(){const e=_()?R(_().id)?.content??"":ae,t=o.estimatorOutputTokens??o.settings.outputTokens;return o.estimatorOutputTokens=t,`
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="panel p-4 lg:col-span-1 flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-white">Input</h3>
        <textarea id="estimatorPrompt" class="field h-64 font-mono">${u(e)}</textarea>
        <div>
          <label class="label">Assumed output tokens per call</label>
          <input id="estimatorOutput" type="number" min="0" class="field" value="${t}" />
        </div>
        <div id="estimatorBreakdown" class="text-xs text-slate-400"></div>
      </div>
      <div class="panel p-4 lg:col-span-2">
        <h3 class="text-sm font-semibold text-white mb-2">Live cost comparison</h3>
        <div id="estimatorTable" class="scroll-y max-h-[520px]"></div>
      </div>
    </div>
  `}function xn(){const e=_();if(!e)return N();const t=j(e.id),n=q(R(e.id)?.content??""),s=V(e.id),r=n.map(l=>`<div>
       <label class="label">${u(l)}</label>
       <input class="field test-var" data-var="${u(l)}" placeholder="value for ${u(l)}" />
     </div>`).join("")||'<p class="text-xs text-slate-500">No variables detected in latest commit.</p>';let i="";if(o.testResults){const l=Object.keys(o.testResults),d=l.map(m=>{const f=o.testResults[m],g=f.rows.map(x=>`
            <tr>
              <td class="table-td font-medium">${u(x.caseName)}</td>
              <td class="table-td">${x.pass?'<span class="chip-green">PASS</span>':'<span class="chip-red">FAIL</span>'}</td>
              <td class="table-td text-xs">
                ${x.results.map(w=>`<div class="${w.pass?"text-emerald-300":"text-rose-300"}">${u(w.label)} — ${u(w.detail)}</div>`).join("")||'<span class="text-slate-500">no assertions</span>'}
              </td>
              <td class="table-td text-xs text-slate-500">${x.latencyMs}ms</td>
            </tr>
            <tr><td colspan="4" class="table-td"><details><summary class="cursor-pointer text-xs text-slate-400">output</summary><pre class="code-block mt-2">${u(x.output||x.error||"")}</pre></details></td></tr>
          `).join("");return`
          <div class="panel p-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-sm font-semibold text-white">Commit v${f.version}</h4>
              <span class="text-sm font-mono ${f.score>=80?"text-emerald-300":f.score>=50?"text-amber-300":"text-rose-300"}">${f.passed}/${f.total} Passed · ${f.score}%</span>
            </div>
            <table class="w-full"><thead><tr>
              <th class="table-th">Case</th><th class="table-th">Result</th><th class="table-th">Assertions</th><th class="table-th">Latency</th>
            </tr></thead><tbody>${g}</tbody></table>
          </div>
        `}).join("");let p="";if(l.length===2){const m=o.testResults[l[0]],f=o.testResults[l[1]],g=bt(m,f);p=`
        <div class="panel p-4">
          <h4 class="text-sm font-semibold text-white mb-2">A/B comparison</h4>
          <p class="text-sm">Winner: <strong class="${g.winner==="right"?"text-emerald-300":g.winner==="left"?"text-rose-300":"text-slate-300"}">${g.winner==="tie"?"Tie":g.winner==="right"?`v${f.version} (right)`:`v${m.version} (left)`}</strong> · Δ assertions ${g.deltaAssertions>=0?"+":""}${g.deltaAssertions} · Δ score ${g.deltaScore>=0?"+":""}${g.deltaScore}</p>
        </div>
      `}i=`
      <div class="space-y-4 mt-4">
        <div class="grid grid-cols-1 ${l.length===2?"lg:grid-cols-2":""} gap-4">${d}</div>
        ${p}
      </div>
    `}const a=o.running?`<span class="text-sm text-indigo-300">Running… ${o.runProgress?.completed??0}/${o.runProgress?.total??0}</span>`:"",c=o.draftAssertions.length?o.draftAssertions.map((l,d)=>`<div class="chip" data-idx="${d}">${u(l.type)} <button class="text-rose-300 ml-1" data-remove-assertion="${d}">×</button></div>`).join(" "):'<span class="text-xs text-slate-500">No assertions attached yet.</span>';return`
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="panel p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-white">Test cases (${s.length})</h3>
          <span class="text-xs text-slate-500">${A()?"Pro: unlimited":`Free: ${ie} max`}</span>
        </div>
        <div class="scroll-y max-h-[480px] space-y-3">
          ${s.length?s.map(l=>wn(l)).join(""):'<p class="text-sm text-slate-500">No test cases yet.</p>'}
        </div>
      </div>
      <div class="panel p-4 flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-white">New test case</h3>
        <input id="caseName" class="field" placeholder="Case name, e.g. Billing query" />
        <div class="space-y-2">${r}</div>
        <div>
          <label class="label">Assertions</label>
          <div id="assertionList" class="flex flex-wrap gap-1 mb-2">${c}</div>
          <select id="assertionType" class="field">
            <option value="json">Must be valid JSON</option>
            <option value="json-keys">JSON must contain keys</option>
            <option value="not-regex">Must NOT match regex</option>
            <option value="word-count">Word count between X and Y</option>
          </select>
          <button id="btnAddAssertion" class="btn-ghost mt-2 text-xs">+ Attach assertion</button>
        </div>
        <button id="btnAddCase" class="btn-primary">Add test case</button>
      </div>
    </div>

    <div class="panel p-4 mt-4">
      <div class="flex flex-wrap items-end gap-3">
        <div class="flex-1 min-w-[200px]">
          <label class="label">Commit to run</label>
          <select id="runCommit" class="field">
            ${t.map(l=>`<option value="${l.id}">v${l.version} — ${u(l.message)}</option>`).join("")}
          </select>
        </div>
        <label class="flex items-center gap-2 text-sm text-slate-300">
          <input id="runCompare" type="checkbox" ${A()?"":"disabled"} />
          Compare with previous commit (A/B) ${A()?"":'<span class="text-xs text-slate-500">(Pro)</span>'}
        </label>
        <button id="btnRunTests" class="btn-primary" ${o.running?"disabled":""}>Run suite</button>
        ${a}
      </div>
      ${i}
    </div>
  `}function wn(e){return`
    <div class="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-white">${u(e.name)}</span>
        <button class="btn-danger text-xs py-1" data-remove-case="${e.id}">Remove</button>
      </div>
      <div class="text-xs text-slate-400 mt-1">${Object.entries(e.values).map(([t,n])=>`${u(t)}=${u(n)}`).join(", ")||"no variables"}</div>
      <div class="flex flex-wrap gap-1 mt-1">${(e.assertions??[]).map(t=>M(t.type)).join(" ")||'<span class="text-xs text-slate-500">no assertions</span>'}</div>
    </div>
  `}function $n(){const e=_();if(!e)return N();const t=j(e.id);if(!t.length)return N("No commits yet.");const n=o.exportCommitId;(!n||!O(n))&&(o.exportCommitId=t[t.length-1].id),o.exportLang===void 0&&(o.exportLang="typescript");const s=o.exportCommitId,r=O(s),i=q(r.content),a=o.exportLang,c=a==="typescript"?wt({promptName:e.name,content:r.content,variables:i,version:r.version,commitMessage:r.message,exportedAt:Date.now()}):$t({promptName:e.name,content:r.content,variables:i,version:r.version,commitMessage:r.message,exportedAt:Date.now()}),l=Ae(a,e.name);return`
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="panel p-4 lg:col-span-1 flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-white">Export settings</h3>
        <div>
          <label class="label">Commit version</label>
          <select id="exportCommit" class="field">
            ${t.map(d=>`<option value="${d.id}" ${d.id===s?"selected":""}>v${d.version} — ${u(d.message)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="label">Language</label>
          <select id="exportLang" class="field">
            <option value="typescript" ${a==="typescript"?"selected":""}>TypeScript (prompts.ts)</option>
            <option value="python" ${a==="python"?"selected":""}>Python (prompts.py)</option>
          </select>
        </div>
        <div class="text-xs text-slate-400">Variables: ${i.length?i.map(d=>`{{${u(d)}}}`).join(" "):"none"}</div>
        <div class="flex flex-wrap gap-2">
          <button id="btnCopyExport" class="btn-ghost" ${A()?"":"disabled"}>Copy</button>
          <button id="btnDownloadExport" class="btn-primary" ${A()?"":"disabled"}>Download ${u(l)}</button>
        </div>
        ${A()?"":`<p class="text-xs text-rose-300">Export is a Pro feature. <a href="${u(W)}" target="_blank" rel="noopener noreferrer" class="underline">Get ${u(F)} (${u(oe)})</a> or activate your license key to unlock downloads.</p>`}
      </div>
      <div class="panel p-4 lg:col-span-2">
        <h3 class="text-sm font-semibold text-white mb-2">Generated code</h3>
        <div class="text-xs text-slate-500 mb-2">${u(l)}</div>
        <pre id="exportPreview" class="code-block scroll-y max-h-[560px] rounded-lg border border-slate-800 bg-slate-950/60 p-4">${u(c)}</pre>
      </div>
    </div>
  `}function kn(){if(!o.modal)return"";if(o.modal==="new-repo")return`
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="panel w-full max-w-md p-5">
          <h3 class="text-lg font-semibold text-white mb-3">New prompt repo</h3>
          <div class="space-y-3">
            <div>
              <label class="label">Name</label>
              <input id="newRepoName" class="field" placeholder="Support Triage" />
            </div>
            <div>
              <label class="label">Description</label>
              <input id="newRepoDesc" class="field" placeholder="optional" />
            </div>
          </div>
          <div class="flex justify-end gap-2 mt-4">
            <button id="btnCancelModal" class="btn-ghost">Cancel</button>
            <button id="btnCreateRepo" class="btn-primary">Create</button>
          </div>
        </div>
      </div>
    `;if(o.modal==="provider"){const e=o.settings;return`
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="panel w-full max-w-lg p-5">
          <h3 class="text-lg font-semibold text-white mb-3">Provider settings</h3>
          <div class="space-y-3">
            <div>
              <label class="label">Active provider</label>
              <select id="provProvider" class="field">
                <option value="mock" ${e.provider==="mock"?"selected":""}>Mock / Simulation (offline)</option>
                <option value="openai" ${e.provider==="openai"?"selected":""}>OpenAI</option>
                <option value="anthropic" ${e.provider==="anthropic"?"selected":""}>Anthropic</option>
                <option value="gemini" ${e.provider==="gemini"?"selected":""}>Google Gemini</option>
              </select>
            </div>
            <div>
              <label class="label">OpenAI API key</label>
              <input id="provOpenaiKey" type="password" class="field" value="${u(e.apiKeys.openai)}" placeholder="sk-..." />
            </div>
            <div>
              <label class="label">Anthropic API key</label>
              <input id="provAnthropicKey" type="password" class="field" value="${u(e.apiKeys.anthropic)}" placeholder="sk-ant-..." />
            </div>
            <div>
              <label class="label">Gemini API key</label>
              <input id="provGeminiKey" type="password" class="field" value="${u(e.apiKeys.gemini)}" placeholder="AIza..." />
            </div>
            <div>
              <label class="label">OpenAI model</label>
              <select id="provOpenaiModel" class="field">
                ${["gpt-5","gpt-5-mini","gpt-4.1","gpt-4.1-mini","gpt-4o","gpt-4o-mini"].map(t=>`<option value="${t}" ${e.models.openai===t?"selected":""}>${t}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="label">Anthropic model</label>
              <select id="provAnthropicModel" class="field">
                ${["claude-opus-4-20250514","claude-sonnet-4-20250514","claude-3-7-sonnet-latest","claude-3-5-haiku-latest"].map(t=>`<option value="${t}" ${e.models.anthropic===t?"selected":""}>${t}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="label">Gemini model</label>
              <select id="provGeminiModel" class="field">
                ${["gemini-2.5-pro","gemini-2.5-flash","gemini-2.5-flash-lite"].map(t=>`<option value="${t}" ${e.models.gemini===t?"selected":""}>${t}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="label">Default output tokens</label>
              <input id="provOutputTokens" type="number" min="0" class="field" value="${e.outputTokens}" />
            </div>
            <label class="flex items-center gap-2 text-sm text-slate-300">
              <input id="provSimLatency" type="checkbox" ${e.simulateLatency?"checked":""} />
              Simulate latency in mock mode
            </label>
          </div>
          <div class="flex justify-end gap-2 mt-4">
            <button id="btnCancelModal" class="btn-ghost">Cancel</button>
            <button id="btnSaveProvider" class="btn-primary">Save</button>
          </div>
        </div>
      </div>
    `}return o.modal==="license"?`
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="panel w-full max-w-md p-5">
          <h3 class="text-lg font-semibold text-white mb-2">${u(F)}</h3>
          <p class="text-sm text-slate-400 mb-3">Current tier: <strong class="text-white">${u(o.license.tier)}</strong>. One key unlocks Pro in every Sync Sanctuary app. <a id="licenseAllAppsLink" href="${u(en)}" target="_blank" rel="noopener" class="whitespace-nowrap font-semibold text-indigo-300 underline">See them all</a></p>
          <div id="licenseCheckoutNotice" class="mb-3 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
            <a id="licenseCheckoutLink" href="${u(W)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-indigo-300 underline">Get ${u(F)} (${u(oe)})</a>
          </div>
          <div>
            <label class="label">License key</label>
            <input id="licenseKey" class="field font-mono text-xs" placeholder="${tn}" autocomplete="off" spellcheck="false" />
          </div>
          <p class="text-xs text-slate-500 mt-2">Your key is checked with Polar, our payment provider; the license check sends nothing else.</p>
          <div id="licenseFeedback" class="text-xs ${o.licenseFeedback?"text-rose-300":"text-slate-400"} mt-2 min-h-[1rem]">${u(o.licenseFeedback)}</div>
          <div class="flex justify-end gap-2 mt-4">
            <button id="btnDeactivateLicense" class="btn-danger">Deactivate</button>
            <button id="btnCancelModal" class="btn-ghost">Cancel</button>
            <button id="btnActivateLicense" class="btn-primary">Verify &amp; Activate</button>
          </div>
        </div>
      </div>
    `:""}function An(){if(!o.toast)return"";const e=o.toast.kind==="success"?"border-emerald-500/40 text-emerald-200":o.toast.kind==="error"?"border-rose-500/40 text-rose-200":"border-slate-600 text-slate-200",t=o.toast.action?` <a id="toastUpgrade" href="${u(o.toast.action.href)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-indigo-300 underline">${u(o.toast.action.label)}</a>`:"";return`
    <div class="fixed bottom-4 right-4 z-50 panel px-4 py-2 text-sm ${e}">${u(o.toast.message)}${t}</div>
  `}function En(){h("#repoSelect")?.addEventListener("change",e=>{o.selectedRepoId=e.target.value||null,o.editorBaseCommitId=null,k(),y()}),h("#btnNewRepo")?.addEventListener("click",()=>U("new-repo")),h("#btnEmptyNewRepo")?.addEventListener("click",()=>U("new-repo")),h("#btnProvider")?.addEventListener("click",()=>U("provider")),h("#btnLicense")?.addEventListener("click",()=>U("license")),document.querySelectorAll("[data-tab]").forEach(e=>{e.addEventListener("click",()=>mn(e.dataset.tab))}),h("#btnCancelModal")?.addEventListener("click",J),o.modal==="new-repo"&&_n(),o.modal==="provider"&&Ln(),o.modal==="license"&&Cn(),o.activeTab==="editor"&&Sn(),o.activeTab==="history"&&Pn(),o.activeTab==="estimator"&&In(),o.activeTab==="tests"&&Tn(),o.activeTab==="export"&&Mn()}function _n(){v("#btnCreateRepo").addEventListener("click",()=>{const e=(v("#newRepoName").value||"").trim(),t=(v("#newRepoDesc").value||"").trim();if(!e){b("Repo name is required","error");return}if(!A()&&o.repos.length>=Ie){b(ln,"error",Te);return}const n=Date.now(),s={id:L("repo"),name:e,description:t,createdAt:n,updatedAt:n},r={id:L("commit"),repoId:s.id,version:1,message:"Initial commit",content:ae,createdAt:n};o.repos.push(s),o.commits.push(r),o.selectedRepoId=s.id,o.editorContent=r.content,o.editorBaseCommitId=r.id,o.editorMessage="Working copy",o.modal=null,k(),b(`Created repo "${e}"`,"success"),y()})}function Ln(){v("#btnSaveProvider").addEventListener("click",()=>{const e=o.settings;e.provider=v("#provProvider").value,e.apiKeys.openai=v("#provOpenaiKey").value,e.apiKeys.anthropic=v("#provAnthropicKey").value,e.apiKeys.gemini=v("#provGeminiKey").value,e.models.openai=v("#provOpenaiModel").value,e.models.anthropic=v("#provAnthropicModel").value,e.models.gemini=v("#provGeminiModel").value,e.outputTokens=Number(v("#provOutputTokens").value)||e.outputTokens,e.simulateLatency=v("#provSimLatency").checked,o.estimatorOutputTokens=e.outputTokens,k(),J(),b("Provider settings saved","success")})}function Cn(){const e=v("#btnActivateLicense");e.addEventListener("click",async()=>{const t=v("#licenseKey").value;e.disabled=!0;try{const n=await on(t);if(!n.ok){o.licenseFeedback=n.message,b(n.message,"error");return}o.license=n.license,o.licenseFeedback="",k(),J(),b(n.message,"success")}finally{e.disabled=!1}}),h("#btnDeactivateLicense")?.addEventListener("click",()=>{o.license={tier:"free"},k(),J(),b("License deactivated","info")})}function Sn(){const e=v("#editorContent"),t=v("#editorMessage"),n=v("#editorPreview"),s=h("#editorTokenSummary"),r=h("#editorVars"),i=h("#editorTestValues"),a=h("#editorPreviewVals");function c(){o.editorContent=e.value;const l=H(o.editorContent);s&&(s.textContent=`Tokens: ${l.tokens} · Chars: ${l.chars} · Words: ${l.words} · Lines: ${l.lines}`);const d=q(o.editorContent);r&&(r.innerHTML=d.map(p=>M(`{{${p}}}`)).join(" ")),n&&(n.textContent=lt(o.editorContent).output)}e.addEventListener("input",c),c(),v("#btnSaveCommit").addEventListener("click",()=>{const l=_();if(!l)return;const d=e.value,p=t.value.trim()||"Update prompt",m=j(l.id),f=(m.length?m[m.length-1].version:0)+1,g={id:L("commit"),repoId:l.id,version:f,message:p,content:d,createdAt:Date.now()};o.commits.push(g),l.updatedAt=Date.now(),o.editorContent=d,o.editorMessage="Working copy",o.editorBaseCommitId=g.id,k(),b(`Committed v${f}`,"success"),y()}),v("#btnResetEditor").addEventListener("click",()=>{const l=_(),d=l?R(l.id):void 0;o.editorContent=d?.content??"",e.value=o.editorContent,c()}),h("#btnPreviewWithValues")?.addEventListener("click",()=>{if(!i||!a)return;let l={};try{l=JSON.parse(i.value||"{}")}catch{b("Invalid JSON values","error");return}a.textContent=$e(o.editorContent,l).output})}function Pn(){const e=v("#historyLeft"),t=v("#historyRight"),n=()=>{o.historyLeftId=e.value,o.historyRightId=t.value;const s=O(e.value),r=O(t.value),i=h("#diffViewer");if(!i||!s||!r)return;const a=be(s.content,r.content);ye(a),i.innerHTML=`<div class="code-block">${xe(a)}</div>`};e.addEventListener("change",n),t.addEventListener("change",n),v("#btnRenderDiff").addEventListener("click",n)}function In(){const e=v("#estimatorPrompt"),t=v("#estimatorOutput"),n=h("#estimatorBreakdown"),s=h("#estimatorTable"),r=()=>{const i=e.value,a=je(i),c=Math.max(0,Number(t.value)||0);o.estimatorOutputTokens=c;const l=H(i);if(n&&(n.innerHTML=`
        <div class="flex flex-wrap gap-2">
          ${M(`input tokens ${a}`)}
          ${M(`chars ${l.chars}`)}
          ${M(`words ${l.words}`)}
          ${M(`lines ${l.lines}`)}
        </div>
      `),s){const d=Qe(a,c);s.innerHTML=`
        <table class="w-full">
          <thead><tr>
            <th class="table-th">Model</th>
            <th class="table-th">Tier</th>
            <th class="table-th">Per 1K calls</th>
            <th class="table-th">Per 100K calls/mo</th>
          </tr></thead>
          <tbody>
            ${d.map(p=>`<tr>
                  <td class="table-td font-medium">${u(p.model.label)} <span class="text-xs text-slate-500">${u(p.model.providerLabel)}</span></td>
                  <td class="table-td text-xs">${u(p.model.tier)}</td>
                  <td class="table-td font-mono">${u(et(p.per1k))}</td>
                  <td class="table-td font-mono">${u(tt(p.per100k))}</td>
                </tr>`).join("")}
          </tbody>
        </table>
      `}};e.addEventListener("input",r),t.addEventListener("input",r),r()}function Tn(){h("#btnAddAssertion")?.addEventListener("click",()=>{const e=v("#assertionType").value;let t=T(e);if(e==="json-keys"){const s=window.prompt("Comma-separated required keys","answer,reason");s!==null&&(t=T(e,{keys:s.split(",").map(r=>r.trim()).filter(Boolean)}))}else if(e==="not-regex"){const s=window.prompt("Forbidden regex (e.g. /sorry|as an AI/i)","/sorry|as an AI|cannot/i");s!==null&&(t=T(e,{pattern:s}))}else if(e==="word-count"){const s=window.prompt("Minimum word count","5"),r=window.prompt("Maximum word count","120");t=T(e,{min:Number(s)||0,max:Number(r)||120})}o.draftAssertions.push(t);const n=h("#assertionList");n&&(n.innerHTML=o.draftAssertions.map((s,r)=>`<div class="chip" data-idx="${r}">${u(s.type)} <button class="text-rose-300 ml-1" data-remove-assertion="${r}">×</button></div>`).join(" ")||'<span class="text-xs text-slate-500">No assertions attached yet.</span>')}),document.querySelectorAll("[data-remove-case]").forEach(e=>{e.addEventListener("click",()=>{const t=e.dataset.removeCase;o.cases=o.cases.filter(n=>n.id!==t),k(),y()})}),document.querySelectorAll("[data-remove-assertion]").forEach(e=>{e.addEventListener("click",()=>{const t=Number(e.dataset.removeAssertion);o.draftAssertions.splice(t,1),y()})}),h("#btnAddCase")?.addEventListener("click",()=>{const e=_();if(!e)return;if(!A()&&V(e.id).length>=ie){b(cn,"error",Te);return}const n=v("#caseName").value.trim()||`Case ${V(e.id).length+1}`,s=document.querySelectorAll(".test-var"),r={};s.forEach(a=>{const c=a.dataset.var;c&&(r[c]=a.value)});const i={id:L("case"),repoId:e.id,name:n,values:r,assertions:[...o.draftAssertions],createdAt:Date.now()};o.cases.push(i),o.draftAssertions=[],k(),b("Test case added","success"),y()}),h("#btnRunTests")?.addEventListener("click",async()=>{const e=_();if(!e)return;const t=V(e.id);if(!t.length){b("Add at least one test case first.","error");return}const n=j(e.id),s=v("#runCommit").value,r=n.find(c=>c.id===s);if(!r){b("Select a commit","error");return}const i=h("#runCompare")?.checked??!1,a=[r];if(i&&A()){const c=n.findIndex(d=>d.id===r.id),l=c>0?n[c-1]:void 0;l&&a.unshift(l)}o.running=!0,o.runProgress={completed:0,total:a.length*t.length},y();try{const c=await ht({repoId:e.id,commits:a,cases:t,settings:o.settings,delayMs:o.settings.simulateLatency?void 0:0,onProgress:(l,d)=>{o.runProgress={completed:l,total:d};const p=h("span.text-indigo-300");p&&(p.textContent=`Running… ${l}/${d}`)}});o.testResults=c,b("Test run complete","success")}catch(c){b(c instanceof Error?c.message:"Run failed","error")}finally{o.running=!1,o.runProgress=null,k(),y()}})}function Mn(){const e=v("#exportCommit"),t=v("#exportLang");o.exportCommitId=e.value,o.exportLang=t.value;const n=()=>{o.exportCommitId=e.value,o.exportLang=t.value,y()};e.addEventListener("change",n),t.addEventListener("change",n);const s=v("#exportPreview").textContent??"",r=_(),i=Ae(o.exportLang==="python"?"python":"typescript",r.name);h("#btnCopyExport")?.addEventListener("click",async()=>{if(!A()){b("Pro required for export","error");return}const a=await Xe(s);b(a?"Copied to clipboard":"Copy failed",a?"success":"error")}),h("#btnDownloadExport")?.addEventListener("click",()=>{if(!A()){b("Pro required for export","error");return}ze(i,s,"text/plain"),b("Download started","success")})}o.exportCommitId=null;o.exportLang="typescript";dn();un();o.exportCommitId||(o.exportCommitId=null);y();const he=o.license;an(he).then(({license:e,message:t})=>{o.license===he&&((e.tier!==o.license.tier||e.key!==o.license.key)&&(o.license=e,k(),y()),t&&b(t,"info"))}).catch(()=>{});"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})});
//# sourceMappingURL=index-D6yq9vVP.js.map
