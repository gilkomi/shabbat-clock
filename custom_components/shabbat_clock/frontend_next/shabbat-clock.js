var Wi=Object.defineProperty;var Yi=Object.getOwnPropertyDescriptor;var h=(n,i,e,t)=>{for(var s=t>1?void 0:t?Yi(i,e):i,r=n.length-1,o;r>=0;r--)(o=n[r])&&(s=(t?o(i,e,s):o(s))||s);return t&&s&&Wi(i,e,s),s};var Te=globalThis,Ae=Te.ShadowRoot&&(Te.ShadyCSS===void 0||Te.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,We=Symbol(),Pt=new WeakMap,le=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==We)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(Ae&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=Pt.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Pt.set(e,i))}return i}toString(){return this.cssText}},se=n=>new le(typeof n=="string"?n:n+"",void 0,We),E=(n,...i)=>{let e=n.length===1?n[0]:i.reduce((t,s,r)=>t+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[r+1],n[0]);return new le(e,n,We)},Lt=(n,i)=>{if(Ae)n.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),s=Te.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,n.appendChild(t)}},Ye=Ae?n=>n:n=>n instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return se(e)})(n):n;var{is:Gi,defineProperty:Zi,getOwnPropertyDescriptor:Ji,getOwnPropertyNames:Xi,getOwnPropertySymbols:Qi,getPrototypeOf:es}=Object,Me=globalThis,Ot=Me.trustedTypes,ts=Ot?Ot.emptyScript:"",is=Me.reactiveElementPolyfillSupport,ce=(n,i)=>n,de={toAttribute(n,i){switch(i){case Boolean:n=n?ts:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,i){let e=n;switch(i){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},Ce=(n,i)=>!Gi(n,i),It={attribute:!0,type:String,converter:de,reflect:!1,useDefault:!1,hasChanged:Ce};Symbol.metadata??=Symbol("metadata"),Me.litPropertyMetadata??=new WeakMap;var U=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=It){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&Zi(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){let{get:s,set:r}=Ji(this.prototype,i)??{get(){return this[e]},set(o){this[e]=o}};return{get:s,set(o){let d=s?.call(this);r?.call(this,o),this.requestUpdate(i,d,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??It}static _$Ei(){if(this.hasOwnProperty(ce("elementProperties")))return;let i=es(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(ce("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ce("properties"))){let e=this.properties,t=[...Xi(e),...Qi(e)];for(let s of t)this.createProperty(s,e[s])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let s of t)e.unshift(Ye(s))}else i!==void 0&&e.push(Ye(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Lt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:de).toAttribute(e,t.type);this._$Em=i,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(i,e){let t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let r=t.getPropertyOptions(s),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:de;this._$Em=s;let d=o.fromAttribute(e,r.type);this[s]=d??this._$Ej?.get(s)??d,this._$Em=null}}requestUpdate(i,e,t,s=!1,r){if(i!==void 0){let o=this.constructor;if(s===!1&&(r=this[i]),t??=o.getPropertyOptions(i),!((t.hasChanged??Ce)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:r},o){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??e??this[i]),r!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,r]of t){let{wrapped:o}=r,d=this[s];o!==!0||this._$AL.has(s)||d===void 0||this.C(s,void 0,r,d)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};U.elementStyles=[],U.shadowRootOptions={mode:"open"},U[ce("elementProperties")]=new Map,U[ce("finalized")]=new Map,is?.({ReactiveElement:U}),(Me.reactiveElementVersions??=[]).push("2.1.2");var Ze=globalThis,Nt=n=>n,Re=Ze.trustedTypes,zt=Re?Re.createPolicy("lit-html",{createHTML:n=>n}):void 0,Je="$lit$",H=`lit$${Math.random().toFixed(9).slice(2)}$`,Xe="?"+H,ss=`<${Xe}>`,Z=document,ue=()=>Z.createComment(""),he=n=>n===null||typeof n!="object"&&typeof n!="function",Qe=Array.isArray,Vt=n=>Qe(n)||typeof n?.[Symbol.iterator]=="function",Ge=`[ 	
\f\r]`,pe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ut=/-->/g,Ht=/>/g,Y=RegExp(`>|${Ge}(?:([^\\s"'>=/]+)(${Ge}*=${Ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),jt=/'/g,Ft=/"/g,qt=/^(?:script|style|textarea|title)$/i,et=n=>(i,...e)=>({_$litType$:n,strings:i,values:e}),l=et(1),k=et(2),Ns=et(3),J=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Bt=new WeakMap,G=Z.createTreeWalker(Z,129);function Kt(n,i){if(!Qe(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return zt!==void 0?zt.createHTML(i):i}var Wt=(n,i)=>{let e=n.length-1,t=[],s,r=i===2?"<svg>":i===3?"<math>":"",o=pe;for(let d=0;d<e;d++){let c=n[d],u,m,v=-1,T=0;for(;T<c.length&&(o.lastIndex=T,m=o.exec(c),m!==null);)T=o.lastIndex,o===pe?m[1]==="!--"?o=Ut:m[1]!==void 0?o=Ht:m[2]!==void 0?(qt.test(m[2])&&(s=RegExp("</"+m[2],"g")),o=Y):m[3]!==void 0&&(o=Y):o===Y?m[0]===">"?(o=s??pe,v=-1):m[1]===void 0?v=-2:(v=o.lastIndex-m[2].length,u=m[1],o=m[3]===void 0?Y:m[3]==='"'?Ft:jt):o===Ft||o===jt?o=Y:o===Ut||o===Ht?o=pe:(o=Y,s=void 0);let w=o===Y&&n[d+1].startsWith("/>")?" ":"";r+=o===pe?c+ss:v>=0?(t.push(u),c.slice(0,v)+Je+c.slice(v)+H+w):c+H+(v===-2?d:w)}return[Kt(n,r+(n[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},me=class n{constructor({strings:i,_$litType$:e},t){let s;this.parts=[];let r=0,o=0,d=i.length-1,c=this.parts,[u,m]=Wt(i,e);if(this.el=n.createElement(u,t),G.currentNode=this.el.content,e===2||e===3){let v=this.el.content.firstChild;v.replaceWith(...v.childNodes)}for(;(s=G.nextNode())!==null&&c.length<d;){if(s.nodeType===1){if(s.hasAttributes())for(let v of s.getAttributeNames())if(v.endsWith(Je)){let T=m[o++],w=s.getAttribute(v).split(H),z=/([.?@])?(.*)/.exec(T);c.push({type:1,index:r,name:z[2],strings:w,ctor:z[1]==="."?Pe:z[1]==="?"?Le:z[1]==="@"?Oe:Q}),s.removeAttribute(v)}else v.startsWith(H)&&(c.push({type:6,index:r}),s.removeAttribute(v));if(qt.test(s.tagName)){let v=s.textContent.split(H),T=v.length-1;if(T>0){s.textContent=Re?Re.emptyScript:"";for(let w=0;w<T;w++)s.append(v[w],ue()),G.nextNode(),c.push({type:2,index:++r});s.append(v[T],ue())}}}else if(s.nodeType===8)if(s.data===Xe)c.push({type:2,index:r});else{let v=-1;for(;(v=s.data.indexOf(H,v+1))!==-1;)c.push({type:7,index:r}),v+=H.length-1}r++}}static createElement(i,e){let t=Z.createElement("template");return t.innerHTML=i,t}};function X(n,i,e=n,t){if(i===J)return i;let s=t!==void 0?e._$Co?.[t]:e._$Cl,r=he(i)?void 0:i._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(n),s._$AT(n,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(i=X(n,s._$AS(n,i.values),s,t)),i}var De=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,s=(i?.creationScope??Z).importNode(e,!0);G.currentNode=s;let r=G.nextNode(),o=0,d=0,c=t[0];for(;c!==void 0;){if(o===c.index){let u;c.type===2?u=new ne(r,r.nextSibling,this,i):c.type===1?u=new c.ctor(r,c.name,c.strings,this,i):c.type===6&&(u=new Ie(r,this,i)),this._$AV.push(u),c=t[++d]}o!==c?.index&&(r=G.nextNode(),o++)}return G.currentNode=Z,s}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},ne=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=X(this,i,e),he(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==J&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Vt(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&he(this._$AH)?this._$AA.nextSibling.data=i:this.T(Z.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,s=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=me.createElement(Kt(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new De(s,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(i){let e=Bt.get(i.strings);return e===void 0&&Bt.set(i.strings,e=new me(i)),e}k(i){Qe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let r of i)s===e.length?e.push(t=new n(this.O(ue()),this.O(ue()),this,this.options)):t=e[s],t._$AI(r),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=Nt(i).nextSibling;Nt(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},Q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,s,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=s,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,s){let r=this.strings,o=!1;if(r===void 0)i=X(this,i,e,0),o=!he(i)||i!==this._$AH&&i!==J,o&&(this._$AH=i);else{let d=i,c,u;for(i=r[0],c=0;c<r.length-1;c++)u=X(this,d[t+c],e,c),u===J&&(u=this._$AH[c]),o||=!he(u)||u!==this._$AH[c],u===p?i=p:i!==p&&(i+=(u??"")+r[c+1]),this._$AH[c]=u}o&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},Pe=class extends Q{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},Le=class extends Q{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},Oe=class extends Q{constructor(i,e,t,s,r){super(i,e,t,s,r),this.type=5}_$AI(i,e=this){if((i=X(this,i,e,0)??p)===J)return;let t=this._$AH,s=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,r=i!==p&&(t===p||s);s&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},Ie=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){X(this,i)}},Yt={M:Je,P:H,A:Xe,C:1,L:Wt,R:De,D:Vt,V:X,I:ne,H:Q,N:Le,U:Oe,B:Pe,F:Ie},ns=Ze.litHtmlPolyfillSupport;ns?.(me,ne),(Ze.litHtmlVersions??=[]).push("3.3.3");var Gt=(n,i,e)=>{let t=e?.renderBefore??i,s=t._$litPart$;if(s===void 0){let r=e?.renderBefore??null;t._$litPart$=s=new ne(i.insertBefore(ue(),r),r,void 0,e??{})}return s._$AI(n),s};var tt=globalThis,A=class extends U{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Gt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return J}};A._$litElement$=!0,A.finalized=!0,tt.litElementHydrateSupport?.({LitElement:A});var as=tt.litElementPolyfillSupport;as?.({LitElement:A});(tt.litElementVersions??=[]).push("4.2.2");function b(n,i){customElements.get(n)||customElements.define(n,i)}var rs={attribute:!0,type:String,converter:de,reflect:!1,hasChanged:Ce},os=(n=rs,i,e)=>{let{kind:t,metadata:s}=e,r=globalThis.litPropertyMetadata.get(s);if(r===void 0&&globalThis.litPropertyMetadata.set(s,r=new Map),t==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(e.name,n),t==="accessor"){let{name:o}=e;return{set(d){let c=i.get.call(this);i.set.call(this,d),this.requestUpdate(o,c,n,!0,d)},init(d){return d!==void 0&&this.C(o,void 0,n,d),d}}}if(t==="setter"){let{name:o}=e;return function(d){let c=this[o];i.call(this,d),this.requestUpdate(o,c,n,!0,d)}}throw Error("Unsupported decorator location: "+t)};function f(n){return(i,e)=>typeof e=="object"?os(n,i,e):((t,s,r)=>{let o=s.hasOwnProperty(r);return s.constructor.createProperty(r,t),o?Object.getOwnPropertyDescriptor(s,r):void 0})(n,i,e)}function g(n){return f({...n,state:!0,attribute:!1})}var ze=class{constructor(i){this.hass=i}call(i,e={}){return this.hass.connection.sendMessagePromise({type:`shabbat_clock/${i}`,...e})}subscribe(i){return this.hass.connection.subscribeMessage(i,{type:"shabbat_clock/subscribe"})}};function ge(n){return n&&typeof n=="object"&&"message"in n?String(n.message):String(n)}var Ue=new Map,Jt={},Xt={},Zt="";function ls(n){return new URL(`./translations/${n}.json`,import.meta.url).toString()}async function it(n){if(Ue.has(n))return Ue.get(n);try{let i=await fetch(ls(n)),e=i.ok?await i.json():{};return Ue.set(n,e),e}catch{return Ue.set(n,{}),{}}}var cs=new Set(["he","ar","fa","ur"]);function st(n){return cs.has(n.split("-")[0])?"rtl":"ltr"}async function nt(n){if(n===Zt)return;Zt=n,Xt=await it("en");let i=n.split("-")[0],e=n!=="en"?await it(n):{};Jt={...i!==n&&i!=="en"?await it(i):{},...e}}function a(n,i={}){return(Jt[n]??Xt[n]??n).replace(/\{(\w+)\}/g,(t,s)=>String(i[s]??`{${s}}`))}function y(n){let{label:i,value:e,onChange:t,trueText:s,falseText:r,disabled:o}=n;return l`<span class="tog">
    ${i?l`<span class="tog-label">${i}</span>`:""}
    <span class="seg" role="radiogroup" aria-label=${i??s}>
      <button
        type="button"
        role="radio"
        aria-checked=${e}
        class=${e?"chosen":""}
        ?disabled=${o}
        @click=${()=>t(!0)}
      >
        ${s}
      </button>
      <button
        type="button"
        role="radio"
        aria-checked=${!e}
        class=${e?"":"chosen"}
        ?disabled=${o}
        @click=${()=>t(!1)}
      >
        ${r}
      </button>
    </span>
  </span>`}var Qt=`
  .tog {
    display: inline-flex;
    flex-direction: column;
    gap: 2px;
    vertical-align: top;
  }
  .tog-label {
    font-size: 0.9em;
  }
  .seg {
    display: inline-flex;
    border: 1px solid var(--divider-color, #ccc);
    border-radius: 8px;
    overflow: hidden;
    align-self: flex-start;
  }
  .seg button {
    border: 0;
    border-radius: 0;
    padding: 5px 14px;
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color);
  }
  .seg button + button {
    border-inline-start: 1px solid var(--divider-color, #ccc);
  }
  .seg button.chosen {
    background: var(--primary-color, #03a9f4);
    color: var(--text-primary-color, #fff);
    font-weight: 600;
  }
  .seg button:disabled {
    opacity: 0.5;
  }
`;var ei=n=>se(`
  ${n} {
    --sc-line: var(--divider-color, #e4e4e7);
    --sc-soft: var(--secondary-background-color, #f4f5f7);
    --sc-accent: var(--primary-color, #03a9f4);
    --sc-on: var(--success-color, #43a047);
    --sc-radius: 16px;
    /* the sky behind the timeline, and the lamps lit on it */
    --sc-night: #1f2853;
    --sc-day: color-mix(in srgb, #6ea8d8 45%, var(--card-background-color, #fff));
    --sc-lit: #f4b13e;
  }
  ${n} .card {
    box-shadow: none;
    border: 1px solid var(--sc-line);
    border-radius: var(--sc-radius);
    padding: 16px;
  }
  ${n} button {
    border-radius: 999px;
    padding: 6px 14px;
    background: transparent;
    border-color: var(--sc-line);
  }
  ${n} button:hover:not(:disabled) {
    background: var(--sc-soft);
  }
  ${n} button.primary {
    background: var(--sc-accent);
    border-color: transparent;
    color: var(--text-primary-color, #fff);
  }
  ${n} button.primary:hover:not(:disabled) {
    filter: brightness(1.06);
    background: var(--sc-accent);
  }
  ${n} button.danger {
    border-color: transparent;
  }
  ${n} input,
  ${n} select,
  ${n} textarea {
    border-radius: 10px;
    padding: 7px 10px;
    border-color: var(--sc-line);
  }
  ${n} input:focus-visible,
  ${n} select:focus-visible,
  ${n} button:focus-visible {
    outline: 2px solid var(--sc-accent);
    outline-offset: 1px;
  }
  ${n} .seg {
    border-radius: 999px;
    background: var(--sc-soft);
    border: 0;
    padding: 2px;
    gap: 2px;
  }
  ${n} .seg button {
    border-radius: 999px;
    border: 0;
    background: transparent;
    padding: 4px 14px;
  }
  ${n} .seg button + button {
    border-inline-start: 0;
  }
  ${n} .seg button.chosen {
    background: var(--sc-accent);
    color: var(--text-primary-color, #fff);
  }
  ${n} .badge {
    background: var(--sc-soft);
    color: var(--secondary-text-color);
    padding: 2px 10px;
  }
  ${n} .error {
    border-radius: 12px;
  }
`);var C=class extends A{constructor(){super(...arguments);this.narrow=!1;this.snapshot=null;this.error="";this.ready=!1;this.unsubscribe=null;this.subscribing=!1;this.appliedLanguage=""}static{this.baseStyles=E`
    :host {
      display: block;
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    ${se(Qt)}
    label.lang {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-inline-start: auto;
      max-width: 100%;
      min-width: 0;
    }
    label.lang select {
      max-width: 100%;
      min-width: 0;
      text-overflow: ellipsis;
    }
    button.menu {
      font-size: 1.3em;
      padding: 2px 10px;
      margin-inline-end: 8px;
    }
    .error {
      background: var(--error-color, #d93025);
      color: #fff;
      padding: 8px 12px;
      border-radius: 6px;
      margin: 8px 0;
    }
    button {
      font: inherit;
      padding: 6px 12px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    button.primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      border-color: transparent;
    }
    button.danger {
      color: var(--error-color, #d93025);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    input,
    select,
    textarea {
      font: inherit;
      padding: 5px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
    }
    .time {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    /* a finger is about 44px: every control is at least that tall on a touch screen */
    @media (pointer: coarse) {
      button,
      input,
      select,
      textarea {
        min-height: 44px;
      }
      button {
        min-width: 44px;
      }
    }
    .card {
      background: var(--card-background-color, #fff);
      border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.2));
      padding: 12px;
    }
    .muted {
      color: var(--secondary-text-color);
    }
    .badge {
      display: inline-block;
      padding: 1px 8px;
      border-radius: 10px;
      font-size: 0.8em;
      background: var(--secondary-background-color, #eee);
    }
    details.more {
      position: relative;
    }
    details.more > summary {
      list-style: none;
      cursor: pointer;
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      font-size: 1.3em;
      line-height: 1;
      color: var(--secondary-text-color);
      user-select: none;
    }
    details.more > summary::-webkit-details-marker {
      display: none;
    }
    details.more > summary:hover,
    details.more[open] > summary {
      background: var(--secondary-background-color, #f4f5f7);
    }
    .more-pop {
      position: absolute;
      inset-inline-end: 0;
      top: 40px;
      z-index: 10;
      min-width: 250px;
      max-width: 85vw;
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 14px;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color, #e4e4e7);
      border-radius: 14px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    }
    ${ei(":host")}
  
  `}get language(){return this.hass?.locale?.language??this.hass?.language??"en"}get uiLanguage(){return this.snapshot?.ui_language||this.language}get zone(){return this.snapshot?.time_zone??this.hass?.config?.time_zone??"UTC"}can(e){let t={none:0,viewer:1,member:2,admin:3};return t[this.snapshot?.role??"none"]>=t[e]}async run(e){try{return await e(),this.error="",!0}catch(t){return this.error=ge(t),!1}}willUpdate(e){e.has("hass")&&this.hass&&!this.api&&(this.api=new ze(this.hass),this.start())}async applyLanguage(e){let t=e?.ui_language||this.language;t!==this.appliedLanguage&&(this.appliedLanguage=t,await nt(t),this.dir=st(t),this.requestUpdate())}async start(){this.appliedLanguage=this.language,await nt(this.language),this.dir=st(this.language),this.ready=!0,await this.connect()}async connect(){if(!(this.subscribing||this.unsubscribe)){this.subscribing=!0;try{this.unsubscribe=await this.api.subscribe(e=>{if(e?.reauth){this.unsubscribe?.(),this.unsubscribe=null,this.connect();return}this.snapshot=e,this.applyLanguage(e)})}catch(e){this.error=ge(e)}finally{this.subscribing=!1}}}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe?.(),this.unsubscribe=null}connectedCallback(){super.connectedCallback(),this.api&&this.connect()}renderLanguagePicker(){let e=this.snapshot;if(!e||e.role==="none")return p;let t=r=>{try{return new Intl.DisplayNames([r],{type:"language"}).of(r)??r}catch{return r}},s=e.ui_language??"auto";return l`<label class="lang">
      <span class="muted">${a("page.language")}</span>
      <select
        .value=${s}
        @change=${r=>this.run(()=>this.api.call("me/set_language",{language:r.target.value}))}
      >
        <option value="auto" ?selected=${s==="auto"}>${a("lang.auto")}</option>
        ${e.available_languages.map(r=>l`<option value=${r} ?selected=${s===r}>${t(r)}</option>`)}
      </select>
    </label>`}renderMenuButton(){return this.narrow?l`<button
      class="menu"
      aria-label=${a("page.menu")}
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))}
    >
      ☰
    </button>`:p}noAccess(){return a("page.no_access")}};h([f({attribute:!1})],C.prototype,"hass",2),h([f({type:Boolean})],C.prototype,"narrow",2),h([g()],C.prototype,"snapshot",2),h([g()],C.prototype,"error",2),h([g()],C.prototype,"ready",2);var ds="/shabbat-clock-settings-next";function ti(n,i){return`${ds}?edit=${n}:${encodeURIComponent(i)}`}function ii(n){let i=new URLSearchParams(n).get("edit");if(!i)return null;let e=i.indexOf(":"),t=i.slice(0,e),s=i.slice(e+1);return t!=="zone"&&t!=="device"||!s?null:{kind:t,id:s}}function si(n){history.pushState(null,"",n),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}var ni=n=>(...i)=>({_$litDirective$:n,values:i}),He=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,e,t){this._$Ct=i,this._$AM=e,this._$Ci=t}_$AS(i,e){return this.update(i,e)}update(i,e){return this.render(...e)}};var{I:Fn}=Yt;var ps={},ai=(n,i=ps)=>n._$AH=i;var ri=ni(class extends He{constructor(){super(...arguments),this.key=p}render(n,i){return this.key=n,i}update(n,[i,e]){return i!==this.key&&(ai(n),this.key=i),e}});var us={switch:"onoff",input_boolean:"onoff",fan:"fan",climate:"climate",cover:"cover",media_player:"media",scene:"activation",script:"activation"};function j(n){return n?us[n.split(".")[0]]??null:null}var N=n=>Array.isArray(n)?n.map(String):void 0;function oi(n,i={}){switch(n){case"onoff":return[{key:"on",type:"bool"}];case"fan":return[{key:"on",type:"bool"},{key:"percentage",type:"number",min:0,max:100,step:1},...N(i.preset_modes)?[{key:"preset_mode",type:"select",options:N(i.preset_modes)}]:[]];case"climate":{let e=[{key:"hvac_mode",type:"select",options:N(i.hvac_modes)??["off","cool","heat"]}],t=i.target_temp_low!==void 0&&i.target_temp_high!==void 0,s={type:"number",min:i.min_temp,max:i.max_temp,step:i.target_temp_step??.5};return t?e.push({key:"target_temp_low",...s},{key:"target_temp_high",...s}):e.push({key:"temperature",...s}),N(i.fan_modes)&&e.push({key:"fan_mode",type:"select",options:N(i.fan_modes)}),N(i.preset_modes)&&e.push({key:"preset_mode",type:"select",options:N(i.preset_modes)}),N(i.swing_modes)&&e.push({key:"swing_mode",type:"select",options:N(i.swing_modes)}),e}case"cover":return[{key:"cover",type:"cover"},...i.current_tilt_position!==void 0||i.tilt_position!==void 0?[{key:"tilt_position",type:"number",min:0,max:100,step:1}]:[]];case"media":return[{key:"on",type:"bool"}];case"activation":return[{key:"activate",type:"bool"}]}}function at(n,i={}){switch(n){case"onoff":case"fan":return{on:!0};case"media":return{on:!1};case"activation":return{activate:!0};case"cover":return{state:"closed"};case"climate":return{hvac_mode:(N(i.hvac_modes)??[]).find(t=>t!=="off")??"cool",temperature:i.min_temp&&i.max_temp?Math.round((i.min_temp+i.max_temp)/2):24}}}function li(n,i){let e={};for(let[t,s]of Object.entries(i))s===""||s===void 0||s===null||Number.isNaN(s)||(e[t]=s);return n==="cover"&&"state"in e&&"position"in e&&delete e.state,n==="climate"&&"temperature"in e&&("target_temp_low"in e||"target_temp_high"in e)&&delete e.temperature,e}function q(n){let i=[];return n.hvac_mode&&i.push(String(n.hvac_mode)),n.temperature!==void 0&&i.push(`${n.temperature}\xB0`),n.target_temp_low!==void 0&&i.push(`${n.target_temp_low}\u2013${n.target_temp_high}\xB0`),n.fan_mode&&i.push(String(n.fan_mode)),n.percentage!==void 0&&i.push(`${n.percentage}%`),n.position!==void 0&&i.push(`${n.position}%`),n.state&&i.push(String(n.state)),n.on!==void 0&&i.length===0&&i.push(n.on?"on":"off"),n.activate&&i.push("\u25B6"),n.program&&i.push(String(n.program)),i.join(" ")}var ci=["none","motion","heating","water","access"];function di(n){return n.position!==void 0&&n.position!==""?"percent":n.state==="open"?"open":n.state==="closed"?"closed":""}function rt(n,i,e=50){let{state:t,position:s,...r}=n;return i==="open"?{...r,state:"open"}:i==="closed"?{...r,state:"closed"}:i==="percent"?{...r,position:e}:r}var pi=["lights","climate","cover","onoff","fan","media","cycle","activation"],ot=(n,i)=>n.name.localeCompare(i.name);function ui(n,i){if(i==="type"){let r=new Map;for(let o of n)r.set(o.type,[...r.get(o.type)??[],o]);return[...r.entries()].sort(([o],[d])=>{let c=pi.indexOf(o),u=pi.indexOf(d);return(c<0?99:c)-(u<0?99:u)}).map(([o,d])=>({key:`type:${o}`,type:o,rows:d.sort(ot)}))}let e=new Map,t=[];for(let r of n){r.rooms.length===0&&t.push(r);for(let o of r.rooms)e.set(o,[...e.get(o)??[],r])}let s=[...e.entries()].sort(([r],[o])=>r.localeCompare(o)).map(([r,o])=>({key:`room:${r}`,room:r,rows:o.sort(ot)}));return t.length&&s.push({key:"other",rows:t.sort(ot)}),s}var _=class extends A{constructor(){super(...arguments);this.error="";this.notice=""}static{this.styles=[C.baseStyles,E`
      .row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        margin: 6px 0;
      }
      label.field {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 140px;
      }
      label.inline {
        display: inline-flex;
        gap: 6px;
        align-items: center;
      }
      h2,
      h3 {
        margin: 8px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th,
      td {
        text-align: start;
        padding: 4px 8px;
        border-bottom: 1px solid var(--divider-color, #ddd);
      }
      .two {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 900px) {
        .two {
          grid-template-columns: 240px 1fr;
        }
      }
      ul.pick {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      ul.pick li {
        padding: 6px 8px;
        border-radius: 6px;
        cursor: pointer;
      }
      ul.pick li.selected {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #fff);
      }
      .notice {
        background: var(--success-color, #43a047);
        color: #fff;
        padding: 6px 10px;
        border-radius: 6px;
        margin: 6px 0;
      }
      .warn {
        background: var(--warning-color, #f4b400);
        color: #000;
        padding: 6px 10px;
        border-radius: 6px;
        margin: 6px 0;
      }
      shabbatx-dial {
        max-width: 360px;
      }
      h2,
      h3 {
        font-size: 1em;
        font-weight: 600;
        margin: 16px 0 6px;
      }
      label.field {
        font-size: 0.9em;
        color: var(--secondary-text-color);
      }
      label.field input,
      label.field select {
        color: var(--primary-text-color);
        font-size: 1.05em;
      }
      ul.pick li {
        padding: 9px 12px;
        border-radius: 10px;
      }
      ul.pick li:hover:not(.selected) {
        background: var(--sc-soft);
      }
      .warn,
      .notice {
        color: var(--primary-text-color);
        border-radius: 12px;
        padding: 8px 12px;
      }
      .warn {
        border-inline-start: 4px solid var(--warning-color, #f4b400);
        background: color-mix(in srgb, var(--warning-color, #f4b400) 14%, transparent);
      }
      .notice {
        border-inline-start: 4px solid var(--success-color, #43a047);
        background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
      }
      /* the windows of a device: the list takes the room beside the ring, fields stay side by side */
      .wins {
        flex: 1 1 360px;
        min-width: 0;
      }
      .wins label.field {
        flex: 0 1 120px;
      }
      /* the rarely needed part of a form is folded away */
      details.adv {
        border: 1px solid var(--sc-line);
        border-radius: 12px;
        padding: 0 14px;
        margin: 12px 0;
      }
      details.adv > summary {
        cursor: pointer;
        padding: 10px 0;
        font-weight: 600;
        list-style: none;
      }
      details.adv > summary::-webkit-details-marker {
        display: none;
      }
      details.adv > summary::before {
        content: "▸ ";
        color: var(--secondary-text-color);
      }
      details.adv[open] > summary::before {
        content: "▾ ";
      }
      details.adv[open] {
        padding-bottom: 12px;
      }
      /* settings written as a list: the words on one side, the control on the other */
      .fields {
        display: grid;
        gap: 4px;
        max-width: 620px;
      }
      .fields label.field {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 8px 0;
        border-bottom: 1px solid var(--sc-line);
        font-size: 1em;
        color: var(--primary-text-color);
        flex: none;
      }
      .fields .tog {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        gap: 16px;
      }
      /* nothing may push the page wider than a phone, whatever the translation length */
      :host {
        min-width: 0;
        max-width: 100%;
      }
      .card,
      .two > * {
        min-width: 0;
        max-width: 100%;
        box-sizing: border-box;
      }
      .card {
        overflow-x: auto;
      }
      input,
      select,
      textarea {
        max-width: 100%;
        box-sizing: border-box;
      }
      td,
      th {
        overflow-wrap: anywhere;
      }
      label.field {
        min-width: 0;
        flex: 1 1 140px;
      }
      span.field {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
    `]}async run(e,t=""){try{return await e(),this.error="",this.notice=t,!0}catch(s){return this.error=ge(s),this.notice="",!1}}feedback(){return l`${this.error?l`<div class="error">${this.error}</div>`:p}
    ${this.notice?l`<div class="notice">${this.notice}</div>`:p}`}};h([f({attribute:!1})],_.prototype,"api",2),h([f({attribute:!1})],_.prototype,"snapshot",2),h([f({attribute:!1})],_.prototype,"hass",2),h([g()],_.prototype,"error",2),h([g()],_.prototype,"notice",2);var dt=["state","in","not_in","above","below"],ve="{{program}}",gi={switch:["turn_on","turn_off"],input_boolean:["turn_on","turn_off"],button:["press"],input_button:["press"],select:["select_option"],input_select:["select_option"],number:["set_value"],input_number:["set_value"],script:["turn_on"],scene:["turn_on"]},ra=Object.keys(gi),hs=["button","input_button","switch","input_boolean","script","scene"],fi=n=>n.split(".")[0]??"";function pt(n){return gi[fi(n)]??[]}function vi(n){return!!n&&hs.includes(fi(n))}function be(){return{entity:"",op:"state",value:"",label:""}}function bi(){return{entity:"",action:"turn_on",value:"",verify_state:""}}function ut(){return{prepare_steps:[],ready_when:[be()],started_when:null,finished_when:null,after_finish_steps:[],retry_every_minutes:10,max_starts_per_shabbat:2,max_runtime_minutes:240}}var ms=n=>n.split(",").map(i=>i.trim()).filter(Boolean);function lt(n){let i={entity:n.entity.trim()};return n.op==="in"||n.op==="not_in"?i[n.op]=ms(n.value):n.op==="above"||n.op==="below"?i[n.op]=Number(n.value):i.state=n.value.trim(),n.label.trim()&&(i.label=n.label.trim()),i}function hi(n){let i={};n.action==="select_option"?i.option=n.value.trim()||ve:n.action==="set_value"&&n.value.trim()!==""&&(i.value=Number(n.value));let e={entity:n.entity.trim(),action:n.action,data:i};return n.verify_state.trim()&&(e.verify={entity:n.entity.trim(),state:n.verify_state.trim(),timeout_seconds:20}),e}var fe=n=>n.filter(i=>i.entity.trim()!=="");function yi(n){let i=n.started_when&&n.started_when.entity.trim()?n.started_when:null,e=n.finished_when&&n.finished_when.entity.trim()?n.finished_when:null;return{prepare_steps:fe(n.prepare_steps).map(hi),ready_when:fe(n.ready_when).map(lt),started_when:i?{...lt(i),timeout_minutes:i.timeout_minutes}:null,finished_when:e?{...lt(e),stable_minutes:e.stable_minutes}:null,after_finish_steps:fe(n.after_finish_steps).map(hi),retry_every_minutes:n.retry_every_minutes,max_starts_per_shabbat:n.max_starts_per_shabbat,max_runtime_minutes:n.max_runtime_minutes}}function ct(n){let i=dt.find(t=>t in n)??"state",e=Array.isArray(n[i])?n[i].join(", "):String(n[i]??"");return{entity:n.entity??"",op:i,value:e,label:n.label??""}}function mi(n){let i=n.data??{};return{entity:n.entity??"",action:n.action??"turn_on",value:String(i.option??i.value??""),verify_state:n.verify?.state??""}}function ht(n){return{prepare_steps:(n.prepare_steps??[]).map(mi),ready_when:(n.ready_when??[]).map(ct),started_when:n.started_when?{...ct(n.started_when),timeout_minutes:n.started_when.timeout_minutes??5}:null,finished_when:n.finished_when?{...ct(n.finished_when),stable_minutes:n.finished_when.stable_minutes??10}:null,after_finish_steps:(n.after_finish_steps??[]).map(mi),retry_every_minutes:n.retry_every_minutes??10,max_starts_per_shabbat:n.max_starts_per_shabbat??2,max_runtime_minutes:n.max_runtime_minutes??240}}function $i(n,i){for(let e of n.prepare_steps){if(e.action!=="select_option"||e.value&&e.value!==ve)continue;let t=i[e.entity]?.attributes?.options;if(Array.isArray(t))return t.map(String)}return[]}function _i(n){return n.prepare_steps.some(i=>i.entity.trim()&&i.action==="select_option"&&(!i.value.trim()||i.value===ve))}function wi(n,i){let e=[];i||e.push("cycle.problem.no_windows"),fe(n.ready_when).length||e.push("cycle.problem.no_ready");for(let t of[...fe(n.ready_when),...n.started_when?[n.started_when]:[],...n.finished_when?[n.finished_when]:[]])t.entity.trim()&&((t.op==="above"||t.op==="below")&&t.value.trim()===""&&e.push("cycle.problem.number"),t.op!=="above"&&t.op!=="below"&&t.value.trim()===""&&e.push("cycle.problem.value"));return[...new Set(e)]}var gs="shabbat-entities",ye=n=>Number(n.target.value),ee=n=>n.target.value;function ki(n,i){return l`<label class="field">${a("cycle.entity")}
    <input list=${gs} .value=${n} @change=${e=>i(ee(e))} /></label>`}function mt(n,i,e=p){return l`<div class="row">
    ${ki(n.entity,t=>i({...n,entity:t}))}
    <label class="field">${a("cycle.op")}
      <select @change=${t=>i({...n,op:ee(t)})}>
        ${dt.map(t=>l`<option value=${t} ?selected=${n.op===t}>${a(`cycle.op.${t}`)}</option>`)}
      </select></label>
    <label class="field">${a(n.op==="in"||n.op==="not_in"?"cycle.values":"cycle.value")}
      <input style="width:130px" .value=${n.value} @change=${t=>i({...n,value:ee(t)})} /></label>
    <label class="field">${a("cycle.label")}
      <input style="width:100px" .value=${n.label} @change=${t=>i({...n,label:ee(t)})} /></label>
    ${e}
  </div>`}function xi(n,i,e){let t=(s,r)=>i(n.map((o,d)=>d===s?r:o));return l`${n.map((s,r)=>{let o=pt(s.entity);return l`<div class="row">
      ${ki(s.entity,d=>t(r,{...s,entity:d,action:pt(d)[0]??s.action}))}
      <label class="field">${a("cycle.action")}
        <select @change=${d=>t(r,{...s,action:ee(d)})}>
          ${(o.length?o:[s.action]).map(d=>l`<option value=${d} ?selected=${s.action===d}>${d}</option>`)}
        </select></label>
      ${s.action==="select_option"||s.action==="set_value"?l`<label class="field">${a(s.action==="set_value"?"cycle.value":"cycle.option")}
            <input style="width:130px" placeholder=${s.action==="select_option"?ve:""} .value=${s.value}
              @change=${d=>t(r,{...s,value:ee(d)})} /></label>`:p}
      <label class="field">${a("cycle.verify_state")}
        <input style="width:90px" .value=${s.verify_state} @change=${d=>t(r,{...s,verify_state:ee(d)})} /></label>
      <button class="danger" @click=${()=>i(n.filter((d,c)=>c!==r))}>✕</button>
    </div>`})}
  <button @click=${()=>i([...n,bi()])}>＋ ${a(e)}</button>`}function Si(n,i){let e=t=>i({...n,...t});return l`
    <h3>${a("cycle.ready_title")}</h3>
    <div class="muted">${a("cycle.ready_help")}</div>
    ${n.ready_when.map((t,s)=>mt(t,r=>e({ready_when:n.ready_when.map((o,d)=>d===s?r:o)}),l`<button class="danger" @click=${()=>e({ready_when:n.ready_when.filter((r,o)=>o!==s)})}>✕</button>`))}
    <button @click=${()=>e({ready_when:[...n.ready_when,be()]})}>＋ ${a("cycle.add_ready")}</button>

    <h3>${a("cycle.prepare_title")}</h3>
    <div class="muted">${a("cycle.prepare_help")}</div>
    ${xi(n.prepare_steps,t=>e({prepare_steps:t}),"cycle.add_step")}

    <h3>${a("cycle.started_title")}</h3>
    <div class="muted">${a("cycle.started_help")}</div>
    ${n.started_when?mt(n.started_when,t=>e({started_when:{...t,timeout_minutes:n.started_when.timeout_minutes}}),l`<label class="field">${a("cycle.timeout")}
              <input type="number" min="1" max="60" style="width:70px" .value=${String(n.started_when.timeout_minutes)}
                @change=${t=>e({started_when:{...n.started_when,timeout_minutes:ye(t)}})} /></label>
            <button class="danger" @click=${()=>e({started_when:null})}>✕</button>`):l`<button @click=${()=>e({started_when:{...be(),timeout_minutes:5}})}>＋ ${a("cycle.add_started")}</button>`}

    <h3>${a("cycle.finished_title")}</h3>
    <div class="muted">${a("cycle.finished_help")}</div>
    ${n.finished_when?mt(n.finished_when,t=>e({finished_when:{...t,stable_minutes:n.finished_when.stable_minutes}}),l`<label class="field">${a("cycle.stable")}
              <input type="number" min="0" max="120" style="width:70px" .value=${String(n.finished_when.stable_minutes)}
                @change=${t=>e({finished_when:{...n.finished_when,stable_minutes:ye(t)}})} /></label>
            <button class="danger" @click=${()=>e({finished_when:null})}>✕</button>`):l`<button @click=${()=>e({finished_when:{...be(),op:"below",stable_minutes:10}})}>＋ ${a("cycle.add_finished")}</button>`}

    <h3>${a("cycle.after_title")}</h3>
    ${xi(n.after_finish_steps,t=>e({after_finish_steps:t}),"cycle.add_step")}

    <h3>${a("cycle.limits_title")}</h3>
    <div class="row">
      <label class="field">${a("cycle.retry_every")}
        <input type="number" min="1" max="120" style="width:80px" .value=${String(n.retry_every_minutes)} @change=${t=>e({retry_every_minutes:ye(t)})} /></label>
      <label class="field">${a("cycle.max_starts")}
        <input type="number" min="1" max="6" style="width:80px" .value=${String(n.max_starts_per_shabbat)} @change=${t=>e({max_starts_per_shabbat:ye(t)})} /></label>
      <label class="field">${a("cycle.max_runtime")}
        <input type="number" min="10" max="1440" style="width:90px" .value=${String(n.max_runtime_minutes)} @change=${t=>e({max_runtime_minutes:ye(t)})} /></label>
    </div>`}function je(n){return n?l`<div class="muted">
    ${a("cycle.starts",{done:n.starts_done,max:n.starts_max??"?"})}
    ${n.runs.map(i=>l`<div>${i.day} · ${i.window} · ${a(`cycle.status.${i.status}`)}${i.not_ready?.length?` (${i.not_ready.join(", ")})`:""}</div>`)}
  </div>`:p}var D={zero:"top",direction:"cw",grid_minutes:15};function x(n){let i=/^(\d{1,2}):(\d{2})$/.exec(n);if(!i)throw new Error(`Invalid time ${n}`);let e=Number(i[1]),t=Number(i[2]);if(t>59||e>24||e===24&&t!==0)throw new Error(`Invalid time ${n}`);return e*60+t}function te(n){let i=(n%1440+1440)%1440,e=Math.floor(i/60),t=i%60;return`${String(e).padStart(2,"0")}:${String(t).padStart(2,"0")}`}var Ei=n=>Math.floor((n+15/2)/15);function O(n){let i=new Array(96).fill(!1);for(let e of n){let t=x(e.from),s=x(e.to);if(t===0&&s===1440)return new Array(96).fill(!0);let r=Ei(t)%96,o=Ei(s)%96;if(r!==o)for(;r!==o;)i[r]=!0,r=(r+1)%96}return i}function $e(n){if(n.length!==96)throw new Error("Expected 96 pins");if(n.every(Boolean))return[{from:"00:00",to:"24:00"}];if(!n.some(Boolean))return[];let i=n.indexOf(!1),e=[],t=null;for(let s=1;s<=96;s++){let r=(i+s)%96;n[r]?t===null&&(t=r):t!==null&&(e.push([t,r]),t=null)}return e.sort((s,r)=>s[0]-r[0]),e.map(([s,r])=>({from:te(s*15),to:te(r*15)}))}function gt(n,i=D){let e=(n+.5)/96*360;return(((i.direction==="cw"?e:-e)+(i.zero==="top"?0:180))%360+360)%360}function Ti(n,i=D){let e=n-(i.zero==="top"?0:180);return i.direction==="ccw"&&(e=-e),e=(e%360+360)%360,Math.min(95,Math.floor(e/360*96))}function Ai(n,i){return(Math.atan2(n,-i)*180/Math.PI%360+360)%360}function Mi(n,i){if(n===i)return[i];let e=(i-n+96)%96,t=(n-i+96)%96,s=e<=t?1:-1,r=Math.min(e,t),o=[];for(let d=1;d<=r;d++)o.push((n+s*d+96)%96);return o}var ft={allOn:()=>new Array(96).fill(!0),allOff:()=>new Array(96).fill(!1),invert:n=>n.map(i=>!i),offNight:()=>O([{from:"09:00",to:"01:00"}]),eveningUntilMidnight:()=>O([{from:"17:00",to:"24:00"}])};function Fe(n){return n.filter(Boolean).length}function S(n,i){let e=new Intl.DateTimeFormat("en-GB",{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).formatToParts(n),t=Number(e.find(r=>r.type==="hour")?.value??0)%24,s=Number(e.find(r=>r.type==="minute")?.value??0);return t*60+s}function F(n,i,e,t=D,s=100){let r=m=>{let v=m/1440*360;return((t.direction==="cw"?v:-v)+(t.zero==="top"?0:180))*(Math.PI/180)},o=m=>{let v=r(m);return`${(s+e*Math.sin(v)).toFixed(2)} ${(s-e*Math.cos(v)).toFixed(2)}`},c=((i-n)%1440+1440)%1440>1440/2?1:0,u=t.direction==="cw"?1:0;return`M ${o(n)} A ${e} ${e} 0 ${c} ${u} ${o(i)}`}function ae(n,i=D){let e=n/1440*360;return(((i.direction==="cw"?e:-e)+(i.zero==="top"?0:180))%360+360)%360}function Ci(n){let i=new Set;for(let e of n){let t=e-e%2;i.add(t),i.add(t+1)}return[...i]}function fs(n){let i=/^(\d{1,2}):(\d{2})$/.exec(n);if(!i)return{hour:0,minute:0};let e=Number(i[1])%24,t=Math.min(59,Number(i[2]));return{hour:e,minute:t}}function vs(n,i){return`${String(n).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function bs(n,i=5){let e=Array.from({length:Math.ceil(60/i)},(t,s)=>s*i);return e.includes(n)?e:[...e,n].sort((t,s)=>t-s)}function _e(n,i,e){let{hour:t,minute:s}=fs(n),r=Array.from({length:24},(c,u)=>u),o=(c,u)=>e(vs(c,u)),d=c=>String(c).padStart(2,"0");return l`<span class="time" dir="ltr" role="group" aria-label=${i}>
    <select aria-label=${`${i} (h)`} @change=${c=>o(Number(c.target.value),s)}>
      ${r.map(c=>l`<option value=${c} ?selected=${c===t}>${d(c)}</option>`)}
    </select>
    <span aria-hidden="true">:</span>
    <select aria-label=${`${i} (min)`} @change=${c=>o(t,Number(c.target.value))}>
      ${bs(s).map(c=>l`<option value=${c} ?selected=${c===s}>${d(c)}</option>`)}
    </select>
  </span>`}var re=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"],Be=n=>({id:n.id,revision:n.revision,name:n.name,entity:n.entity,entityId:n.entity_id??"",enabled:n.enabled,mode:n.mode,settings:{...n.settings},windows:n.windows.map(i=>({...i,settings:{...i.settings}})),outside_behavior:n.outside_behavior,outside_settings:{...n.outside_settings},entry_behavior:n.entry_behavior,entry_settings:{...n.entry_settings},exit_action:n.exit_action,exit_settings:{...n.exit_settings},away_action:n.away_action,away_settings:{...n.away_settings},skip_behavior:n.skip_behavior,safety:{...n.safety,acks:[...n.safety.acks??[]]},guard:{...n.guard},lead_actions:n.lead_actions.map(i=>({...i})),exit_actions:n.exit_actions.map(i=>({...i})),suspend_windows_during_native:n.suspend_windows_during_native,cycle:n.cycle?ht(n.cycle):null,ackCycle:!1}),M=class extends _{constructor(){super(...arguments);this.selectId="";this.hideList=!1;this.openNew=!1;this.draft=null;this.found=[];this.filter="";this.picking=!1;this.preview=null;this.previewProjected=!1;this.suggestions=[];this.powerSensors=[];this.showAll=!1;this.cycleSuggestion=null}firstUpdated(){this.openNew&&!this.draft&&!this.picking&&this.startAdding()}updated(){if(this.selectId&&!this.draft&&!this.picking){let e=this.snapshot?.devices.find(t=>t.id===this.selectId);e&&this.edit(e)}}get attrs(){return this.draft?this.hass.states[this.draft.entityId]?.attributes??{}:{}}get adapter(){return this.draft?j(this.draft.entityId):null}patch(e){this.draft&&(this.draft={...this.draft,...e})}async startAdding(){this.picking=!0,this.draft=null,await this.run(async()=>{this.found=await this.api.call("device/discover")})}async pick(e){let t=j(e.entity_id),s=e.adapter==="cycle";this.picking=!1,this.draft={id:null,revision:null,name:e.name,entity:e.entity,entityId:e.entity_id,enabled:!0,mode:"schedule",settings:t?at(t,this.hass.states[e.entity_id]?.attributes):{},windows:[],outside_behavior:"off",outside_settings:{},entry_behavior:"follow_windows",entry_settings:{},exit_action:"none",exit_settings:{},away_action:"off",away_settings:{},skip_behavior:"off",safety:{class:e.default_safety,acks:[]},guard:t==="climate"?{min_off_minutes:5,min_on_minutes:5,verify_delay_seconds:10}:{},lead_actions:[],exit_actions:[],suspend_windows_during_native:!1,cycle:s?ut():null,ackCycle:!1},await this.loadAux(e.entity)}async loadAux(e){this.suggestions=await this.api.call("device/suggest",{entity:e}).catch(()=>[]),this.cycleSuggestion=this.draft?.cycle?(await this.api.call("device/suggest_cycle",{entity:e}).catch(()=>null))?.suggestion??null:null;let t=await this.api.call("device/power_sensors",{entity:e}).catch(()=>[]);this.powerSensors=Array.isArray(t)?t:[]}async edit(e){this.draft=Be(e),this.picking=!1,await this.loadAux(e.entity)}async save(){let e=this.draft;if(e.cycle)return this.saveCycle(e);let t=this.adapter,s=o=>li(t,o),r={name:e.name,entity:e.entity,enabled:e.enabled,mode:e.mode,settings:s(e.settings),windows:e.windows.map(o=>({id:o.id,from:o.from,to:o.to,settings:s(o.settings)})),outside_behavior:e.outside_behavior,outside_settings:s(e.outside_settings),entry_behavior:e.entry_behavior,entry_settings:s(e.entry_settings),exit_action:e.exit_action,exit_settings:s(e.exit_settings),away_action:e.away_action,away_settings:s(e.away_settings),skip_behavior:e.skip_behavior,safety:e.safety,guard:e.guard,lead_actions:e.lead_actions,exit_actions:e.exit_actions,suspend_windows_during_native:e.suspend_windows_during_native};await this.run(async()=>{let o=await this.api.call("device/save",{...e.id?{device_id:e.id,expected_revision:e.revision}:{},fields:r});this.draft=Be({...o,entity_id:e.entityId})},a("settings.saved"))}async saveCycle(e){let t={name:e.name,entity:e.entity,enabled:e.enabled,windows:e.windows.map(s=>({id:s.id,from:s.from,to:s.to,settings:s.settings.program?{program:s.settings.program}:{}})),safety:{...e.safety,class:"appliance",...e.ackCycle?{ack_cycle:!0}:{}},lead_actions:e.lead_actions,exit_actions:e.exit_actions,cycle:yi(e.cycle)};await this.run(async()=>{let s=await this.api.call("device/save",{...e.id?{device_id:e.id,expected_revision:e.revision}:{},fields:t});this.draft=Be({...s,entity_id:e.entityId})},a("settings.saved"))}async quickEnable(e,t){await this.run(async()=>{let s=await this.api.call("device/save",{device_id:e.id,expected_revision:e.revision,fields:{enabled:t}});this.draft?.id===e.id&&(this.draft=Be({...s,entity_id:e.entity_id}))},a("settings.saved"))}async deleteDevice(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("device/delete",{device_id:this.draft.id}),this.draft=null})}async showPreview(){await this.run(async()=>{let e=await this.api.call("simulate");this.preview=e.events,this.previewProjected=!!e.projected})}fieldInput(e,t,s){let r=t[e.key],o=a(`field.${e.key}`),d=c=>s({...t,[e.key]:c});if(e.type==="bool"){let c=r===void 0?e.key==="on":r===!0;return y({label:o,value:c,onChange:d,trueText:a(`field.${e.key}.true`),falseText:a(`field.${e.key}.false`)})}if(e.type==="cover"){let c=di(t);return l`<label class="field">${a("field.cover")}
        <select @change=${u=>s(rt(t,u.target.value))}>
          <option value="" ?selected=${c===""}>—</option>
          <option value="open" ?selected=${c==="open"}>${a("cover.open")}</option>
          <option value="closed" ?selected=${c==="closed"}>${a("cover.closed")}</option>
          <option value="percent" ?selected=${c==="percent"}>${a("cover.percent")}</option>
        </select></label>
        ${c==="percent"?l`<label class="field">${a("field.position")}
              <input type="number" style="width:90px" min="0" max="100" step="1" .value=${String(t.position)}
                @change=${u=>s(rt(t,"percent",Number(u.target.value)))} /></label>`:p}`}return e.type==="select"?l`<label class="field">${o}
        <select @change=${c=>d(c.target.value||void 0)}>
          <option value="">—</option>
          ${e.options.map(c=>l`<option value=${c} ?selected=${r===c}>${c}</option>`)}
        </select></label>`:l`<label class="field">${o}
      <input type="number" style="width:90px" min=${e.min??p} max=${e.max??p}
        step=${e.step??p} .value=${r===void 0?"":String(r)}
        @change=${c=>{let u=c.target.value;d(u===""?void 0:Number(u))}} /></label>`}settingsForm(e,t){let s=this.adapter;return s?l`<span class="row">${oi(s,this.attrs).map(r=>this.fieldInput(r,e,t))}</span>`:p}ring(e){let t=this.snapshot.display??D;return l`<svg viewBox="0 0 200 200" style="max-width:260px;direction:ltr" role="img"
      aria-label=${a("settings.windows")}>
      <circle cx="100" cy="100" r="80" fill="none" stroke="var(--divider-color,#ccc)" stroke-width="14" />
      ${e.windows.map((s,r)=>{try{let o=x(s.from),d=x(s.to),c=F(o,d===1440&&o===0?1439.9:d,80,t);return k`<path d=${c} fill="none" stroke=${re[r%re.length]} stroke-width="14"
            stroke-dasharray=${r%2?"6 2":"none"}><title>${s.from}–${s.to} ${q(s.settings)}</title></path>`}catch{return p}})}
      <text x="100" y="104" text-anchor="middle" font-size="9" fill="currentColor">${e.windows.length} ${a("settings.windows")}</text>
    </svg>`}windowsEditor(e){let t=this.adapter,s=(r,o)=>{let d=[...e.windows];d[r]=o,this.patch({windows:d})};return l`<h3>${a("settings.windows")}</h3>
      <div class="row">${this.ring(e)}
        <div class="wins">
          ${e.windows.map((r,o)=>l`<div class="row" style="border-inline-start:6px solid ${re[o%re.length]};padding-inline-start:6px">
              ${_e(r.from,a("cycle.from"),d=>s(o,{...r,from:d}))}
              ${_e(r.to,a("cycle.to"),d=>s(o,{...r,to:d}))}
              ${this.settingsForm(r.settings,d=>s(o,{...r,settings:d}))}
              <button class="danger" @click=${()=>this.patch({windows:e.windows.filter((d,c)=>c!==o)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let r=e.windows.at(-1),o=r?r.to:"20:00",d=x(o==="24:00"?"00:00":o),c=(d+180)%1440,u=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;this.patch({windows:[...e.windows,{id:`w${Date.now()%1e5}`,from:u(d),to:u(c),settings:at(t,this.attrs)}]})}}>＋ ${a("settings.add_window")}</button>
        </div>
      </div>`}cycleWindows(e){let t=e.cycle,s=$i(t,this.hass.states),r=_i(t),o=(d,c)=>{let u=[...e.windows];u[d]=c,this.patch({windows:u})};return l`<h3>${a("cycle.windows_title")}</h3>
      <div class="muted">${a("cycle.windows_help")}</div>
      <div class="row">${this.ring(e)}
        <div>
          ${e.windows.map((d,c)=>l`<div class="row" style="border-inline-start:6px solid ${re[c%re.length]};padding-inline-start:6px">
              <div class="field">${a("cycle.from")}${_e(d.from,a("cycle.from"),u=>o(c,{...d,from:u}))}</div>
              <div class="field">${a("cycle.to")}${_e(d.to,a("cycle.to"),u=>o(c,{...d,to:u}))}</div>
              ${r?s.length?l`<label class="field">${a("cycle.program")}
                      <select @change=${u=>o(c,{...d,settings:{program:u.target.value}})}>
                        <option value="">—</option>
                        ${s.map(u=>l`<option value=${u} ?selected=${d.settings.program===u}>${u}</option>`)}
                      </select></label>`:l`<label class="field">${a("cycle.program")}<input style="width:130px" .value=${d.settings.program??""}
                      @change=${u=>o(c,{...d,settings:{program:u.target.value}})} /></label>`:p}
              <button class="danger" @click=${()=>this.patch({windows:e.windows.filter((u,m)=>m!==c)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let d=e.windows.at(-1),c=d?x(d.to==="24:00"?"00:00":d.to):1230,u=(c+120)%1440,m=v=>`${String(Math.floor(v/60)).padStart(2,"0")}:${String(v%60).padStart(2,"0")}`;this.patch({windows:[...e.windows,{id:`w${Date.now()%1e5}`,from:m(c),to:m(u),settings:{}}]})}}>＋ ${a("cycle.add_window")}</button>
        </div>
      </div>`}cycleEditor(e){let t=e.cycle,s=this.snapshot?.devices.find(d=>d.id===e.id)?.cycle_status,r=wi(t,e.windows.length),o=(e.safety.acks?.length??0)>0||e.ackCycle;return l`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter(d=>/^(switch|input_boolean|button|input_button|select|input_select|number|input_number|script|scene|sensor|binary_sensor)\./.test(d)).map(d=>l`<option value=${d}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${a("settings.name")}
          <input .value=${e.name} @input=${d=>this.patch({name:d.target.value})} /></label>
        <span class="muted">${e.entityId} · ${a("cycle.kind")}</span>
        ${y({value:e.enabled,onChange:d=>this.patch({enabled:d}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
      </div>
      <div class="muted">${a("cycle.intro")}</div>
      ${e.id?je(s):p}
      ${this.cycleSuggestion?l`<div class="warn">
            <button @click=${()=>this.patch({cycle:ht(this.cycleSuggestion.cycle)})}>
              ${a("cycle.fill",{name:this.cycleSuggestion.profile})}</button>
            <div class="muted">${a("cycle.fill_notes")}</div>
          </div>`:p}
      ${this.cycleWindows(e)}
      ${Si(t,d=>this.patch({cycle:d}))}
      <h3>${a("device.safety")}</h3>
      <div class="warn">
        ${a("cycle.ack_text")}
        ${y({label:a("cycle.ack"),value:o,onChange:d=>this.patch({ackCycle:d}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      </div>
      ${r.map(d=>l`<div class="warn">${a(d)}</div>`)}
      <div class="row">
        <button class="primary" ?disabled=${!e.name.trim()||!o||r.length>0} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${e.id?l`<button class="danger" @click=${()=>this.deleteDevice()}>${a("settings.delete")}</button>`:p}
        <button @click=${()=>this.showPreview()}>${a("device.preview")}</button>
        ${j(e.entityId)?l`<button @click=${()=>this.patch({cycle:null,windows:[],safety:{class:"none",acks:[]}})}>${a("cycle.make_normal")}</button>`:p}
      </div>
    </div>`}behaviour(e,t,s,r){let o=this.draft;return l`<div class="row"><label class="field">${e}
      <select @change=${d=>this.patch({[t]:d.target.value})}>
        ${s.map(d=>l`<option value=${d} ?selected=${o[t]===d}>${a(`device.opt.${d}`)}</option>`)}
      </select></label>
      ${r&&o[t]==="set"?this.settingsForm(o[r],d=>this.patch({[r]:d})):p}</div>`}actionRows(e,t){let s=t[e],r=(o,d)=>{let c=[...s];c[o]=d,this.patch({[e]:c})};return l`${s.map((o,d)=>l`<div class="row">
        <label class="field">${a("device.action_target")}
          <input list="shabbat-entities" .value=${o.target?.entity??""}
            @change=${c=>r(d,{...o,target:{entity:c.target.value}})} /></label>
        <label class="field">${a("device.action_service")}
          <input style="width:110px" .value=${o.action??""} @change=${c=>r(d,{...o,action:c.target.value})} /></label>
        ${e==="lead_actions"?l`<label class="field">${a("device.lead_minutes")}
              <input type="number" style="width:70px" .value=${String(o.lead_minutes??20)}
                @change=${c=>r(d,{...o,lead_minutes:Number(c.target.value)})} /></label>`:l`<label class="field">${a("device.retry_minutes")}
              <input type="number" style="width:70px" .value=${String(o.retry_until_minutes??15)}
                @change=${c=>r(d,{...o,retry_until_minutes:Number(c.target.value)})} /></label>
              ${y({label:a("device.restore"),value:!!o.restore,onChange:c=>r(d,{...o,restore:c}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}`}
        <label class="field">${a("device.verify_state")}
          <input style="width:80px" .value=${o.verify?.state??""}
            @change=${c=>{let u=c.target.value;r(d,{...o,verify:u?{entity:o.target?.entity,state:u,timeout_seconds:60}:null})}} /></label>
        <button class="danger" @click=${()=>this.patch({[e]:s.filter((c,u)=>u!==d)})}>✕</button>
      </div>`)}
    <button @click=${()=>this.patch({[e]:[...s,{target:{entity:""},action:"turn_on"}]})}>
      ＋ ${a(e==="lead_actions"?"device.add_lead":"device.add_exit")}</button>`}safety(e){let t=["heating","water","access"].includes(e.safety.class);return l`<h3>${a("device.safety")}</h3>
      <div class="row">
        <label class="field">${a("device.safety_class")}
          <select @change=${s=>this.patch({safety:{...e.safety,class:s.target.value}})}>
            ${ci.map(s=>l`<option value=${s} ?selected=${e.safety.class===s}>${a(`safety.${s}`)}</option>`)}
          </select></label>
        <span class="muted">${a(`safety.${e.safety.class}.help`)}</span>
      </div>
      ${t?l`<div class="warn">
            ${a("device.safety_disclaimer")}
            <div class="row">
              ${y({label:a("device.allow_auto_on"),value:!!e.safety.allow_auto_on,onChange:s=>this.patch({safety:{...e.safety,allow_auto_on:s}}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
              <label class="field">${a("device.max_on_minutes")}
                <input type="number" style="width:90px" .value=${String(e.safety.max_continuous_on_minutes??"")}
                  @change=${s=>this.patch({safety:{...e.safety,max_continuous_on_minutes:Number(s.target.value)}})} /></label>
            </div>
            ${e.safety.acks?.length?l`<div class="muted">${a("device.acked",{count:e.safety.acks.length})}</div>`:p}
            ${e.id&&e.safety.allow_auto_on?l`<button @click=${()=>this.run(async()=>{await this.api.call("device/ack_auto_on",{device_id:e.id,max_continuous_on_minutes:e.safety.max_continuous_on_minutes??60})},a("device.ack_done"))}>${a("device.ack")}</button>`:p}
          </div>`:p}`}editor(e){if(e.cycle)return this.cycleEditor(e);let t=this.adapter,s=t==="climate";return l`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter(r=>/^(switch|input_boolean|button|select|number|script|scene|climate|fan)\./.test(r)).map(r=>l`<option value=${r}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${a("settings.name")}
          <input .value=${e.name} @input=${r=>this.patch({name:r.target.value})} /></label>
        ${vi(e.entityId)?l`<button @click=${()=>this.patch({cycle:ut(),windows:[],safety:{class:"appliance",acks:[]}})}>${a("cycle.make_cycle")}</button>`:p}
        ${y({value:e.enabled,onChange:r=>this.patch({enabled:r}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
        <label class="field">${a("device.mode")}
          <select @change=${r=>this.patch({mode:r.target.value})}>
            ${["schedule","always","entry_only"].map(r=>l`<option value=${r} ?selected=${e.mode===r}>${a(`device.mode.${r}`)}</option>`)}
          </select></label>
      </div>
      ${e.mode==="schedule"?this.windowsEditor(e):p}
      ${e.mode==="always"?l`<h3>${a("device.always_settings")}</h3>${this.settingsForm(e.settings,r=>this.patch({settings:r}))}`:p}
      <details class="adv" ?open=${["heating","water","access"].includes(e.safety.class)}>
        <summary>${a("adv.title")}</summary>
        <div class="muted">${a("adv.help")}</div>
        <div class="muted">${a("adv.technical")}: ${e.entityId} · ${t??""}</div>
      ${e.mode==="schedule"?this.behaviour(a("device.outside"),"outside_behavior",["off","leave","set"],"outside_settings"):p}
      ${e.mode!=="always"?this.behaviour(a("device.entry"),"entry_behavior",e.mode==="entry_only"?["none","set"]:["follow_windows","none","set"],"entry_settings"):p}
      ${this.behaviour(a("device.exit"),"exit_action",["none","off","set"],"exit_settings")}
      ${this.behaviour(a("device.away"),"away_action",["off","none","set"],"away_settings")}
      ${this.behaviour(a("device.skip"),"skip_behavior",["off","none"])}
      ${s?l`<div class="row">
            <label class="field">${a("device.min_off")}<input type="number" style="width:80px" .value=${String(e.guard.min_off_minutes??0)}
              @change=${r=>this.patch({guard:{...e.guard,min_off_minutes:Number(r.target.value)}})} /></label>
            <label class="field">${a("device.min_on")}<input type="number" style="width:80px" .value=${String(e.guard.min_on_minutes??0)}
              @change=${r=>this.patch({guard:{...e.guard,min_on_minutes:Number(r.target.value)}})} /></label>
          </div>`:p}
      ${t==="onoff"?this.idleGuard(e):p}
      <h3>${a("device.lead_actions")}</h3>
      <div class="muted">${a("device.lead_help")}</div>
      ${this.suggestions.length?l`<div class="warn">${a("device.suggestions")}:
            ${this.suggestions.map(r=>l`<button @click=${()=>this.patch({lead_actions:[...e.lead_actions,{target:{entity:r.entity_id},action:r.action,lead_minutes:30,verify:{entity:r.entity_id,state:"on",timeout_seconds:60}}]})}>${r.entity_id}</button>`)}</div>`:p}
      ${this.actionRows("lead_actions",e)}
      ${y({label:a("device.suspend_windows"),value:e.suspend_windows_during_native,onChange:r=>this.patch({suspend_windows_during_native:r}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      <h3>${a("device.exit_actions")}</h3>
      ${this.actionRows("exit_actions",e)}
      ${this.safety(e)}
      </details>
      <div class="row">
        <button class="primary" ?disabled=${!e.name.trim()} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${e.id?l`<button @click=${()=>this.run(()=>this.api.call("device/test",{device_id:e.id}),a("settings.test_sent"))}>${a("settings.test")}</button>
              <button class="danger" @click=${()=>this.deleteDevice()}>${a("settings.delete")}</button>`:p}
        <button @click=${()=>this.showPreview()}>${a("device.preview")}</button>
      </div>
    </div>`}idleGuard(e){let t=o=>this.patch({guard:{...e.guard,...o}}),s=e.guard.idle_entity??"",r=s?this.hass.states[s]?.attributes?.unit_of_measurement??"":"";return l`<h3>${a("device.idle_title")}</h3>
      <div class="muted">${a("device.idle_help")}</div>
      ${e.id&&this.snapshot?.devices.find(o=>o.id===e.id)?.waiting_idle?l`<div class="warn">${a("device.idle_waiting_now")}</div>`:p}
      <div class="row">
        <label class="field">${a("device.idle_sensor")}
          <select @change=${o=>t({idle_entity:o.target.value})}>
            <option value="" ?selected=${!s}>${a("device.idle_none")}</option>
            ${this.powerSensors.map(o=>l`<option value=${o.entity_id} ?selected=${o.entity_id===s}>
              ${o.name}${o.unit?` (${o.unit})`:""}${o.same_device?" \u2605":""}</option>`)}
          </select></label>
        ${s?l`<label class="field">${a("device.idle_below")} ${r}<input type="number" min="0" step="any" style="width:80px"
                .value=${String(e.guard.idle_below??"")}
                @change=${o=>t({idle_below:Number(o.target.value)})} /></label>
              <label class="field">${a("device.idle_stable")}<input type="number" min="0" style="width:80px"
                .value=${String(e.guard.idle_stable_minutes??5)}
                @change=${o=>t({idle_stable_minutes:Number(o.target.value)})} /></label>`:p}
      </div>`}picker(){let e=this.filter.toLowerCase(),t=u=>!e||[u.entity_id,u.name,u.device_name,u.area,u.integration].some(m=>(m??"").toLowerCase().includes(e)),s=u=>u.hidden||u.category!==null,r=this.found.filter(t),o=this.showAll?r:r.filter(u=>!s(u)),d=r.length-o.length,c=[...new Set(o.map(u=>u.adapter))];return l`<div class="card">
      <input placeholder=${a("device.search")} .value=${this.filter} @input=${u=>this.filter=u.target.value} />
      ${c.map(u=>l`<h3>${a(`adapter.${u}`)}</h3>
        <ul class="pick">${o.filter(m=>m.adapter===u).map(m=>l`<li @click=${()=>this.pick(m)}>
          ${m.name} <span class="muted">${m.area?`${m.area} \xB7 `:""}${m.entity_id}</span>${m.in_use?l` <span class="badge">${a("device.in_use")}</span>`:p}</li>`)}</ul>`)}
      ${d>0||this.showAll?l`<button @click=${()=>this.showAll=!this.showAll}>${this.showAll?a("device.hide_noise"):a("device.show_noise",{count:d})}</button>`:p}
    </div>`}previewBox(){return this.preview?l`<div class="card"><h3>${a("device.preview")}</h3>
      ${this.previewProjected?l`<div class="muted">${a("device.preview_projected")}</div>`:p}
      ${this.preview.length===0?l`<div class="muted">${a("device.preview_empty")}</div>`:p}
      <table>${this.preview.map(e=>l`<tr>
        <td>${new Intl.DateTimeFormat(this.snapshot.ui_language||this.hass.language,{timeZone:this.snapshot.time_zone,weekday:"short",hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(e.at))}</td>
        <td>${e.name}</td><td>${e.what}</td><td class="muted">${e.reason}</td></tr>`)}</table>
      <button @click=${()=>this.preview=null}>${a("settings.close")}</button></div>`:p}render(){let e=this.snapshot.devices;return l`${this.feedback()}
      <div class=${this.hideList?"":"two"}>
        <div class="card" style=${this.hideList?"display:none":""}>
          <ul class="pick">
            ${e.map(t=>l`<li class=${this.draft?.id===t.id?"selected":""} @click=${()=>this.edit(t)}>
              ${t.name} <span @click=${s=>s.stopPropagation()}>${y({value:t.enabled,onChange:s=>this.quickEnable(t,s),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}</span><br /><span class="muted">${t.entity_id}</span></li>`)}
          </ul>
          <button @click=${()=>this.startAdding()}>＋ ${a("device.add")}</button>
        </div>
        ${this.picking?this.picker():this.draft?this.editor(this.draft):l`<div class="card muted">${a("device.pick")}</div>`}
      </div>
      ${this.previewBox()}`}};h([f()],M.prototype,"selectId",2),h([f({type:Boolean})],M.prototype,"hideList",2),h([f({type:Boolean})],M.prototype,"openNew",2),h([g()],M.prototype,"draft",2),h([g()],M.prototype,"found",2),h([g()],M.prototype,"filter",2),h([g()],M.prototype,"picking",2),h([g()],M.prototype,"preview",2),h([g()],M.prototype,"previewProjected",2),h([g()],M.prototype,"suggestions",2),h([g()],M.prototype,"powerSensors",2),h([g()],M.prototype,"showAll",2),h([g()],M.prototype,"cycleSuggestion",2);b("shabbatx-tab-devices",M);var P=class extends A{constructor(){super(...arguments);this.pins=new Array(96).fill(!1);this.editable=!1;this.display=D;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.locked="";this.focused=0;this.painting=null;this.lastSlot=-1}static{this.styles=E`
    :host {
      display: block;
    }
    svg {
      width: 100%;
      height: auto;
      touch-action: pan-y; /* a read-only dial must never block scrolling the page */
      user-select: none;
      direction: ltr; /* the dial never flips with the language */
    }
    :host([editable]) svg {
      touch-action: none; /* painting pins with a finger */
    }
    .pin-on {
      fill: var(--error-color, #d93025);
    }
    .pin-off {
      fill: var(--card-background-color, #fff);
      stroke: var(--secondary-text-color, #888);
      stroke-width: 0.8;
    }
    .locked .pin-on {
      fill: var(--disabled-text-color, #999);
    }
    .tick {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
      dominant-baseline: middle;
    }
    .name {
      fill: var(--primary-text-color, #222);
      font-size: 11px;
      text-anchor: middle;
    }
    .name.small {
      font-size: 8px;
    }
    .sub {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
    }
    .lock {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
    }
    .evening {
      stroke: #7e57c2;
    }
    .day {
      stroke: #d4a017;
    }
    .arc {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
    }
    .hand {
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.6;
      stroke-linecap: round;
    }
    .hand-dot {
      fill: var(--primary-color, #03a9f4);
    }
    .focus-ring {
      fill: none;
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.4;
    }
    svg:focus {
      outline: none;
    }
    svg:focus-visible .focus-ring {
      display: inline;
    }
    .focus-ring {
      display: none;
    }
    .locked {
      opacity: 0.75;
    }
  `}angleToSlot(e){let s=this.renderRoot.querySelector("svg").getBoundingClientRect(),r=e.clientX-(s.left+s.width/2),o=e.clientY-(s.top+s.height/2);return Ti(Ai(r,o),this.display)}set(e,t){let s=[...this.pins];for(let r of this.display.grid_minutes===30?Ci(e):e)s[r]=t;this.emit(s)}emit(e){this.pins=e,this.dispatchEvent(new CustomEvent("pins-changed",{detail:{pins:e,ranges:$e(e)}}))}onDown(e){if(!this.editable||this.locked)return;let t=this.angleToSlot(e);this.painting=!this.pins[t],this.lastSlot=t,this.focused=t,e.currentTarget.setPointerCapture(e.pointerId),this.set([t],this.painting)}onMove(e){if(this.painting===null)return;let t=this.angleToSlot(e);t!==this.lastSlot&&(this.set(Mi(this.lastSlot,t),this.painting),this.lastSlot=t,this.focused=t)}onUp(){this.painting=null}onKey(e){if(!this.editable||this.locked)return;let t=this.display.direction==="cw"?1:-1,s={ArrowRight:t,ArrowDown:t,ArrowLeft:-t,ArrowUp:-t};e.key in s?(this.focused=(this.focused+s[e.key]+96)%96,e.preventDefault()):(e.key===" "||e.key==="Enter")&&(this.set([this.focused],!this.pins[this.focused]),e.preventDefault())}pin(e){let t=this.pins[e],s=gt(e,this.display),r=t?66:73,o=`${te(e*15)} ${t?a("dial.on"):a("dial.off")}`;return k`<rect
      class=${t?"pin-on":"pin-off"}
      x="97.6" y=${100-r-6} width="4.8" height="12" rx="1.6"
      transform="rotate(${s} 100 100)"
      aria-label=${o}><title>${o}</title></rect>`}ticks(){let e=[];for(let t=0;t<24;t+=3){let s=ae(t*60,this.display)*Math.PI/180,r=100+52*Math.sin(s),o=100-52*Math.cos(s);e.push(k`<text class="tick" x=${r} y=${o}>${String(t).padStart(2,"0")}</text>`)}return e}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:k`
      <path class="arc evening" d=${F(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${F(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let e=ae(this.nowMinute,this.display);return k`<g transform="rotate(${e} 100 100)">
      <line class="hand" x1="100" y1="12" x2="100" y2="40"></line>
      <circle class="hand-dot" cx="100" cy="12" r="2.6"></circle>
      <title>${te(this.nowMinute)}</title></g>`}render(){let e=this.label.length>11?`${this.label.slice(0,10)}\u2026`:this.label,t=gt(this.focused,this.display);return l`<svg
      viewBox="0 0 200 200"
      role=${this.editable?"application":"img"}
      tabindex=${this.editable&&!this.locked?0:-1}
      aria-label=${`${this.label} ${a("dial.summary",{count:Fe(this.pins)/(60/15)})}`}
      class=${this.locked?"locked":""}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
      @keydown=${this.onKey}
    >
      ${this.shabbatArcs()} ${Array.from({length:96},(s,r)=>this.pin(r))}
      ${this.ticks()}
      ${this.editable&&!this.locked?k`<rect class="focus-ring" x="95.8" y=${19} width="8.4" height="16" rx="2"
            transform="rotate(${t} 100 100)"></rect>`:p}
      ${this.hand()}
      <text class="name ${this.label.length>11?"small":""}" x="100" y="94">
        <title>${this.label}</title>${e}
      </text>
      <text class="sub" x="100" y="106">${this.subLabel}</text>
      ${this.locked?k`<text class="lock" x="100" y="118">🔒 ${this.locked}</text>`:p}
    </svg>`}};h([f({attribute:!1})],P.prototype,"pins",2),h([f({type:Boolean,reflect:!0})],P.prototype,"editable",2),h([f({attribute:!1})],P.prototype,"display",2),h([f({type:Number})],P.prototype,"nowMinute",2),h([f({type:Number})],P.prototype,"entryMinute",2),h([f({type:Number})],P.prototype,"exitMinute",2),h([f()],P.prototype,"label",2),h([f()],P.prototype,"subLabel",2),h([f()],P.prototype,"locked",2),h([g()],P.prototype,"focused",2);b("shabbatx-dial",P);var ys=()=>({id:null,revision:null,name:"",enabled:!0,mode:"schedule",entry_behavior:"follow_dial",exit_action:"none",skip_behavior:"off",pins:O([{from:"17:00",to:"01:00"}]),rooms:[]}),vt=n=>({id:n.id,revision:n.revision,name:n.name,enabled:n.enabled,mode:n.mode,entry_behavior:n.entry_behavior,exit_action:n.exit_action,skip_behavior:n.skip_behavior,pins:O(n.on_ranges),rooms:[...n.rooms]}),B=class extends _{constructor(){super(...arguments);this.selectId="";this.draft=null;this.hideList=!1;this.openNew=!1;this.rooms=[];this.lights=[]}connectedCallback(){super.connectedCallback(),this.reload()}async reload(){this.api&&await this.run(async()=>{this.rooms=await this.api.call("room/list"),this.lights=await this.api.call("light/list")})}firstUpdated(){this.openNew&&!this.draft&&this.select(null)}updated(e){if(this.selectId&&!this.draft){let t=this.snapshot?.zones.find(s=>s.id===this.selectId);t&&this.select(t)}e.has("api")&&this.api&&this.rooms.length===0&&this.reload()}select(e){this.draft=e?vt(e):ys(),this.notice=""}patch(e){this.draft&&(this.draft={...this.draft,...e})}async save(){let e=this.draft,t={name:e.name,enabled:e.enabled,mode:e.mode,entry_behavior:e.entry_behavior,exit_action:e.exit_action,skip_behavior:e.skip_behavior,on_ranges:$e(e.pins)};await this.run(async()=>{let r=await this.api.call("zone/save",{...e.id?{zone_id:e.id,expected_revision:e.revision}:{},fields:t,rooms:e.rooms});this.draft=vt(r),await this.reload()},a("settings.saved"))}async quickEnable(e,t){await this.run(async()=>{let s=await this.api.call("zone/save",{zone_id:e.id,expected_revision:e.revision,fields:{enabled:t}});this.draft?.id===e.id&&(this.draft=vt(s)),await this.reload()},a("settings.saved"))}async deleteZone(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("zone/delete",{zone_id:this.draft.id}),this.draft=null,await this.reload()})}toggleRoom(e,t){if(!this.draft)return;let s=t?[...this.draft.rooms,e.id]:this.draft.rooms.filter(r=>r!==e.id);this.patch({rooms:s})}roomOwner(e){let t=this.snapshot.zones.find(s=>s.rooms.includes(e.id));return t&&t.id!==this.draft?.id?t.name:null}lightOverride(e,t){let s=t==="";this.run(async()=>{await this.api.call("light/assign",{light:e.registry_id,zone:s||t==="__none__"?null:t,clear:s}),await this.reload()})}editor(e){let t=this.snapshot.display??D,s=this.snapshot.cycle,r=e.mode==="always_on"?a("view.always_on"):"",o=Fe(e.pins)/4,d=this.lights.filter(c=>c.zone===e.id&&e.id);return l`<div class="card">
      <div class="row">
        <label class="field"
          >${a("settings.name")}
          <input .value=${e.name} @input=${c=>this.patch({name:c.target.value})}
        /></label>
        ${y({value:e.enabled,onChange:c=>this.patch({enabled:c}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
        <label class="field"
          >${a("zone.mode")}
          <select .value=${e.mode} @change=${c=>this.patch({mode:c.target.value})}>
            <option value="schedule" ?selected=${e.mode==="schedule"}>${a("zone.mode.schedule")}</option>
            <option value="always_on" ?selected=${e.mode==="always_on"}>${a("zone.mode.always_on")}</option>
          </select></label
        >
      </div>
      <div class="two">
        <div>
          <shabbatx-dial
            editable
            .pins=${e.pins}
            .display=${t}
            .nowMinute=${S(new Date(this.snapshot.now),this.snapshot.time_zone)}
            .entryMinute=${s?S(new Date(s.entry_at),this.snapshot.time_zone):null}
            .exitMinute=${s?S(new Date(s.exit_at),this.snapshot.time_zone):null}
            .label=${e.name||a("settings.new_zone")}
            .subLabel=${a("settings.hours_on",{hours:o})}
            .locked=${r}
            @pins-changed=${c=>this.patch({pins:c.detail.pins})}
          ></shabbatx-dial>
          <div class="row">
            ${["allOn","allOff","invert","offNight","eveningUntilMidnight"].map(c=>l`<button ?disabled=${!!r}
                @click=${()=>this.patch({pins:ft[c](e.pins)})}>${a(`preset.${c}`)}</button>`)}
          </div>
          <div class="muted">
            ${$e(e.pins).map(c=>`${c.from}\u2013${c.to}`).join(" \xB7 ")||a("settings.always_off")}
          </div>
        </div>
        <div>
          <details class="adv">
          <summary>${a("adv.title")}</summary>
          <div class="muted">${a("adv.help")}</div>
          <div class="row">
            <label class="field"
              >${a("zone.entry_behavior")}
              <select @change=${c=>this.patch({entry_behavior:c.target.value})}>
                ${["follow_dial","on","off"].map(c=>l`<option value=${c} ?selected=${e.entry_behavior===c}>${a(`zone.entry.${c}`)}</option>`)}
              </select></label
            >
            <label class="field"
              >${a("zone.exit_action")}
              <select @change=${c=>this.patch({exit_action:c.target.value})}>
                ${["none","on","off"].map(c=>l`<option value=${c} ?selected=${e.exit_action===c}>${a(`zone.exit.${c}`)}</option>`)}
              </select></label
            >
            <label class="field"
              >${a("zone.skip_behavior")}
              <select @change=${c=>this.patch({skip_behavior:c.target.value})}>
                ${["off","none"].map(c=>l`<option value=${c} ?selected=${e.skip_behavior===c}>${a(`zone.skip.${c}`)}</option>`)}
              </select></label
            >
          </div>
          </details>
          <h3>${a("settings.rooms")}</h3>
          <div class="row">
            ${this.rooms.map(c=>{let u=this.roomOwner(c);return l`<label class="inline" title=${u?a("settings.room_taken",{zone:u}):""}>
                <input type="checkbox" .checked=${e.rooms.includes(c.id)} ?disabled=${!!u}
                  @change=${m=>this.toggleRoom(c,m.target.checked)} />
                ${c.name}${u?l` <span class="muted">(${u})</span>`:p}</label
              >`})}
          </div>
          ${d.length?l`<h3>${a("settings.lights")}</h3>
                <div class="muted">${d.map(c=>c.name).join(", ")}</div>`:p}
        </div>
      </div>
      <div class="row">
        <button class="primary" ?disabled=${!e.name.trim()} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${e.id?l`<button @click=${()=>this.run(()=>this.api.call("zone/test",{zone_id:e.id}),a("settings.test_sent"))}>
                ${a("settings.test")}</button
              ><button class="danger" @click=${()=>this.deleteZone()}>${a("settings.delete")}</button>`:p}
      </div>
    </div>`}lightTable(){if(this.lights.length===0)return p;let e=this.snapshot.zones;return l`<div class="card">
      <h3>${a("settings.lights_table")}</h3>
      <table>
        <tr><th>${a("settings.light")}</th><th>${a("settings.room")}</th><th>${a("settings.zone")}</th></tr>
        ${this.lights.map(t=>{let s=t.override==="__none__"?"":t.override===null?"__none__":t.override;return l`<tr>
            <td>${t.name}</td>
            <td>${t.room??l`<span class="warn">${a("settings.no_room")}</span>`}</td>
            <td>
              <select @change=${r=>this.lightOverride(t,r.target.value)}>
                <option value="" ?selected=${s===""}>${t.room?a("settings.by_room"):"\u2014"}</option>
                <option value="__none__" ?selected=${s==="__none__"}>${a("settings.no_zone")}</option>
                ${e.map(r=>l`<option value=${r.id} ?selected=${s===r.id}>${r.name}</option>`)}
              </select>
            </td>
          </tr>`})}
      </table>
    </div>`}render(){let e=this.snapshot.zones;return l`${this.feedback()}
      <div class=${this.hideList?"":"two"}>
        <div class="card" style=${this.hideList?"display:none":""}>
          <ul class="pick">
            ${e.map(t=>l`<li class=${this.draft?.id===t.id?"selected":""} @click=${()=>this.select(t)}>
                ${t.name} <span @click=${s=>s.stopPropagation()}>${y({value:t.enabled,onChange:s=>this.quickEnable(t,s),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}</span>
              </li>`)}
          </ul>
          <button @click=${()=>this.select(null)}>＋ ${a("settings.new_zone")}</button>
        </div>
        ${this.draft?this.editor(this.draft):l`<div class="card muted">${a("settings.pick_zone")}</div>`}
      </div>
      ${this.lightTable()}`}};h([f()],B.prototype,"selectId",2),h([g()],B.prototype,"draft",2),h([f({type:Boolean})],B.prototype,"hideList",2),h([f({type:Boolean})],B.prototype,"openNew",2),h([g()],B.prototype,"rooms",2),h([g()],B.prototype,"lights",2);b("shabbatx-tab-zones",B);var Di="shabbat_clock_clocks_group_by",K=class extends _{constructor(){super(...arguments);this.selectKind="";this.selectId="";this.by="room";this.selected=null;this.choosingNew=!1;this.serial=0}connectedCallback(){super.connectedCallback();try{let e=localStorage.getItem(Di);(e==="room"||e==="type")&&(this.by=e)}catch{}this.selectKind&&this.selectId&&this.open(this.selectKind,this.selectId)}setBy(e){this.by=e;try{localStorage.setItem(Di,e)}catch{}}open(e,t){this.choosingNew=!1,this.selected={kind:e,id:t,serial:++this.serial}}areaName(e){return e?[this.hass.areas?.[e]?.name??e]:[]}deviceRooms(e){if(!e)return[];let t=this.hass,s=t.entities?.[e],r=s?.device_id?t.devices?.[s.device_id]:void 0;return this.areaName(s?.area_id??r?.area_id)}rows(){let e=this.snapshot.zones.map(s=>{let r=(s.rooms??[]).flatMap(o=>this.areaName(o));return{kind:"zone",id:s.id,name:s.name,enabled:s.enabled,type:"lights",rooms:r,sub:r.join(", ")}}),t=this.snapshot.devices.map(s=>({kind:"device",id:s.id,name:s.name,enabled:s.enabled,type:s.cycle?"cycle":j(s.entity_id)??"onoff",rooms:this.deviceRooms(s.entity_id),sub:s.entity_id??""}));return[...e,...t]}async quickEnable(e,t){let s=e.kind==="zone"?this.snapshot.zones.find(o=>o.id===e.id):this.snapshot.devices.find(o=>o.id===e.id);if(!s)return;await this.run(()=>this.api.call(e.kind==="zone"?"zone/save":"device/save",{[e.kind==="zone"?"zone_id":"device_id"]:e.id,expected_revision:s.revision,fields:{enabled:t}}),a("settings.saved"))&&this.selected?.id===e.id&&this.selected.kind===e.kind&&(this.selected={...this.selected,serial:++this.serial})}groupTitle(e){return e.type==="lights"?a("clocks.lights"):e.type?a(`adapter.${e.type}`):e.room??a("clocks.other_room")}startNew(e){this.choosingNew=!1,this.selected={kind:e,id:"",serial:++this.serial}}list(){let e=ui(this.rows(),this.by),t=s=>this.selected?.kind===s.kind&&this.selected.id===s.id;return l`<div class="card">
      <div class="row">
        ${y({label:a("clocks.group_by"),value:this.by==="room",onChange:s=>this.setBy(s?"room":"type"),trueText:a("clocks.by_room"),falseText:a("clocks.by_type")})}
      </div>
      ${e.map(s=>l`<h3>${this.groupTitle(s)}</h3>
          <ul class="pick">
            ${s.rows.map(r=>l`<li class=${t(r)?"selected":""} @click=${()=>this.open(r.kind,r.id)}>
                ${r.name}
                <span @click=${o=>o.stopPropagation()}>${y({value:r.enabled,onChange:o=>this.quickEnable(r,o),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}</span>
                ${r.sub?l`<br /><span class="muted">${r.sub}</span>`:p}
              </li>`)}
          </ul>`)}
      ${this.choosingNew?l`<div class="card">
            <h3>${a("clocks.new_question")}</h3>
            <div class="row">
              <button @click=${()=>this.startNew("zone")}>${a("clocks.new_zone")}</button>
              <button @click=${()=>this.startNew("device")}>${a("clocks.new_device")}</button>
            </div>
          </div>`:l`<button @click=${()=>this.choosingNew=!0}>＋ ${a("clocks.new")}</button>`}
    </div>`}editor(){let e=this.selected,t=l`<div class="card muted">${a("clocks.pick")}</div>`;if(!e||!(e.id===""||(e.kind==="zone"?this.snapshot.zones.some(o=>o.id===e.id):this.snapshot.devices.some(o=>o.id===e.id))))return t;let r=`${e.kind}:${e.id}:${e.serial}`;return ri(r,e.kind==="zone"?l`<shabbatx-tab-zones hideList .openNew=${e.id===""} .selectId=${e.id}
            .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbatx-tab-zones>`:l`<shabbatx-tab-devices hideList .openNew=${e.id===""} .selectId=${e.id}
            .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbatx-tab-devices>`)}render(){return l`${this.feedback()}
      <div class="two">${this.list()}${this.editor()}</div>`}};h([f()],K.prototype,"selectKind",2),h([f()],K.prototype,"selectId",2),h([g()],K.prototype,"by",2),h([g()],K.prototype,"selected",2),h([g()],K.prototype,"choosingNew",2);b("shabbatx-tab-clocks",K);function bt(n){return n.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u0591-\u05c7]/g,"").replace(/[_\-.]+/g," ").trim()}function Pi(n,i,e=[]){let t=bt(i).split(/\s+/).filter(Boolean),s=new Set(e),r=o=>bt(o.name).startsWith(t[0]??"")?0:1;return n.filter(o=>!s.has(o.id)).filter(o=>{let d=bt(`${o.name} ${o.sub??""}`);return t.every(c=>d.includes(c))}).sort((o,d)=>t.length?r(o)-r(d):0)}var yt=60,W=class extends A{constructor(){super(...arguments);this.options=[];this.value=[];this.disabled=!1;this.adding=!1;this.query=""}static{this.styles=E`
    :host {
      display: block;
    }
    ul {
      list-style: none;
      margin: 0 0 8px;
      padding: 0;
    }
    li.chosen {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-bottom: 1px solid var(--divider-color, #ddd);
    }
    li.chosen .text {
      flex: 1;
      min-width: 0;
    }
    .sub {
      display: block;
      font-size: 0.8em;
      color: var(--secondary-text-color);
      overflow-wrap: anywhere;
    }
    .missing {
      color: var(--error-color, #d93025);
    }
    .empty {
      color: var(--secondary-text-color);
      padding: 6px 8px;
    }
    button {
      font: inherit;
      padding: 6px 12px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    button.remove {
      color: var(--error-color, #d93025);
      padding: 2px 8px;
    }
    .picker {
      border: 1px solid var(--divider-color, #ccc);
      border-radius: 8px;
      padding: 8px;
      margin-top: 4px;
    }
    input {
      font: inherit;
      width: 100%;
      box-sizing: border-box;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
    }
    ul.results {
      max-height: 260px;
      overflow-y: auto;
      margin-top: 6px;
    }
    ul.results li {
      padding: 6px 8px;
      cursor: pointer;
      border-radius: 6px;
    }
    ul.results li:hover,
    ul.results li:focus {
      background: var(--secondary-background-color, #eee);
      outline: none;
    }
    .count {
      font-size: 0.85em;
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
  `}fire(e){this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:e}}))}add(e){this.fire([...this.value,e]),this.adding=!1,this.query=""}removeItem(e){this.fire(this.value.filter(t=>t!==e))}open(){this.adding=!0,this.updateComplete.then(()=>this.renderRoot.querySelector("input")?.focus())}onKey(e,t){e.key==="Escape"?(this.adding=!1,this.query=""):e.key==="Enter"&&t.length===1&&(e.preventDefault(),this.add(t[0].id))}render(){let e=new Map(this.options.map(s=>[s.id,s])),t=this.adding?Pi(this.options,this.query,this.value):[];return l`
      ${this.value.length===0?l`<div class="empty">${a("list.empty")}</div>`:l`<ul>
            ${this.value.map(s=>{let r=e.get(s);return l`<li class="chosen">
                <span class="text">
                  ${r?l`${r.name}<span class="sub">${r.sub??""}</span>`:l`<span class="missing">${a("list.missing")}</span
                        ><span class="sub">${s}</span>`}
                </span>
                <button
                  class="remove"
                  ?disabled=${this.disabled}
                  title=${a("list.remove")}
                  aria-label=${a("list.remove")}
                  @click=${()=>this.removeItem(s)}
                >
                  ✕
                </button>
              </li>`})}
          </ul>`}
      ${this.adding?l`<div class="picker">
            <input
              type="search"
              .value=${this.query}
              placeholder=${a("list.search")}
              aria-label=${a("list.search")}
              @input=${s=>this.query=s.target.value}
              @keydown=${s=>this.onKey(s,t)}
            />
            <ul class="results" role="listbox">
              ${t.slice(0,yt).map(s=>l`<li
                  role="option"
                  tabindex="0"
                  @click=${()=>this.add(s.id)}
                  @keydown=${r=>r.key==="Enter"&&this.add(s.id)}
                >
                  ${s.name}<span class="sub">${s.sub??""}</span>
                </li>`)}
            </ul>
            ${t.length===0?l`<div class="empty">${a("list.none_found")}</div>`:t.length>yt?l`<div class="count">${a("list.more",{count:t.length-yt})}</div>`:p}
            <button @click=${()=>(this.adding=!1,this.query="")}>
              ${a("settings.close")}
            </button>
          </div>`:l`<button ?disabled=${this.disabled} @click=${()=>this.open()}>＋ ${a("list.add")}</button>`}
    `}};h([f({attribute:!1})],W.prototype,"options",2),h([f({attribute:!1})],W.prototype,"value",2),h([f({type:Boolean})],W.prototype,"disabled",2),h([g()],W.prototype,"adding",2),h([g()],W.prototype,"query",2);b("shabbatx-entity-list",W);var $s=(n,i)=>n==="entry"?i==="before"?a("melody.when_entry_before"):i==="after"?a("melody.when_entry_after"):a("melody.when_entry_at"):i==="before"?a("melody.when_exit_before"):i==="after"?a("melody.when_exit_after"):a("melody.when_exit_at"),_s=n=>n<0?"before":n>0?"after":"at",ws=(n,i)=>n==="at"?0:n==="before"?-Math.abs(i):Math.abs(i),xe=class extends _{constructor(){super(...arguments);this.files=[];this.busy=!1}connectedCallback(){super.connectedCallback(),this.loadFiles()}async loadFiles(){this.api&&await this.run(async()=>{let e=await this.api.call("music_list");this.files=e?.files??[]})}change(e){return this.run(()=>this.api.call("set_settings",{changes:e,expected_revision:this.snapshot.settings.revision}),a("settings.saved"))}players(){return Object.entries(this.hass.states).filter(([e])=>e.startsWith("media_player.")).map(([e,t])=>({id:e,name:String(t.attributes.friendly_name??e),sub:e}))}async upload(e){let t=e.target,s=t.files?.[0];s&&(this.busy=!0,await this.run(async()=>{let r=new FormData;r.append("file",s,s.name);let d=await this.hass.fetchWithAuth("/api/shabbat_clock/music_upload",{method:"POST",body:r});if(!d.ok){let c=String(d.status);try{c=(await d.json()).message??c}catch{}throw new Error(c)}await this.loadFiles()},a("melody.uploaded")),this.busy=!1,t.value="")}async deleteFile(e){confirm(a("melody.confirm_delete",{name:e}))&&await this.run(async()=>{await this.api.call("music_delete",{name:e}),await this.loadFiles()},a("melody.deleted"))}test(e){return this.run(async()=>{let t=await this.api.call("music_test",{name:e});if(t.failed.length)throw new Error(`${a("melody.failed")}: ${t.failed.join(", ")}`)},a("melody.playing"))}moment(e){let t=this.snapshot.settings,s=Number(t[`melody_${e}_offset_min`]??0),r=_s(s),o=String(t[`melody_${e}_file`]??""),d=(c,u)=>this.change({[`melody_${e}_offset_min`]:ws(c,u)});return l`<div class="row">
      ${y({label:e==="entry"?a("melody.entry"):a("melody.exit"),value:!!t[`melody_${e}_enabled`],onChange:c=>this.change({[`melody_${e}_enabled`]:c}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      <label class="field">${a("melody.when")}
        <select @change=${c=>d(c.target.value,Math.abs(s)||5)}>
          ${["before","at","after"].map(c=>l`<option value=${c} ?selected=${r===c}>${$s(e,c)}</option>`)}
        </select></label>
      ${r==="at"?p:l`<label class="field">${a("melody.minutes")}
            <input type="number" min="1" max="180" step="1" style="width:90px" .value=${String(Math.abs(s))}
              @change=${c=>d(r,Number(c.target.value))} /></label>`}
      <label class="field">${a("melody.file")}
        <select @change=${c=>this.change({[`melody_${e}_file`]:c.target.value})}>
          <option value="" ?selected=${o===""}>${a("melody.default")}</option>
          ${this.files.map(c=>l`<option value=${c.name} ?selected=${o===c.name}>${c.name}</option>`)}
        </select></label>
      <button @click=${()=>this.test(o)}>▶ ${a("melody.try")}</button>
    </div>`}render(){let e=this.snapshot.settings;return l`<h3>${a("melody.title")}</h3>
      <p class="muted">${a("melody.help")}</p>
      ${this.feedback()}
      <label class="field">${a("melody.devices")}</label>
      <shabbatx-entity-list
        .options=${this.players()}
        .value=${e.melody_players??[]}
        @value-changed=${t=>this.change({melody_players:t.detail.value})}
      ></shabbatx-entity-list>
      <div class="row">
        <label class="field">${a("melody.volume")}
          <input type="number" min="0" max="100" step="5" style="width:90px" .value=${String(e.melody_volume??0)}
            @change=${t=>this.change({melody_volume:Number(t.target.value)})} /></label>
        <span class="muted">${a("melody.volume_help")}</span>
      </div>
      ${this.moment("entry")} ${this.moment("exit")}
      <h3>${a("melody.library")}</h3>
      <ul class="pick">
        <li>${a("melody.default")} <button @click=${()=>this.test("")}>▶</button></li>
        ${this.files.map(t=>l`<li>${t.name} <span class="muted">${Math.max(1,Math.round(t.size/1024))} KB</span>
            <button @click=${()=>this.test(t.name)}>▶</button>
            <button class="danger" @click=${()=>this.deleteFile(t.name)}>✕</button></li>`)}
      </ul>
      <label class="field">${a("melody.upload")}
        <input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" ?disabled=${this.busy}
          @change=${t=>this.upload(t)} /></label>
      <p class="muted">${a("melody.upload_help")}</p>`}};h([g()],xe.prototype,"files",2),h([g()],xe.prototype,"busy",2);b("shabbatx-melody-section",xe);function oe(n,i,e){let t=n.indexOf(i),s=t+e;if(t<0||s<0||s>=n.length)return[...n];let r=[...n];return[r[t],r[s]]=[r[s],r[t]],r}function Ve(n,i,e){let t=n.filter(s=>s!==i);return e?[...t,i]:t}function Li(n,i,e){return e?[...n]:n.filter(t=>!i.includes(t))}function $t(n){return n.startsWith("device:")?"device":"zone"}function Oi(n){return n.slice(n.indexOf(":")+1)}var _t=class extends _{clockName(i){let e=Oi(i);return($t(i)==="zone"?this.snapshot.zones.find(s=>s.id===e):this.snapshot.devices.find(s=>s.id===e))?.name??i}saveOrder(i){return this.run(()=>this.api.call("order/set",{order:i}),a("settings.saved"))}saveHidden(i){return this.run(()=>this.api.call("visibility/set",{hidden:i}),a("settings.saved"))}clockList(){let i=this.snapshot.order,e=this.snapshot.hidden;return l`<div class="card">
      <h3>${a("order.title")}</h3>
      <p class="muted">${a("order.help")}</p>
      <table>
        ${i.map((t,s)=>l`<tr>
          <td>${this.clockName(t)} <span class="badge">${a($t(t)==="zone"?"order.zone":"order.device")}</span></td>
          <td>
            <button ?disabled=${s===0} aria-label=${a("order.up")} title=${a("order.up")}
              @click=${()=>this.saveOrder(oe(i,t,-1))}>↑</button>
            <button ?disabled=${s===i.length-1} aria-label=${a("order.down")} title=${a("order.down")}
              @click=${()=>this.saveOrder(oe(i,t,1))}>↓</button>
          </td>
          <td>${y({value:!e.includes(t),onChange:r=>this.saveHidden(Ve(e,t,!r)),trueText:a("order.shown"),falseText:a("order.hidden")})}</td>
        </tr>`)}
      </table>
    </div>`}async set(i){await this.run(()=>this.api.call("display/set",{changes:i}),a("settings.saved"))}render(){let i=this.snapshot.display??D,e=O([{from:"17:00",to:"01:00"}]),t=(s,r,o)=>l`
      <label class="field">${s}
        <select @change=${d=>{let c=d.target.value;this.set({[r]:r==="grid_minutes"?Number(c):c})}}>
          ${o.map(d=>l`<option value=${d} ?selected=${i[r]===d}>${a(`display.${r}.${d}`)}</option>`)}
        </select></label>`;return l`${this.feedback()}
      ${this.clockList()}
      <div class="card">
        <p class="muted">${a("display.help")}</p>
        <div class="row">
          ${t(a("display.zero"),"zero",["top","bottom"])}
          ${t(a("display.direction"),"direction",["cw","ccw"])}
          ${t(a("display.grid_minutes"),"grid_minutes",[15,30])}
        </div>
        <shabbatx-dial .pins=${e} .display=${i} label=${a("display.sample")}
          .nowMinute=${S(new Date(this.snapshot.now),this.snapshot.time_zone)}></shabbatx-dial>
      </div>`}};b("shabbatx-tab-display",_t);var ke=class extends _{constructor(){super(...arguments);this.discovered=[];this.phones=[]}connectedCallback(){super.connectedCallback(),this.load()}updated(e){e.has("api")&&this.api&&this.phones.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{this.phones=await this.api.call("phone/list"),this.discovered=await this.api.call("phone/discover")})}async save(e){await this.run(()=>this.api.call("phone/save",{phone:e}),a("settings.saved"))&&await this.load()}render(){return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("phone.language_note")}</p>
        <table>
          <tr><th>${a("settings.name")}</th><th>${a("phone.notify")}</th><th>${a("phone.presence")}</th><th></th></tr>
          ${this.phones.map(e=>l`<tr>
            <td>${e.name}</td>
            <td>${y({value:e.receive_notifications,onChange:t=>this.save({...e,receive_notifications:t}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}</td>
            <td>${y({value:e.counts_for_presence,onChange:t=>this.save({...e,counts_for_presence:t}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}</td>
            <td>
              <button @click=${()=>this.run(()=>this.api.call("phone/test_notify",{phone_id:e.id}),a("settings.test_sent"))}>${a("settings.test")}</button>
              <button class="danger" @click=${async()=>{confirm(a("settings.confirm_delete",{name:e.name}))&&await this.run(()=>this.api.call("phone/remove",{phone_id:e.id}))&&await this.load()}}>${a("settings.delete")}</button>
            </td></tr>`)}
        </table>
      </div>
      ${this.discovered.length?l`<div class="card"><h3>${a("phone.discovered")}</h3>
            ${this.discovered.map(e=>l`<div class="row">${e.name}
              <button @click=${()=>this.save(e)}>＋ ${a("phone.add")}</button></div>`)}</div>`:p}`}};h([g()],ke.prototype,"discovered",2),h([g()],ke.prototype,"phones",2);b("shabbatx-tab-phones",ke);var qe=class extends _{constructor(){super(...arguments);this.preview=null}connectedCallback(){super.connectedCallback(),this.load()}updated(e){e.has("api")&&this.api&&!this.preview&&this.load()}async load(){this.api&&await this.run(async()=>{this.preview=await this.api.call("away/preview")})}async change(e){await this.run(()=>this.api.call("set_settings",{changes:e}),a("settings.saved"))&&await this.load()}render(){let e=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("away.help")}</p>
        <div class="row">
          ${y({label:a("away.off_all"),value:e.away_off_all_lights,onChange:t=>this.change({away_off_all_lights:t}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
          <label class="field">${a("away.timing")}
            <select @change=${t=>this.change({away_timing:t.target.value})}>
              ${["on_entry","on_decision"].map(t=>l`<option value=${t} ?selected=${e.away_timing===t}>${a(`away.timing.${t}`)}</option>`)}
            </select></label>
        </div>
        ${this.preview?l`<h3>${a("away.preview")}</h3>
              ${Object.entries(this.preview.rooms).map(([t,s])=>l`<div><strong>${t||"\u2014"}</strong>
                <span class="muted">${s.join(", ")}</span></div>`)}
              ${this.preview.protected.length?l`<div class="muted">${a("away.protected")}: ${this.preview.protected.join(", ")}</div>`:p}`:p}
        <h3>${a("away.devices")}</h3>
        ${this.snapshot.devices.map(t=>l`<div>${t.name}: <span class="badge">${a(`device.opt.${t.away_action}`)}</span></div>`)}
      </div>`}};h([g()],qe.prototype,"preview",2);b("shabbatx-tab-away",qe);var wt=class extends _{async move(i,e){let t=this.snapshot.checklist.map(o=>o.uid),s=t.indexOf(i),r=s+e;r<0||r>=t.length||([t[s],t[r]]=[t[r],t[s]],await this.run(()=>this.api.call("todo/reorder",{uids:t})))}render(){return l`${this.feedback()}
      <div class="card">
        <table>
          ${this.snapshot.checklist.map(i=>l`<tr>
            <td><input style="width:100%" .value=${i.summary}
              @change=${e=>this.run(()=>this.api.call("todo/update",{uid:i.uid,summary:e.target.value}))} /></td>
            <td>
              <button @click=${()=>this.move(i.uid,-1)}>↑</button>
              <button @click=${()=>this.move(i.uid,1)}>↓</button>
              <button class="danger" @click=${()=>this.run(()=>this.api.call("todo/delete",{uid:i.uid}))}>✕</button>
            </td></tr>`)}
        </table>
        <form @submit=${i=>{i.preventDefault();let e=i.currentTarget.querySelector("input[name=item]");e&&e.value.trim()&&this.run(()=>this.api.call("todo/add",{summary:e.value})).then(()=>e.value="")}}>
          <input name="item" placeholder=${a("view.add_item")} />
        </form>
        <div class="row">
          ${y({label:a("checklist.reset_on_exit"),value:this.snapshot.settings.reset_checklist_on_exit,onChange:i=>this.run(()=>this.api.call("set_settings",{changes:{reset_checklist_on_exit:i}})),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
          <button @click=${()=>this.run(()=>this.api.call("todo/reset"),a("settings.done"))}>${a("checklist.reset_now")}</button>
        </div>
      </div>`}};b("shabbatx-tab-checklist",wt);var Se=class extends _{constructor(){super(...arguments);this.users=[];this.defaultRole="viewer"}connectedCallback(){super.connectedCallback(),this.load()}updated(e){e.has("api")&&this.api&&this.users.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{let e=await this.api.call("users/list");this.users=e.users,this.defaultRole=e.default_role})}render(){let e=["member","viewer","none"];return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("users.help")}</p>
        <table>
          <tr><th>${a("settings.name")}</th><th>${a("users.role")}</th><th>${a("users.language")}</th></tr>
          ${this.users.map(t=>l`<tr><td>${t.name}</td><td>
            ${t.ha_admin?l`<span class="badge">${a("role.admin")}</span> <span class="muted">${a("users.ha_admin")}</span>`:l`<select @change=${async s=>{await this.run(()=>this.api.call("users/set_role",{user:t.id,role:s.target.value}),a("settings.saved"))&&await this.load()}}>${e.map(s=>l`<option value=${s} ?selected=${t.role===s}>${a(`role.${s}`)}</option>`)}</select>`}
          </td><td>
            <select @change=${async s=>{await this.run(()=>this.api.call("users/set_language",{user:t.id,language:s.target.value}),a("settings.saved"))&&await this.load()}}>
              <option value="auto" ?selected=${(t.language??"auto")==="auto"}>${a("lang.auto")}</option>
              ${this.snapshot.available_languages.map(s=>l`<option value=${s} ?selected=${t.language===s}>${s}</option>`)}
            </select>
          </td></tr>`)}
        </table>
        <div class="row">
          <label class="field">${a("users.default_role")}
            <select @change=${async t=>{await this.run(()=>this.api.call("users/set_default",{role:t.target.value}),a("settings.saved"))&&await this.load()}}>${e.map(t=>l`<option value=${t} ?selected=${this.defaultRole===t}>${a(`role.${t}`)}</option>`)}</select></label>
        </div>
        <p class="muted">${a("users.none_note")}</p>
      </div>`}};h([g()],Se.prototype,"users",2),h([g()],Se.prototype,"defaultRole",2);b("shabbatx-tab-users",Se);var xs=[["ask_hours_before",0,48,.5],["checklist_minutes_before",0,240,5],["preflight_minutes_before",0,720,5],["entry_offset_min",-60,60,1],["exit_offset_min",-60,120,1],["away_confirm_minutes",0,240,5]],ks=n=>n.settings?.suspend_automations??[],Ke=class extends _{constructor(){super(...arguments);this.automations=[]}connectedCallback(){super.connectedCallback(),this.loadAutomations()}updated(e){e.has("api")&&this.api&&this.automations.length===0&&this.loadAutomations()}async loadAutomations(){this.api&&await this.run(async()=>{let e=await this.api.call("automation/list");this.automations=e.map(t=>({id:t.registry_id,name:t.name,sub:t.entity_id}))})}change(e){return this.run(()=>this.api.call("set_settings",{changes:e,expected_revision:this.snapshot.settings.revision}),a("settings.saved"))}render(){let e=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <h3>${a("general.section_timing")}</h3>
        <div class="fields">
          ${xs.map(([t,s,r,o])=>l`<label class="field">${a(`general.${t}`)}
            <input type="number" min=${s} max=${r} step=${o} style="width:110px" .value=${String(e[t])}
              @change=${d=>this.change({[t]:Number(d.target.value)})} /></label>`)}
        </div>
        <h3>${a("general.section_behavior")}</h3>
        <div class="fields">
          <label class="field">${a("general.no_answer_policy")}
            <select @change=${t=>this.change({no_answer_policy:t.target.value})}>
              ${["safe","home","away"].map(t=>l`<option value=${t} ?selected=${e.no_answer_policy===t}>${a(`general.policy.${t}`)}</option>`)}
            </select></label>
          <label class="field">${a("general.restart_policy")}
            <select @change=${t=>this.change({restart_policy:t.target.value})}>
              ${["keep","reapply"].map(t=>l`<option value=${t} ?selected=${e.restart_policy===t}>${a(`general.restart.${t}`)}</option>`)}
            </select></label>
          ${y({label:a("general.quiet"),value:e.quiet_during_shabbat,onChange:t=>this.change({quiet_during_shabbat:t}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
        </div>
        <h3>${a("general.suspend_automations")}</h3>
        <p class="muted">${a("general.suspend_help")}</p>
        <shabbatx-entity-list
          .options=${this.automations}
          .value=${ks(this.snapshot)}
          @value-changed=${t=>this.change({suspend_automations:t.detail.value})}
        ></shabbatx-entity-list>
        <shabbatx-melody-section .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbatx-melody-section>
      </div>`}};h([g()],Ke.prototype,"automations",2);b("shabbatx-tab-general",Ke);var Ee=class extends _{constructor(){super(...arguments);this.report=null;this.log=[]}async loadLog(){await this.run(async()=>{this.log=(await this.api.call("log",{limit:100})).reverse()})}async download(){let e=await this.api.call("config/export"),t=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),s=document.createElement("a");s.href=URL.createObjectURL(t),s.download="shabbat-clock.json",s.click(),URL.revokeObjectURL(s.href)}async upload(e){if(!confirm(a("diag.confirm_import")))return;let t=JSON.parse(await e.text());await this.run(()=>this.api.call("config/import",{config:t}),a("settings.saved"))}render(){let e=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        ${y({label:a("diag.dry_run"),value:e.dry_run,onChange:t=>this.run(()=>this.api.call("set_settings",{changes:{dry_run:t}}),a("settings.saved")),trueText:a("field.on.true"),falseText:a("field.on.false")})}
        <p class="muted">${a("diag.dry_run_help")}</p>
        <div class="row">
          <button class="primary" @click=${()=>this.run(async()=>{this.report=await this.api.call("preflight")})}>${a("diag.run_preflight")}</button>
          <button @click=${()=>this.loadLog()}>${a("diag.show_log")}</button>
          <button @click=${()=>this.download()}>${a("diag.export")}</button>
          <label class="inline"><span class="muted">${a("diag.import")}</span>
            <input type="file" accept="application/json" @change=${t=>{let s=t.target.files?.[0];s&&this.upload(s)}} /></label>
        </div>
        ${this.report?l`<h3>${this.report.ok?a("diag.all_ok"):a("diag.problems")}</h3>
              <ul>${this.report.problems.map(t=>l`<li>${a(`preflight.${t.code}`)} ${t.detail?l`<span class="muted">${t.detail}</span>`:p}</li>`)}</ul>
              ${this.report.unassigned_lights.length?l`<div class="muted">${a("diag.unassigned")}: ${this.report.unassigned_lights.join(", ")}</div>`:p}`:p}
        ${this.log.length?l`<table>${this.log.map(t=>l`<tr><td class="muted">${new Date(t.ts).toLocaleString(this.snapshot.ui_language||this.hass.language,{timeZone:this.snapshot.time_zone})}</td><td>${t.event}</td>
              <td class="muted">${Object.entries(t).filter(([s])=>s!=="ts"&&s!=="event").map(([s,r])=>`${s}=${typeof r=="object"?JSON.stringify(r):r}`).join(" ")}</td></tr>`)}</table>`:p}
      </div>`}};h([g()],Ee.prototype,"report",2),h([g()],Ee.prototype,"log",2);b("shabbatx-tab-diagnostics",Ee);var Ss=[{id:"home",tabs:["clocks","phones"]},{id:"shabbat",tabs:["away","checklist","display"]},{id:"advanced",tabs:["users","general","diagnostics"]}],V=class extends C{constructor(){super(...arguments);this.tab="clocks";this.selectKind="";this.selectId=""}connectedCallback(){super.connectedCallback();let e=ii(location.search);e&&(this.tab="clocks",this.selectKind=e.kind==="device"?"device":"zone",this.selectId=e.id)}static{this.styles=[C.baseStyles,E`
      .page {
        padding: 12px 16px 32px;
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .bar {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .bar h1 {
        font-size: 1.25em;
        font-weight: 600;
        margin: 0;
        flex: 1;
      }
      .dry {
        font-size: 0.85em;
        padding: 6px 12px;
        border-radius: 10px;
        border-inline-start: 4px solid var(--warning-color, #f4b400);
        background: color-mix(in srgb, var(--warning-color, #f4b400) 14%, transparent);
      }
      /* all nine tabs are always on screen, grouped under small captions: nothing changes when one is chosen */
      nav.tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 0;
        border-bottom: 1px solid var(--sc-line);
      }
      .grp {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding-inline: 14px;
      }
      .grp:first-child {
        padding-inline-start: 0;
      }
      .grp + .grp {
        border-inline-start: 1px solid var(--sc-line);
      }
      .cap {
        font-size: 0.72em;
        letter-spacing: 0.04em;
        color: var(--secondary-text-color);
        padding-inline: 10px;
      }
      .items {
        display: flex;
        flex-wrap: wrap;
      }
      :host .items button {
        border: 0;
        border-bottom: 3px solid transparent;
        border-radius: 8px 8px 0 0;
        background: transparent;
        padding: 8px 10px;
        color: var(--secondary-text-color);
      }
      :host .items button:hover {
        color: var(--primary-text-color);
        background: var(--sc-soft);
      }
      :host .items button.active {
        color: var(--sc-accent);
        font-weight: 600;
        border-bottom-color: var(--sc-accent);
      }
    `]}body(){let e={api:this.api,snapshot:this.snapshot,hass:this.hass};switch(this.tab){case"clocks":return l`<shabbatx-tab-clocks .selectKind=${this.selectKind} .selectId=${this.selectId} .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-clocks>`;case"zones":return l`<shabbatx-tab-zones .selectId=${this.selectId} .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-zones>`;case"display":return l`<shabbatx-tab-display .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-display>`;case"phones":return l`<shabbatx-tab-phones .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-phones>`;case"devices":return l`<shabbatx-tab-devices .selectId=${this.selectId} .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-devices>`;case"away":return l`<shabbatx-tab-away .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-away>`;case"checklist":return l`<shabbatx-tab-checklist .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-checklist>`;case"users":return l`<shabbatx-tab-users .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-users>`;case"general":return l`<shabbatx-tab-general .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-general>`;case"diagnostics":return l`<shabbatx-tab-diagnostics .api=${e.api} .snapshot=${e.snapshot} .hass=${e.hass}></shabbatx-tab-diagnostics>`}}render(){if(!this.ready)return p;if(!this.snapshot)return this.error?l`<div class="error">${this.error}</div>`:p;if(!this.can("admin"))return l`<div class="page">${this.noAccess()}</div>`;let e={home:a("settings.group.home"),shabbat:a("settings.group.shabbat"),advanced:a("settings.group.advanced")};return l`<div class="page">
      <div class="bar">
        ${this.renderMenuButton()}
        <h1>${a("settings.title")}</h1>
        <details class="more">
          <summary aria-label=${a("ui.more")} title=${a("ui.more")}>⋯</summary>
          <div class="more-pop">${this.renderLanguagePicker()}</div>
        </details>
      </div>
      ${this.snapshot.status.dry_run?l`<div class="dry">${a("view.dry_run")}</div>`:p}
      <nav class="tabs" role="tablist">
        ${Ss.map(t=>l`<div class="grp">
            <div class="cap">${e[t.id]}</div>
            <div class="items">
              ${t.tabs.map(s=>l`<button role="tab" aria-selected=${this.tab===s}
                  class=${this.tab===s?"active":""} @click=${()=>this.tab=s}>${a(`tab.${s}`)}</button>`)}
            </div>
          </div>`)}
      </nav>
      ${this.body()}
    </div>`}};h([g()],V.prototype,"tab",2),h([g()],V.prototype,"selectKind",2),h([g()],V.prototype,"selectId",2);b("shabbatx-clock-settings",V);var xt=n=>(n%1440+1440)%1440;function kt(n,i){let e=n===null?0:xt(n),t=Math.floor(e/60)*60,s=e-t,r=i===null||i<=0?1440-s:i,o=s+r;return{origin:t,entry:s,exit:o,total:Math.max(1440,Math.ceil(o/60)*60)}}function St(n){let i=[0];for(let e=1440-n.origin;e<n.total;e+=1440)i.push(e);return i.push(n.total),i.slice(0,-1).map((e,t)=>({from:e,to:i[t+1]}))}function R(n,i){return Math.min(100,Math.max(0,i/n.total*100))}function Ii(n,i){let e=[];for(let s of n){let r=x(s.from),o=x(s.to),d=r===0&&o===1440?1440:xt(o-r);if(d!==0)for(let c=-1;c<=Math.ceil(i.total/1440)+1;c++){let u=r-i.origin+1440*c,m=Math.max(u,i.entry),v=Math.min(u+d,i.exit);v>m&&e.push({s:m,e:v,color:s.color})}}e.sort((s,r)=>s.s-r.s);let t=[];for(let s of e){let r=t.at(-1);r&&r.color===s.color&&s.s<=r.e?r.e=Math.max(r.e,s.e):t.push({...s})}return t.map(s=>({start:R(i,s.s),width:R(i,s.e)-R(i,s.s),color:s.color}))}function Ni(n){let i=[];for(let e=0;e<n.total;e+=360)i.push({at:R(n,e),label:String(Math.floor(xt(n.origin+e)/60)).padStart(2,"0")});return i}function Et(n){return n.exit-n.entry>1800}function zi(n,i,e,t=40){let s=[];for(let d=-1;d<=Math.ceil(n.total/1440)+1;d++){let c=1440*d-n.origin;s.push({at:i+c,tone:"day"},{at:e+c,tone:"night"})}s.sort((d,c)=>d.at-c.at);let r=s.filter(d=>d.at<=0).at(-1)?.tone??"night",o=[{at:0,tone:r}];for(let d of s)d.at<=0||d.at>=n.total||(o.push({at:R(n,d.at-t/2),tone:r}),o.push({at:R(n,d.at+t/2),tone:d.tone}),r=d.tone);return o.push({at:100,tone:r}),o}function Es(n,i,e){let t=x(n),s=x(i);if(t===0&&s===1440)return!0;let r=(e%1440+1440)%1440,o=s%1440;return t<=o?r>=t&&r<o:r>=t||r<o}function Ui(n,i){return[...n].sort((e,t)=>x(e.from)-x(t.from)).map(e=>({...e,text:"",current:Es(e.from,e.to,i)}))}function Hi(n,i,e,t){return n.map((s,r)=>({w:s,index:r})).sort((s,r)=>x(s.w.from)-x(r.w.from)).map(({w:s,index:r})=>({from:s.from,to:s.to,text:i(s.settings),current:s.id===e,color:t[r%t.length]}))}function ji(n,i,e){let t=new Intl.DateTimeFormat(e,{timeZone:i,weekday:"long",day:"numeric",month:"numeric"}).format(new Date(n)),s=new Intl.DateTimeFormat(e,{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(n));return`${t}, ${s}`}function Tt(n,i,e){let t=Math.round((new Date(i).getTime()-new Date(n).getTime())/6e4);if(t<=0)return"";let s=new Intl.RelativeTimeFormat(e,{numeric:"always"});return t>=2880?s.format(Math.floor(t/1440),"day"):t>=90?s.format(Math.round(t/60),"hour"):s.format(t,"minute")}var Ts=["","\u05D0","\u05D1","\u05D2","\u05D3","\u05D4","\u05D5","\u05D6","\u05D7","\u05D8"],As=["","\u05D9","\u05DB","\u05DC"];function Ms(n){if(n<1||n>30)return String(n);let i;return n===15?i="\u05D8\u05D5":n===16?i="\u05D8\u05D6":i=As[Math.floor(n/10)]+Ts[n%10],i.length===1?`${i}\u05F3`:`${i.slice(0,-1)}\u05F4${i.slice(-1)}`}function Fi(n,i,e="en",t=!1){let s=new Date(new Date(n).getTime()+(t?864e5:0)),r=e.split("-")[0],o=new Intl.DateTimeFormat(`${r}-u-ca-hebrew`,{timeZone:i,day:"numeric",month:"long"});return r!=="he"?o.format(s):o.formatToParts(s).map(d=>d.type==="day"?Ms(Number(d.value)):d.value).join("")}var ie=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"];function Cs(n){let i=x(n.from),e=x(n.to);return{start:i,end:e,full:i===0&&e===1440}}function Bi(n,i,e,t=100){let s=ae(n,e)*Math.PI/180;return{x:t+i*Math.sin(s),y:t-i*Math.cos(s)}}var L=class extends A{constructor(){super(...arguments);this.windows=[];this.display=D;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.activeWindow=null;this.locked=""}static{this.styles=E`
    :host {
      display: block;
    }
    svg {
      width: 100%;
      height: auto;
      direction: ltr;
      touch-action: pan-y;
      user-select: none;
    }
    .track {
      fill: none;
      stroke: var(--divider-color, #ddd);
      stroke-width: 16;
    }
    .win {
      fill: none;
      stroke-width: 16;
    }
    .win.active {
      stroke-width: 20;
    }
    .locked {
      opacity: 0.55;
    }
    .tick {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
      dominant-baseline: middle;
    }
    .win-label {
      fill: #fff;
      font-size: 6.4px;
      font-weight: 600;
      text-anchor: middle;
      dominant-baseline: middle;
      paint-order: stroke;
      stroke: rgba(0, 0, 0, 0.45);
      stroke-width: 1.2px;
    }
    .name {
      fill: var(--primary-text-color, #222);
      font-size: 10px;
      text-anchor: middle;
    }
    .name.small {
      font-size: 7.5px;
    }
    .sub {
      fill: var(--secondary-text-color, #666);
      font-size: 6.5px;
      text-anchor: middle;
    }
    .arc {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
    }
    .evening {
      stroke: #7e57c2;
    }
    .day {
      stroke: #d4a017;
    }
    .hand {
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.8;
      stroke-linecap: round;
    }
    .hand-dot {
      fill: var(--primary-color, #03a9f4);
    }
  `}ticks(){let e=[];for(let t=0;t<24;t+=3){let s=Bi(t*60,62,this.display);e.push(k`<text class="tick" x=${s.x} y=${s.y}>${String(t).padStart(2,"0")}</text>`)}return e}windowArc(e,t){let s;try{s=Cs(e)}catch{return p}let r=ie[t%ie.length],o=t%2?"7 2":"none",d=e.id===this.activeWindow?"active":"",c=`${e.from}\u2013${e.to} ${q(e.settings)}`,u=(s.end-s.start+1440)%1440||1440,m=(s.start+u/2)%1440,v=Bi(m,78,this.display),T=q(e.settings),w=s.full?k`<circle class="win ${d}" cx="100" cy="100" r="78" stroke=${r}
          stroke-dasharray=${o}><title>${c}</title></circle>`:k`<path class="win ${d}" d=${F(s.start,s.end,78,this.display)}
          stroke=${r} stroke-dasharray=${o}><title>${c}</title></path>`,z=u>=120&&T?k`<text class="win-label" x=${v.x} y=${v.y}>${T}</text>`:p;return k`${w}${z}`}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:k`
      <path class="arc evening" d=${F(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${F(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let e=ae(this.nowMinute,this.display);return k`<g transform="rotate(${e} 100 100)">
      <line class="hand" x1="100" y1="10" x2="100" y2="44"></line>
      <circle class="hand-dot" cx="100" cy="10" r="2.6"></circle>
      <title>${te(this.nowMinute)}</title></g>`}render(){let e=this.label.length>14?`${this.label.slice(0,13)}\u2026`:this.label;return l`<svg
      viewBox="0 0 200 200"
      role="img"
      aria-label=${`${this.label}: ${this.windows.map(t=>`${t.from}\u2013${t.to} ${q(t.settings)}`).join(", ")}`}
      class=${this.locked?"locked":""}
    >
      ${this.shabbatArcs()}
      <circle class="track" cx="100" cy="100" r="78"></circle>
      ${this.windows.map((t,s)=>this.windowArc(t,s))} ${this.ticks()}
      ${this.hand()}
      <text class="name ${this.label.length>14?"small":""}" x="100" y="97">
        <title>${this.label}</title>${e}
      </text>
      <text class="sub" x="100" y="108">${this.subLabel}</text>
      ${this.locked?k`<text class="sub" x="100" y="119">🔒 ${this.locked}</text>`:p}
    </svg>`}};h([f({attribute:!1})],L.prototype,"windows",2),h([f({attribute:!1})],L.prototype,"display",2),h([f({type:Number})],L.prototype,"nowMinute",2),h([f({type:Number})],L.prototype,"entryMinute",2),h([f({type:Number})],L.prototype,"exitMinute",2),h([f()],L.prototype,"label",2),h([f()],L.prototype,"subLabel",2),h([f()],L.prototype,"activeWindow",2),h([f()],L.prototype,"locked",2);b("shabbatx-window-ring",L);var Vi="shabbat_clock_next_drawing";function Rs(){try{return localStorage.getItem(Vi)==="clock"?"clock":"timeline"}catch{return"timeline"}}var I=class extends C{constructor(){super(...arguments);this.kiosk=!1;this.arranging=!1;this.describe=e=>{let t=Object.keys(e);return t.length===1&&t[0]==="on"?a(e.on?"field.on.true":"field.on.false"):t.length===1&&t[0]==="activate"?a("field.activate.true"):q(e)};this.expanded=new Set;this.drawing=Rs()}static{this.styles=[C.baseStyles,E`
      .page {
        padding: 12px;
        max-width: 1600px;
        margin: 0 auto;
      }
      @media (min-width: 900px) {
        .layout {
          grid-template-columns: 1fr 300px;
        }
      }
      @media (min-width: 700px) {
        .grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (min-width: 1200px) {
        .grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (min-width: 1500px) {
        .grid {
          grid-template-columns: repeat(4, 1fr);
        }
      }
      details {
        margin-top: 6px;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      li.done span {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      /* A table of three columns (dot, time range, what happens), the same in every language.
         The range never breaks across lines; only the description may wrap. It goes under the
         switch when there is no room beside it, so it is never squeezed into a narrow strip. */
      ul.schedule {
        list-style: none;
        margin: 0;
        padding: 0;
        flex: 1 1 215px;
        min-width: 0;
        font-size: 0.92em;
        display: grid;
        grid-template-columns: auto auto minmax(0, 1fr);
        column-gap: 8px;
        row-gap: 3px;
        align-items: start;
      }
      ul.schedule li {
        display: contents;
      }
      ul.schedule li.muted {
        display: block;
        grid-column: 1 / -1;
      }
      ul.schedule li.current > * {
        font-weight: 700;
      }
      ul.schedule .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        margin-top: 0.45em;
        background: var(--error-color, #d93025);
      }
      ul.schedule .range {
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      ul.schedule .what {
        overflow-wrap: anywhere;
        text-align: start; /* next to the range, on the side the language reads from */
      }
      .slot {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .slot > .card {
        flex: 1;
      }
      .slot.dim {
        opacity: 0.5;
      }
      .arrange {
        display: flex;
        gap: 6px;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
      }
      button.edit {
        padding: 0 8px;
        margin-inline-start: auto;
      }

      /* ---------------------------------------------------------- the light look */
      .l-page {
        max-width: 1100px;
        padding: 12px 16px 32px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .l-bar {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .l-bar h1 {
        font-size: 1.25em;
        font-weight: 600;
        margin: 0;
      }
      .l-grow {
        flex: 1;
      }
      .l-dry {
        font-size: 0.85em;
        padding: 6px 12px;
        border-radius: 10px;
        color: var(--primary-text-color);
        border-inline-start: 4px solid var(--warning-color, #f4b400);
        background: color-mix(in srgb, var(--warning-color, #f4b400) 14%, transparent);
      }
      .l-hero {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 4px 4px 8px;
      }
      .l-kicker {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--secondary-text-color);
        font-weight: 500;
      }
      .l-times {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 48px;
      }
      .l-time {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .l-time strong {
        font-size: 1.9em;
        font-weight: 300;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
      }
      .l-who {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 16px;
      }
      :host .l-hero .seg {
        background: var(--card-background-color, #fff);
      }
      .l-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        align-items: start;
      }
      .l-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 16px;
        border: 1px solid var(--sc-line);
        border-radius: var(--sc-radius);
        background: var(--card-background-color, #fff);
      }
      .l-card.dim .l-head,
      .l-card.dim .l-strip {
        opacity: 0.55;
      }
      .l-head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .l-dot {
        flex: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--sc-line);
      }
      .l-dot.on {
        background: var(--sc-on);
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--sc-on) 22%, transparent);
      }
      .l-title {
        flex: 1;
        min-width: 0;
      }
      .l-name {
        font-weight: 600;
        font-size: 1.05em;
        overflow-wrap: anywhere;
      }
      .l-sub {
        color: var(--secondary-text-color);
        font-size: 0.9em;
        overflow-wrap: anywhere;
      }
      .l-sw {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .l-swtext {
        font-size: 0.8em;
        color: var(--secondary-text-color);
      }
      :host button.l-icon {
        flex: none;
        width: 32px;
        height: 32px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        color: var(--secondary-text-color);
      }
      /* the switch: the knob sits at the start side when off and at the end side when on,
         in either reading direction */
      :host button.l-switch {
        flex: none;
        width: 46px;
        height: 28px;
        padding: 3px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        border: 0;
        border-radius: 999px;
        background: var(--sc-line);
        transition: background 0.15s;
      }
      :host button.l-switch[aria-checked="true"] {
        justify-content: flex-end;
        background: var(--sc-on);
      }
      :host button.l-switch:hover:not(:disabled) {
        background: var(--sc-line);
      }
      :host button.l-switch[aria-checked="true"]:hover:not(:disabled) {
        background: var(--sc-on);
        filter: brightness(1.06);
      }
      .l-knob {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
      }
      .l-strip {
        direction: inherit;
      }
      .l-track {
        position: relative;
        height: 10px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--sc-line) 55%, transparent);
        overflow: hidden;
      }
      .l-band {
        position: absolute;
        top: 0;
        bottom: 0;
        background: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
      }
      .l-seg {
        position: absolute;
        top: 2px;
        bottom: 2px;
        border-radius: 999px;
        background: var(--sc-lit);
        box-shadow: 0 0 8px color-mix(in srgb, var(--sc-lit) 65%, transparent);
      }
      .l-now {
        position: absolute;
        top: -3px;
        bottom: -3px;
        width: 2px;
        margin-inline-start: -1px;
        background: #fff;
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5);
      }

      /* the board: every clock is a row on the same scale, so they can be compared */
      .l-board {
        border: 1px solid var(--sc-line);
        border-radius: var(--sc-radius);
        background: var(--card-background-color, #fff);
        overflow: hidden;
      }
      .l-axis,
      .l-board .l-card {
        display: grid;
        grid-template-columns: minmax(230px, 320px) minmax(0, 1fr) 36px;
        column-gap: 20px;
      }
      .l-axis {
        padding: 12px 16px 6px;
      }
      .l-axis-scale {
        position: relative;
        height: 2.7em;
      }
      .l-edge {
        position: absolute;
        top: 0;
        font-size: 0.85em;
        font-weight: 600;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .l-axis .l-ticks {
        position: absolute;
        top: 1.5em;
        inset-inline: 0;
        margin: 0;
      }
      .l-board .slot {
        border-top: 1px solid var(--sc-line);
      }
      .l-board .l-card {
        align-items: center;
        gap: 6px 20px;
        padding: 12px 16px;
        border: 0;
        border-radius: 0;
        background: transparent;
      }
      .l-board .l-head {
        grid-column: 1;
      }
      .l-board .l-strip {
        grid-column: 2;
        grid-row: 1;
      }
      /* the chevron sits at the end of the row; the words are for the narrow layout */
      :host .l-board .l-toggle {
        grid-column: 3;
        grid-row: 1;
        width: 36px;
        height: 36px;
        padding: 0;
        margin: 0;
        justify-content: center;
      }
      .l-board .l-toggle-text {
        display: none;
      }
      .l-board .l-body {
        grid-column: 1 / -1;
      }
      .l-board .l-track {
        height: 18px;
      }
      .l-board .l-sep {
        background: rgba(255, 255, 255, 0.18);
      }
      .l-board .arrange {
        padding: 8px 16px 0;
      }
      @media (max-width: 720px) {
        .l-axis,
        .l-board .l-card {
          grid-template-columns: minmax(0, 1fr);
        }
        :host .l-board .l-toggle {
          grid-column: 1;
          grid-row: auto;
          width: auto;
          height: auto;
          padding: 2px 6px;
        }
        .l-board .l-toggle-text {
          display: inline;
        }
        .l-axis-pad {
          display: none;
        }
        .l-board .l-strip {
          grid-column: 1;
          grid-row: auto;
        }
      }
      .l-sep {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--card-background-color, #fff);
      }
      .l-tools {
        display: flex;
        justify-content: flex-end;
      }
      .l-tools .tog {
        flex-direction: row;
        align-items: center;
        gap: 10px;
      }
      .l-days {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .l-clock shabbatx-dial,
      .l-clock shabbatx-window-ring {
        max-width: 260px;
        display: block;
        margin: 0 auto;
      }
      .l-ticks {
        position: relative;
        height: 1.1em;
        margin-top: 3px;
        font-size: 0.72em;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
      .l-ticks span {
        position: absolute;
        white-space: nowrap;
      }
      /* the names of the days are centred under their part of the strip */
      .l-ticks span.c {
        width: 0;
        display: flex;
        justify-content: center;
      }
      :host button.l-toggle {
        align-self: flex-start;
        border: 0;
        padding: 2px 6px;
        margin-inline-start: -6px;
        font-size: 0.88em;
        color: var(--secondary-text-color);
      }
      .l-body {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-top: 4px;
        border-top: 1px solid var(--sc-line);
      }
      .l-body shabbatx-dial,
      .l-body shabbatx-window-ring {
        max-width: 280px;
        align-self: center;
        width: 100%;
      }
      .l-body ul.schedule {
        flex: none;
      }
      .l-page .arrange {
        margin-bottom: 2px;
      }
    `]}openEditor(e,t){this.can("admin")&&si(ti(e,t))}saveOrder(e){return this.run(()=>this.api.call("order/set",{order:e}))}saveHidden(e){return this.run(()=>this.api.call("visibility/set",{hidden:e}))}arrangeBar(e){let t=this.snapshot,s=this.dir==="rtl",r=!t.hidden.includes(e);return l`<div class="arrange">
      <button class="move" title=${a("view.move_earlier")} aria-label=${a("view.move_earlier")}
        ?disabled=${t.order[0]===e}
        @click=${()=>this.saveOrder(oe(t.order,e,-1))}>${s?"\u2192":"\u2190"}</button>
      <button class="move" title=${a("view.move_later")} aria-label=${a("view.move_later")}
        ?disabled=${t.order.at(-1)===e}
        @click=${()=>this.saveOrder(oe(t.order,e,1))}>${s?"\u2190":"\u2192"}</button>
      ${y({value:r,onChange:o=>this.saveHidden(Ve(t.hidden,e,!o)),trueText:a("order.shown"),falseText:a("order.hidden")})}
    </div>`}clocks(){let e=this.snapshot,t=new Map(e.zones.map(r=>[`zone:${r.id}`,r])),s=new Map(e.devices.map(r=>[`device:${r.id}`,r]));return Li(e.order,e.hidden,this.arranging).flatMap(r=>{let o=t.get(r),d=s.get(r),c=o?this.zoneCard(o):d?this.deviceCard(d):null;if(!c)return[];let u=e.hidden.includes(r)?"dim":"";return[l`<div class="slot ${u}" data-key=${r}>
        ${this.arranging?this.arrangeBar(r):p}${c}
      </div>`]})}zoneItems(e,t){return e.mode==="always_on"?[]:Ui(e.on_ranges,t)}deviceItems(e){return e.mode==="schedule"?Hi(e.windows,this.describe,e.window_now,ie):[]}deviceNote(e){return e.mode==="always"?`${a("device.mode.always")}: ${this.describe(e.settings)}`:e.mode==="entry_only"?a("device.mode.entry_only"):e.windows.length===0?a("view.no_windows"):""}scheduleList(e,t){return e.length===0&&!t?l`<ul class="schedule"><li class="muted">${a("settings.always_off")}</li></ul>`:l`<ul class="schedule" aria-label=${a("view.schedule")}>
      ${t?l`<li class="muted">${t}</li>`:p}
      ${e.map(s=>l`<li class=${s.current?"current":""}>
          <span class="dot" style=${s.color?`background:${s.color}`:""}></span>
          <bdi class="range">${s.from}–${s.to}</bdi>
          <span class="what"><bdi>${s.text}</bdi></span>
        </li>`)}
    </ul>`}lightsText(e){return a("view.counts",{rooms:e.rooms.length,lights:e.lights.length})}zoneLock(e){let t=this.snapshot.status;return e.enabled?e.skipped?a("view.skipped"):t.plan==="away"?a("view.away_locked"):e.mode==="always_on"?a("view.always_on"):"":a("view.disabled")}started(){let e=this.snapshot?.cycle;return!!e&&new Date(this.snapshot.now).getTime()>=new Date(e.entry_at).getTime()}skip(e,t,s){return this.run(()=>this.api.call("skip",{kind:e,item_id:t,skipped:s}))}lightNames(e){return e.lights.map(t=>this.hass.states[t]?.attributes?.friendly_name??t)}zoneDial(e){let t=this.snapshot,s=t.cycle,r=e.mode==="always_on"?O([{from:"00:00",to:"24:00"}]):O(e.on_ranges);return l`<shabbatx-dial
      .pins=${r}
      .display=${t.display}
      .nowMinute=${S(new Date(t.now),this.zone)}
      .entryMinute=${s?S(new Date(s.entry_at),this.zone):null}
      .exitMinute=${s?S(new Date(s.exit_at),this.zone):null}
      .label=${e.name}
      .subLabel=${this.lightsText(e)}
      .locked=${this.zoneLock(e)}
    ></shabbatx-dial>`}deviceLock(e){return e.enabled?e.skipped?a("view.skipped"):this.snapshot.status.plan==="away"&&e.away_action!=="none"?a("view.away_locked"):e.mode==="always"?a("device.mode.always"):e.mode==="entry_only"?a("device.mode.entry_only"):"":a("view.disabled")}deviceClock(e){let t=this.snapshot,s=t.cycle,r={display:t.display,nowMinute:S(new Date(t.now),this.zone),entryMinute:s?S(new Date(s.entry_at),this.zone):null,exitMinute:s?S(new Date(s.exit_at),this.zone):null},o=this.deviceLock(e),d=a("view.windows_count",{count:e.windows.length});if(j(e.entity_id)==="onoff"&&e.mode==="schedule"&&!e.cycle){let u=e.windows.filter(m=>m.settings.on!==!1).map(m=>({from:m.from,to:m.to}));return l`<shabbatx-dial
        .pins=${O(u)}
        .display=${r.display}
        .nowMinute=${r.nowMinute}
        .entryMinute=${r.entryMinute}
        .exitMinute=${r.exitMinute}
        .label=${e.name}
        .subLabel=${d}
        .locked=${o}
      ></shabbatx-dial>`}let c=e.mode==="always"?[{id:"always",from:"00:00",to:"24:00",settings:e.settings}]:e.mode==="schedule"?e.windows:[];return l`<shabbatx-window-ring
      .windows=${c}
      .display=${r.display}
      .nowMinute=${r.nowMinute}
      .entryMinute=${r.entryMinute}
      .exitMinute=${r.exitMinute}
      .activeWindow=${e.window_now}
      .label=${e.name}
      .subLabel=${e.mode==="schedule"?d:""}
      .locked=${o}
    ></shabbatx-window-ring>`}toggleOpen(e){let t=new Set(this.expanded);t.delete(e)||t.add(e),this.expanded=t}sentence(e,t,s){if(e.length===0)return a("light.never_on");let r=c=>c.text||a("field.on.true"),o=e.find(c=>c.current);if(o)return s?a("light.on_until",{time:o.to}):a("light.now_until",{what:r(o),time:o.to});let d=e.find(c=>x(c.from)>t)??e[0];return s?a("light.off_until",{time:d.from}):a("light.next_at",{what:r(d),time:d.from})}zoneSentence(e,t){let s=this.zoneLock(e);return s||this.sentence(this.zoneItems(e,t),t,!0)}deviceSentence(e,t){let s=this.deviceLock(e);return s||(e.mode!=="schedule"?this.deviceNote(e):e.windows.length===0?a("view.no_windows"):this.sentence(this.deviceItems(e),t,!1))}block(){let e=this.snapshot,t=e.cycle?.entry_at??e.next_entry,s=e.cycle?.exit_at??e.next_exit;if(!t||!s)return null;let r=new Date(t).getTime(),o=(new Date(s).getTime()-r)/6e4;return{entryMs:r,lasts:o,line:kt(S(new Date(t),this.zone),o)}}dayLabels(e,t){let s=new Intl.DateTimeFormat(this.uiLanguage,{weekday:"short",timeZone:this.zone});return St(t).filter(r=>r.to-r.from>=180).map(r=>({at:R(t,(r.from+r.to)/2),label:s.format(new Date(e+(r.from+r.to)/2*6e4))}))}sky(e){let t=this.hass.states["sun.sun"]?.attributes;if(!t?.next_rising||!t?.next_setting)return"";let s=S(new Date(t.next_rising),this.zone),r=S(new Date(t.next_setting),this.zone),o={night:"var(--sc-night)",day:"var(--sc-day)"},d=zi(e,s,r).map(c=>`${o[c.tone]} ${c.at.toFixed(2)}%`);return`linear-gradient(${this.dir==="rtl"?"to left":"to right"}, ${d.join(", ")})`}axis(){let e=this.block();if(!e)return p;let{line:t}=e,s=e.entryMs-t.entry*6e4,r=new Intl.DateTimeFormat(this.uiLanguage,{hour:"2-digit",minute:"2-digit",hour12:!1,timeZone:this.zone}),o=Et(t),d=o?this.dayLabels(s,t):Ni(t);return l`<div class="l-axis" aria-hidden="true">
      <div class="l-axis-pad"></div>
      <div class="l-axis-scale">
        <span class="l-edge" style="inset-inline-start:${R(t,t.entry)}%">${a("view.candles")} ${r.format(new Date(e.entryMs))}</span>
        <span class="l-edge end" style="inset-inline-end:${100-R(t,t.exit)}%">${a("view.havdalah")} ${r.format(new Date(e.entryMs+e.lasts*6e4))}</span>
        <div class="l-ticks">
          ${d.map(c=>l`<span class=${o?"c":""} style="inset-inline-start:${c.at}%">${c.label}</span>`)}
        </div>
      </div>
    </div>`}strip(e){let t=this.block(),s=t?.line??kt(null,null),r=t?t.entryMs-s.entry*6e4:0,o=t?(new Date(this.snapshot.now).getTime()-r)/6e4:-1,d=t?this.sky(s):"";return l`<div class="l-strip" aria-hidden="true">
      <div class="l-track" style=${d?`background:${d}`:""}>
        ${t&&!d?l`<span class="l-band" style="inset-inline-start:${R(s,s.entry)}%;width:${R(s,s.exit)-R(s,s.entry)}%"></span>`:p}
        ${Ii(e,s).map(c=>l`<span class="l-seg" style="inset-inline-start:${c.start}%;width:${c.width}%${c.color?`;background:${c.color}`:""}"></span>`)}
        ${t?St(s).slice(1).map(c=>l`<span class="l-sep" style="inset-inline-start:${R(s,c.from)}%"></span>`):p}
        ${t&&o>=s.entry&&o<=s.exit?l`<span class="l-now" style="inset-inline-start:${R(s,o)}%"></span>`:p}
      </div>
    </div>`}activeSwitch(e,t,s){return l`<button type="button" role="switch" class="l-switch" aria-checked=${!e}
      aria-label=${a("view.active_this_shabbat")} title=${a("view.active_this_shabbat")}
      ?disabled=${t} @click=${()=>s(e)}>
      <span class="l-knob"></span>
    </button>`}lightCard(e){let t=this.expanded.has(e.key),s=this.drawing==="clock";return l`<div class="l-card ${e.skipped?"dim":""} ${t?"open":""}">
      <div class="l-head">
        <span class="l-dot ${e.on?"on":""}" aria-hidden="true"></span>
        <div class="l-title">
          <div class="l-name">${e.name}</div>
          <div class="l-sub">${e.sentence}</div>
        </div>
        ${this.can("admin")?l`<button class="l-icon" title=${a("view.edit")} aria-label=${a("view.edit")}
              @click=${()=>this.openEditor(e.kind,e.id)}>✎</button>`:p}
        <span class="l-sw">
          <span class="l-swtext">${e.skipped?a("toggle.skipped"):a("toggle.active")}</span>
          ${this.activeSwitch(e.skipped,e.switchDisabled,e.onSwitch)}
        </span>
      </div>
      ${s?l`<div class="l-clock">${e.visual}</div>`:this.strip(e.ranges)}
      <button class="l-toggle" aria-expanded=${t} title=${t?a("ui.less"):a("ui.details")}
        aria-label=${t?a("ui.less"):a("ui.details")} @click=${()=>this.toggleOpen(e.key)}>
        <span class="l-toggle-text">${t?a("ui.less"):a("ui.details")}</span>
        <span class="l-chev" aria-hidden="true">${t?"\u25B4":"\u25BE"}</span>
      </button>
      ${t?l`<div class="l-body">${s?p:e.visual}${e.body}</div>`:p}
    </div>`}zoneCard(e){let t=this.snapshot,s=S(new Date(t.now),this.zone),r=this.zoneLock(e),o=e.mode==="always_on"?[{from:"00:00",to:"24:00"}]:e.on_ranges;return this.lightCard({key:`zone:${e.id}`,kind:"zone",id:e.id,name:e.name,sentence:this.zoneSentence(e,s),on:e.on_now&&!r,skipped:e.skipped,ranges:o,switchDisabled:!this.can("member")||this.started(),onSwitch:d=>this.skip("zone",e.id,!d),visual:this.zoneDial(e),body:l`${e.skipped?l`<div class="muted">${e.skip_behavior_now==="off"?a("view.skip_off"):a("view.skip_none")}</div>`:p}
        ${this.scheduleList(this.zoneItems(e,s),e.mode==="always_on"?a("view.always_on"):"")}
        <div class="muted">${this.lightsText(e)}: ${[...e.rooms,...this.lightNames(e)].join(", ")||"-"}</div>`})}deviceCard(e){let t=this.snapshot,s=S(new Date(t.now),this.zone),r=j(e.entity_id)==="onoff"&&!e.cycle,o=e.mode==="always"?[{from:"00:00",to:"24:00",color:ie[0]}]:e.mode==="schedule"?e.windows.map((c,u)=>({w:c,index:u})).filter(({w:c})=>!r||c.settings.on!==!1).map(({w:c,index:u})=>({from:c.from,to:c.to,color:r?void 0:ie[u%ie.length]})):[],d=e.entity_id?this.hass.states[e.entity_id]?.state:void 0;return this.lightCard({key:`device:${e.id}`,kind:"device",id:e.id,name:e.name,sentence:this.deviceSentence(e,s),on:d==="on"||!!e.window_now&&d!=="off",skipped:e.skipped,ranges:o,switchDisabled:!this.can("member")||this.started()||!e.enabled,onSwitch:c=>this.skip("device",e.id,!c),visual:this.deviceClock(e),body:l`${e.cycle?je(e.cycle_status):p}
        ${e.skipped?l`<div class="muted">${e.skip_behavior_now==="off"?a("view.skip_off_device"):a("view.skip_none")}</div>`:p}
        ${this.scheduleList(this.deviceItems(e),this.deviceNote(e))}
        ${d?l`<div class="muted">${d}</div>`:p}`})}hero(){let e=this.snapshot,t=e.cycle?.entry_at??e.next_entry,s=e.cycle?.exit_at??e.next_exit,{holiday:r,parasha:o}=e.calendar,d=r||(o?`${a("view.shabbat")} \xB7 ${o}`:a("view.shabbat")),c=!!t&&new Date(e.now).getTime()>=new Date(t).getTime(),u=(w,z,Dt,Ki=!1)=>l`<div class="l-time">
      <span class="muted">${w}</span>
      <strong>${ji(z,this.zone,this.uiLanguage)}</strong>
      <span class="muted">${Fi(z,this.zone,this.uiLanguage,Ki)}${Dt?` \xB7 ${Dt}`:""}</span>
    </div>`,m=w=>this.run(()=>this.api.call("set_plan",{plan:w})),v=e.status.plan,T=e.phones.map(w=>`${w.name}: ${a(`presence.${w.presence??"unknown"}`)}`).join(" \xB7 ");return l`<section class="l-hero" aria-label=${d}>
      <div class="l-kicker">🕯️ ${d} <span class="badge">${a(`phase.${e.status.phase}`)}</span></div>
      ${t&&s?l`<div class="l-times">
            ${u(a("view.candles"),t,c?"":Tt(e.now,t,this.uiLanguage))}
            ${u(a("view.havdalah"),s,c?Tt(e.now,s,this.uiLanguage):"",!0)}
          </div>`:p}
      ${this.manyDays()}
      ${this.kiosk?p:l`<div class="l-who">
            ${this.can("member")?l`<span class="seg" role="radiogroup" aria-label=${a("view.decision")}>
                  ${["home","away"].map(w=>l`<button type="button" role="radio" aria-checked=${v===w}
                      class=${v===w?"chosen":""} ?disabled=${this.started()}
                      @click=${()=>m(w)}>${a(`plan.${w}`)}</button>`)}
                </span>`:l`<span>${a("view.decision")}: <strong>${a(`plan.${v}`)}</strong></span>`}
            ${T?l`<span class="muted">${T}</span>`:p}
          </div>`}
    </section>`}manyDays(){let e=this.block();if(!e||!Et(e.line))return p;let t=Math.round(e.lasts/1440);return l`<div class="l-days"><span class="badge">${a("light.days",{count:t})}</span>
      <span class="muted">${a("light.same_each_day")}</span></div>`}drawingSwitch(){return y({label:a("view.mode"),value:this.drawing==="timeline",onChange:e=>{this.drawing=e?"timeline":"clock";try{localStorage.setItem(Vi,this.drawing)}catch{}},trueText:a("view.mode.timeline"),falseText:a("view.mode.clock")})}bar(){let e=this.snapshot;return l`<header class="l-bar">
      ${this.renderMenuButton()}
      <h1>${a("view.title")}</h1>
      <span class="l-grow"></span>
      ${this.can("admin")?l`<button class=${this.arranging?"primary":""} @click=${()=>this.arranging=!this.arranging}>
            ↕ ${this.arranging?a("view.done_arranging"):a("view.arrange")}${!this.arranging&&e.hidden.length?` \xB7 ${a("view.hidden_count",{count:e.hidden.length})}`:""}
          </button>`:p}
      <details class="more">
        <summary aria-label=${a("ui.more")} title=${a("ui.more")}>⋯</summary>
        <div class="more-pop">${this.renderLanguagePicker()}</div>
      </details>
    </header>`}renderPage(e){return l`<div class="page l-page">
      ${this.error?l`<div class="error">${this.error}</div>`:p}
      ${this.kiosk?p:this.bar()}
      ${e.status.dry_run?l`<div class="l-dry">${a("view.dry_run")}</div>`:p}
      ${this.hero()}
      <div class="l-tools">${this.drawingSwitch()}</div>
      ${this.drawing==="timeline"?l`<div class="l-board">${this.axis()}${this.clocks()}</div>`:l`<div class="l-grid">${this.clocks()}</div>`}
      ${e.order.length===0?l`<div class="card muted">${a("view.no_zones")}</div>`:p}
      ${this.kiosk?p:this.checklist()}
    </div>`}addItem(e){e.preventDefault();let t=e.currentTarget.querySelector("input[name=item]");t&&t.value.trim()&&this.run(()=>this.api.call("todo/add",{summary:t.value})).then(s=>{s&&(t.value="")})}checklist(){let e=this.snapshot;return l`<div class="card">
      <strong>${a("view.checklist")}</strong>
      <ul>
        ${e.checklist.map(t=>l`<li class=${t.done?"done":""}>
            <label>
              <input
                type="checkbox"
                .checked=${t.done}
                ?disabled=${!this.can("member")}
                @change=${s=>this.run(()=>this.api.call("todo/update",{uid:t.uid,done:s.target.checked}))}
              />
              <span>${t.summary}</span>
            </label>
          </li>`)}
      </ul>
      ${this.can("member")?l`<form @submit=${t=>this.addItem(t)}>
            <input name="item" placeholder=${a("view.add_item")} />
          </form>`:p}
    </div>`}render(){return this.ready?this.snapshot?this.snapshot.role==="none"?l`<div class="page">${this.noAccess()}</div>`:this.renderPage(this.snapshot):this.error?l`<div class="error">${this.error}</div>`:p:p}};h([f({type:Boolean})],I.prototype,"kiosk",2),h([g()],I.prototype,"arranging",2),h([g()],I.prototype,"expanded",2),h([g()],I.prototype,"drawing",2);b("shabbatx-clock-view",I);var qi=E`
  :host {
    display: block;
    box-sizing: border-box;
    min-height: 100%;
    background: var(--primary-background-color, #fafafa);
  }
`,At=class extends I{static{this.styles=[...I.styles,qi]}},Mt=class extends V{static{this.styles=[...V.styles,qi]}},Ct=class extends I{constructor(){super(...arguments);this.cardConfig={}}setConfig(e){this.cardConfig=e??{},this.kiosk=!!this.cardConfig.kiosk}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}};b("shabbatx-clock-view-panel",At);b("shabbatx-clock-settings-panel",Mt);b("shabbatx-clock-view-card",Ct);var Rt=window;Rt.customCards=Rt.customCards??[];Rt.customCards.push({type:"shabbatx-clock-view-card",name:"Shabbat Clock (new look)",description:"All the Shabbat clocks at once",preview:!1});
