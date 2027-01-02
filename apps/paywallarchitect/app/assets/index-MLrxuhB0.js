(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))a(r);new MutationObserver(r=>{for(const l of r)if(l.type==="childList")for(const i of l.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&a(i)}).observe(document,{childList:!0,subtree:!0});function n(r){const l={};return r.integrity&&(l.integrity=r.integrity),r.referrerPolicy&&(l.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?l.credentials="include":r.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function a(r){if(r.ep)return;r.ep=!0;const l=n(r);fetch(r.href,l)}})();function me(t="tier"){return`${t}_${Math.random().toString(36).slice(2,9)}`}const Ke="MCowBQYDK2VwAyEALtkAkDiYCS2M7SA1OflwcifpDgMoCTH8Pa2zgrKM0Jg",qe="=";function Le(t){return new TextEncoder().encode(t)}function Ve(t){return new TextDecoder().decode(t)}function Ye(t){let e="";for(let a=0;a<t.length;a++)e+=String.fromCharCode(t[a]);return btoa(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function ae(t){const e=t.trim().replace(/-/g,"+").replace(/_/g,"/");if(!/^[A-Za-z0-9+/]*={0,2}$/.test(e)||e.length===0)throw new Error("Invalid base64url input");const n=(4-e.length%4)%4,a=e+qe.repeat(n),r=atob(a),l=new Uint8Array(r.length);for(let c=0;c<r.length;c++)l[c]=r.charCodeAt(c);const i=Ye(l),o=t.trim().replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");if(i!==o)throw new Error("Non-canonical base64url input");return l}function Je(t){const e=t.trim().toLowerCase();if(!/^[0-9a-f]+$/.test(e)||e.length%2!==0)throw new Error("Invalid hex input");const n=new Uint8Array(e.length/2);for(let a=0;a<n.length;a++)n[a]=Number.parseInt(e.slice(a*2,a*2+2),16);return n}const Ee="ENT1",E=new Uint8Array([48,42,48,5,6,3,43,101,112,3,33,0]);function fe(t){const e=new Uint8Array(t.byteLength);return e.set(t),e.buffer}function We(t){let e;if(t instanceof Uint8Array)e=t;else{const n=t.trim();if(!n)throw new Error("Empty public key");if(n.includes("BEGIN PUBLIC KEY")){const a=n.replace(/-----BEGIN PUBLIC KEY-----/g,"").replace(/-----END PUBLIC KEY-----/g,"").replace(/\s+/g,"");e=ae(a.replace(/\+/g,"-").replace(/\//g,"_"))}else/^[0-9a-fA-F]{64}$/.test(n)||/^[0-9a-fA-F]{88}$/.test(n)?e=Je(n):e=ae(n)}if(e.length===32){const n=new Uint8Array(E.length+32);return n.set(E,0),n.set(e,E.length),{spkiBytes:n,raw32Bytes:e}}if(e.length===E.length+32&&E.every((n,a)=>e[a]===n))return{spkiBytes:e,raw32Bytes:e.slice(E.length)};throw new Error(`Unsupported Ed25519 public key length: ${e.length}`)}function Ze(t){if(!t||typeof t!="object"||Array.isArray(t))return!1;const e=t;return!(e.v!==1||typeof e.jti!="string"||e.jti.trim().length===0||typeof e.product_id!="string"||e.product_id.trim().length===0||e.plan!=="pro_monthly"&&e.plan!=="pro_annual"&&e.plan!=="pro_lifetime"||typeof e.issued_at!="number"||!Number.isFinite(e.issued_at)||e.expires_at!==null&&(typeof e.expires_at!="number"||!Number.isFinite(e.expires_at))||e.grace_seconds!==void 0&&(typeof e.grace_seconds!="number"||!Number.isFinite(e.grace_seconds)||e.grace_seconds<0)||e.customer_ref!==void 0&&typeof e.customer_ref!="string")}async function Qe(t,e,n,a,r){var i;const l=r.subtle!==void 0?r.subtle:((i=globalThis.crypto)==null?void 0:i.subtle)??null;if(l)try{const o=await l.importKey("spki",fe(n),{name:"Ed25519"},!1,["verify"]);return await l.verify("Ed25519",o,fe(e),fe(t))?"ok":"invalid_signature"}catch{}return r.fallbackVerify?await r.fallbackVerify(t,e,a)?"ok":"invalid_signature":"crypto_unsupported"}async function xe(t,e){const n=typeof t=="string"?t.trim():"";if(!n)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"empty_token",message:"No license key provided."};const a=n.split(".");if(a.length!==3||a[0]!==Ee||!a[1]||!a[2])return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_format",message:"Invalid license token format. Expected signed ENT1 token."};let r,l;try{r=ae(a[1]),l=ae(a[2])}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_format",message:"Malformed base64url encoding in license token."}}if(l.length!==64)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_signature",message:"Invalid Ed25519 signature length."};let i;try{i=JSON.parse(Ve(r))}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"malformed_payload",message:"License payload is not valid JSON."}}if(!Ze(i))return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"malformed_payload",message:"License payload is missing required entitlement claims."};let o;try{o=We(e.publicKey)}catch{return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_public_key",message:"Configured verification public key is invalid."}}const c=Le(`${a[0]}.${a[1]}`),m=await Qe(c,l,o.spkiBytes,o.raw32Bytes,e);if(m==="crypto_unsupported")return{valid:!1,tier:"free",status:"crypto_unsupported",inGracePeriod:!1,reason:"crypto_unsupported",message:"Ed25519 verification is unavailable in this runtime and no fallback verifier was supplied."};if(m==="invalid_signature")return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"invalid_signature",message:"License signature verification failed."};if(i.product_id!==e.productId)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"wrong_product",message:`License is issued for product "${i.product_id}", not "${e.productId}".`,payload:i};if((e.revokedIds instanceof Set?e.revokedIds:new Set(e.revokedIds??[])).has(i.jti))return{valid:!1,tier:"free",status:"revoked",inGracePeriod:!1,reason:"revoked",message:"This license has been revoked.",payload:i};const p=e.nowSeconds??Math.floor(Date.now()/1e3),h=e.clockSkewSeconds??300;if(i.issued_at>p+h)return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"not_yet_valid",message:"License issued_at timestamp is in the future.",payload:i};if(i.expires_at!==null&&p>i.expires_at){const y=Math.max(0,e.offlineGraceSeconds??i.grace_seconds??0),x=i.expires_at+y;return y>0&&p<=x?{valid:!0,tier:"pro",status:"grace",inGracePeriod:!0,graceEndsAt:x,message:"License expired; operating within configured offline grace period.",payload:i}:{valid:!1,tier:"free",status:"expired",inGracePeriod:!1,reason:"expired",message:"License has expired.",payload:i}}return{valid:!0,tier:"pro",status:"active",inGracePeriod:!1,message:"Pro license active.",payload:i}}const et="https://api.polar.sh/v1/customer-portal/license-keys/validate",Me=/^(?:[A-Z0-9]+-)?[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i,tt="p90.polar-license.",at=7*86400,nt=86400,rt=600,it=8e3,st=2147483647,pe=new Map;function Z(t,e){return{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:t,message:e}}function ve(t){return{valid:!0,tier:"pro",status:"active",inGracePeriod:!1,message:t}}function $e(t){return{valid:!0,tier:"pro",status:"grace",inGracePeriod:!0,graceEndsAt:t,message:"Could not reach the license server; Pro stays unlocked offline for now."}}function Q(t,e){return typeof t=="number"&&Number.isFinite(t)?Math.max(0,t):e}function lt(t,e){return new RegExp(t.source,t.flags.replace(/[gy]/g,"")).test(e)}function ot(t,e){return`${tt}${t}.${e??"any"}`}async function ct(t,e,n,a){try{const r=Le(`${e}:${n??""}:${a.toUpperCase()}`),l=new Uint8Array(r.byteLength);l.set(r);const i=await t.digest("SHA-256",l.buffer);return Array.from(new Uint8Array(i),o=>o.toString(16).padStart(2,"0")).join("")}catch{return null}}async function dt(t,e){try{const n=await t.get(e);if(typeof n!="string"||!n)return null;const a=JSON.parse(n);if(!a||typeof a!="object")return null;const r=a;if(typeof r.h!="string"||typeof r.checkedAt!="number"||!Number.isFinite(r.checkedAt))return null;const l={h:r.h,checkedAt:r.checkedAt};return typeof r.failedAt=="number"&&Number.isFinite(r.failedAt)&&(l.failedAt=r.failedAt),l}catch{return null}}async function ke(t,e,n){const a={h:n.h,checkedAt:n.checkedAt};n.failedAt!==void 0&&(a.failedAt=n.failedAt);try{await t.set(e,JSON.stringify(a))}catch{}}async function ut(t,e){try{await t.remove(e)}catch{}}async function mt(t,e,n,a){const r=typeof AbortController=="function"?new AbortController:null;let l;const i=new Promise(c=>{l=setTimeout(()=>{r==null||r.abort(),c("unavailable")},a)}),o=(async()=>{const c={method:"POST",headers:{"content-type":"application/json",accept:"application/json"},body:n};r&&(c.signal=r.signal);const m=await t(e,c);if(m.status!==200&&m.status!==404)return"unavailable";let f;try{f=await m.json()}catch{return"unavailable"}const p=f&&typeof f=="object"?f:{};return m.status===404?p.error==="ResourceNotFound"?"not_found":"unavailable":p.status==="granted"?"granted":typeof p.status=="string"?"not_found":"unavailable"})().catch(()=>"unavailable");try{return await Promise.race([o,i])}finally{clearTimeout(l)}}function ft(t,e){const n=pe.get(t);if(n)return n;let a;try{a=e()}catch{a=Promise.resolve("unavailable")}const r=a.catch(()=>"unavailable").finally(()=>{pe.delete(t)});return pe.set(t,r),r}async function pt(t,e){var R;const n=typeof t=="string"?t.trim():"";if(!lt(e.keyPattern??Me,n))return Z("invalid_format","That does not look like a license key. Paste the full key from your receipt.");if(typeof e.organizationId!="string"||!e.organizationId.trim())return Z("not_configured","License key checking is not configured for this app.");const a=typeof e.nowSeconds=="number"&&Number.isFinite(e.nowSeconds)?e.nowSeconds:Math.floor(Date.now()/1e3),r=Q(e.offlineGraceSeconds,at),l=Q(e.revalidateAfterSeconds,nt),i=Q(e.retryAfterSeconds,rt),o=Math.min(Q(e.timeoutMs,it),st),c=e.subtle!==void 0?e.subtle:((R=globalThis.crypto)==null?void 0:R.subtle)??null,m=e.cache??null,f=ot(e.organizationId,e.benefitId),p=m&&c?await ct(c,e.organizationId,e.benefitId,n):null,h=m&&p?await dt(m,f):null,y=h&&h.h===p?a-h.checkedAt:null;if(y!==null&&y>=0&&y<l)return ve("Pro license active.");const x=h!==null&&y!==null&&y>=0&&y<=r;if(x&&h.failedAt!==void 0){const S=a-h.failedAt;if(S>=0&&S<i)return $e(h.checkedAt+r)}const $=e.fetchImpl??(typeof globalThis.fetch=="function"?(S,I)=>globalThis.fetch(S,I):null),U=n.toUpperCase(),L={key:U,organization_id:e.organizationId};e.benefitId&&(L.benefit_id=e.benefitId);const v=$?await ft(JSON.stringify([e.organizationId,e.benefitId||"",U]),()=>mt($,e.endpoint??et,JSON.stringify(L),o)):"unavailable";return v==="granted"?(m&&p&&await ke(m,f,{h:p,checkedAt:a}),ve("Pro license active.")):v==="not_found"?(m&&h&&h.h===p&&await ut(m,f),Z("license_not_found","This license key was not recognised. It may be mistyped, revoked or for a different product.")):x?(m&&await ke(m,f,{h:h.h,checkedAt:h.checkedAt,failedAt:a}),$e(h.checkedAt+r)):Z("network_unavailable","Could not reach the license server. Check your connection and try again.")}async function ht(t,e){const n=typeof t=="string"?t.trim():"";return n?n.startsWith(`${Ee}.`)?xe(t,e):e.polar?pt(n,e.polar):Me.test(n)?{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"not_configured",message:"License key checking is not configured for this app."}:xe(t,e):{valid:!1,tier:"free",status:"invalid",inGracePeriod:!1,reason:"empty_token",message:"No license key provided."}}function gt(t){return{get(e){try{return t.getItem(e)}catch{return null}},set(e,n){try{t.setItem(e,n)}catch{}},remove(e){try{t.removeItem(e)}catch{}}}}const J={organizationId:"8a2aefae-5871-4734-9932-ca4687e01007",proBenefitId:"21ce28d5-4de2-4b06-9242-f24cf40d8ff8",proCheckoutUrl:"https://buy.polar.sh/polar_cl_bGkBKcS9AoFBpmJ29TIG8Uggo6xzZatfWd11y4JyVtc",proName:"Sync Sanctuary Pro",proPriceLabel:"$19 once"};function bt(t){const e=new URL(J.proCheckoutUrl);return e.searchParams.set("utm_source","app"),e.searchParams.set("utm_medium","upgrade"),e.searchParams.set("utm_campaign",t),e.toString()}const _e="12-paywallarchitect",ne=J.proName,re=J.proPriceLabel,yt="SSPRO-XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX",Te=bt(_e),xt="https://rhemahq.com/apps/";function P(){return{pro:!1,plan:"free",key:null,jti:null,expiresAt:null}}function Ce(t){return String(t??"").trim()}function vt(){try{return typeof localStorage>"u"?void 0:gt(localStorage)}catch{return}}function $t(t){return t==="pro_monthly"?"monthly":t==="pro_annual"?"annual":"lifetime"}function we(t){switch(t){case"empty_token":return"Enter your Sync Sanctuary Pro license key.";case"invalid_format":case"malformed_payload":return"That does not look like a license key. Paste the full key from your receipt.";case"invalid_signature":return"License token signature check failed.";case"wrong_product":return"This token is issued for a different product.";case"expired":return"This license token has expired.";case"revoked":return"This license token has been revoked.";case"license_not_found":return"This license key was not recognised. It may be mistyped, revoked or for a different product.";case"network_unavailable":return"Could not reach Polar to check the key. Check your connection and try again.";default:return"Could not verify the license key."}}async function Ne(t,e={}){var r,l;const n=Ce(t);if(!n)return{ok:!1,state:P(),reason:"empty_token",error:we("empty_token")};const a=await ht(n,{productId:_e,publicKey:e.publicKey??Ke,nowSeconds:e.nowSeconds,revokedIds:e.revokedIds,polar:{organizationId:J.organizationId,benefitId:J.proBenefitId,cache:e.cache??vt(),fetchImpl:e.fetchImpl,nowSeconds:e.nowSeconds}});return a.valid?{ok:!0,state:{pro:!0,plan:a.payload?$t(a.payload.plan):"lifetime",key:n,jti:((r=a.payload)==null?void 0:r.jti)??null,expiresAt:((l=a.payload)==null?void 0:l.expires_at)!=null?a.payload.expires_at*1e3:null}}:{ok:!1,state:P(),reason:a.reason,error:we(a.reason)}}async function kt(t,e={}){if(!t||typeof t!="object")return{state:P(),notice:""};const n=t,a=typeof n.key=="string"?Ce(n.key):"";if(!a)return{state:P(),notice:""};const r=await Ne(a,e);return r.ok?{state:r.state,notice:""}:r.reason==="network_unavailable"?{state:{...P(),key:a},notice:"Could not reach Polar to check your saved license key, so PaywallArchitect is on the Free plan for now. Your key is kept and checked again next time."}:{state:P(),notice:`Your saved license key was removed and PaywallArchitect is on the Free plan. ${r.error??""}`.trim()}}const Fe="paywallarchitect-v1";function ee(){return{tiers:[{id:me("tier"),name:"Starter",monthly:19,annual:190,lifetime:null,badge:"",cta:"Start free trial",guarantee:"7-day money-back guarantee",features:["Up to 3 projects","Core analytics","Email support"],highlighted:!1,stripeUrl:"",lemonUrl:""},{id:me("tier"),name:"Pro",monthly:49,annual:470,lifetime:249,badge:"Most Popular",cta:"Start saving receipts",guarantee:"30-day money-back guarantee · Cancel anytime",features:["Unlimited projects","Advanced analytics","Priority support","Custom domains","Team seats (5)"],highlighted:!0,stripeUrl:"",lemonUrl:""},{id:me("tier"),name:"Scale",monthly:99,annual:950,lifetime:null,badge:"",cta:"Talk to sales",guarantee:"SSO & SLA included · 30-day money-back guarantee",features:["Everything in Pro","SSO / SAML","Dedicated manager","SLA 99.99%","Audit logs"],highlighted:!1,stripeUrl:"",lemonUrl:""}],billing:"monthly",theme:"light",annualFraming:"months-free",visitors:5e3,conversionRate:.02,churnRate:.05,hybridLifetimeShare:.3,license:P()}}function wt(){try{const t=localStorage.getItem(Fe);if(!t)return ee();const e=JSON.parse(t),n=ee(),a=e.license&&typeof e.license.key=="string"?e.license.key:null;return{...n,...e,license:{...P(),key:a}}}catch{return ee()}}function Ue(t){try{localStorage.setItem(Fe,JSON.stringify(t))}catch{}}function Pt(){const t=ee();return Ue(t),t}const St=["start","get","unlock","upgrade","try","launch","save","grow","scale","boost","create","build","ship","automate","claim","grab","join","activate","discover","supercharge","talk","book","schedule","contact"],Re=["submit","click here","learn more","ok","continue","next","buy"],Pe=["guarantee","money-back","money back","refund","cancel anytime","cancel any time","no questions","risk-free","risk free","free trial","trial"];function Ie(t){if(!(t>0))return!1;const e=Math.round(t*100)/100,n=Math.floor(e);if(n%10===9)return!0;const a=Math.round((e-n)*100);return a===99||a===95||a===97||a===90}function C(t){const e=t.monthly*12;return!(e>0)||!(t.annual>0)?0:Math.max(0,(1-t.annual/e)*100)}function At(t){if(!(t.monthly>0))return 0;const e=t.monthly*12;return Math.max(0,(e-t.annual)/t.monthly)}function Lt(t){return Math.max(0,t.monthly*12-t.annual)}function se(t){return t<50?"months-free":"absolute"}function N(t,e){const n=C(t),a=At(t),r=Lt(t);if(!(t.annual>0)||n<=0)return"No annual discount";if(e==="percent")return`Save ${Math.round(n)}%`;if(e==="months-free"){const l=Math.max(1,Math.round(a));return`${l} month${l===1?"":"s"} free`}return`Save $${Math.round(r)}/yr`}function te(t){return[...t].sort((e,n)=>e.monthly-n.monthly)}function he(t,e={}){const n=e.framing??"months-free",a=[],r=te(t),l=r[0],i=r[r.length-1],o=r.length>=3?r[1]:r[r.length-1],c=d=>a.push(d);c({id:"has-3-tiers",category:"Decoy & Anchor",label:"3-tier architecture for decoy effect",description:'A 3-tier lineup lets the middle "Pro" tier act as the compromise choice. 2 tiers force a binary yes/no decision.',passed:t.length>=3,message:t.length>=3?`Good — ${t.length} tiers give buyers a compromise option.`:"Only 2 tiers: add a high anchor tier so the middle plan feels like the smart compromise.",fixLabel:t.length>=3?void 0:"Add anchor tier"});const m=t.some(d=>d.highlighted&&d.badge.trim().length>0);c({id:"pro-middle-highlighted",category:"Decoy & Anchor",label:"Middle tier visually highlighted",description:'The compromise effect only works if the target tier is badged ("Most Popular") and elevated.',passed:t.length<3?!1:((o==null?void 0:o.highlighted)??!1)&&((o==null?void 0:o.badge.trim().length)??0)>0,message:t.length<3?"Needs 3 tiers before a middle tier can be highlighted.":m?"Middle tier is badged and highlighted — the eye lands where margin lives.":'Middle tier is not highlighted: badge it "Most Popular" and elevate the card.',fixLabel:m?void 0:"Highlight middle tier"});let f=!1,p="Need at least 3 ascending tiers to evaluate the decoy ratio.";if(r.length>=3&&l.monthly>0&&o.monthly>0&&i.monthly>0){const d=o.monthly/i.monthly,g=l.monthly/o.monthly;f=d>=.45&&d<=.92&&g<=.7,p=f?`Healthy decoy geometry: Pro is ${Math.round(d*100)}% of anchor — close enough to feel like a deal.`:`Weak decoy geometry (Starter→Pro ${Math.round(g*100)}%, Pro→Anchor ${Math.round(d*100)}%). Aim for Pro at 55–85% of the anchor.`}c({id:"decoy-ratio",category:"Decoy & Anchor",label:"Decoy ratio: Pro priced near anchor",description:"Pro converts best when it sits at ~55–85% of the anchor price, making the top plan the decoy.",passed:f,message:p,fixLabel:f?void 0:"Auto-tune decoy ratio"});let h=!1,y="Need ascending prices to measure the anchor.";if(r.length>=2&&l.monthly>0&&i.monthly>0){const d=i.monthly/l.monthly;h=d>=2.5,y=h?`Strong anchor: top tier is ${d.toFixed(1)}× starter, stretching willingness-to-pay.`:`Anchor too low: top is only ${d.toFixed(1)}× starter. Raise the anchor to ≥2.5× starter.`}c({id:"anchor-high-present",category:"Decoy & Anchor",label:"High anchor ≥ 2.5× starter",description:"A premium anchor raises the reference price so every other plan feels reasonable.",passed:h,message:y,fixLabel:h?void 0:"Raise anchor tier"});const x=r.every((d,g)=>g===0||r[g-1].monthly<=d.monthly),$=t.every((d,g)=>g===0||t[g-1].monthly<=d.monthly);c({id:"price-ordering",category:"Decoy & Anchor",label:"Tiers ordered low → high",description:"Left-to-right ascending prices match reading gravity and reduce comparison friction.",passed:x&&$,message:x&&$?"Tiers ascend left → right. Comparison feels effortless.":"Tiers are out of price order — sort them ascending so value grows left → right.",fixLabel:x&&$?void 0:"Sort tiers ascending"}),t.map(C);const U=t.filter(d=>C(d)>=10&&C(d)<=35).length,L=t.length>0&&U>=Math.max(1,Math.ceil(t.length/2));c({id:"annual-discount-present",category:"Annual Framing",label:"Annual discount in the 10–35% band",description:"Under 10% nobody switches; over 35% you torch cash flow. Two months free ≈ 17% is the sweet spot.",passed:L,message:L?`${U}/${t.length} tiers sit in the 10–35% annual band.`:'Annual discount missing or outside 10–35%. Target ≈17% ("2 months free").',fixLabel:L?void 0:"Set ~17% annual discount"});const v=o.monthly>0?o:l,R=se(v.monthly),S=v.monthly<50&&n==="months-free"||v.monthly>=50&&n==="absolute"||n==="percent";c({id:"annual-framing-optimal",category:"Annual Framing",label:"Annual framing matched to price level",description:'Under $50/mo "2 months free" beats "Save 20%"; over $50/mo absolute "Save $X/yr" beats percentages (numerosity effect).',passed:S,message:S?`Framing "${N(v,n)}" fits a $${v.monthly}/mo plan.`:`For $${v.monthly}/mo, "${N(v,n)}" underperforms. Recommended: "${N(v,R)}".`,fixLabel:S?void 0:`Switch to "${R}" framing`});const I=t.length>0&&t.every(d=>d.monthly>0&&d.annual>0&&d.annual<d.monthly*12);c({id:"annual-savings-explicit",category:"Annual Framing",label:"Annual savings computed for every tier",description:'Every paid tier needs a concrete annual price so the toggle shows real savings, not "contact us".',passed:I,message:I?"Every tier has a real annual price below 12× monthly.":"Some tiers lack an annual price (or annual ≥ 12× monthly). Fill annual totals.",fixLabel:I?void 0:"Fill annual prices"});const oe=t.some(d=>(d.lifetime??0)>0);c({id:"lifetime-option",category:"Annual Framing",label:"Hybrid capture: at least one lifetime deal",description:"A single lifetime option captures price-sensitive buyers without discounting subscriptions for everyone.",passed:oe,message:oe?"Lifetime deal present — hybrid monetization unlocked.":"No lifetime/one-time option. Add one (e.g. 5× monthly) to enable the Hybrid column.",fixLabel:oe?void 0:"Add lifetime deal"});const O=t.filter(d=>d.features.length>7);c({id:"feature-count-limit",category:"Cognitive Load",label:"No tier exceeds 7 feature bullets",description:"Miller’s law: >7 ungrouped bullets cause choice paralysis. Group or trim.",passed:O.length===0,message:O.length===0?"All tiers stay within the 7-bullet working-memory budget.":`${O.map(d=>d.name).join(", ")} exceed${O.length===1?"s":""} 7 bullets — trim to the top 7.`,fixLabel:O.length===0?void 0:"Trim to 7 bullets"});let W=!0;for(let d=1;d<r.length;d++)if(r[d].features.length<r[d-1].features.length){W=!1;break}c({id:"feature-progression",category:"Cognitive Load",label:"Feature count grows with price",description:"Higher tiers must never look emptier than cheaper ones — visual density signals value.",passed:W,message:W?"Feature counts rise monotonically with price.":"A pricier tier lists fewer bullets than a cheaper one — pad it or consolidate the cheaper tier.",fixLabel:W?void 0:"Fix progression"});const G=t.filter(d=>d.features.filter(g=>g.trim().length>0).length<3);c({id:"feature-differentiation",category:"Cognitive Load",label:"Every tier lists ≥ 3 concrete features",description:"Fewer than 3 bullets makes a tier feel hollow; name outcomes, limits, and integrations explicitly.",passed:G.length===0,message:G.length===0?"Every tier names at least 3 concrete capabilities.":`${G.map(d=>d.name).join(", ")} list${G.length===1?"s":""} fewer than 3 features.`,fixLabel:G.length===0?void 0:"Pad thin tiers"});const j=(l==null?void 0:l.features.length)??0;c({id:"starter-not-bloated",category:"Cognitive Load",label:"Starter tier stays lean (≤ 5 bullets)",description:"A bloated starter cannibalizes upgrades. Keep it useful but visibly limited.",passed:j<=5,message:j<=5?`Starter lists ${j} bullets — lean enough to invite upgrades.`:`Starter lists ${j} bullets — trim to ≤5 so Pro feels like a step up.`,fixLabel:j<=5?void 0:"Lean the starter"});const B=t.filter(d=>{const g=d.cta.trim().toLowerCase();return g.length===0||Re.some(z=>g===z||g.includes(z))?!0:!St.some(z=>g.startsWith(z)||g.includes(z))});c({id:"cta-verb",category:"Risk Reversal & CTA",label:"CTAs use value-driven verbs",description:'"Start saving receipts" beats "Submit": lead with Start / Get / Unlock / Try, never Submit.',passed:B.length===0,message:B.length===0?"All CTAs lead with a value verb.":`${B.map(d=>d.name).join(", ")} use${B.length===1?"s":""} a generic CTA — rewrite with a value verb.`,fixLabel:B.length===0?void 0:"Rewrite CTAs"});const D=t.filter(d=>d.cta.trim().split(/\s+/).length<2);c({id:"cta-specificity",category:"Risk Reversal & CTA",label:"CTAs are specific (≥ 2 words)",description:'One-word buttons ("Buy", "Go") underperform specific outcome CTAs by hiding the payoff.',passed:D.length===0,message:D.length===0?"All CTAs name an outcome in 2+ words.":`${D.map(d=>d.name).join(", ")} ha${D.length===1?"s":"ve"} a one-word CTA.`,fixLabel:D.length===0?void 0:"Expand CTAs"});const H=t.filter(d=>!Pe.some(g=>d.guarantee.toLowerCase().includes(g)));c({id:"guarantee-microcopy",category:"Risk Reversal & CTA",label:"Guarantee micro-copy under every CTA",description:'A "30-day money-back · Cancel anytime" line under the button de-risks the click.',passed:H.length===0,message:H.length===0?"Every tier carries risk-reversal micro-copy.":`${H.map(d=>d.name).join(", ")} lack${H.length===1?"s":""} guarantee micro-copy.`,fixLabel:H.length===0?void 0:"Add guarantees"});const ce=t.some(d=>Pe.some(g=>`${d.guarantee} ${d.cta} ${d.badge}`.toLowerCase().includes(g)));c({id:"trial-or-guarantee",category:"Risk Reversal & CTA",label:"Trial or money-back somewhere on the table",description:"At least one tier must offer a trial or money-back promise, or first-time buyers stall.",passed:ce,message:ce?"Risk reversal is visible on the table.":"No trial or money-back promise anywhere — add one to unblock first purchases.",fixLabel:ce?void 0:"Add trial promise"});const be=t.filter(d=>Ie(d.monthly)).length,de=be>=Math.max(1,Math.ceil(t.length/2));c({id:"charm-pricing",category:"Pricing Grammar",label:"Charm pricing (prices end in 9)",description:"$49 feels meaningfully cheaper than $50 (left-digit effect). End prices in 9.",passed:de,message:de?`${be}/${t.length} tiers use charm endings.`:"Prices use round numbers — switch endings to 9 (e.g. $50 → $49).",fixLabel:de?void 0:"Apply charm endings"});const X=t.filter(d=>d.badge.trim().length>0).length;c({id:"badge-present",category:"Pricing Grammar",label:"Exactly one badge guides the eye",description:'One badge ("Most Popular") focuses attention; zero confuses, two+ split it.',passed:X===1,message:X===1?"Exactly one badge focuses the eye.":X===0?'No badge — add exactly one ("Most Popular") to the target tier.':`${X} badges compete — keep exactly one.`,fixLabel:X===1?void 0:"Fix badges"});const Xe=t.filter(d=>d.name.trim().length===0),ze=t.length-new Set(t.map(d=>d.name.trim().toLowerCase())).size,ue=Xe.length===0&&ze===0;c({id:"tier-naming",category:"Pricing Grammar",label:"Distinct, non-empty tier names",description:"Blank or duplicated names break comparison and exported code clarity.",passed:ue,message:ue?"Tier names are distinct and non-empty.":"Tier names are blank or duplicated — give each a distinct label.",fixLabel:ue?void 0:"Fix tier names"});const ye=a.filter(d=>d.passed).length;return{score:Math.round(ye/a.length*100),passed:ye,total:a.length,results:a}}function K(t){if(!(t>0))return t;const e=Math.floor(t);return e%10===9?e:Math.max(9,Math.floor(e/10)*10-1)}function Oe(t,e,n="months-free"){const a=t.map(i=>({...i,features:[...i.features]})),r=te(a).map(i=>i.id),l=i=>a.find(o=>o.id===i);switch(e){case"has-3-tiers":{if(a.length>=4)return a;const i=Math.max(...a.map(c=>c.monthly),10),o=K(i*2.6);return a.push({id:`tier_${Math.random().toString(36).slice(2,9)}`,name:a.some(c=>c.name==="Scale")?"Enterprise":"Scale",monthly:o,annual:Math.round(o*10),lifetime:null,badge:"",cta:"Talk to sales",guarantee:"SSO & SLA included · Cancel anytime",features:["Everything in Pro","SSO / SAML","Dedicated manager","SLA 99.99%","Audit logs"],highlighted:!1,stripeUrl:"",lemonUrl:""}),a}case"pro-middle-highlighted":{if(a.length<3)return Oe(a,"has-3-tiers",n);const i=r[1];return a.forEach(o=>{o.highlighted=o.id===i,o.id===i&&o.badge.trim().length===0&&(o.badge="Most Popular"),o.id!==i&&(o.badge="")}),a}case"decoy-ratio":{if(r.length<3)return a;const i=l(r[0]),o=l(r[r.length-1]),c=l(r[1]);return!(i.monthly>0)||!(o.monthly>0)||(o.monthly/i.monthly<2.5&&(o.monthly=K(i.monthly*3.2),o.annual=Math.round(o.monthly*10)),c.monthly=K(o.monthly*.68),c.annual=Math.round(c.monthly*10)),a}case"anchor-high-present":{const i=l(r[0]),o=l(r[r.length-1]);return i.monthly>0&&(o.monthly=K(i.monthly*3.2),o.annual=Math.round(o.monthly*10)),a}case"price-ordering":return te(a);case"annual-discount-present":case"annual-savings-explicit":return a.forEach(i=>{i.monthly>0&&(i.annual=Math.round(i.monthly*10))}),a;case"annual-framing-optimal":return a;case"lifetime-option":{const i=r.length>=3?r[1]:r[r.length-1],o=l(i);return(o.lifetime??0)>0||(o.lifetime=Math.round(o.monthly*5)),a}case"feature-count-limit":return a.forEach(i=>{i.features.length>7&&(i.features=i.features.slice(0,7))}),a;case"feature-progression":{const i=te(a);for(let o=1;o<i.length;o++){const c=l(i[o-1].id),m=l(i[o].id);for(;m.features.length<c.features.length;)m.features.push(`Priority feature ${m.features.length+1}`)}return a}case"feature-differentiation":{const i=["Getting-started checklist","Usage analytics","Priority email support","Custom branding"];return a.forEach(o=>{let c=0;for(;o.features.filter(m=>m.trim().length>0).length<3&&c<i.length;)o.features.includes(i[c])||o.features.push(i[c]),c++}),a}case"starter-not-bloated":{const i=l(r[0]);return i.features.length>5&&(i.features=i.features.slice(0,5)),a}case"cta-verb":case"cta-specificity":{const i={Starter:"Start free trial",Pro:"Start saving receipts",Scale:"Talk to sales"};return a.forEach(o=>{const c=o.cta.trim().split(/\s+/).length,m=o.cta.trim().toLowerCase();(m.length===0||Re.some(p=>m===p||m.includes(p))||c<2)&&(o.cta=i[o.name]??`Get ${o.name||"started"} now`)}),a}case"guarantee-microcopy":case"trial-or-guarantee":return a.forEach(i=>{i.guarantee.trim().length===0&&(i.guarantee="30-day money-back guarantee · Cancel anytime")}),a;case"charm-pricing":return a.forEach(i=>{Ie(i.monthly)||(i.monthly=K(i.monthly),i.annual=Math.round(i.monthly*10))}),a;case"badge-present":{const i=r.length>=2?r[1]??r[0]:r[0];return a.forEach(o=>{o.badge=o.id===i?"Most Popular":"",o.highlighted=o.id===i}),a}case"tier-naming":{const i=new Set,o=["Starter","Pro","Scale","Enterprise"];return a.forEach((c,m)=>{let f=c.name.trim();(!f||i.has(f.toLowerCase()))&&(f=o[m]??`Tier ${m+1}`),i.add(f.toLowerCase()),c.name=f}),a}default:return a}}function Et(t){return se(t)==="months-free"?'"N months free" (best under $50/mo)':'"Save $X/yr" (best at $50+/mo)'}const Mt=[10,100,1e3,5e3];function _t(t,e,n){const a=Math.min(1,Math.max(0,n)),r=e>0?e/12:0;return(1-a)*t+a*r}function Se(t,e,n){if(t<=0)return 0;if(!(e>0))return 1/0;const a=Math.min(.999,Math.max(0,n));if(a<=0)return t/e;const r=e/a;return t>=r?1/0:Math.log(1-t/r)/Math.log(1-a)}function Tt(t,e){return t>0?e<=0?null:t/e:0}function Ct(t,e=[...Mt]){const n=Math.max(0,t.visitors)*Math.max(0,t.conversionRate),a=_t(t.arpuMonthly,t.lifetimePrice,t.hybridLifetimeShare),r=Tt(n,t.churnRate),l=r==null?null:r*t.arpuMonthly;return e.map(i=>{const o=t.arpuMonthly>0?Math.ceil(i/t.arpuMonthly):Number.POSITIVE_INFINITY,c=a>0?Math.ceil(i/a):Number.POSITIVE_INFINITY,m=Se(o,n,t.churnRate),f=Se(c,n,t.churnRate),p=Number.isFinite(m)?Math.ceil(m*10)/10:null,h=Number.isFinite(f)?Math.ceil(f*10)/10:null;return{targetMrr:i,customersSub:Number.isFinite(o)?o:-1,customersHybrid:Number.isFinite(c)?c:-1,monthsSub:p,monthsHybrid:h,maxReachableMrr:l==null?null:Math.floor(l),reachableSub:p!=null,reachableHybrid:h!=null}})}function Nt(t){const e=t.filter(n=>n>0);return e.length===0?0:e.reduce((n,a)=>n+a,0)/e.length}function Ft(t){const e=t.filter(n=>typeof n=="number"&&n>0);return e.length===0?0:e.reduce((n,a)=>n+a,0)/e.length}const Ut=[{code:"US",name:"United States",discountPct:0,note:"Reference price"},{code:"GB",name:"United Kingdom",discountPct:0,note:"Parity"},{code:"DE",name:"Germany",discountPct:5,note:"Near parity"},{code:"AU",name:"Australia",discountPct:5,note:"Near parity"},{code:"CA",name:"Canada",discountPct:10,note:"Slight discount"},{code:"FR",name:"France",discountPct:10,note:"Slight discount"},{code:"JP",name:"Japan",discountPct:10,note:"Slight discount"},{code:"KR",name:"South Korea",discountPct:20,note:"Mid discount"},{code:"ES",name:"Spain",discountPct:20,note:"Mid discount"},{code:"PL",name:"Poland",discountPct:30,note:"PPP adjusted"},{code:"BR",name:"Brazil",discountPct:40,note:"PPP adjusted"},{code:"MX",name:"Mexico",discountPct:40,note:"PPP adjusted"},{code:"ZA",name:"South Africa",discountPct:45,note:"PPP adjusted"},{code:"TR",name:"Türkiye",discountPct:45,note:"PPP adjusted"},{code:"ID",name:"Indonesia",discountPct:50,note:"PPP adjusted"},{code:"IN",name:"India",discountPct:50,note:"Classic 50% PPP"},{code:"PH",name:"Philippines",discountPct:50,note:"PPP adjusted"},{code:"EG",name:"Egypt",discountPct:55,note:"Deep PPP"},{code:"NG",name:"Nigeria",discountPct:60,note:"Deep PPP"},{code:"PK",name:"Pakistan",discountPct:60,note:"Deep PPP"}];function Rt(t,e){const n=Math.min(90,Math.max(0,e)),a=t*(1-n/100);if(!(a>0))return 0;if(a>=20){const l=Math.floor(a);return Math.max(.99,l-.01)}const r=Math.max(1,Math.round(a));return r%10===9?r:r<=10?9:Math.floor(r/10)*10-1}function w(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function q(t){return w(t).replace(/'/g,"&#39;")}function Ge(t,e){if(e==="annual"){const n=t.annual/12;return{label:`$${(Math.round(n*100)/100).toFixed(n<10?2:0)}`,suffix:"/mo, billed annually"}}return e==="lifetime"?(t.lifetime??0)>0?{label:`$${t.lifetime}`,suffix:"one-time"}:{label:`$${t.monthly}`,suffix:"/mo"}:{label:`$${t.monthly}`,suffix:"/mo"}}function je(t){return t.stripeUrl.trim()||t.lemonUrl.trim()||"#checkout"}function Be(t,e){const n=e.theme==="dark",a=n?"bg-slate-950 py-16 text-slate-100":"bg-white py-16 text-slate-900",r=n?"rounded-2xl border p-8 flex flex-col border-slate-700 bg-slate-900":"rounded-2xl border p-8 flex flex-col border-slate-200 bg-white shadow-sm",l=n?"rounded-2xl border-2 p-8 flex flex-col border-indigo-500 bg-slate-900 shadow-2xl relative":"rounded-2xl border-2 p-8 flex flex-col border-indigo-600 bg-white shadow-xl relative",i=t.map(c=>{const m=Ge(c,e.billing),f=Math.round(C(c)),p=e.billing==="annual"&&f>0?N(c,e.framing):"",h=c.badge.trim()?`<span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">${w(c.badge)}</span>`:"",y=c.features.filter($=>$.trim().length>0).map($=>`<li class="flex items-start gap-2 text-sm"><span class="mt-0.5 text-emerald-500">✓</span><span>${w($)}</span></li>`).join(`
          `),x=q(je(c));return`    <div class="${c.highlighted?l:r}" data-plan="${q(c.name)}" data-monthly="${c.monthly}" data-annual="${c.annual}"${c.lifetime?` data-lifetime="${c.lifetime}"`:""}>
          ${h}
          <h3 class="text-lg font-semibold">${w(c.name)}</h3>
          <div class="mt-4 flex items-baseline gap-1">
            <span class="text-4xl font-extrabold tracking-tight" data-price>${w(m.label)}</span>
            <span class="text-sm opacity-70">${w(m.suffix)}</span>
          </div>
          ${p?`<p class="mt-1 text-sm font-medium text-emerald-500">${w(p)}</p>`:""}
          <ul class="mt-6 space-y-2.5">
            ${y}
          </ul>
          <a href="${x}"${c.lemonUrl.trim()?` data-lemon-url="${q(c.lemonUrl)}"`:""}${c.stripeUrl.trim()?` data-stripe-url="${q(c.stripeUrl)}"`:""} data-checkout="${q(c.name)}" class="mt-8 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">${w(c.cta||"Get started")}</a>
          ${c.guarantee.trim()?`<p class="mt-2 text-center text-xs opacity-60">${w(c.guarantee)}</p>`:""}
        </div>`}).join(`
`),o=e.includeToggleScript===!1?"":`
<script>
  // Monthly / Annual toggle: swaps [data-price] from data-monthly / data-annual.
  document.querySelectorAll('[data-billing-toggle] button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      document.querySelectorAll('[data-plan]').forEach((card) => {
        const el = card.querySelector('[data-price]');
        if (!el) return;
        if (mode === 'annual') {
          const annual = parseFloat(card.getAttribute('data-annual') || '0');
          el.textContent = '$' + (Math.round((annual / 12) * 100) / 100).toFixed(0);
        } else {
          el.textContent = '$' + (card.getAttribute('data-monthly') || '0');
        }
      });
    });
  });
  // Lemon Squeezy overlay: if lemon.js is loaded and data-lemon-url exists, open overlay.
  document.querySelectorAll('[data-lemon-url]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = a.getAttribute('data-lemon-url');
      if (window.LemonSqueezy && url) { e.preventDefault(); window.LemonSqueezy.Url.Open(url); }
    });
  });
<\/script>`;return`<section class="${a}">
  <div class="mx-auto max-w-6xl px-6">
    <div data-billing-toggle class="mb-8 inline-flex rounded-lg border p-1">
      <button data-mode="monthly" class="rounded-md px-4 py-1.5 text-sm font-medium">Monthly</button>
      <button data-mode="annual" class="rounded-md px-4 py-1.5 text-sm font-medium">Annual</button>
    </div>
    <div class="grid gap-6 md:grid-cols-${Math.min(4,Math.max(1,t.length))}">
${i}
    </div>
  </div>
</section>${o}
`}function De(t,e){return`import { useState } from 'react';

type Billing = 'monthly' | 'annual' | 'lifetime';

interface Plan {
  name: string;
  monthly: number;
  annual: number;
  lifetime: number | null;
  badge: string;
  cta: string;
  guarantee: string;
  features: string[];
  highlighted: boolean;
  stripeUrl: string;
  lemonUrl: string;
}

const PLANS: Plan[] = ${JSON.stringify(t.map(a=>({name:a.name,monthly:a.monthly,annual:a.annual,lifetime:a.lifetime,badge:a.badge,cta:a.cta,guarantee:a.guarantee,features:a.features,highlighted:a.highlighted,stripeUrl:a.stripeUrl,lemonUrl:a.lemonUrl})),null,2)};

function priceFor(plan: Plan, billing: Billing): { label: string; suffix: string } {
  if (billing === 'annual') {
    const perMonth = plan.annual / 12;
    return { label: \`$\${Math.round(perMonth)}\`, suffix: '/mo, billed annually' };
  }
  if (billing === 'lifetime' && plan.lifetime) {
    return { label: \`$\${plan.lifetime}\`, suffix: 'one-time' };
  }
  return { label: \`$\${plan.monthly}\`, suffix: '/mo' };
}

export default function PricingTable() {
  const [billing, setBilling] = useState<Billing>('${e.billing}');

  const openCheckout = (e: React.MouseEvent<HTMLAnchorElement>, plan: Plan) => {
    // Lemon Squeezy overlay when available, else fall through to Stripe Payment Link href.
    const w = window as unknown as { LemonSqueezy?: { Url: { Open: (url: string) => void } } };
    if (plan.lemonUrl && w.LemonSqueezy) {
      e.preventDefault();
      w.LemonSqueezy.Url.Open(plan.lemonUrl);
    }
  };

  return (
    <section className="${e.theme==="dark"?"bg-slate-950 text-slate-100":"bg-white text-slate-900"} py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 inline-flex rounded-lg border p-1">
          {(['monthly', 'annual', 'lifetime'] as Billing[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setBilling(mode)}
              data-mode={mode}
              className={\`rounded-md px-4 py-1.5 text-sm font-medium capitalize \${billing === mode ? 'bg-slate-900 text-white' : ''}\`}
            >
              {mode}
            </button>
          ))}
        </div>
        <div className={\`grid gap-6 md:grid-cols-${Math.min(4,Math.max(1,t.length))}\`}>
          {PLANS.map((plan) => {
            const price = priceFor(plan, billing);
            const href = plan.stripeUrl || plan.lemonUrl || '#checkout';
            return (
              <div
                key={plan.name}
                data-plan={plan.name}
                data-monthly={plan.monthly}
                data-annual={plan.annual}
                data-lifetime={plan.lifetime ?? undefined}
                className={
                  plan.highlighted
                    ? 'relative flex flex-col rounded-2xl border-2 border-indigo-600 bg-white p-8 shadow-xl'
                    : 'flex flex-col rounded-2xl border border-slate-200 bg-white p-8 shadow-sm'
                }
              >
                {plan.badge ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                    {plan.badge}
                  </span>
                ) : null}
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span data-price className="text-4xl font-extrabold tracking-tight">
                    {price.label}
                  </span>
                  <span className="text-sm opacity-70">{price.suffix}</span>
                </div>
                <ul className="mt-6 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 text-emerald-500">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={href}
                  data-checkout={plan.name}
                  data-stripe-url={plan.stripeUrl || undefined}
                  data-lemon-url={plan.lemonUrl || undefined}
                  onClick={(e) => openCheckout(e, plan)}
                  className="mt-8 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  {plan.cta || 'Get started'}
                </a>
                {plan.guarantee ? (
                  <p className="mt-2 text-center text-xs opacity-60">{plan.guarantee}</p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
`}function u(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const He=5;function le(t,e=""){return`<a href="${u(Te)}" target="_blank" rel="noopener noreferrer" class="btn-primary ${e}">${u(t)}</a>`}function ge(t,e,n){return e?"":`<div class="mb-4 flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
    <div><strong>${u(t)} is a Pro feature.</strong> The free plan covers tier editing, the live 20-point audit, the MRR simulator and the pricing preview. ${u(ne)} (${u(re)}) unlocks one-click audit fixes, Tailwind and React code export and the PPP price list.${n?` ${u(n)}`:""}</div>
    <div class="flex shrink-0 gap-2">
      ${le("Get Pro")}
      <button data-action="open-license" class="btn-ghost">Enter key</button>
    </div>
  </div>`}function It(t,e,n){if(t.passed)return'<span class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">+5 pts</span>';if(!t.fixLabel)return"";if(!n&&e>=He)return`<a href="${u(Te)}" target="_blank" rel="noopener noreferrer" class="btn-fix" style="background:#b45309">Unlock Pro</a>`;if(t.id==="annual-framing-optimal")return`<button data-action="fix-framing" class="btn-fix">${u(t.fixLabel)}</button>`;const a=n?"":'<span class="ml-1.5 rounded bg-emerald-900 px-1 text-xs font-bold uppercase tracking-wide text-white" data-pro-tag>Pro</span>',r=n?"":' title="Needs Pro: opens license entry"';return`<button data-action="fix-rule" data-id="${u(t.id)}" class="btn-fix"${r}>${u(t.fixLabel)}${a}</button>`}function Ot(t){return`<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" data-action="close-license">
    <div class="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100">
      <h2 class="text-xl font-extrabold">Unlock PaywallArchitect Pro ${t.pro?"✅":""}</h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">${u(ne)} · ${u(re)}. Paste your license key to unlock one-click audit fixes, the PPP price list and code export.</p>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">One key unlocks Pro in every Sync Sanctuary app. <a href="${u(xt)}" target="_blank" rel="noopener" class="font-semibold text-indigo-700 underline dark:text-indigo-300" data-all-apps-link>See them all</a></p>
      <div class="mt-4 flex flex-col gap-2">
        <label class="label" for="license-key-input">License key</label>
        <div class="flex gap-2">
          <input id="license-key-input" data-license-input="true" class="input font-mono text-xs" placeholder="${u(yt)}" value="${u(t.licenseInput)}" spellcheck="false" />
          <button id="btn-activate-license" data-action="activate-license" class="btn-primary shrink-0 text-sm">Activate</button>
        </div>
        ${t.licenseError?`<p id="license-error" class="text-xs text-rose-700 dark:text-rose-300">${u(t.licenseError)}</p>`:""}
        ${!t.licenseError&&t.licenseNotice?`<p id="license-notice" class="text-xs text-amber-800 dark:text-amber-300">${u(t.licenseNotice)}</p>`:""}
        <p class="text-xs text-slate-600 dark:text-slate-400">The key is checked with Polar, our payment provider, and nothing else leaves the device.</p>
      </div>
      <div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
        ${le(`Get ${ne} — ${re}`,"w-full text-sm")}
        <p class="mt-1.5 text-xs text-slate-600 dark:text-slate-400">Hosted checkout opens in a new tab.</p>
      </div>
      <div class="mt-4 flex gap-2">
        ${t.pro?'<button data-action="downgrade" class="btn-ghost flex-1 text-sm">Back to Free</button>':""}
        <button data-action="close-license" class="btn-primary flex-1 text-sm">Close</button>
      </div>
    </div>
  </div>`}let s=wt(),M="tiers",_="html",A=!1,ie="",V="",Y="",F="";function k(){Ue(s)}function T(t){ie=t,b(),setTimeout(()=>{ie="";const e=document.getElementById("toast");e&&e.remove()},2600)}async function Gt(t,e){try{await navigator.clipboard.writeText(t),T(`${e} copied to clipboard`)}catch{const n=document.createElement("textarea");n.value=t,document.body.appendChild(n),n.select(),document.execCommand("copy"),n.remove(),T(`${e} copied to clipboard`)}}function jt(t,e){const n=new Blob([e],{type:"text/plain;charset=utf-8"}),a=URL.createObjectURL(n),r=document.createElement("a");r.href=a,r.download=t,r.click(),URL.revokeObjectURL(a)}function Bt(t){return t>=80?"text-emerald-700 dark:text-emerald-400":t>=55?"text-amber-800 dark:text-amber-400":"text-rose-700 dark:text-rose-400"}function Dt(t){return`<div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
    <div class="${t>=80?"bg-emerald-600":t>=55?"bg-amber-500":"bg-rose-600"} h-full rounded-full transition-all" style="width:${t}%"></div>
  </div>`}function Ht(){const t=s.tiers.map((e,n)=>{const a=u(e.features.join(`
`));return`<div class="card p-5" data-tier="${e.id}">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">Tier ${n+1} ${e.highlighted?'<span class="ml-1 rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-bold text-indigo-800">★ Highlighted</span>':""}</h2>
          <button data-action="remove-tier" data-id="${e.id}" class="text-xs font-medium text-rose-700 hover:text-rose-800 dark:text-rose-300 dark:hover:text-rose-200" ${s.tiers.length<=2?'disabled style="opacity:.35;cursor:not-allowed"':""}>Remove</button>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="col-span-1"><label class="label" for="tier-${e.id}-name">Name</label><input id="tier-${e.id}-name" class="input" data-field="name" data-id="${e.id}" value="${u(e.name)}" /></div>
          <div class="col-span-1"><label class="label" for="tier-${e.id}-badge">Badge</label><input id="tier-${e.id}-badge" class="input" data-field="badge" data-id="${e.id}" value="${u(e.badge)}" placeholder="Most Popular" /></div>
          <div><label class="label" for="tier-${e.id}-monthly">Monthly $</label><input id="tier-${e.id}-monthly" class="input" type="number" min="1" data-field="monthly" data-id="${e.id}" value="${e.monthly}" /></div>
          <div><label class="label" for="tier-${e.id}-annual">Annual $/yr</label><input id="tier-${e.id}-annual" class="input" type="number" min="1" data-field="annual" data-id="${e.id}" value="${e.annual}" /></div>
          <div><label class="label" for="tier-${e.id}-lifetime">Lifetime $ (blank = none)</label><input id="tier-${e.id}-lifetime" class="input" type="number" min="0" data-field="lifetime" data-id="${e.id}" value="${e.lifetime??""}" placeholder="e.g. 249" /></div>
          <div class="flex items-end pb-1"><label class="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300"><input type="checkbox" data-field="highlighted" data-id="${e.id}" ${e.highlighted?"checked":""} class="h-4 w-4 accent-indigo-700" /> Highlight card</label></div>
          <div class="col-span-2"><label class="label" for="tier-${e.id}-cta">CTA text</label><input id="tier-${e.id}-cta" class="input" data-field="cta" data-id="${e.id}" value="${u(e.cta)}" placeholder="Start saving receipts" /></div>
          <div class="col-span-2"><label class="label" for="tier-${e.id}-guarantee">Guarantee micro-copy</label><input id="tier-${e.id}-guarantee" class="input" data-field="guarantee" data-id="${e.id}" value="${u(e.guarantee)}" placeholder="30-day money-back guarantee" /></div>
          <div class="col-span-2"><label class="label" for="tier-${e.id}-features">Features (one per line)</label><textarea id="tier-${e.id}-features" class="input" rows="5" data-field="features" data-id="${e.id}">${a}</textarea></div>
          <div><label class="label" for="tier-${e.id}-stripeUrl">Stripe Payment Link</label><input id="tier-${e.id}-stripeUrl" class="input" data-field="stripeUrl" data-id="${e.id}" value="${u(e.stripeUrl)}" placeholder="https://buy.stripe.com/…" /></div>
          <div><label class="label" for="tier-${e.id}-lemonUrl">Lemon Squeezy URL</label><input id="tier-${e.id}-lemonUrl" class="input" data-field="lemonUrl" data-id="${e.id}" value="${u(e.lemonUrl)}" placeholder="https://…lemonsqueezy.com/…" /></div>
        </div>
      </div>`}).join("");return`<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-slate-600 dark:text-slate-400">Edit 2–4 tiers. Everything saves to <code>localStorage</code> automatically.</p>
      <button data-action="add-tier" class="btn-ghost text-sm" ${s.tiers.length>=4?'disabled style="opacity:.4;cursor:not-allowed"':""}>+ Add tier (${s.tiers.length}/4)</button>
    </div>
    <div class="grid gap-4 lg:grid-cols-2">${t}</div>`}function Xt(){const t=he(s.tiers,{framing:s.annualFraming}),e=s.tiers.length>=3?[...s.tiers].sort((a,r)=>a.monthly-r.monthly)[1]:s.tiers[0],n=t.results.map((a,r)=>{const l=!s.license.pro&&r>=He,i=a.passed?"✅":l?"🔒":"❌",o=It(a,r,s.license.pro);return`<div class="flex flex-col gap-1 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 ${a.passed?"":"bg-rose-50/50 dark:bg-rose-950/20"}">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0 flex-1 basis-52"><span class="mr-1">${i}</span><strong>${u(a.label)}</strong>
          <span class="ml-2 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">${u(a.category)}</span></div>
          ${o}
        </div>
        <p class="text-slate-600 dark:text-slate-400">${u(a.message)}</p>
        <p class="text-xs text-slate-600 dark:text-slate-400">${u(a.description)}</p>
      </div>`}).join("");return`${ge("One-click audit fixes",s.license.pro,F)}
    <div class="card mb-4 p-5">
      <div class="flex flex-wrap items-center gap-4">
        <div class="text-5xl font-extrabold ${Bt(t.score)}">${t.score}<span class="text-xl text-slate-600 dark:text-slate-400">/100</span></div>
        <div class="min-w-[200px] flex-1">
          ${Dt(t.score)}
          <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">${t.passed}/${t.total} checks passing · updates live as you edit tiers</p>
        </div>
        <div>
          <label class="label" for="annual-framing-select">Annual framing</label>
          <select id="annual-framing-select" class="input" data-setting="annualFraming">
            <option value="percent" ${s.annualFraming==="percent"?"selected":""}>Save 20%</option>
            <option value="months-free" ${s.annualFraming==="months-free"?"selected":""}>2 Months Free</option>
            <option value="absolute" ${s.annualFraming==="absolute"?"selected":""}>Save $/yr</option>
          </select>
        </div>
      </div>
      <div class="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        Reference tier <strong>${u((e==null?void 0:e.name)??"—")} ($${(e==null?void 0:e.monthly)??0}/mo)</strong>:
        ${e?`“${u(N(e,s.annualFraming))}” vs best ${u(Et(e.monthly))}.`:""}
        ${e&&s.annualFraming!==se(e.monthly)&&s.annualFraming!=="percent"?' <button data-action="fix-framing" class="btn-fix ml-1">Apply recommended</button>':""}
      </div>
    </div>
    <div class="grid gap-3 md:grid-cols-2">${n}</div>`}function zt(){const t=Nt(s.tiers.map(l=>l.monthly)),e=Ft(s.tiers.map(l=>l.lifetime)),n=Ct({arpuMonthly:t,lifetimePrice:e,hybridLifetimeShare:s.hybridLifetimeShare,visitors:s.visitors,conversionRate:s.conversionRate,churnRate:s.churnRate},[10,100,1e3,5e3]),a=Math.round(s.visitors*s.conversionRate),r=n.map(l=>`<tr class="border-t border-slate-200 dark:border-slate-700">
        <td class="px-3 py-2.5 font-bold">$${l.targetMrr.toLocaleString()}/mo</td>
        <td class="px-3 py-2.5">${l.customersSub<0?"—":l.customersSub.toLocaleString()} <span class="text-xs text-slate-600 dark:text-slate-400">cust.</span></td>
        <td class="px-3 py-2.5">${l.customersHybrid<0?"—":l.customersHybrid.toLocaleString()} <span class="text-xs text-slate-600 dark:text-slate-400">cust.</span></td>
        <td class="px-3 py-2.5">${l.monthsSub==null?'<span class="font-semibold text-rose-700 dark:text-rose-300">Unreachable</span>':`${l.monthsSub} mo`}</td>
        <td class="px-3 py-2.5">${l.monthsHybrid==null?'<span class="font-semibold text-rose-700 dark:text-rose-300">Unreachable</span>':`${l.monthsHybrid} mo`}</td>
      </tr>`).join("");return`<div class="grid gap-4 lg:grid-cols-[320px_1fr]">
    <div class="card h-fit p-5">
      <h2 class="mb-3 font-bold">Traffic & funnel inputs</h2>
      <label class="label" for="mrr-visitors">Monthly visitors (${s.visitors.toLocaleString()})</label>
      <input id="mrr-visitors" type="range" min="100" max="100000" step="100" value="${s.visitors}" data-setting-range="visitors" class="mb-3 w-full accent-indigo-700 dark:accent-indigo-500" />
      <label class="label" for="mrr-conversion">Free → paid conversion (${(s.conversionRate*100).toFixed(1)}%)</label>
      <input id="mrr-conversion" type="range" min="1" max="5" step="0.1" value="${s.conversionRate*100}" data-setting-range="conversionRate" class="mb-3 w-full accent-indigo-700 dark:accent-indigo-500" />
      <label class="label" for="mrr-churn">Monthly churn (${(s.churnRate*100).toFixed(1)}%)</label>
      <input id="mrr-churn" type="range" min="0" max="20" step="0.5" value="${s.churnRate*100}" data-setting-range="churnRate" class="mb-3 w-full accent-indigo-700 dark:accent-indigo-500" />
      <label class="label" for="mrr-lifetime">Hybrid: lifetime share (${Math.round(s.hybridLifetimeShare*100)}%)</label>
      <input id="mrr-lifetime" type="range" min="0" max="80" step="5" value="${s.hybridLifetimeShare*100}" data-setting-range="hybridLifetimeShare" class="mb-3 w-full accent-indigo-700 dark:accent-indigo-500" />
      <div class="mt-2 rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">
        <div>Blended ARPU: <strong>$${t.toFixed(2)}/mo</strong> (avg of tier monthly prices)</div>
        <div>Avg lifetime: <strong>${e>0?`$${e.toFixed(0)} one-time`:"none set"}</strong></div>
        <div>New customers/mo: <strong>${a}</strong></div>
      </div>
    </div>
    <div class="card min-w-0 overflow-hidden">
      <div class="border-b border-slate-200 p-4 dark:border-slate-700">
        <h2 class="font-bold">Payback milestones — Subscription-Only vs Hybrid</h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">Exact customers needed per milestone + churn-adjusted months to get there at current traffic. “Unreachable” means churn eats growth before the milestone (raise traffic / conversion or cut churn).</p>
      </div>
      <div class="table-scroll">
      <table class="w-full min-w-[640px] text-sm">
        <thead><tr class="text-left text-xs uppercase tracking-wide text-slate-600 dark:text-slate-400">
          <th class="px-3 py-2">Milestone</th><th class="px-3 py-2">Sub-only customers</th><th class="px-3 py-2">Hybrid customers</th><th class="px-3 py-2">Months (sub)</th><th class="px-3 py-2">Months (hybrid)</th>
        </tr></thead>
        <tbody>${r}</tbody>
      </table>
      </div>
    </div>
  </div>`}function Kt(){return s.tiers.map(t=>{const e=Ge(t,s.billing),n=Math.round(C(t));return`<div class="relative flex flex-col rounded-2xl border-2 p-6 ${t.highlighted?"border-indigo-600 shadow-xl":"border-slate-200 dark:border-slate-700"} bg-white dark:bg-slate-900">
        ${t.badge?`<span class="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">${u(t.badge)}</span>`:""}
        <h2 class="font-semibold">${u(t.name)}</h2>
        <div class="mt-3 flex items-baseline gap-1"><span class="text-4xl font-extrabold">${u(e.label)}</span><span class="text-sm text-slate-600 dark:text-slate-400">${u(e.suffix)}</span></div>
        ${s.billing==="annual"&&n>0?`<p class="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">${u(N(t,s.annualFraming))}</p>`:""}
        ${s.billing==="lifetime"?`<p class="mt-1 text-xs text-slate-600 dark:text-slate-400">${t.lifetime?`One-time $${t.lifetime}`:"Billed monthly"}</p>`:""}
        <ul class="mt-4 space-y-2 text-sm">${t.features.map(a=>`<li class="flex gap-2"><span class="text-emerald-700 dark:text-emerald-400">✓</span><span>${u(a)}</span></li>`).join("")}</ul>
        <a href="${u(je(t))}" class="mt-6 rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700">${u(t.cta||"Get started")}</a>
        ${t.guarantee?`<p class="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">${u(t.guarantee)}</p>`:""}
      </div>`}).join("")}function qt(){const t=Be(s.tiers,{billing:s.billing,theme:s.theme,framing:s.annualFraming}),e=De(s.tiers,{billing:s.billing,theme:s.theme,framing:s.annualFraming}),n=_==="html"?t:e,a=s.license.pro?"":`<div class="relative"><div class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px] dark:bg-slate-950/70">
        <div class="text-center"><div class="mb-2 text-2xl">🔒</div>
        <p class="mb-2 text-sm font-semibold">Code export is a Pro feature</p>
        <div class="pointer-events-auto flex justify-center gap-2">${le(`Get ${ne} — ${re}`)}
        <button data-action="open-license" class="btn-ghost">Enter key</button></div></div>
      </div>
      <pre class="codebox" style="filter:blur(3px);user-select:none">${u(n.slice(0,1200))}
…</pre></div>`;return`${ge("Tailwind + React code export",s.license.pro,F)}
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <div class="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700">
        ${["monthly","annual","lifetime"].map(r=>`<button data-action="set-billing" data-v="${r}" class="rounded-md px-3 py-1.5 text-sm font-medium capitalize ${s.billing===r?"bg-slate-900 text-white dark:bg-indigo-600":""}">${r}</button>`).join("")}
      </div>
      <div class="inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-700">
        <button data-action="set-theme" data-v="light" class="rounded-md px-3 py-1.5 text-sm ${s.theme==="light"?"bg-slate-900 text-white":""}">☀ Light</button>
        <button data-action="set-theme" data-v="dark" class="rounded-md px-3 py-1.5 text-sm ${s.theme==="dark"?"bg-slate-900 text-white":""}">🌙 Dark</button>
      </div>
      <select class="input" style="width:auto" data-setting="annualFraming" aria-label="Annual framing">
        <option value="percent" ${s.annualFraming==="percent"?"selected":""}>Save %</option>
        <option value="months-free" ${s.annualFraming==="months-free"?"selected":""}>Months free</option>
        <option value="absolute" ${s.annualFraming==="absolute"?"selected":""}>Save $/yr</option>
      </select>
    </div>
    <div class="card mb-4 p-6 ${s.theme==="dark"?"dark":""}" style="${s.theme==="dark"?"background:#020617":""}">
      <div class="grid gap-5 md:grid-cols-${Math.min(4,Math.max(1,s.tiers.length))}">${Kt()}</div>
    </div>
    <div class="card p-5">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex gap-2">
          <button data-action="set-lang" data-v="html" class="tab-btn" data-active="${_==="html"}">Tailwind HTML</button>
          <button data-action="set-lang" data-v="tsx" class="tab-btn" data-active="${_==="tsx"}">React TSX</button>
        </div>
        ${s.license.pro?`<div class="flex gap-2">
              <button data-action="copy-code" class="btn-ghost text-sm">Copy</button>
              <button data-action="download-code" class="btn-primary text-sm">Download ${_==="html"?"pricing.html":"PricingTable.tsx"}</button>
            </div>`:""}
      </div>
      ${s.license.pro?`<pre class="codebox">${u(n)}</pre>
      <p class="mt-2 text-xs text-slate-600 dark:text-slate-400">Exported buttons include the <code>href</code> / <code>data-lemon-url</code> attributes you provide on your tiers; PaywallArchitect itself does not host a payment checkout.</p>`:a}
    </div>`}function Vt(){const t=s.tiers[1]??s.tiers[0],e=(t==null?void 0:t.monthly)??29,n=Ut.map(a=>`<tr class="border-t border-slate-200 dark:border-slate-700">
      <td class="px-3 py-2 font-medium">${u(a.name)}</td>
      <td class="px-3 py-2 text-slate-600 dark:text-slate-400">${a.code}</td>
      <td class="px-3 py-2">−${a.discountPct}%</td>
      <td class="px-3 py-2 font-bold">$${Rt(e,a.discountPct).toFixed(2)}</td>
      <td class="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">${u(a.note)}</td>
    </tr>`).join("");return`${ge("PPP country discount generator",s.license.pro,F)}
    <div class="card p-5">
      <h2 class="font-bold">Purchasing Power Parity prices <span class="font-normal text-slate-600 dark:text-slate-400">— based on ${u((t==null?void 0:t.name)??"Pro")} ($${e}/mo)</span></h2>
      <p class="mb-3 text-sm text-slate-600 dark:text-slate-400">Charm-rounded local prices per country. ${s.license.pro?"Copy any row into your Stripe coupons / Lemon Squeezy variants.":"Unlock Pro to copy & use these prices."}</p>
      <div class="table-scroll ${s.license.pro?"":"pointer-events-none select-none"}" style="${s.license.pro?"":"filter:blur(3px)"}">
      <table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-600 dark:text-slate-400"><th class="px-3 py-2">Country</th><th class="px-3 py-2">Code</th><th class="px-3 py-2">Discount</th><th class="px-3 py-2">Local price</th><th class="px-3 py-2">Note</th></tr></thead><tbody>${n}</tbody></table>
      </div>
    </div>`}function Yt(){return A?Ot({pro:s.license.pro,licenseInput:V,licenseError:Y,licenseNotice:F}):""}function Jt(){return M==="tiers"?Ht():M==="audit"?Xt():M==="mrr"?zt():M==="preview"?qt():Vt()}function b(){document.documentElement.classList.toggle("dark",s.theme==="dark");const t=he(s.tiers,{framing:s.annualFraming}),e=[["tiers","📝 Tiers"],["audit",`🔍 Audit · ${t.score}`],["mrr","📈 MRR Simulator"],["preview","🎨 Preview & Export"],["ppp","🌍 PPP"]];document.getElementById("app").innerHTML=`
  <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <div class="mr-2"><h1 class="text-lg font-extrabold tracking-tight">💰 Paywall<span class="text-indigo-700 dark:text-indigo-300">Architect</span></h1>
        <div class="text-xs text-slate-600 dark:text-slate-400">Pricing simulator · Psychology audit · Code exporter</div></div>
        <nav class="flex flex-wrap gap-1">${e.map(([n,a])=>`<button data-action="tab" data-v="${n}" class="tab-btn" data-active="${M===n}">${a}${n==="ppp"&&!s.license.pro?" 🔒":""}</button>`).join("")}</nav>
        <div class="ml-auto flex items-center gap-2">
          <span class="rounded-full px-2.5 py-1 text-xs font-bold ${s.license.pro?"bg-emerald-100 text-emerald-800":"bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}">${s.license.pro?"PRO · "+s.license.plan.toUpperCase():"FREE"}</span>
          ${s.license.pro?'<button data-action="open-license" class="btn-primary text-sm">Manage</button>':`<button data-action="open-license" class="btn-ghost text-sm">Enter key</button>${le("Upgrade to Pro","text-sm")}`}
          <button data-action="reset" class="btn-ghost text-sm" title="Reset demo data" aria-label="Reset demo data">↺</button>
        </div>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-6">${Jt()}</main>
    <footer class="mx-auto max-w-6xl px-4 pb-10 text-center text-xs text-slate-600 dark:text-slate-400">100% client-side · localStorage persistence · export templates accept user-supplied Stripe/Lemon Squeezy URLs · the only network request is the license check for a Pro key</footer>
    ${Yt()}
    ${ie?`<div id="toast" class="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-xl">${u(ie)}</div>`:""}
  </div>`}function Ae(){const t={billing:s.billing,theme:s.theme,framing:s.annualFraming};return _==="html"?{filename:"pricing.html",code:Be(s.tiers,t)}:{filename:"PricingTable.tsx",code:De(s.tiers,t)}}function Wt(){document.addEventListener("click",t=>{if(t.target.closest("a[href]"))return;const e=t.target.closest("[data-action]");if(!e)return;const n=e.getAttribute("data-action"),a=e.getAttribute("data-v")??"",r=e.getAttribute("data-id")??"";if(n==="tab")M=a;else if(n==="set-billing")s.billing=a;else if(n==="set-theme")s.theme=a;else if(n==="set-lang")_=a;else if(n==="open-license")Y="",A=!0;else if(n==="close-license")(e.tagName==="BUTTON"||t.target===e)&&(A=!1);else if(n==="activate-license"){(async()=>{const l=document.getElementById("license-key-input"),i=l?l.value:V;V=i;const o=await Ne(i);if(!o.ok){Y=o.error??"Invalid license key.",b();return}s.license=o.state,V="",Y="",F="",A=!1,T(`Pro unlocked (${o.state.plan}) — full features enabled`),k(),b()})();return}else if(n==="downgrade")s.license=P(),Y="",A=!1;else if(n==="add-tier"){if(s.tiers.length>=4)return;const l=s.tiers.length+1,i=["Starter","Pro","Scale","Enterprise"],o=[19,49,99,199][s.tiers.length]??199;s.tiers.push({id:`tier_${Math.random().toString(36).slice(2,9)}`,name:i[l-1]??`Tier ${l}`,monthly:o,annual:Math.round(o*10),lifetime:null,badge:"",cta:"Get started",guarantee:"30-day money-back guarantee",features:["Core feature 1","Core feature 2","Core feature 3"],highlighted:!1,stripeUrl:"",lemonUrl:""})}else if(n==="remove-tier"){if(s.tiers.length<=2)return;s.tiers=s.tiers.filter(l=>l.id!==r)}else if(n==="fix-rule"){if(!s.license.pro){A=!0,b();return}s.tiers=Oe(s.tiers,r,s.annualFraming),T("Fix applied ✨"),k(),b();return}else if(n==="fix-framing"){const l=s.tiers.length>=3?[...s.tiers].sort((i,o)=>i.monthly-o.monthly)[1]:s.tiers[0];l&&(s.annualFraming=se(l.monthly))}else if(n==="copy-code"){if(!s.license.pro){A=!0,b();return}Gt(Ae().code,"Code");return}else if(n==="download-code"){if(!s.license.pro){A=!0,b();return}const{filename:l,code:i}=Ae();jt(l,i),T(`${l} downloaded`);return}else if(n==="reset"){s=Pt(),T("Demo data reset"),b();return}k(),b()}),document.addEventListener("input",t=>{const e=t.target;if(e instanceof HTMLInputElement&&e.hasAttribute("data-license-input")){V=e.value;return}if(e instanceof HTMLSelectElement&&e.hasAttribute("data-setting")){s[e.getAttribute("data-setting")]=e.value,k(),b();return}if(!e.hasAttribute("data-field"))return;const n=e.getAttribute("data-field"),a=e.getAttribute("data-id"),r=s.tiers.find(i=>i.id===a);if(!r)return;if(n==="highlighted"&&e instanceof HTMLInputElement)r.highlighted=e.checked,e.checked&&s.tiers.forEach(i=>{i.id!==a&&(i.highlighted=!1)});else if(n==="features"&&e instanceof HTMLTextAreaElement)r.features=e.value.split(`
`).map(i=>i.trim()).filter(i=>i.length>0);else if(n==="monthly"||n==="annual"){r[n]=Math.max(0,Number(e.value)||0),k(),b();return}else if(n==="lifetime"){const i=e.value.trim();r.lifetime=i===""?null:Math.max(0,Number(i)||0),k(),b();return}else r[n]=e.value;k();const l=he(s.tiers,{framing:s.annualFraming});document.querySelectorAll('[data-action="tab"][data-v="audit"]').forEach(i=>{i.textContent=`🔍 Audit · ${l.score}`})}),document.addEventListener("change",t=>{const e=t.target;if(e instanceof HTMLInputElement&&e.hasAttribute("data-setting-range")){const n=e.getAttribute("data-setting-range"),a=Number(e.value);n==="visitors"?s.visitors=Math.round(a):n==="conversionRate"?s.conversionRate=a/100:n==="churnRate"?s.churnRate=a/100:n==="hybridLifetimeShare"&&(s.hybridLifetimeShare=a/100),k(),b()}e instanceof HTMLInputElement&&e.getAttribute("data-field")==="highlighted"&&(k(),b())})}async function Zt(){if(!s.license.key)return;const t=await kt(s.license);F=t.notice,s.license=t.state,k(),b()}Wt();b();Zt();
