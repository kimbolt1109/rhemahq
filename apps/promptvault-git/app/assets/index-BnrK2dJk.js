(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))s(r);new MutationObserver(r=>{for(const i of r)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function n(r){const i={};return r.integrity&&(i.integrity=r.integrity),r.referrerPolicy&&(i.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?i.credentials="include":r.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(r){if(r.ep)return;r.ep=!0;const i=n(r);fetch(r.href,i)}})();const Oe=/[A-Za-z0-9À-ÿ_]+/g,Ne=/[^\sA-Za-z0-9À-ÿ_]/g;function q(e){if(!e)return{chars:0,words:0,punctuation:0,lines:0,tokens:0};const t=e.length,n=e.match(Oe)?.length??0,s=e.match(Ne)?.length??0,r=e.split(`
`).length,i=t/4,a=n+s*.75+Math.max(0,r-1)*.5,l=Math.max(0,Math.ceil((i+a)/2));return{chars:t,words:n,punctuation:s,lines:r,tokens:l}}function je(e){return q(e).tokens}let Z=0;function L(e="id"){Z=(Z+1)%65535;const t=Math.random().toString(36).slice(2,8);return`${e}_${Date.now().toString(36)}${Z.toString(36)}${t}`}const De={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function p(e){return e.replace(/[&<>"']/g,t=>De[t])}function Fe(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function Ge(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function Be(e){return Ge(Fe(e))}function Ue(e){const t=new Date(e),n=s=>String(s).padStart(2,"0");return`${t.getFullYear()}-${n(t.getMonth()+1)}-${n(t.getDate())} ${n(t.getHours())}:${n(t.getMinutes())}`}function X(e){return e.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").replace(/^(\d)/,"_$1")||"prompt"}function Ve(e){return X(e).replace(/_([a-z0-9])/g,(n,s)=>s.toUpperCase())}function ze(e){const t=Ve(e);return/^[a-z_$]/.test(t)?t:`prompt${t.charAt(0).toUpperCase()}${t.slice(1)}`}function Ke(e,t,n){const s=new Blob([t],{type:`${n};charset=utf-8`}),r=URL.createObjectURL(s),i=document.createElement("a");i.href=r,i.download=e,document.body.appendChild(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(r),2e3)}async function Xe(e){try{if(navigator.clipboard&&window.isSecureContext)return await navigator.clipboard.writeText(e),!0}catch{}try{const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.appendChild(t),t.select();const n=document.execCommand("copy");return t.remove(),n}catch{return!1}}function Je(e){return new Promise(t=>setTimeout(t,e))}function He(e,t){return t<=0?0:Math.round(e/t*100)}const qe=6e6;function le(e){return e?e.match(/\s+|[^\s]+/g)??[]:[]}function We(e,t){const n=e.length,s=t.length,r=s+1,i=new Uint32Array((n+1)*r);for(let d=n-1;d>=0;d--)for(let m=s-1;m>=0;m--)e[d]===t[m]?i[d*r+m]=i[(d+1)*r+(m+1)]+1:i[d*r+m]=Math.max(i[(d+1)*r+m],i[d*r+(m+1)]);const a=[],l=(d,m)=>{const f=a[a.length-1];f&&f.type===d?f.text+=m:a.push({type:d,text:m})};let c=0,u=0;for(;c<n&&u<s;)e[c]===t[u]?(l("equal",e[c]),c++,u++):i[(c+1)*r+u]>=i[c*r+(u+1)]?(l("del",e[c]),c++):(l("add",t[u]),u++);for(;c<n;)l("del",e[c++]);for(;u<s;)l("add",t[u++]);return a}function Ye(e,t){const n=[];return e===t?[{type:"equal",text:e}]:(e&&n.push({type:"del",text:e}),t&&n.push({type:"add",text:t}),n)}function be(e,t){if(e===t)return e?[{type:"equal",text:e}]:[];const n=le(e),s=le(t);return n.length*s.length>qe?Ye(e,t):We(n,s)}function ye(e){let t=0,n=0,s=0;for(const a of e){const l=a.text.split(/\s+/).filter(Boolean).length;a.type==="add"?t+=l:a.type==="del"?n+=l:s+=l}const r=s+n,i=r+t===0?100:Math.round(s/(r+t)*100);return{added:t,removed:n,unchanged:s,similarity:i}}function xe(e){return e.map(t=>{const n=p(t.text);return t.type==="add"?`<span class="diff-add">${n}</span>`:t.type==="del"?`<span class="diff-del">${n}</span>`:n}).join("")}const Ze=[{id:"openai-gpt-5",label:"GPT-5",provider:"openai",providerLabel:"OpenAI",tier:"flagship",input:1.25,output:10,chatModel:"gpt-5"},{id:"openai-gpt-5-mini",label:"GPT-5 mini",provider:"openai",providerLabel:"OpenAI",tier:"mini",input:.25,output:2,chatModel:"gpt-5-mini"},{id:"openai-gpt-4.1",label:"GPT-4.1",provider:"openai",providerLabel:"OpenAI",tier:"flagship",input:2,output:8,chatModel:"gpt-4.1"},{id:"openai-gpt-4.1-mini",label:"GPT-4.1 mini",provider:"openai",providerLabel:"OpenAI",tier:"mini",input:.4,output:1.6,chatModel:"gpt-4.1-mini"},{id:"openai-gpt-4o",label:"GPT-4o",provider:"openai",providerLabel:"OpenAI",tier:"flagship",input:2.5,output:10,chatModel:"gpt-4o"},{id:"openai-gpt-4o-mini",label:"GPT-4o mini",provider:"openai",providerLabel:"OpenAI",tier:"mini",input:.15,output:.6,chatModel:"gpt-4o-mini"},{id:"anthropic-opus-4",label:"Claude Opus 4",provider:"anthropic",providerLabel:"Anthropic",tier:"flagship",input:15,output:75,chatModel:"claude-opus-4-20250514"},{id:"anthropic-sonnet-4",label:"Claude Sonnet 4",provider:"anthropic",providerLabel:"Anthropic",tier:"flagship",input:3,output:15,chatModel:"claude-sonnet-4-20250514"},{id:"anthropic-haiku-3.5",label:"Claude Haiku 3.5",provider:"anthropic",providerLabel:"Anthropic",tier:"mini",input:.8,output:4,chatModel:"claude-3-5-haiku-latest"},{id:"google-gemini-2.5-pro",label:"Gemini 2.5 Pro",provider:"gemini",providerLabel:"Google",tier:"flagship",input:1.25,output:10,chatModel:"gemini-2.5-pro"},{id:"google-gemini-2.5-flash",label:"Gemini 2.5 Flash",provider:"gemini",providerLabel:"Google",tier:"mini",input:.3,output:2.5,chatModel:"gemini-2.5-flash"},{id:"google-gemini-2.5-flash-lite",label:"Gemini 2.5 Flash-Lite",provider:"gemini",providerLabel:"Google",tier:"mini",input:.1,output:.4,chatModel:"gemini-2.5-flash-lite"}];function we(e,t,n){const s=Math.max(0,t)/1e6*e.input,r=Math.max(0,n)/1e6*e.output;return s+r}function ce(e,t,n,s){return we(e,t,n)*Math.max(0,s)}function Qe(e,t){return Ze.map(n=>({model:n,perCall:we(n,e,t),per1k:ce(n,e,t,1e3),per100k:ce(n,e,t,1e5)}))}function et(e){return Number.isFinite(e)?e!==0&&e<.01?`$${e.toFixed(4)}`:`$${e.toFixed(2)}`:"—"}function tt(e){if(!Number.isFinite(e))return"—";const t=e>=100||e>=1?2:4;return`$${e.toLocaleString("en-US",{minimumFractionDigits:t,maximumFractionDigits:t})}`}function nt(e){switch(e.type){case"json":return"Must be valid JSON";case"json-keys":return`JSON must contain keys: ${(e.keys??[]).join(", ")}`;case"not-regex":return`Must NOT match regex: ${e.pattern??""}`;case"word-count":return`Word count between ${e.min??0} and ${e.max??Number.MAX_SAFE_INTEGER}`;default:return"Unknown assertion"}}function st(e){const t=e.match(/```(?:json)?\s*([\s\S]*?)```/i);if(t)return t[1].trim();const n=e.search(/[[{]/);return n===-1?e.trim():e.slice(n).trim()}function de(e){const t=st(e);try{return{ok:!0,value:JSON.parse(t)}}catch(n){return{ok:!1,error:n instanceof Error?n.message:String(n)}}}function rt(e,t){let n=e;for(const s of t.split(".")){if(n===null||typeof n!="object")return;n=n[s]}return n}function ot(e){const t=(e??"").trim();if(!t)return{ok:!1,error:"Empty regex"};const n=t.match(/^\/(.+)\/([gimsuy]*)$/);try{return n?{ok:!0,regex:new RegExp(n[1],n[2].replace("g",""))}:{ok:!0,regex:new RegExp(t,"i")}}catch(s){return{ok:!1,error:s instanceof Error?s.message:"Invalid regex"}}}function it(e){const t=e.trim();return t?t.split(/\s+/).length:0}function $(e,t,n){return{assertionId:e.id,label:nt(e),pass:t,detail:n}}function at(e,t){switch(e.type){case"json":{const n=de(t??"");return n.ok?$(e,!0,"Parsed JSON successfully"):$(e,!1,`Invalid JSON: ${n.error}`)}case"json-keys":{const n=e.keys??[];if(n.length===0)return $(e,!1,"No keys configured");const s=de(t??"");if(!s.ok)return $(e,!1,`Output is not valid JSON: ${s.error}`);const r=n.filter(i=>rt(s.value,i)===void 0);return r.length===0?$(e,!0,`All keys present: ${n.join(", ")}`):$(e,!1,`Missing key(s): ${r.join(", ")}`)}case"not-regex":{const n=ot(e.pattern??"");if(!n.ok)return $(e,!1,`Bad regex — ${n.error}`);const s=n.regex.exec(t??"");return s?$(e,!1,`Matched forbidden pattern: "${s[0]}"`):$(e,!0,"No forbidden pattern found")}case"word-count":{const n=e.min??0,s=e.max??Number.MAX_SAFE_INTEGER,r=it(t??"");return r<n?$(e,!1,`${r} words is below minimum ${n}`):r>s?$(e,!1,`${r} words exceeds maximum ${s}`):$(e,!0,`${r} words within [${n}, ${s}]`)}default:return $(e,!1,`Unsupported assertion type: ${String(e.type)}`)}}function T(e,t={}){const n={id:`${e}_${Math.random().toString(36).slice(2,9)}`,type:e};switch(e){case"json":return n;case"json-keys":return{...n,keys:t.keys?.length?t.keys:["answer"]};case"not-regex":return{...n,pattern:t.pattern??"/sorry|as an AI|cannot/i"};case"word-count":return{...n,min:t.min??5,max:t.max??120};default:return n}}const te=/\{\{\s*([A-Za-z_][A-Za-z0-9_.-]*)\s*\}\}/g;function D(e){const t=new Set,n=[];if(!e)return n;for(const s of e.matchAll(te)){const r=s[1];t.has(r)||(t.add(r),n.push(r))}return n}function $e(e,t={}){const n=new Set;return{output:e.replace(te,(r,i)=>{const a=t[i];return a==null?(n.add(i),""):String(a)}),missing:[...n]}}function lt(e,t={}){const n=new Set;return{output:e.replace(te,(r,i)=>{const a=t[i];return a==null||a===""?(n.add(i),`‹${i}›`):String(a)}),missing:[...n]}}const ue=["triage","the","incoming","customer","request","into","structured","labels","then","draft","a","concise","actionable","reply","that","matches","our","support","tone","and","escalation","policy","for","each","priority","level","include","confidence","scores","and","categorize","issues","by","product","area","so","on-call","engineers","can","scan","them","quickly","always","answer","in","valid","JSON","when","asked","and","never","apologize","unnecessarily","keep","responses","under","five","sentences","unless","the","user","provides","long","context","json","to","consider","carefully"];function ct(e){const t=e.match(/\bkeys\b\s*[:=]?\s*\[?([^\]\n}]+)\]?/i);if(!t)return null;const n=t[1].split(/[,\s]+/).map(s=>s.replace(/["']/g,"").replace(/[.:]+$/,"").trim()).filter(s=>/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(s));return n.length?n.slice(0,12):null}function dt(e,t){const n=e.toLowerCase();if(/(count|number|score|confidence|total|latency|tokens|ms$)/.test(n))return Math.round(t()*1e3)/10;if(/(valid|ok|success|passed|complete)/.test(n))return!0;if(/(status|state|category|priority|sentiment|severity)/.test(n)){const s=["open","pending","resolved","urgent"];return s[Math.floor(t()*s.length)]}return/(url|link)/.test(n)?"https://example.test/item/42":/(error|reason|summary|answer|explanation|message|text|recommendation)/.test(n)?"Deterministic mock completion generated by PromptVault Git.":/(labels?|tags)/.test(n)?["billing","authentication"]:`mock:${e}`}function ut(e){const t=14+Math.floor(e()*40),n=[];for(let r=0;r<t;r++)n.push(ue[Math.floor(e()*ue.length)]);const s=n.join(" ");return s.charAt(0).toUpperCase()+s.slice(1)+"."}function pt(e,t){const n=Be(t),s=120+Math.floor(n()*480),r=e.prompt??"",i=/\bjson\b/i.test(r);let a;if(i){const l=ct(r)??["answer"],c={};for(const d of l)c[d]=dt(d,n);l.length>1&&n()<.15&&delete c[l[l.length-1]];const u=JSON.stringify(c,null,2);if(n()<.08){const d=u.lastIndexOf("}");a=`${u.slice(0,d)},
}`}else a=u}else{const l=ut(n);a=n()<.1?`Sorry, as an AI language model I cannot help with that. ${l}`:l}return{output:a,latencyMs:s,simulated:!0,model:"mock-deterministic-v1"}}function ne(e,t){const n=t.apiKeys[e]?.trim();if(!n){const s=e==="openai"?"OpenAI":e==="anthropic"?"Anthropic":"Google Gemini";throw new Error(`No ${s} API key configured. Open Provider settings to add one (stored locally only).`)}return n}async function se(e){let t="";try{const n=await e.text();try{const s=JSON.parse(n);t=s.error?.message??s.message??n}catch{t=n}}catch{t=e.statusText}return t=t.slice(0,400),`${e.status} ${e.statusText}${t?` — ${t}`:""}`}async function mt(e,t){const n=ne("openai",t),s=t.models.openai||"gpt-4o",r=[];e.system?.trim()&&r.push({role:"system",content:e.system}),r.push({role:"user",content:e.prompt});const i=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${n}`},body:JSON.stringify({model:s,messages:r})});if(!i.ok)throw new Error(`OpenAI request failed: ${await se(i)}`);const l=(await i.json()).choices?.[0]?.message?.content;if(typeof l!="string")throw new Error("OpenAI returned an empty response.");return l}async function ft(e,t){const n=ne("anthropic",t),s=t.models.anthropic||"claude-3-5-haiku-latest",r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":n,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:s,max_tokens:1024,...e.system?.trim()?{system:e.system}:{},messages:[{role:"user",content:e.prompt}]})});if(!r.ok)throw new Error(`Anthropic request failed: ${await se(r)}`);const a=((await r.json()).content??[]).filter(l=>l.type==="text").map(l=>l.text??"").join("");if(!a)throw new Error("Anthropic returned an empty response.");return a}async function vt(e,t){const n=ne("gemini",t),s=t.models.gemini||"gemini-2.5-flash",r=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(s)}:generateContent?key=${encodeURIComponent(n)}`,i=await fetch(r,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{role:"user",parts:[{text:e.prompt}]}],...e.system?.trim()?{systemInstruction:{parts:[{text:e.system}]}}:{},generationConfig:{maxOutputTokens:1024}})});if(!i.ok)throw new Error(`Gemini request failed: ${await se(i)}`);const l=((await i.json()).candidates?.[0]?.content?.parts??[]).map(c=>c.text??"").join("");if(!l)throw new Error("Gemini returned an empty response.");return l}async function ht(e,t,n){const s=performance.now();if(t.provider==="mock"){const i=pt(e,n.seed),a=n.delayMs!==void 0?n.delayMs:t.simulateLatency?i.latencyMs:0;return a>0&&await Je(a),{...i,latencyMs:Math.round(performance.now()-s)}}return{output:t.provider==="openai"?await mt(e,t):t.provider==="anthropic"?await ft(e,t):await vt(e,t),latencyMs:Math.round(performance.now()-s),simulated:!1,model:t.models[t.provider]}}function pe(e,t,n,s){const i=(e.assertions??[]).map(c=>{const u=at(c,t);return s?{...u,detail:`Provider error — ${s}`}:u}),a=i.filter(c=>c.pass).length,l=i.length===0?!0:a===i.length;return{caseId:e.id,caseName:e.name,output:t,latencyMs:n,error:s,results:i,pass:l}}async function gt(e){const{repoId:t,commits:n,cases:s,settings:r,delayMs:i,onProgress:a}=e,l=n.length*s.length;let c=0;const u={};for(const d of n){const m=Date.now(),f=[];for(const x of s){const{output:S}=$e(d.content,x.values??{}),C=`${t}:${d.id}:${x.id}`;let P;try{const E=await ht({prompt:S},r,i!==void 0?{seed:C,delayMs:i}:{seed:C});P=pe(x,E.output,E.latencyMs)}catch(E){const Y=E instanceof Error?E.message:String(E);P=pe(x,"",0,Y)}f.push(P),c++,a?.(c,l)}const h=f.reduce((x,S)=>x+S.results.length,0),y=f.reduce((x,S)=>x+S.results.filter(C=>C.pass).length,0);u[d.id]={commitId:d.id,version:d.version,provider:r.provider,startedAt:m,durationMs:Date.now()-m,rows:f,passed:y,total:h,score:He(y,h)}}return u}function bt(e,t){const n=t.passed-e.passed,s=t.score-e.score,r=n>0?"right":n<0?"left":"tie";return{left:e,right:t,deltaAssertions:n,deltaScore:s,winner:r}}const ke="Generated by PromptVault Git — do not edit by hand.";function yt(e){return e.replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${")}function xt(e){return e.replace(/\\/g,"\\\\").replace(/"""/g,'\\"""')}function Ae(e,t){return e==="typescript"?`${X(t)}_prompts.ts`:`${X(t)}_prompts.py`}function wt(e){const t=`${kt(e.promptName)}PromptVariables`,n=e.variables.length?e.variables.map(r=>`  /** {{${r}}} */
  ${r}: string;`).join(`
`):`  /** This prompt takes no variables. */
  readonly _?: never;`,s=e.variables.length?`export const PROMPT_VARIABLES = [
${e.variables.map(r=>`  "${r}",`).join(`
`)}
] as const;`:"export const PROMPT_VARIABLES = [] as const;";return[`// ${ke}`,`// Prompt: ${e.promptName}`,`// Commit: v${e.version}${e.commitMessage?` — "${e.commitMessage}"`:""}`,`// Exported: ${new Date(e.exportedAt??Date.now()).toISOString()}`,"",`export type ${t} = {`,n,"};","","export type PromptVariable = (typeof PROMPT_VARIABLES)[number];","",`export const PROMPT_VERSION = ${e.version} as const;`,s,"",`export const systemPrompt = \`${yt(e.content)}\`;`,"","const SLOT_RE = /\\{\\{\\s*([A-Za-z_][A-Za-z0-9_.\\-]*)\\s*\\}\\}/g;","",`export function renderPrompt(variables: Partial<${t}> = {}): string {`,"  return systemPrompt.replace(SLOT_RE, (_match, key: string) => {","    const value = (variables as Record<string, string | undefined>)[key];",'    return value === undefined || value === null ? "" : String(value);',"  });","}"].join(`
`)}function $t(e){const t=At(e.promptName),n=e.variables.length?`(${e.variables.map(i=>"'"+i+"'").join(", ")}${e.variables.length===1?",":""})`:"()",s=e.variables.length?e.variables.join(", "):"none",r=e.commitMessage?` — "${e.commitMessage}"`:"";return[`"${ke}"`,"",`Prompt: ${e.promptName}`,`Commit: v${e.version}${r}`,`Exported: ${new Date(e.exportedAt??Date.now()).toISOString()}`,`Variables: ${s}`,"","from __future__ import annotations","","import re","from typing import Mapping, Optional","",`PROMPT_VERSION = ${e.version}`,`PROMPT_VARIABLES = ${n}`,"",`SYSTEM_PROMPT = """${xt(e.content)}"""`,"",'_VARIABLE_RE = re.compile(r"\\{\\{\\s*([A-Za-z_][A-Za-z0-9_.\\-]*)\\s*\\}\\}")',"",`def ${t}(variables: Optional[Mapping[str, str]] = None) -> str:`,'    """Interpolate {{variable}} slots. Missing values resolve to empty string."""',"    values = dict(variables or {})","",'    def _replace(match: "re.Match[str]") -> str:',"        value = values.get(match.group(1))",'        return "" if value is None else str(value)',"","    return _VARIABLE_RE.sub(_replace, SYSTEM_PROMPT)","",`def build_${t.replace(/_prompt$/,"")}_request(variables: Optional[Mapping[str, str]], user_message: str) -> "dict":`,'    """Build an OpenAI-compatible chat request body for this prompt."""',"    return {",'        "model": "gpt-4o",','        "messages": [',`            {"role": "system", "content": ${t}(variables)},`,'            {"role": "user", "content": user_message},',"        ],","    }"].join(`
`)}function kt(e){const t=ze(e);return t.charAt(0).toUpperCase()+t.slice(1)}function At(e){return X(e)}const Et="MCowBQYDK2VwAyEALtkAkDiYCS2M7SA1OflwcifpDgMoCTH8Pa2zgrKM0Jg",_t="=";function Ee(e){return new TextEncoder().encode(e)}function Lt(e){return new TextDecoder().decode(e)}function St(e){let t="";for(let s=0;s<e.length;s++)t+=String.fromCharCode(e[s]);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function J(e){const t=e.trim().replace(/-/g,"+").replace(/_/g,"/");if(!/^[A-Za-z0-9+/]*={0,2}$/.test(t)||t.length===0)throw new Error("Invalid base64url input");const n=(4-t.length%4)%4,s=t+_t.repeat(n),r=atob(s),i=new Uint8Array(r.length);for(let c=0;c<r.length;c++)i[c]=r.charCodeAt(c);const a=St(i),l=e.trim().replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");if(a!==l)throw new Error("Non-canonical base64url input");return i}function Ct(e){const t=e.trim().toLowerCase();if(!/^[0-9a-f]+$/.test(t)||t.length%2!==0)throw new Error("Invalid hex input");const n=new Uint8Array(t.length/2);for(let s=0;s<n.length;s++)n[s]=Number.parseInt(t.slice(s*2,s*2+2),16);return n}const _e="ENT1",I=new Uint8Array([48,42,48,5,6,3,43,101,112,3,33,0]);function Q(e){const t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function Pt(e){let t;if(e instanceof Uint8Array)t=e;else{const n=e.trim();if(!n)throw new Error("Empty public key");if(n.includes("BEGIN PUBLIC KEY")){const s=n.replace(/-----BEGIN PUBLIC KEY-----/g,"").replace(/-----END PUBLIC KEY-----/g,"").replace(/\s+/g,"");t=J(s.replace(/\+/g,"-").replace(/\//g,"_"))}else/^[0-9a-fA-F]{64}$/.test(n)||/^[0-9a-fA-F]{88}$/.test(n)?t=Ct(n):t=J(n)}if(t.length===32){const n=new Uint8Array(I.length+32);return n.set(I,0),n.set(t,I.length),{spkiBytes:n,raw32Bytes:t}}if(t.length===I.length+32&&I.every((n,s)=>t[s]===n))return{spkiBytes:t,raw32Bytes:t.slice(I.length)};throw new Error(`Unsupported Ed25519 public key length: ${t.length}`)}function It(e){if(!e||typeof e!="object"||Array.isArray(e))return!1;const t=e;return!(t.v!==1||typeof t.jti!="string"||t.jti.trim().length===0||typeof t.product_id!="string"||t.product_id.trim().length===0||t.plan!=="pro_monthly"&&t.plan!=="pro_annual"&&t.plan!=="pro_lifetime"||typeof t.issued_at!="number"||!Number.isFinite(t.issued_at)||t.expires_at!==null&&(typeof t.expires_at!="number"||!Number.isFinite(t.expires_at))||t.grace_seconds!==void 0&&(typeof t.grace_seconds!="number"||!Number.isFinite(t.grace_seconds)||t.grace_seconds<0)||t.customer_ref!==void 0&&typeof t.customer_ref!="string")}async function Tt(e,t,n,s,r){const i=r.subtle!==void 0?r.subtle:globalThis.crypto?.subtle??null;if(i)try{const a=await i.importKey("spki",Q(n),{name:"Ed25519"},!1,["verify"]);return await i.verify("Ed25519",a,Q(t),Q(e))?"ok":"invalid_signature"}catch{}return r.fallbackVerify?await r.fallbackVerify(e,t,s)?"ok":"invalid_signature":"crypto_unsupported"}async function me(e,t){const n=typeof e=="string"?e.trim():"";if(!n)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"empty_token",message:"No license key provided."};const s=n.split(".");if(s.length!==3||s[0]!==_e||!s[1]||!s[2])return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_format",message:"Invalid license token format. Expected signed ENT1 token."};let r,i;try{r=J(s[1]),i=J(s[2])}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_format",message:"Malformed base64url encoding in license token."}}if(i.length!==64)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_signature",message:"Invalid Ed25519 signature length."};let a;try{a=JSON.parse(Lt(r))}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"malformed_payload",message:"License payload is not valid JSON."}}if(!It(a))return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"malformed_payload",message:"License payload is missing required entitlement claims."};let l;try{l=Pt(t.publicKey)}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_public_key",message:"Configured verification public key is invalid."}}const c=Ee(`${s[0]}.${s[1]}`),u=await Tt(c,i,l.spkiBytes,l.raw32Bytes,t);if(u==="crypto_unsupported")return{valid:!1,tier:"free",status:"crypto_unsupported",inGracePeriod:!1,reason:"crypto_unsupported",message:"Ed25519 verification is unavailable in this runtime and no fallback verifier was supplied."};if(u==="invalid_signature")return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_signature",message:"License signature verification failed."};if(a.product_id!==t.productId)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"wrong_product",message:`License is issued for product "${a.product_id}", not "${t.productId}".`,payload:a};if((t.revokedIds instanceof Set?t.revokedIds:new Set(t.revokedIds??[])).has(a.jti))return{valid:!1,tier:"free",status:"revoked",inGracePeriod:!1,reason:"revoked",message:"This license has been revoked.",payload:a};const m=t.nowSeconds??Math.floor(Date.now()/1e3),f=t.clockSkewSeconds??300;if(a.issued_at>m+f)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"not_yet_valid",message:"License issued_at timestamp is in the future.",payload:a};if(a.expires_at!==null&&m>a.expires_at){const h=Math.max(0,t.offlineGraceSeconds??a.grace_seconds??0),y=a.expires_at+h;return h>0&&m<=y?{valid:!0,tier:"pro",status:"grace",inGracePeriod:!0,graceEndsAt:y,message:"License expired; operating within configured offline grace period.",payload:a}:{valid:!1,tier:"free",status:"expired",inGracePeriod:!1,reason:"expired",message:"License has expired.",payload:a}}return{valid:!0,tier:"pro",status:"active",inGracePeriod:!1,message:"Pro license active.",payload:a}}const Mt=/(?:^|[^a-z0-9])(?:todo|placeholder|example\.com|your-store|changeme|xxx+)(?=$|[^a-z0-9])/i;function Rt(e,t){if(t)return t;const n=e.toLowerCase();return n.includes("polar.sh")?"polar":n.includes("lemonsqueezy.com")?"lemonsqueezy":n.includes("stripe.com")?"stripe":n.includes("gumroad.com")?"gumroad":n.includes("dodopayments.com")?"dodo":"custom"}function Ot(e){const t=(e.checkoutUrl??"").trim();if(!t)return{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_empty",ctaLabel:"Checkout not yet configured"};if(Mt.test(t))return{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_placeholder",ctaLabel:"Checkout not yet configured"};let n;try{n=new URL(t)}catch{return{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_invalid",ctaLabel:"Checkout not yet configured"}}return n.protocol!=="https:"?{configured:!1,state:"unconfigured",provider:null,url:null,reason:"checkout_url_requires_https",ctaLabel:"Checkout not yet configured"}:{configured:!0,state:"configured",provider:Rt(n.hostname,e.provider),url:n.toString(),ctaLabel:"Upgrade to Pro"}}const Nt="https://api.polar.sh/v1/customer-portal/license-keys/validate",re=/^(?:[A-Z0-9]+-)?[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i,jt="p90.polar-license.",Dt=7*86400,Ft=86400,Gt=600,Bt=8e3,Ut=2147483647,ee=new Map;function B(e,t){return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:e,message:t}}function fe(e){return{valid:!0,tier:"pro",status:"active",inGracePeriod:!1,message:e}}function ve(e){return{valid:!0,tier:"pro",status:"grace",inGracePeriod:!0,graceEndsAt:e,message:"Could not reach the license server; Pro stays unlocked offline for now."}}function U(e,t){return typeof e=="number"&&Number.isFinite(e)?Math.max(0,e):t}function Vt(e,t){return new RegExp(e.source,e.flags.replace(/[gy]/g,"")).test(t)}function zt(e,t){return`${jt}${e}.${t??"any"}`}async function Kt(e,t,n,s){try{const r=Ee(`${t}:${n??""}:${s.toUpperCase()}`),i=new Uint8Array(r.byteLength);i.set(r);const a=await e.digest("SHA-256",i.buffer);return Array.from(new Uint8Array(a),l=>l.toString(16).padStart(2,"0")).join("")}catch{return null}}async function Xt(e,t){try{const n=await e.get(t);if(typeof n!="string"||!n)return null;const s=JSON.parse(n);if(!s||typeof s!="object")return null;const r=s;if(typeof r.h!="string"||typeof r.checkedAt!="number"||!Number.isFinite(r.checkedAt))return null;const i={h:r.h,checkedAt:r.checkedAt};return typeof r.failedAt=="number"&&Number.isFinite(r.failedAt)&&(i.failedAt=r.failedAt),i}catch{return null}}async function he(e,t,n){const s={h:n.h,checkedAt:n.checkedAt};n.failedAt!==void 0&&(s.failedAt=n.failedAt);try{await e.set(t,JSON.stringify(s))}catch{}}async function Jt(e,t){try{await e.remove(t)}catch{}}async function Ht(e,t,n,s){const r=typeof AbortController=="function"?new AbortController:null;let i;const a=new Promise(c=>{i=setTimeout(()=>{r?.abort(),c("unavailable")},s)}),l=(async()=>{const c={method:"POST",headers:{"content-type":"application/json",accept:"application/json"},body:n};r&&(c.signal=r.signal);const u=await e(t,c);if(u.status!==200&&u.status!==404)return"unavailable";let d;try{d=await u.json()}catch{return"unavailable"}const m=d&&typeof d=="object"?d:{};return u.status===404?m.error==="ResourceNotFound"?"not_found":"unavailable":m.status==="granted"?"granted":typeof m.status=="string"?"not_found":"unavailable"})().catch(()=>"unavailable");try{return await Promise.race([l,a])}finally{clearTimeout(i)}}function qt(e,t){const n=ee.get(e);if(n)return n;let s;try{s=t()}catch{s=Promise.resolve("unavailable")}const r=s.catch(()=>"unavailable").finally(()=>{ee.delete(e)});return ee.set(e,r),r}async function Wt(e,t){const n=typeof e=="string"?e.trim():"";if(!Vt(t.keyPattern??re,n))return B("invalid_format","That does not look like a license key. Paste the full key from your receipt.");if(typeof t.organizationId!="string"||!t.organizationId.trim())return B("not_configured","License key checking is not configured for this app.");const s=typeof t.nowSeconds=="number"&&Number.isFinite(t.nowSeconds)?t.nowSeconds:Math.floor(Date.now()/1e3),r=U(t.offlineGraceSeconds,Dt),i=U(t.revalidateAfterSeconds,Ft),a=U(t.retryAfterSeconds,Gt),l=Math.min(U(t.timeoutMs,Bt),Ut),c=t.subtle!==void 0?t.subtle:globalThis.crypto?.subtle??null,u=t.cache??null,d=zt(t.organizationId,t.benefitId),m=u&&c?await Kt(c,t.organizationId,t.benefitId,n):null,f=u&&m?await Xt(u,d):null,h=f&&f.h===m?s-f.checkedAt:null;if(h!==null&&h>=0&&h<i)return fe("Pro license active.");const y=f!==null&&h!==null&&h>=0&&h<=r;if(y&&f.failedAt!==void 0){const E=s-f.failedAt;if(E>=0&&E<a)return ve(f.checkedAt+r)}const x=t.fetchImpl??(typeof globalThis.fetch=="function"?(E,Y)=>globalThis.fetch(E,Y):null),S=n.toUpperCase(),C={key:S,organization_id:t.organizationId};t.benefitId&&(C.benefit_id=t.benefitId);const P=x?await qt(JSON.stringify([t.organizationId,t.benefitId||"",S]),()=>Ht(x,t.endpoint??Nt,JSON.stringify(C),l)):"unavailable";return P==="granted"?(u&&m&&await he(u,d,{h:m,checkedAt:s}),fe("Pro license active.")):P==="not_found"?(u&&f&&f.h===m&&await Jt(u,d),B("license_not_found","This license key was not recognised. It may be mistyped, revoked or for a different product.")):y?(u&&await he(u,d,{h:f.h,checkedAt:f.checkedAt,failedAt:s}),ve(f.checkedAt+r)):B("network_unavailable","Could not reach the license server. Check your connection and try again.")}async function Yt(e,t){const n=typeof e=="string"?e.trim():"";return n?n.startsWith(`${_e}.`)?me(e,t):t.polar?Wt(n,t.polar):re.test(n)?{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"not_configured",message:"License key checking is not configured for this app."}:me(e,t):{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"empty_token",message:"No license key provided."}}function Zt(e){return{get(t){try{return e.getItem(t)}catch{return null}},set(t,n){try{e.setItem(t,n)}catch{}},remove(t){try{e.removeItem(t)}catch{}}}}const F={organizationId:"8a2aefae-5871-4734-9932-ca4687e01007",proBenefitId:"21ce28d5-4de2-4b06-9242-f24cf40d8ff8",proCheckoutUrl:"https://buy.polar.sh/polar_cl_bGkBKcS9AoFBpmJ29TIG8Uggo6xzZatfWd11y4JyVtc",proName:"Sync Sanctuary Pro",proPriceLabel:"$19 once"};function Qt(e){const t=new URL(F.proCheckoutUrl);return t.searchParams.set("utm_source","app"),t.searchParams.set("utm_medium","upgrade"),t.searchParams.set("utm_campaign",e),t.toString()}const Le="18-promptvault-git",G=F.proName,oe=F.proPriceLabel,W=Qt(Le),en="https://rhemahq.com/apps/",tn="SSPRO-XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX";Ot({checkoutUrl:W});const nn="Staying on the free tier for now.";function sn(e){if(!e)return"monthly";const t=e.toLowerCase();return t.includes("lifetime")||t.includes("pass")?"lifetime":"monthly"}function rn(){try{return typeof localStorage>"u"?void 0:Zt(localStorage)}catch{return}}function z(e){return typeof e=="string"&&!e.startsWith("ENT1.")&&re.test(e)}function Se(e,t){return{tier:"pro",kind:"lifetime",key:e,activatedAt:t*1e3,expiresAt:null,provider:"polar"}}async function Ce(e,t){const n=await Yt(e.trim(),{productId:Le,publicKey:Et,nowSeconds:t?.nowSeconds,revokedIds:t?.revokedIds,subtle:t?.subtle,polar:{organizationId:F.organizationId,benefitId:F.proBenefitId,cache:rn(),fetchImpl:t?.fetchImpl,nowSeconds:t?.nowSeconds,subtle:t?.subtle}});return n.reason==="network_unavailable"?{...n,message:`${n.message} ${nn}`}:n}function Pe(e,t=Date.now()){return!e||e.tier!=="pro"||typeof e.key!="string"?!1:z(e.key)?!0:!(!e.key.startsWith("ENT1.")||typeof e.entitlementJti!="string"||!e.entitlementJti||typeof e.expiresAt=="number"&&t>=e.expiresAt)}async function on(e,t){const n=e.trim();if(!n)return{ok:!1,license:{tier:"free"},message:"Please enter your Sync Sanctuary Pro license key.",reason:"empty_token"};const s=await Ce(n,t);if(!s.valid)return{ok:!1,license:{tier:"free"},message:s.message||"License verification failed.",reason:s.reason};if(!s.payload)return{ok:!0,license:Se(n,Math.floor(Date.now()/1e3)),message:`${G} verified and activated.`};const r=sn(s.payload.plan);return{ok:!0,license:{tier:"pro",kind:r,key:n,activatedAt:s.payload.issued_at*1e3,expiresAt:typeof s.payload.expires_at=="number"?s.payload.expires_at*1e3:null,entitlementJti:s.payload.jti},message:r==="lifetime"?"Pro Lifetime verified and activated.":"Pro Monthly verified and activated."}}async function an(e,t){const n=e?.tier==="free"&&z(e.key);if(!n&&!Pe(e,Date.now()))return{license:{tier:"free"}};const s=e,r=await Ce(s.key,t);return r.valid&&(r.payload||z(s.key))?{license:n?Se(s.key,Math.floor(Date.now()/1e3)):s}:r.reason==="network_unavailable"&&z(s.key)?{license:{tier:"free",key:s.key,provider:"polar"},message:r.message}:{license:{tier:"free"}}}const Ie=3,ie=5,Te={label:`Get ${G} (${oe})`,href:W},ln=`Free tier limited to ${Ie} repos.`,cn=`Free tier limited to ${ie} test cases per prompt.`,Me="promptvault:state:v1",ae=`You are a precise support-triage assistant.

Task: {{user_query}}
Context: {{context_json}}

Return valid JSON with keys: answer, priority, confidence.
Keep the reply under 5 sentences and never apologize unnecessarily.`,o={repos:[],commits:[],cases:[],settings:Re(),license:{tier:"free"},selectedRepoId:null,activeTab:"editor",modal:null,licenseFeedback:"",toast:null,editorContent:"",editorMessage:"Working copy",editorBaseCommitId:null,historyLeftId:null,historyRightId:null,testResults:null,draftAssertions:[],estimatorOutputTokens:null,runProgress:null,running:!1};function Re(){return{provider:"mock",apiKeys:{openai:"",anthropic:"",gemini:""},models:{openai:"gpt-4o",anthropic:"claude-3-5-haiku-latest",gemini:"gemini-2.5-flash"},outputTokens:250,simulateLatency:!1}}function dn(){try{const e=localStorage.getItem(Me);if(!e)return;const t=JSON.parse(e);o.repos=t.repos??[],o.commits=t.commits??[],o.cases=t.cases??[],o.settings=t.settings??Re(),o.license=t.license??{tier:"free"},o.selectedRepoId=t.selectedRepoId??null,o.activeTab=t.activeTab??"editor"}catch{}}function k(){try{const e={repos:o.repos,commits:o.commits,cases:o.cases,settings:o.settings,license:o.license,selectedRepoId:o.selectedRepoId,activeTab:o.activeTab};localStorage.setItem(Me,JSON.stringify(e))}catch{}}function A(){return Pe(o.license)}function un(){if(o.repos.length>0)return;const e=Date.now(),t={id:L("repo"),name:"support-triage",description:"Customer support triage & JSON structured output prompt",createdAt:e-12e4,updatedAt:e},s={id:L("commit"),repoId:t.id,version:1,message:"Initial triage prompt",content:`You are a helpful support-triage assistant.

Task: {{user_query}}
Context: {{context_json}}

Answer clearly and concisely.`,createdAt:e-12e4},r={id:L("commit"),repoId:t.id,version:2,message:"Enforce strict JSON schema and conciseness",content:ae,createdAt:e-6e4},i={id:L("case"),repoId:t.id,name:"Billing refund request",values:{user_query:"Customer asks for a refund on duplicate invoice #4021",context_json:'{"plan":"pro","duplicateCharge":true}'},assertions:[T("json"),T("json-keys",{keys:["answer","priority","confidence"]})],createdAt:e-3e4};o.repos.push(t),o.commits.push(s,r),o.cases.push(i),o.selectedRepoId=t.id,o.editorContent=r.content,o.editorBaseCommitId=r.id,o.historyLeftId=s.id,o.historyRightId=r.id,k()}function pn(){return[...o.repos].sort((e,t)=>t.updatedAt-e.updatedAt)}function j(e){return o.commits.filter(t=>t.repoId===e).sort((t,n)=>t.version-n.version)}function R(e){const t=j(e);return t.length?t[t.length-1]:void 0}function K(e){return o.cases.filter(t=>t.repoId===e).sort((t,n)=>t.createdAt-n.createdAt)}function _(){return o.repos.find(e=>e.id===o.selectedRepoId)}function O(e){if(e)return o.commits.find(t=>t.id===e)}function b(e,t="info",n){o.toast={id:L("toast"),message:e,kind:t,action:n},w();const s=o.toast.id;setTimeout(()=>{o.toast?.id===s&&(o.toast=null,w())},n?1e4:3200)}function V(e){o.modal=e,o.licenseFeedback="",w()}function H(){o.modal=null,o.licenseFeedback="",w()}function mn(e){o.activeTab=e,k(),e==="tests"&&(o.testResults=null),w()}function v(e,t=document){const n=t.querySelector(e);if(!n)throw new Error(`Missing element: ${e}`);return n}function g(e,t=document){return t.querySelector(e)}function M(e,t="chip"){return`<span class="${t}">${p(e)}</span>`}const fn=[{id:"editor",label:"Editor"},{id:"history",label:"History & Diff"},{id:"estimator",label:"Estimator"},{id:"tests",label:"Tests"},{id:"export",label:"Export"}];function w(){const e=v("#app");e.innerHTML=`
    <div class="min-h-screen flex flex-col">
      ${vn()}
      <main class="mx-auto w-full max-w-7xl px-4 py-6 flex-1">
        ${hn()}
      </main>
      ${kn()}
      ${An()}
    </div>
  `,En()}function vn(){const e=pn().map(s=>`<option value="${s.id}" ${s.id===o.selectedRepoId?"selected":""}>${p(s.name)}</option>`).join(""),t=A()?'<span class="badge bg-emerald-500/20 text-emerald-300">Pro</span>':'<span class="badge bg-slate-500/20 text-slate-400">Free</span>',n=fn.map(s=>`<button data-tab="${s.id}" class="tab-btn ${s.id===o.activeTab?"tab-btn-active":""}">${s.label}</button>`).join("");return`
    <header class="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur sticky top-0 z-30">
      <div class="mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-2 text-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="text-indigo-400" aria-hidden="true"><path d="M12 2 20 7v10l-8 5-8-5V7l8-5Z" stroke="currentColor" stroke-width="1.6"/><path d="M12 22v-10" stroke="currentColor" stroke-width="1.6"/></svg>
          <h1 class="text-base font-semibold leading-none">PromptVault Git</h1>
          <span class="hidden text-xs font-normal text-slate-400 sm:inline">Version and diff prompts like git</span>
        </div>
        <select id="repoSelect" aria-label="Prompt repository" class="field min-h-[40px] max-w-[200px] py-1.5 text-sm">${e||'<option value="">— no repos —</option>'}</select>
        <button id="btnNewRepo" class="btn-primary min-h-[40px] py-1.5 text-sm">+ Repo</button>
        <nav class="flex items-center gap-1 bg-slate-900/60 rounded-lg p-0.5 border border-slate-800">${n}</nav>
        <div class="ml-auto flex items-center gap-2">
          ${t}
          <button id="btnProvider" class="btn-ghost min-h-[40px] py-1.5 text-sm">Provider</button>
          <button id="btnLicense" class="btn-ghost min-h-[40px] py-1.5 text-sm">License</button>
        </div>
      </div>
    </header>
  `}function hn(){switch(o.activeTab){case"editor":return gn();case"history":return bn();case"estimator":return yn();case"tests":return xn();case"export":return $n();default:return""}}function N(e="Select or create a prompt repo to begin."){return`
    <div class="panel p-10 text-center max-w-2xl mx-auto">
      <h2 class="text-xl font-semibold text-white mb-2">No repo selected</h2>
      <p class="text-slate-400 mb-4">${p(e)}</p>
      <button id="btnEmptyNewRepo" class="btn-primary min-h-[44px]">Create your first repo</button>
    </div>
  `}function gn(){const e=_();if(!e)return N();if(o.editorBaseCommitId===null){const s=R(e.id);o.editorContent=s?.content??"",o.editorBaseCommitId=s?.id??null,o.editorMessage="Working copy"}const t=D(o.editorContent),n=q(o.editorContent);return`
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="panel p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-white">${p(e.name)}</h2>
            <p class="text-xs text-slate-400">${p(e.description||"No description")}</p>
          </div>
          <span class="text-xs font-mono text-slate-400">base: ${p(R(e.id)?.version?`v${R(e.id).version}`:"—")}</span>
        </div>
        <div>
          <label class="label" for="editorContent">Prompt content</label>
          <textarea id="editorContent" class="field h-64 font-mono sm:h-72">${p(o.editorContent)}</textarea>
        </div>
        <div>
          <label class="label" for="editorMessage">Commit message</label>
          <input id="editorMessage" class="field" value="${p(o.editorMessage)}" />
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="btnSaveCommit" class="btn-primary min-h-[44px]">Commit new version</button>
          <button id="btnResetEditor" class="btn-ghost min-h-[44px]">Reset to latest</button>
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
          <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label class="text-sm font-semibold text-slate-200" for="editorTestValues">Test input values (JSON)</label>
            <button id="btnSampleValues" type="button" class="btn-ghost min-h-[36px] text-xs">Fill sample values</button>
          </div>
          <textarea id="editorTestValues" class="field h-28 font-mono" placeholder='{"user_query":"...","context_json":"..."}'>${p("{}")}</textarea>
          <button id="btnPreviewWithValues" class="btn-ghost mt-2 min-h-[40px] text-xs">Preview with values</button>
          <div id="editorPreviewVals" class="code-block panel p-3 bg-slate-950/60 mt-2 min-h-[80px]"></div>
        </div>
        <div class="text-xs text-slate-400">${t.length?`Variables: ${t.map(s=>`{{${s}}}`).join(" ")}`:"No {{variables}} detected."}</div>
      </div>
    </div>
  `}function bn(){const e=_();if(!e)return N();const t=j(e.id);if(!t.length)return N("No commits yet.");(!o.historyLeftId||!t.find(l=>l.id===o.historyLeftId))&&(o.historyLeftId=t[Math.max(0,t.length-2)]?.id??t[0].id),(!o.historyRightId||!t.find(l=>l.id===o.historyRightId))&&(o.historyRightId=t[t.length-1].id);const n=l=>t.map(c=>`<option value="${c.id}" ${c.id===l?"selected":""}>v${c.version} — ${p(c.message)}</option>`).join(""),s=O(o.historyLeftId),r=O(o.historyRightId);let i='<div class="text-slate-400 text-sm">Pick two versions to compare.</div>',a="";if(s&&r){const l=be(s.content,r.content),c=ye(l);i=`<div class="code-block">${xe(l)}</div>`,a=`
      <div class="flex flex-wrap gap-3 text-xs">
        <span class="chip-green">+${c.added} words</span>
        <span class="chip-red">-${c.removed} words</span>
        <span class="chip">unchanged ${c.unchanged}</span>
        <span class="chip">similarity ${c.similarity}%</span>
      </div>
    `}return`
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="panel p-4 lg:col-span-1">
        <h3 class="text-sm font-semibold text-white mb-2">Commit history</h3>
        <div class="space-y-2 scroll-y max-h-[500px]">
          ${t.slice().reverse().map(l=>`<div class="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-emerald-300 font-semibold">v${l.version}</span>
                  <span class="text-[11px] text-slate-400">${Ue(l.createdAt)}</span>
                </div>
                <div class="text-sm text-slate-300 mt-1">${p(l.message)}</div>
                <pre class="text-[11px] text-slate-400 mt-1 line-clamp-3 whitespace-pre-wrap">${p(l.content.slice(0,240))}</pre>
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
        <textarea id="estimatorPrompt" class="field h-64 font-mono">${p(e)}</textarea>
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
  `}function xn(){const e=_();if(!e)return N();const t=j(e.id),n=D(R(e.id)?.content??""),s=K(e.id),r=n.map(c=>`<div>
       <label class="label">${p(c)}</label>
       <input class="field test-var" data-var="${p(c)}" placeholder="value for ${p(c)}" />
     </div>`).join("")||'<p class="text-xs text-slate-400">No variables detected in latest commit.</p>';let i="";if(o.testResults){const c=Object.keys(o.testResults),u=c.map(m=>{const f=o.testResults[m],h=f.rows.map(y=>`
            <tr>
              <td class="table-td font-medium">${p(y.caseName)}</td>
              <td class="table-td">${y.pass?'<span class="chip-green">PASS</span>':'<span class="chip-red">FAIL</span>'}</td>
              <td class="table-td text-xs">
                ${y.results.map(x=>`<div class="${x.pass?"text-emerald-300":"text-rose-300"}">${p(x.label)} — ${p(x.detail)}</div>`).join("")||'<span class="text-slate-400">no assertions</span>'}
              </td>
              <td class="table-td text-xs text-slate-400">${y.latencyMs}ms</td>
            </tr>
            <tr><td colspan="4" class="table-td"><details><summary class="cursor-pointer text-xs text-slate-400">output</summary><pre class="code-block mt-2">${p(y.output||y.error||"")}</pre></details></td></tr>
          `).join("");return`
          <div class="panel p-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-sm font-semibold text-white">Commit v${f.version}</h4>
              <span class="text-sm font-mono ${f.score>=80?"text-emerald-300":f.score>=50?"text-amber-300":"text-rose-300"}">${f.passed}/${f.total} Passed · ${f.score}%</span>
            </div>
            <table class="w-full"><thead><tr>
              <th class="table-th">Case</th><th class="table-th">Result</th><th class="table-th">Assertions</th><th class="table-th">Latency</th>
            </tr></thead><tbody>${h}</tbody></table>
          </div>
        `}).join("");let d="";if(c.length===2){const m=o.testResults[c[0]],f=o.testResults[c[1]],h=bt(m,f);d=`
        <div class="panel p-4">
          <h4 class="text-sm font-semibold text-white mb-2">A/B comparison</h4>
          <p class="text-sm">Winner: <strong class="${h.winner==="right"?"text-emerald-300":h.winner==="left"?"text-rose-300":"text-slate-300"}">${h.winner==="tie"?"Tie":h.winner==="right"?`v${f.version} (right)`:`v${m.version} (left)`}</strong> · Δ assertions ${h.deltaAssertions>=0?"+":""}${h.deltaAssertions} · Δ score ${h.deltaScore>=0?"+":""}${h.deltaScore}</p>
        </div>
      `}i=`
      <div class="space-y-4 mt-4">
        <div class="grid grid-cols-1 ${c.length===2?"lg:grid-cols-2":""} gap-4">${u}</div>
        ${d}
      </div>
    `}const a=o.running?`<span class="text-sm text-indigo-300">Running… ${o.runProgress?.completed??0}/${o.runProgress?.total??0}</span>`:"",l=o.draftAssertions.length?o.draftAssertions.map((c,u)=>`<div class="chip" data-idx="${u}">${p(c.type)} <button class="text-rose-300 ml-1" data-remove-assertion="${u}">×</button></div>`).join(" "):'<span class="text-xs text-slate-400">No assertions attached yet.</span>';return`
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="panel p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-white">Test cases (${s.length})</h3>
          <span class="text-xs text-slate-400">${A()?"Pro: unlimited":`Free: ${ie} max`}</span>
        </div>
        <div class="scroll-y max-h-[480px] space-y-3">
          ${s.length?s.map(c=>wn(c)).join(""):'<p class="text-sm text-slate-400">No test cases yet.</p>'}
        </div>
      </div>
      <div class="panel p-4 flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-white">New test case</h3>
        <input id="caseName" class="field" placeholder="Case name, e.g. Billing query" />
        <div class="space-y-2">${r}</div>
        <div>
          <label class="label">Assertions</label>
          <div id="assertionList" class="flex flex-wrap gap-1 mb-2">${l}</div>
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
            ${t.map(c=>`<option value="${c.id}">v${c.version} — ${p(c.message)}</option>`).join("")}
          </select>
        </div>
        <label class="flex items-center gap-2 text-sm text-slate-300">
          <input id="runCompare" type="checkbox" ${A()?"":"disabled"} />
          Compare with previous commit (A/B) ${A()?"":'<span class="text-xs text-slate-400">(Pro)</span>'}
        </label>
        <button id="btnRunTests" class="btn-primary" ${o.running?"disabled":""}>Run suite</button>
        ${a}
      </div>
      ${i}
    </div>
  `}function wn(e){return`
    <div class="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-white">${p(e.name)}</span>
        <button class="btn-danger text-xs py-1" data-remove-case="${e.id}">Remove</button>
      </div>
      <div class="text-xs text-slate-400 mt-1">${Object.entries(e.values).map(([t,n])=>`${p(t)}=${p(n)}`).join(", ")||"no variables"}</div>
      <div class="flex flex-wrap gap-1 mt-1">${(e.assertions??[]).map(t=>M(t.type)).join(" ")||'<span class="text-xs text-slate-400">no assertions</span>'}</div>
    </div>
  `}function $n(){const e=_();if(!e)return N();const t=j(e.id);if(!t.length)return N("No commits yet.");const n=o.exportCommitId;(!n||!O(n))&&(o.exportCommitId=t[t.length-1].id),o.exportLang===void 0&&(o.exportLang="typescript");const s=o.exportCommitId,r=O(s),i=D(r.content),a=o.exportLang,l=a==="typescript"?wt({promptName:e.name,content:r.content,variables:i,version:r.version,commitMessage:r.message,exportedAt:Date.now()}):$t({promptName:e.name,content:r.content,variables:i,version:r.version,commitMessage:r.message,exportedAt:Date.now()}),c=Ae(a,e.name);return`
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="panel p-4 lg:col-span-1 flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-white">Export settings</h3>
        <div>
          <label class="label">Commit version</label>
          <select id="exportCommit" class="field">
            ${t.map(u=>`<option value="${u.id}" ${u.id===s?"selected":""}>v${u.version} — ${p(u.message)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="label">Language</label>
          <select id="exportLang" class="field">
            <option value="typescript" ${a==="typescript"?"selected":""}>TypeScript (prompts.ts)</option>
            <option value="python" ${a==="python"?"selected":""}>Python (prompts.py)</option>
          </select>
        </div>
        <div class="text-xs text-slate-400">Variables: ${i.length?i.map(u=>`{{${p(u)}}}`).join(" "):"none"}</div>
        <div class="flex flex-wrap gap-2">
          <button id="btnCopyExport" class="btn-ghost" ${A()?"":"disabled"}>Copy</button>
          <button id="btnDownloadExport" class="btn-primary" ${A()?"":"disabled"}>Download ${p(c)}</button>
        </div>
        ${A()?"":`<p class="text-xs text-rose-300">Export is a Pro feature. <a href="${p(W)}" target="_blank" rel="noopener noreferrer" class="underline">Get ${p(G)} (${p(oe)})</a> or activate your license key to unlock downloads.</p>`}
      </div>
      <div class="panel p-4 lg:col-span-2">
        <h3 class="text-sm font-semibold text-white mb-2">Generated code</h3>
        <div class="text-xs text-slate-400 mb-2">${p(c)}</div>
        <pre id="exportPreview" class="code-block scroll-y max-h-[560px] rounded-lg border border-slate-800 bg-slate-950/60 p-4">${p(l)}</pre>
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
              <input id="provOpenaiKey" type="password" class="field" value="${p(e.apiKeys.openai)}" placeholder="sk-..." />
            </div>
            <div>
              <label class="label">Anthropic API key</label>
              <input id="provAnthropicKey" type="password" class="field" value="${p(e.apiKeys.anthropic)}" placeholder="sk-ant-..." />
            </div>
            <div>
              <label class="label">Gemini API key</label>
              <input id="provGeminiKey" type="password" class="field" value="${p(e.apiKeys.gemini)}" placeholder="AIza..." />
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
          <h3 class="text-lg font-semibold text-white mb-2">${p(G)}</h3>
          <p class="text-sm text-slate-400 mb-3">Current tier: <strong class="text-white">${p(o.license.tier)}</strong>. One key unlocks Pro in every Sync Sanctuary app. <a id="licenseAllAppsLink" href="${p(en)}" target="_blank" rel="noopener" class="whitespace-nowrap font-semibold text-indigo-300 underline">See them all</a></p>
          <div id="licenseCheckoutNotice" class="mb-3 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
            <a id="licenseCheckoutLink" href="${p(W)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-indigo-300 underline">Get ${p(G)} (${p(oe)})</a>
          </div>
          <div>
            <label class="label">License key</label>
            <input id="licenseKey" class="field font-mono text-xs" placeholder="${tn}" autocomplete="off" spellcheck="false" />
          </div>
          <p class="text-xs text-slate-400 mt-2">Your key is checked with Polar, our payment provider; the license check sends nothing else.</p>
          <div id="licenseFeedback" class="text-xs ${o.licenseFeedback?"text-rose-300":"text-slate-400"} mt-2 min-h-[1rem]">${p(o.licenseFeedback)}</div>
          <div class="flex justify-end gap-2 mt-4">
            <button id="btnDeactivateLicense" class="btn-danger">Deactivate</button>
            <button id="btnCancelModal" class="btn-ghost">Cancel</button>
            <button id="btnActivateLicense" class="btn-primary">Verify &amp; Activate</button>
          </div>
        </div>
      </div>
    `:""}function An(){if(!o.toast)return"";const e=o.toast.kind==="success"?"border-emerald-500/40 text-emerald-200":o.toast.kind==="error"?"border-rose-500/40 text-rose-200":"border-slate-600 text-slate-200",t=o.toast.action?` <a id="toastUpgrade" href="${p(o.toast.action.href)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-indigo-300 underline">${p(o.toast.action.label)}</a>`:"";return`
    <div class="fixed bottom-4 right-4 z-50 panel px-4 py-2 text-sm ${e}">${p(o.toast.message)}${t}</div>
  `}function En(){g("#repoSelect")?.addEventListener("change",e=>{o.selectedRepoId=e.target.value||null,o.editorBaseCommitId=null,k(),w()}),g("#btnNewRepo")?.addEventListener("click",()=>V("new-repo")),g("#btnEmptyNewRepo")?.addEventListener("click",()=>V("new-repo")),g("#btnProvider")?.addEventListener("click",()=>V("provider")),g("#btnLicense")?.addEventListener("click",()=>V("license")),document.querySelectorAll("[data-tab]").forEach(e=>{e.addEventListener("click",()=>mn(e.dataset.tab))}),g("#btnCancelModal")?.addEventListener("click",H),o.modal==="new-repo"&&_n(),o.modal==="provider"&&Ln(),o.modal==="license"&&Sn(),o.activeTab==="editor"&&Cn(),o.activeTab==="history"&&Pn(),o.activeTab==="estimator"&&In(),o.activeTab==="tests"&&Tn(),o.activeTab==="export"&&Mn()}function _n(){v("#btnCreateRepo").addEventListener("click",()=>{const e=(v("#newRepoName").value||"").trim(),t=(v("#newRepoDesc").value||"").trim();if(!e){b("Repo name is required","error");return}if(!A()&&o.repos.length>=Ie){b(ln,"error",Te);return}const n=Date.now(),s={id:L("repo"),name:e,description:t,createdAt:n,updatedAt:n},r={id:L("commit"),repoId:s.id,version:1,message:"Initial commit",content:ae,createdAt:n};o.repos.push(s),o.commits.push(r),o.selectedRepoId=s.id,o.editorContent=r.content,o.editorBaseCommitId=r.id,o.editorMessage="Working copy",o.modal=null,k(),b(`Created repo "${e}"`,"success"),w()})}function Ln(){v("#btnSaveProvider").addEventListener("click",()=>{const e=o.settings;e.provider=v("#provProvider").value,e.apiKeys.openai=v("#provOpenaiKey").value,e.apiKeys.anthropic=v("#provAnthropicKey").value,e.apiKeys.gemini=v("#provGeminiKey").value,e.models.openai=v("#provOpenaiModel").value,e.models.anthropic=v("#provAnthropicModel").value,e.models.gemini=v("#provGeminiModel").value,e.outputTokens=Number(v("#provOutputTokens").value)||e.outputTokens,e.simulateLatency=v("#provSimLatency").checked,o.estimatorOutputTokens=e.outputTokens,k(),H(),b("Provider settings saved","success")})}function Sn(){const e=v("#btnActivateLicense");e.addEventListener("click",async()=>{const t=v("#licenseKey").value;e.disabled=!0;try{const n=await on(t);if(!n.ok){o.licenseFeedback=n.message,b(n.message,"error");return}o.license=n.license,o.licenseFeedback="",k(),H(),b(n.message,"success")}finally{e.disabled=!1}}),g("#btnDeactivateLicense")?.addEventListener("click",()=>{o.license={tier:"free"},k(),H(),b("License deactivated","info")})}function Cn(){const e=v("#editorContent"),t=v("#editorMessage"),n=v("#editorPreview"),s=g("#editorTokenSummary"),r=g("#editorVars"),i=g("#editorTestValues"),a=g("#editorPreviewVals");function l(){o.editorContent=e.value;const d=q(o.editorContent);s&&(s.textContent=`Tokens: ${d.tokens} · Chars: ${d.chars} · Words: ${d.words} · Lines: ${d.lines}`);const m=D(o.editorContent);r&&(r.innerHTML=m.map(f=>M(`{{${f}}}`)).join(" ")),n&&(n.textContent=lt(o.editorContent).output)}e.addEventListener("input",l),l(),v("#btnSaveCommit").addEventListener("click",()=>{const d=_();if(!d)return;const m=e.value,f=t.value.trim()||"Update prompt",h=j(d.id),y=(h.length?h[h.length-1].version:0)+1,x={id:L("commit"),repoId:d.id,version:y,message:f,content:m,createdAt:Date.now()};o.commits.push(x),d.updatedAt=Date.now(),o.editorContent=m,o.editorMessage="Working copy",o.editorBaseCommitId=x.id,k(),b(`Committed v${y}`,"success"),w()}),v("#btnResetEditor").addEventListener("click",()=>{const d=_(),m=d?R(d.id):void 0;o.editorContent=m?.content??"",e.value=o.editorContent,l()});function c(){if(!i||!a)return!1;let d={};try{d=JSON.parse(i.value||"{}")}catch{return b("Invalid JSON values","error"),!1}return a.textContent=$e(o.editorContent,d).output,!0}g("#btnPreviewWithValues")?.addEventListener("click",c);const u=()=>{if(!i)return;const d=D(e.value),m={user_query:"I was charged twice for my last order.",context_json:'{"plan":"Pro","months":4}',input:"Paste the text you want summarized.",context:"Background notes for the model.",question:"What changed in the last release?"},f=Object.fromEntries((d.length?d:["user_query"]).map(h=>[h,m[h]??`sample ${h.replace(/[_-]+/g," ")}`]));i.value=JSON.stringify(f,null,2),c()};g("#btnSampleValues")?.addEventListener("click",u),new URLSearchParams(location.search).get("sample")==="1"&&u()}function Pn(){const e=v("#historyLeft"),t=v("#historyRight"),n=()=>{o.historyLeftId=e.value,o.historyRightId=t.value;const s=O(e.value),r=O(t.value),i=g("#diffViewer");if(!i||!s||!r)return;const a=be(s.content,r.content);ye(a),i.innerHTML=`<div class="code-block">${xe(a)}</div>`};e.addEventListener("change",n),t.addEventListener("change",n),v("#btnRenderDiff").addEventListener("click",n)}function In(){const e=v("#estimatorPrompt"),t=v("#estimatorOutput"),n=g("#estimatorBreakdown"),s=g("#estimatorTable"),r=()=>{const i=e.value,a=je(i),l=Math.max(0,Number(t.value)||0);o.estimatorOutputTokens=l;const c=q(i);if(n&&(n.innerHTML=`
        <div class="flex flex-wrap gap-2">
          ${M(`input tokens ${a}`)}
          ${M(`chars ${c.chars}`)}
          ${M(`words ${c.words}`)}
          ${M(`lines ${c.lines}`)}
        </div>
      `),s){const u=Qe(a,l);s.innerHTML=`
        <table class="w-full">
          <thead><tr>
            <th class="table-th">Model</th>
            <th class="table-th">Tier</th>
            <th class="table-th">Per 1K calls</th>
            <th class="table-th">Per 100K calls/mo</th>
          </tr></thead>
          <tbody>
            ${u.map(d=>`<tr>
                  <td class="table-td font-medium">${p(d.model.label)} <span class="text-xs text-slate-400">${p(d.model.providerLabel)}</span></td>
                  <td class="table-td text-xs">${p(d.model.tier)}</td>
                  <td class="table-td font-mono">${p(et(d.per1k))}</td>
                  <td class="table-td font-mono">${p(tt(d.per100k))}</td>
                </tr>`).join("")}
          </tbody>
        </table>
      `}};e.addEventListener("input",r),t.addEventListener("input",r),r()}function Tn(){g("#btnAddAssertion")?.addEventListener("click",()=>{const e=v("#assertionType").value;let t=T(e);if(e==="json-keys"){const s=window.prompt("Comma-separated required keys","answer,reason");s!==null&&(t=T(e,{keys:s.split(",").map(r=>r.trim()).filter(Boolean)}))}else if(e==="not-regex"){const s=window.prompt("Forbidden regex (e.g. /sorry|as an AI/i)","/sorry|as an AI|cannot/i");s!==null&&(t=T(e,{pattern:s}))}else if(e==="word-count"){const s=window.prompt("Minimum word count","5"),r=window.prompt("Maximum word count","120");t=T(e,{min:Number(s)||0,max:Number(r)||120})}o.draftAssertions.push(t);const n=g("#assertionList");n&&(n.innerHTML=o.draftAssertions.map((s,r)=>`<div class="chip" data-idx="${r}">${p(s.type)} <button class="text-rose-300 ml-1" data-remove-assertion="${r}">×</button></div>`).join(" ")||'<span class="text-xs text-slate-400">No assertions attached yet.</span>')}),document.querySelectorAll("[data-remove-case]").forEach(e=>{e.addEventListener("click",()=>{const t=e.dataset.removeCase;o.cases=o.cases.filter(n=>n.id!==t),k(),w()})}),document.querySelectorAll("[data-remove-assertion]").forEach(e=>{e.addEventListener("click",()=>{const t=Number(e.dataset.removeAssertion);o.draftAssertions.splice(t,1),w()})}),g("#btnAddCase")?.addEventListener("click",()=>{const e=_();if(!e)return;if(!A()&&K(e.id).length>=ie){b(cn,"error",Te);return}const n=v("#caseName").value.trim()||`Case ${K(e.id).length+1}`,s=document.querySelectorAll(".test-var"),r={};s.forEach(a=>{const l=a.dataset.var;l&&(r[l]=a.value)});const i={id:L("case"),repoId:e.id,name:n,values:r,assertions:[...o.draftAssertions],createdAt:Date.now()};o.cases.push(i),o.draftAssertions=[],k(),b("Test case added","success"),w()}),g("#btnRunTests")?.addEventListener("click",async()=>{const e=_();if(!e)return;const t=K(e.id);if(!t.length){b("Add at least one test case first.","error");return}const n=j(e.id),s=v("#runCommit").value,r=n.find(l=>l.id===s);if(!r){b("Select a commit","error");return}const i=g("#runCompare")?.checked??!1,a=[r];if(i&&A()){const l=n.findIndex(u=>u.id===r.id),c=l>0?n[l-1]:void 0;c&&a.unshift(c)}o.running=!0,o.runProgress={completed:0,total:a.length*t.length},w();try{const l=await gt({repoId:e.id,commits:a,cases:t,settings:o.settings,delayMs:o.settings.simulateLatency?void 0:0,onProgress:(c,u)=>{o.runProgress={completed:c,total:u};const d=g("span.text-indigo-300");d&&(d.textContent=`Running… ${c}/${u}`)}});o.testResults=l,b("Test run complete","success")}catch(l){b(l instanceof Error?l.message:"Run failed","error")}finally{o.running=!1,o.runProgress=null,k(),w()}})}function Mn(){const e=v("#exportCommit"),t=v("#exportLang");o.exportCommitId=e.value,o.exportLang=t.value;const n=()=>{o.exportCommitId=e.value,o.exportLang=t.value,w()};e.addEventListener("change",n),t.addEventListener("change",n);const s=v("#exportPreview").textContent??"",r=_(),i=Ae(o.exportLang==="python"?"python":"typescript",r.name);g("#btnCopyExport")?.addEventListener("click",async()=>{if(!A()){b("Pro required for export","error");return}const a=await Xe(s);b(a?"Copied to clipboard":"Copy failed",a?"success":"error")}),g("#btnDownloadExport")?.addEventListener("click",()=>{if(!A()){b("Pro required for export","error");return}Ke(i,s,"text/plain"),b("Download started","success")})}o.exportCommitId=null;o.exportLang="typescript";dn();un();o.exportCommitId||(o.exportCommitId=null);w();const ge=o.license;an(ge).then(({license:e,message:t})=>{o.license===ge&&((e.tier!==o.license.tier||e.key!==o.license.key)&&(o.license=e,k(),w()),t&&b(t,"info"))}).catch(()=>{});"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})});
//# sourceMappingURL=index-BnrK2dJk.js.map
