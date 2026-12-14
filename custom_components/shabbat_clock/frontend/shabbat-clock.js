var xi=Object.defineProperty;var ki=Object.getOwnPropertyDescriptor;var h=(s,i,t,e)=>{for(var n=e>1?void 0:e?ki(i,t):i,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=(e?o(i,t,n):o(n))||n);return e&&n&&xi(i,t,n),n};var wt=globalThis,xt=wt.ShadowRoot&&(wt.ShadyCSS===void 0||wt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ut=Symbol(),_e=new WeakMap,st=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==Ut)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(xt&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=_e.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&_e.set(t,i))}return i}toString(){return this.cssText}},kt=s=>new st(typeof s=="string"?s:s+"",void 0,Ut),w=(s,...i)=>{let t=s.length===1?s[0]:i.reduce((e,n,r)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new st(t,s,Ut)},we=(s,i)=>{if(xt)s.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),n=wt.litNonce;n!==void 0&&e.setAttribute("nonce",n),e.textContent=t.cssText,s.appendChild(e)}},Nt=xt?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return kt(t)})(s):s;var{is:Si,defineProperty:Ei,getOwnPropertyDescriptor:Ti,getOwnPropertyNames:Ai,getOwnPropertySymbols:Mi,getPrototypeOf:Ci}=Object,St=globalThis,xe=St.trustedTypes,Pi=xe?xe.emptyScript:"",Li=St.reactiveElementPolyfillSupport,nt=(s,i)=>s,at={toAttribute(s,i){switch(i){case Boolean:s=s?Pi:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let t=s;switch(i){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},Et=(s,i)=>!Si(s,i),ke={attribute:!0,type:String,converter:at,reflect:!1,useDefault:!1,hasChanged:Et};Symbol.metadata??=Symbol("metadata"),St.litPropertyMetadata??=new WeakMap;var I=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=ke){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),n=this.getPropertyDescriptor(i,e,t);n!==void 0&&Ei(this.prototype,i,n)}}static getPropertyDescriptor(i,t,e){let{get:n,set:r}=Ti(this.prototype,i)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let d=n?.call(this);r?.call(this,o),this.requestUpdate(i,d,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??ke}static _$Ei(){if(this.hasOwnProperty(nt("elementProperties")))return;let i=Ci(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(nt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(nt("properties"))){let t=this.properties,e=[...Ai(t),...Mi(t)];for(let n of e)this.createProperty(n,t[n])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let n=this._$Eu(t,e);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let n of e)t.unshift(Nt(n))}else i!==void 0&&t.push(Nt(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return we(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,e);if(n!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:at).toAttribute(t,e.type);this._$Em=i,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(i,t){let e=this.constructor,n=e._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let r=e.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:at;this._$Em=n;let d=o.fromAttribute(t,r.type);this[n]=d??this._$Ej?.get(n)??d,this._$Em=null}}requestUpdate(i,t,e,n=!1,r){if(i!==void 0){let o=this.constructor;if(n===!1&&(r=this[i]),e??=o.getPropertyOptions(i),!((e.hasChanged??Et)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:n,wrapped:r},o){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??t??this[i]),r!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[n,r]of e){let{wrapped:o}=r,d=this[n];o!==!0||this._$AL.has(n)||d===void 0||this.C(n,void 0,r,d)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};I.elementStyles=[],I.shadowRootOptions={mode:"open"},I[nt("elementProperties")]=new Map,I[nt("finalized")]=new Map,Li?.({ReactiveElement:I}),(St.reactiveElementVersions??=[]).push("2.1.2");var Wt=globalThis,Se=s=>s,Tt=Wt.trustedTypes,Ee=Tt?Tt.createPolicy("lit-html",{createHTML:s=>s}):void 0,Le="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,Re="?"+N,Ri=`<${Re}>`,q=document,ot=()=>q.createComment(""),lt=s=>s===null||typeof s!="object"&&typeof s!="function",Kt=Array.isArray,Di=s=>Kt(s)||typeof s?.[Symbol.iterator]=="function",zt=`[ 	
\f\r]`,rt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Te=/-->/g,Ae=/>/g,B=RegExp(`>|${zt}(?:([^\\s"'>=/]+)(${zt}*=${zt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Me=/'/g,Ce=/"/g,De=/^(?:script|style|textarea|title)$/i,Yt=s=>(i,...t)=>({_$litType$:s,strings:i,values:t}),l=Yt(1),_=Yt(2),ds=Yt(3),W=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Pe=new WeakMap,V=q.createTreeWalker(q,129);function Oe(s,i){if(!Kt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ee!==void 0?Ee.createHTML(i):i}var Oi=(s,i)=>{let t=s.length-1,e=[],n,r=i===2?"<svg>":i===3?"<math>":"",o=rt;for(let d=0;d<t;d++){let c=s[d],u,m,f=-1,k=0;for(;k<c.length&&(o.lastIndex=k,m=o.exec(c),m!==null);)k=o.lastIndex,o===rt?m[1]==="!--"?o=Te:m[1]!==void 0?o=Ae:m[2]!==void 0?(De.test(m[2])&&(n=RegExp("</"+m[2],"g")),o=B):m[3]!==void 0&&(o=B):o===B?m[0]===">"?(o=n??rt,f=-1):m[1]===void 0?f=-2:(f=o.lastIndex-m[2].length,u=m[1],o=m[3]===void 0?B:m[3]==='"'?Ce:Me):o===Ce||o===Me?o=B:o===Te||o===Ae?o=rt:(o=B,n=void 0);let P=o===B&&s[d+1].startsWith("/>")?" ":"";r+=o===rt?c+Ri:f>=0?(e.push(u),c.slice(0,f)+Le+c.slice(f)+N+P):c+N+(f===-2?d:P)}return[Oe(s,r+(s[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},ct=class s{constructor({strings:i,_$litType$:t},e){let n;this.parts=[];let r=0,o=0,d=i.length-1,c=this.parts,[u,m]=Oi(i,t);if(this.el=s.createElement(u,e),V.currentNode=this.el.content,t===2||t===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(n=V.nextNode())!==null&&c.length<d;){if(n.nodeType===1){if(n.hasAttributes())for(let f of n.getAttributeNames())if(f.endsWith(Le)){let k=m[o++],P=n.getAttribute(f).split(N),G=/([.?@])?(.*)/.exec(k);c.push({type:1,index:r,name:G[2],strings:P,ctor:G[1]==="."?Ft:G[1]==="?"?Bt:G[1]==="@"?Vt:X}),n.removeAttribute(f)}else f.startsWith(N)&&(c.push({type:6,index:r}),n.removeAttribute(f));if(De.test(n.tagName)){let f=n.textContent.split(N),k=f.length-1;if(k>0){n.textContent=Tt?Tt.emptyScript:"";for(let P=0;P<k;P++)n.append(f[P],ot()),V.nextNode(),c.push({type:2,index:++r});n.append(f[k],ot())}}}else if(n.nodeType===8)if(n.data===Re)c.push({type:2,index:r});else{let f=-1;for(;(f=n.data.indexOf(N,f+1))!==-1;)c.push({type:7,index:r}),f+=N.length-1}r++}}static createElement(i,t){let e=q.createElement("template");return e.innerHTML=i,e}};function J(s,i,t=s,e){if(i===W)return i;let n=e!==void 0?t._$Co?.[e]:t._$Cl,r=lt(i)?void 0:i._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,t,e)),e!==void 0?(t._$Co??=[])[e]=n:t._$Cl=n),n!==void 0&&(i=J(s,n._$AS(s,i.values),n,e)),i}var jt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,n=(i?.creationScope??q).importNode(t,!0);V.currentNode=n;let r=V.nextNode(),o=0,d=0,c=e[0];for(;c!==void 0;){if(o===c.index){let u;c.type===2?u=new dt(r,r.nextSibling,this,i):c.type===1?u=new c.ctor(r,c.name,c.strings,this,i):c.type===6&&(u=new qt(r,this,i)),this._$AV.push(u),c=e[++d]}o!==c?.index&&(r=V.nextNode(),o++)}return V.currentNode=q,n}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},dt=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=J(this,i,t),lt(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==W&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Di(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&lt(this._$AH)?this._$AA.nextSibling.data=i:this.T(q.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,n=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=ct.createElement(Oe(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===n)this._$AH.p(t);else{let r=new jt(n,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(i){let t=Pe.get(i.strings);return t===void 0&&Pe.set(i.strings,t=new ct(i)),t}k(i){Kt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,n=0;for(let r of i)n===t.length?t.push(e=new s(this.O(ot()),this.O(ot()),this,this.options)):e=t[n],e._$AI(r),n++;n<t.length&&(this._$AR(e&&e._$AB.nextSibling,n),t.length=n)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=Se(i).nextSibling;Se(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},X=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,n,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=t,this._$AM=n,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(i,t=this,e,n){let r=this.strings,o=!1;if(r===void 0)i=J(this,i,t,0),o=!lt(i)||i!==this._$AH&&i!==W,o&&(this._$AH=i);else{let d=i,c,u;for(i=r[0],c=0;c<r.length-1;c++)u=J(this,d[e+c],t,c),u===W&&(u=this._$AH[c]),o||=!lt(u)||u!==this._$AH[c],u===p?i=p:i!==p&&(i+=(u??"")+r[c+1]),this._$AH[c]=u}o&&!n&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},Ft=class extends X{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},Bt=class extends X{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},Vt=class extends X{constructor(i,t,e,n,r){super(i,t,e,n,r),this.type=5}_$AI(i,t=this){if((i=J(this,i,t,0)??p)===W)return;let e=this._$AH,n=i===p&&e!==p||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,r=i!==p&&(e===p||n);n&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},qt=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){J(this,i)}};var Ii=Wt.litHtmlPolyfillSupport;Ii?.(ct,dt),(Wt.litHtmlVersions??=[]).push("3.3.3");var Ie=(s,i,t)=>{let e=t?.renderBefore??i,n=e._$litPart$;if(n===void 0){let r=t?.renderBefore??null;e._$litPart$=n=new dt(i.insertBefore(ot(),r),r,void 0,t??{})}return n._$AI(s),n};var Zt=globalThis,S=class extends I{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Ie(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};S._$litElement$=!0,S.finalized=!0,Zt.litElementHydrateSupport?.({LitElement:S});var Hi=Zt.litElementPolyfillSupport;Hi?.({LitElement:S});(Zt.litElementVersions??=[]).push("4.2.2");function y(s,i){customElements.get(s)||customElements.define(s,i)}var Ui={attribute:!0,type:String,converter:at,reflect:!1,hasChanged:Et},Ni=(s=Ui,i,t)=>{let{kind:e,metadata:n}=t,r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),e==="setter"&&((s=Object.create(s)).wrapped=!0),r.set(t.name,s),e==="accessor"){let{name:o}=t;return{set(d){let c=i.get.call(this);i.set.call(this,d),this.requestUpdate(o,c,s,!0,d)},init(d){return d!==void 0&&this.C(o,void 0,s,d),d}}}if(e==="setter"){let{name:o}=t;return function(d){let c=this[o];i.call(this,d),this.requestUpdate(o,c,s,!0,d)}}throw Error("Unsupported decorator location: "+e)};function v(s){return(i,t)=>typeof t=="object"?Ni(s,i,t):((e,n,r)=>{let o=n.hasOwnProperty(r);return n.constructor.createProperty(r,e),o?Object.getOwnPropertyDescriptor(n,r):void 0})(s,i,t)}function g(s){return v({...s,state:!0,attribute:!1})}var Mt=class{constructor(i){this.hass=i}call(i,t={}){return this.hass.connection.sendMessagePromise({type:`shabbat_clock/${i}`,...t})}subscribe(i){return this.hass.connection.subscribeMessage(i,{type:"shabbat_clock/subscribe"})}};function pt(s){return s&&typeof s=="object"&&"message"in s?String(s.message):String(s)}var Ct=new Map,Ue={},Ne={},He="";function zi(s){return new URL(`./translations/${s}.json`,import.meta.url).toString()}async function Gt(s){if(Ct.has(s))return Ct.get(s);try{let i=await fetch(zi(s)),t=i.ok?await i.json():{};return Ct.set(s,t),t}catch{return Ct.set(s,{}),{}}}var ji=new Set(["he","ar","fa","ur"]);function Jt(s){return ji.has(s.split("-")[0])?"rtl":"ltr"}async function Xt(s){if(s===He)return;He=s,Ne=await Gt("en");let i=s.split("-")[0],t=s!=="en"?await Gt(s):{};Ue={...i!==s&&i!=="en"?await Gt(i):{},...t}}function a(s,i={}){return(Ue[s]??Ne[s]??s).replace(/\{(\w+)\}/g,(e,n)=>String(i[n]??`{${n}}`))}function b(s){let{label:i,value:t,onChange:e,trueText:n,falseText:r,disabled:o}=s;return l`<span class="tog">
    ${i?l`<span class="tog-label">${i}</span>`:""}
    <span class="seg" role="radiogroup" aria-label=${i??n}>
      <button
        type="button"
        role="radio"
        aria-checked=${t}
        class=${t?"chosen":""}
        ?disabled=${o}
        @click=${()=>e(!0)}
      >
        ${n}
      </button>
      <button
        type="button"
        role="radio"
        aria-checked=${!t}
        class=${t?"":"chosen"}
        ?disabled=${o}
        @click=${()=>e(!1)}
      >
        ${r}
      </button>
    </span>
  </span>`}var ze=`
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
`;var E=class extends S{constructor(){super(...arguments);this.narrow=!1;this.snapshot=null;this.error="";this.ready=!1;this.unsubscribe=null;this.subscribing=!1;this.appliedLanguage=""}static{this.baseStyles=w`
    :host {
      display: block;
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    ${kt(ze)}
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
  `}get language(){return this.hass?.locale?.language??this.hass?.language??"en"}get uiLanguage(){return this.snapshot?.ui_language||this.language}get zone(){return this.snapshot?.time_zone??this.hass?.config?.time_zone??"UTC"}can(t){let e={none:0,viewer:1,member:2,admin:3};return e[this.snapshot?.role??"none"]>=e[t]}async run(t){try{return await t(),this.error="",!0}catch(e){return this.error=pt(e),!1}}willUpdate(t){t.has("hass")&&this.hass&&!this.api&&(this.api=new Mt(this.hass),this.start())}async applyLanguage(t){let e=t?.ui_language||this.language;e!==this.appliedLanguage&&(this.appliedLanguage=e,await Xt(e),this.dir=Jt(e),this.requestUpdate())}async start(){this.appliedLanguage=this.language,await Xt(this.language),this.dir=Jt(this.language),this.ready=!0,await this.connect()}async connect(){if(!(this.subscribing||this.unsubscribe)){this.subscribing=!0;try{this.unsubscribe=await this.api.subscribe(t=>{if(t?.reauth){this.unsubscribe?.(),this.unsubscribe=null,this.connect();return}this.snapshot=t,this.applyLanguage(t)})}catch(t){this.error=pt(t)}finally{this.subscribing=!1}}}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe?.(),this.unsubscribe=null}connectedCallback(){super.connectedCallback(),this.api&&this.connect()}renderLanguagePicker(){let t=this.snapshot;if(!t||t.role==="none")return p;let e=r=>{try{return new Intl.DisplayNames([r],{type:"language"}).of(r)??r}catch{return r}},n=t.ui_language??"auto";return l`<label class="lang">
      <span class="muted">${a("page.language")}</span>
      <select
        .value=${n}
        @change=${r=>this.run(()=>this.api.call("me/set_language",{language:r.target.value}))}
      >
        <option value="auto" ?selected=${n==="auto"}>${a("lang.auto")}</option>
        ${t.available_languages.map(r=>l`<option value=${r} ?selected=${n===r}>${e(r)}</option>`)}
      </select>
    </label>`}renderMenuButton(){return this.narrow?l`<button
      class="menu"
      aria-label=${a("page.menu")}
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))}
    >
      ☰
    </button>`:p}noAccess(){return a("page.no_access")}};h([v({attribute:!1})],E.prototype,"hass",2),h([v({type:Boolean})],E.prototype,"narrow",2),h([g()],E.prototype,"snapshot",2),h([g()],E.prototype,"error",2),h([g()],E.prototype,"ready",2);var Fi="/shabbat-clock-settings";function je(s,i){return`${Fi}?edit=${s}:${encodeURIComponent(i)}`}function Fe(s){let i=new URLSearchParams(s).get("edit");if(!i)return null;let t=i.indexOf(":"),e=i.slice(0,t),n=i.slice(t+1);return e!=="zone"&&e!=="device"||!n?null:{kind:e,id:n}}function Be(s){history.pushState(null,"",s),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function Ve(s){return!!s?.closest?.("input, button, select, textarea, summary, a, label")}var Bi={switch:"onoff",input_boolean:"onoff",fan:"fan",climate:"climate",cover:"cover",media_player:"media",scene:"activation",script:"activation"};function Q(s){return s?Bi[s.split(".")[0]]??null:null}var O=s=>Array.isArray(s)?s.map(String):void 0;function qe(s,i={}){switch(s){case"onoff":return[{key:"on",type:"bool"}];case"fan":return[{key:"on",type:"bool"},{key:"percentage",type:"number",min:0,max:100,step:1},...O(i.preset_modes)?[{key:"preset_mode",type:"select",options:O(i.preset_modes)}]:[]];case"climate":{let t=[{key:"hvac_mode",type:"select",options:O(i.hvac_modes)??["off","cool","heat"]}],e=i.target_temp_low!==void 0&&i.target_temp_high!==void 0,n={type:"number",min:i.min_temp,max:i.max_temp,step:i.target_temp_step??.5};return e?t.push({key:"target_temp_low",...n},{key:"target_temp_high",...n}):t.push({key:"temperature",...n}),O(i.fan_modes)&&t.push({key:"fan_mode",type:"select",options:O(i.fan_modes)}),O(i.preset_modes)&&t.push({key:"preset_mode",type:"select",options:O(i.preset_modes)}),O(i.swing_modes)&&t.push({key:"swing_mode",type:"select",options:O(i.swing_modes)}),t}case"cover":return[{key:"cover",type:"cover"},...i.current_tilt_position!==void 0||i.tilt_position!==void 0?[{key:"tilt_position",type:"number",min:0,max:100,step:1}]:[]];case"media":return[{key:"on",type:"bool"}];case"activation":return[{key:"activate",type:"bool"}]}}function Qt(s,i={}){switch(s){case"onoff":case"fan":return{on:!0};case"media":return{on:!1};case"activation":return{activate:!0};case"cover":return{state:"closed"};case"climate":return{hvac_mode:(O(i.hvac_modes)??[]).find(e=>e!=="off")??"cool",temperature:i.min_temp&&i.max_temp?Math.round((i.min_temp+i.max_temp)/2):24}}}function We(s,i){let t={};for(let[e,n]of Object.entries(i))n===""||n===void 0||n===null||Number.isNaN(n)||(t[e]=n);return s==="cover"&&"state"in t&&"position"in t&&delete t.state,s==="climate"&&"temperature"in t&&("target_temp_low"in t||"target_temp_high"in t)&&delete t.temperature,t}function z(s){let i=[];return s.hvac_mode&&i.push(String(s.hvac_mode)),s.temperature!==void 0&&i.push(`${s.temperature}\xB0`),s.target_temp_low!==void 0&&i.push(`${s.target_temp_low}\u2013${s.target_temp_high}\xB0`),s.fan_mode&&i.push(String(s.fan_mode)),s.percentage!==void 0&&i.push(`${s.percentage}%`),s.position!==void 0&&i.push(`${s.position}%`),s.state&&i.push(String(s.state)),s.on!==void 0&&i.length===0&&i.push(s.on?"on":"off"),s.activate&&i.push("\u25B6"),s.program&&i.push(String(s.program)),i.join(" ")}var Ke=["none","motion","heating","water","access"];function Ye(s){return s.position!==void 0&&s.position!==""?"percent":s.state==="open"?"open":s.state==="closed"?"closed":""}function te(s,i,t=50){let{state:e,position:n,...r}=s;return i==="open"?{...r,state:"open"}:i==="closed"?{...r,state:"closed"}:i==="percent"?{...r,position:t}:r}var se=["state","in","not_in","above","below"],ht="{{program}}",Je={switch:["turn_on","turn_off"],input_boolean:["turn_on","turn_off"],button:["press"],input_button:["press"],select:["select_option"],input_select:["select_option"],number:["set_value"],input_number:["set_value"],script:["turn_on"],scene:["turn_on"]},pn=Object.keys(Je),Vi=["button","input_button","switch","input_boolean","script","scene"],Xe=s=>s.split(".")[0]??"";function ne(s){return Je[Xe(s)]??[]}function Qe(s){return!!s&&Vi.includes(Xe(s))}function mt(){return{entity:"",op:"state",value:"",label:""}}function ti(){return{entity:"",action:"turn_on",value:"",verify_state:""}}function ae(){return{prepare_steps:[],ready_when:[mt()],started_when:null,finished_when:null,after_finish_steps:[],retry_every_minutes:10,max_starts_per_shabbat:2,max_runtime_minutes:240}}var qi=s=>s.split(",").map(i=>i.trim()).filter(Boolean);function ee(s){let i={entity:s.entity.trim()};return s.op==="in"||s.op==="not_in"?i[s.op]=qi(s.value):s.op==="above"||s.op==="below"?i[s.op]=Number(s.value):i.state=s.value.trim(),s.label.trim()&&(i.label=s.label.trim()),i}function Ze(s){let i={};s.action==="select_option"?i.option=s.value.trim()||ht:s.action==="set_value"&&s.value.trim()!==""&&(i.value=Number(s.value));let t={entity:s.entity.trim(),action:s.action,data:i};return s.verify_state.trim()&&(t.verify={entity:s.entity.trim(),state:s.verify_state.trim(),timeout_seconds:20}),t}var ut=s=>s.filter(i=>i.entity.trim()!=="");function ei(s){let i=s.started_when&&s.started_when.entity.trim()?s.started_when:null,t=s.finished_when&&s.finished_when.entity.trim()?s.finished_when:null;return{prepare_steps:ut(s.prepare_steps).map(Ze),ready_when:ut(s.ready_when).map(ee),started_when:i?{...ee(i),timeout_minutes:i.timeout_minutes}:null,finished_when:t?{...ee(t),stable_minutes:t.stable_minutes}:null,after_finish_steps:ut(s.after_finish_steps).map(Ze),retry_every_minutes:s.retry_every_minutes,max_starts_per_shabbat:s.max_starts_per_shabbat,max_runtime_minutes:s.max_runtime_minutes}}function ie(s){let i=se.find(e=>e in s)??"state",t=Array.isArray(s[i])?s[i].join(", "):String(s[i]??"");return{entity:s.entity??"",op:i,value:t,label:s.label??""}}function Ge(s){let i=s.data??{};return{entity:s.entity??"",action:s.action??"turn_on",value:String(i.option??i.value??""),verify_state:s.verify?.state??""}}function re(s){return{prepare_steps:(s.prepare_steps??[]).map(Ge),ready_when:(s.ready_when??[]).map(ie),started_when:s.started_when?{...ie(s.started_when),timeout_minutes:s.started_when.timeout_minutes??5}:null,finished_when:s.finished_when?{...ie(s.finished_when),stable_minutes:s.finished_when.stable_minutes??10}:null,after_finish_steps:(s.after_finish_steps??[]).map(Ge),retry_every_minutes:s.retry_every_minutes??10,max_starts_per_shabbat:s.max_starts_per_shabbat??2,max_runtime_minutes:s.max_runtime_minutes??240}}function ii(s,i){for(let t of s.prepare_steps){if(t.action!=="select_option"||t.value&&t.value!==ht)continue;let e=i[t.entity]?.attributes?.options;if(Array.isArray(e))return e.map(String)}return[]}function si(s){return s.prepare_steps.some(i=>i.entity.trim()&&i.action==="select_option"&&(!i.value.trim()||i.value===ht))}function ni(s,i){let t=[];i||t.push("cycle.problem.no_windows"),ut(s.ready_when).length||t.push("cycle.problem.no_ready");for(let e of[...ut(s.ready_when),...s.started_when?[s.started_when]:[],...s.finished_when?[s.finished_when]:[]])e.entity.trim()&&((e.op==="above"||e.op==="below")&&e.value.trim()===""&&t.push("cycle.problem.number"),e.op!=="above"&&e.op!=="below"&&e.value.trim()===""&&t.push("cycle.problem.value"));return[...new Set(t)]}var Wi="shabbat-entities",gt=s=>Number(s.target.value),K=s=>s.target.value;function ri(s,i){return l`<label class="field">${a("cycle.entity")}
    <input list=${Wi} .value=${s} @change=${t=>i(K(t))} /></label>`}function oe(s,i,t=p){return l`<div class="row">
    ${ri(s.entity,e=>i({...s,entity:e}))}
    <label class="field">${a("cycle.op")}
      <select @change=${e=>i({...s,op:K(e)})}>
        ${se.map(e=>l`<option value=${e} ?selected=${s.op===e}>${a(`cycle.op.${e}`)}</option>`)}
      </select></label>
    <label class="field">${a(s.op==="in"||s.op==="not_in"?"cycle.values":"cycle.value")}
      <input style="width:130px" .value=${s.value} @change=${e=>i({...s,value:K(e)})} /></label>
    <label class="field">${a("cycle.label")}
      <input style="width:100px" .value=${s.label} @change=${e=>i({...s,label:K(e)})} /></label>
    ${t}
  </div>`}function ai(s,i,t){let e=(n,r)=>i(s.map((o,d)=>d===n?r:o));return l`${s.map((n,r)=>{let o=ne(n.entity);return l`<div class="row">
      ${ri(n.entity,d=>e(r,{...n,entity:d,action:ne(d)[0]??n.action}))}
      <label class="field">${a("cycle.action")}
        <select @change=${d=>e(r,{...n,action:K(d)})}>
          ${(o.length?o:[n.action]).map(d=>l`<option value=${d} ?selected=${n.action===d}>${d}</option>`)}
        </select></label>
      ${n.action==="select_option"||n.action==="set_value"?l`<label class="field">${a(n.action==="set_value"?"cycle.value":"cycle.option")}
            <input style="width:130px" placeholder=${n.action==="select_option"?ht:""} .value=${n.value}
              @change=${d=>e(r,{...n,value:K(d)})} /></label>`:p}
      <label class="field">${a("cycle.verify_state")}
        <input style="width:90px" .value=${n.verify_state} @change=${d=>e(r,{...n,verify_state:K(d)})} /></label>
      <button class="danger" @click=${()=>i(s.filter((d,c)=>c!==r))}>✕</button>
    </div>`})}
  <button @click=${()=>i([...s,ti()])}>＋ ${a(t)}</button>`}function oi(s,i){let t=e=>i({...s,...e});return l`
    <h3>${a("cycle.ready_title")}</h3>
    <div class="muted">${a("cycle.ready_help")}</div>
    ${s.ready_when.map((e,n)=>oe(e,r=>t({ready_when:s.ready_when.map((o,d)=>d===n?r:o)}),l`<button class="danger" @click=${()=>t({ready_when:s.ready_when.filter((r,o)=>o!==n)})}>✕</button>`))}
    <button @click=${()=>t({ready_when:[...s.ready_when,mt()]})}>＋ ${a("cycle.add_ready")}</button>

    <h3>${a("cycle.prepare_title")}</h3>
    <div class="muted">${a("cycle.prepare_help")}</div>
    ${ai(s.prepare_steps,e=>t({prepare_steps:e}),"cycle.add_step")}

    <h3>${a("cycle.started_title")}</h3>
    <div class="muted">${a("cycle.started_help")}</div>
    ${s.started_when?oe(s.started_when,e=>t({started_when:{...e,timeout_minutes:s.started_when.timeout_minutes}}),l`<label class="field">${a("cycle.timeout")}
              <input type="number" min="1" max="60" style="width:70px" .value=${String(s.started_when.timeout_minutes)}
                @change=${e=>t({started_when:{...s.started_when,timeout_minutes:gt(e)}})} /></label>
            <button class="danger" @click=${()=>t({started_when:null})}>✕</button>`):l`<button @click=${()=>t({started_when:{...mt(),timeout_minutes:5}})}>＋ ${a("cycle.add_started")}</button>`}

    <h3>${a("cycle.finished_title")}</h3>
    <div class="muted">${a("cycle.finished_help")}</div>
    ${s.finished_when?oe(s.finished_when,e=>t({finished_when:{...e,stable_minutes:s.finished_when.stable_minutes}}),l`<label class="field">${a("cycle.stable")}
              <input type="number" min="0" max="120" style="width:70px" .value=${String(s.finished_when.stable_minutes)}
                @change=${e=>t({finished_when:{...s.finished_when,stable_minutes:gt(e)}})} /></label>
            <button class="danger" @click=${()=>t({finished_when:null})}>✕</button>`):l`<button @click=${()=>t({finished_when:{...mt(),op:"below",stable_minutes:10}})}>＋ ${a("cycle.add_finished")}</button>`}

    <h3>${a("cycle.after_title")}</h3>
    ${ai(s.after_finish_steps,e=>t({after_finish_steps:e}),"cycle.add_step")}

    <h3>${a("cycle.limits_title")}</h3>
    <div class="row">
      <label class="field">${a("cycle.retry_every")}
        <input type="number" min="1" max="120" style="width:80px" .value=${String(s.retry_every_minutes)} @change=${e=>t({retry_every_minutes:gt(e)})} /></label>
      <label class="field">${a("cycle.max_starts")}
        <input type="number" min="1" max="6" style="width:80px" .value=${String(s.max_starts_per_shabbat)} @change=${e=>t({max_starts_per_shabbat:gt(e)})} /></label>
      <label class="field">${a("cycle.max_runtime")}
        <input type="number" min="10" max="1440" style="width:90px" .value=${String(s.max_runtime_minutes)} @change=${e=>t({max_runtime_minutes:gt(e)})} /></label>
    </div>`}function Pt(s){return s?l`<div class="muted">
    ${a("cycle.starts",{done:s.starts_done,max:s.starts_max??"?"})}
    ${s.runs.map(i=>l`<div>${i.day} · ${i.window} · ${a(`cycle.status.${i.status}`)}${i.not_ready?.length?` (${i.not_ready.join(", ")})`:""}</div>`)}
  </div>`:p}var T={zero:"top",direction:"cw",grid_minutes:15};function x(s){let i=/^(\d{1,2}):(\d{2})$/.exec(s);if(!i)throw new Error(`Invalid time ${s}`);let t=Number(i[1]),e=Number(i[2]);if(e>59||t>24||t===24&&e!==0)throw new Error(`Invalid time ${s}`);return t*60+e}function Y(s){let i=(s%1440+1440)%1440,t=Math.floor(i/60),e=i%60;return`${String(t).padStart(2,"0")}:${String(e).padStart(2,"0")}`}var li=s=>Math.floor((s+15/2)/15);function R(s){let i=new Array(96).fill(!1);for(let t of s){let e=x(t.from),n=x(t.to);if(e===0&&n===1440)return new Array(96).fill(!0);let r=li(e)%96,o=li(n)%96;if(r!==o)for(;r!==o;)i[r]=!0,r=(r+1)%96}return i}function ft(s){if(s.length!==96)throw new Error("Expected 96 pins");if(s.every(Boolean))return[{from:"00:00",to:"24:00"}];if(!s.some(Boolean))return[];let i=s.indexOf(!1),t=[],e=null;for(let n=1;n<=96;n++){let r=(i+n)%96;s[r]?e===null&&(e=r):e!==null&&(t.push([e,r]),e=null)}return t.sort((n,r)=>n[0]-r[0]),t.map(([n,r])=>({from:Y(n*15),to:Y(r*15)}))}function le(s,i=T){let t=(s+.5)/96*360;return(((i.direction==="cw"?t:-t)+(i.zero==="top"?0:180))%360+360)%360}function ci(s,i=T){let t=s-(i.zero==="top"?0:180);return i.direction==="ccw"&&(t=-t),t=(t%360+360)%360,Math.min(95,Math.floor(t/360*96))}function di(s,i){return(Math.atan2(s,-i)*180/Math.PI%360+360)%360}function pi(s,i){if(s===i)return[i];let t=(i-s+96)%96,e=(s-i+96)%96,n=t<=e?1:-1,r=Math.min(t,e),o=[];for(let d=1;d<=r;d++)o.push((s+n*d+96)%96);return o}var ce={allOn:()=>new Array(96).fill(!0),allOff:()=>new Array(96).fill(!1),invert:s=>s.map(i=>!i),offNight:()=>R([{from:"09:00",to:"01:00"}]),eveningUntilMidnight:()=>R([{from:"17:00",to:"24:00"}])};function Lt(s){return s.filter(Boolean).length}function M(s,i){let t=new Intl.DateTimeFormat("en-GB",{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).formatToParts(s),e=Number(t.find(r=>r.type==="hour")?.value??0)%24,n=Number(t.find(r=>r.type==="minute")?.value??0);return e*60+n}function H(s,i,t,e=T,n=100){let r=m=>{let f=m/1440*360;return((e.direction==="cw"?f:-f)+(e.zero==="top"?0:180))*(Math.PI/180)},o=m=>{let f=r(m);return`${(n+t*Math.sin(f)).toFixed(2)} ${(n-t*Math.cos(f)).toFixed(2)}`},c=((i-s)%1440+1440)%1440>1440/2?1:0,u=e.direction==="cw"?1:0;return`M ${o(s)} A ${t} ${t} 0 ${c} ${u} ${o(i)}`}function tt(s,i=T){let t=s/1440*360;return(((i.direction==="cw"?t:-t)+(i.zero==="top"?0:180))%360+360)%360}function ui(s){let i=new Set;for(let t of s){let e=t-t%2;i.add(e),i.add(e+1)}return[...i]}var $=class extends S{constructor(){super(...arguments);this.error="";this.notice=""}static{this.styles=[E.baseStyles,w`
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
      shabbat-dial {
        max-width: 360px;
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
    `]}async run(t,e=""){try{return await t(),this.error="",this.notice=e,!0}catch(n){return this.error=pt(n),this.notice="",!1}}feedback(){return l`${this.error?l`<div class="error">${this.error}</div>`:p}
    ${this.notice?l`<div class="notice">${this.notice}</div>`:p}`}};h([v({attribute:!1})],$.prototype,"api",2),h([v({attribute:!1})],$.prototype,"snapshot",2),h([v({attribute:!1})],$.prototype,"hass",2),h([g()],$.prototype,"error",2),h([g()],$.prototype,"notice",2);var et=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"],Rt=s=>({id:s.id,revision:s.revision,name:s.name,entity:s.entity,entityId:s.entity_id??"",enabled:s.enabled,mode:s.mode,settings:{...s.settings},windows:s.windows.map(i=>({...i,settings:{...i.settings}})),outside_behavior:s.outside_behavior,outside_settings:{...s.outside_settings},entry_behavior:s.entry_behavior,entry_settings:{...s.entry_settings},exit_action:s.exit_action,exit_settings:{...s.exit_settings},away_action:s.away_action,away_settings:{...s.away_settings},skip_behavior:s.skip_behavior,safety:{...s.safety,acks:[...s.safety.acks??[]]},guard:{...s.guard},lead_actions:s.lead_actions.map(i=>({...i})),exit_actions:s.exit_actions.map(i=>({...i})),suspend_windows_during_native:s.suspend_windows_during_native,cycle:s.cycle?re(s.cycle):null,ackCycle:!1}),A=class extends ${constructor(){super(...arguments);this.selectId="";this.draft=null;this.found=[];this.filter="";this.picking=!1;this.preview=null;this.previewProjected=!1;this.suggestions=[];this.powerSensors=[];this.showAll=!1;this.cycleSuggestion=null}updated(){if(this.selectId&&!this.draft&&!this.picking){let t=this.snapshot?.devices.find(e=>e.id===this.selectId);t&&this.edit(t)}}get attrs(){return this.draft?this.hass.states[this.draft.entityId]?.attributes??{}:{}}get adapter(){return this.draft?Q(this.draft.entityId):null}patch(t){this.draft&&(this.draft={...this.draft,...t})}async startAdding(){this.picking=!0,this.draft=null,await this.run(async()=>{this.found=await this.api.call("device/discover")})}async pick(t){let e=Q(t.entity_id),n=t.adapter==="cycle";this.picking=!1,this.draft={id:null,revision:null,name:t.name,entity:t.entity,entityId:t.entity_id,enabled:!0,mode:"schedule",settings:e?Qt(e,this.hass.states[t.entity_id]?.attributes):{},windows:[],outside_behavior:"off",outside_settings:{},entry_behavior:"follow_windows",entry_settings:{},exit_action:"none",exit_settings:{},away_action:"off",away_settings:{},skip_behavior:"off",safety:{class:t.default_safety,acks:[]},guard:e==="climate"?{min_off_minutes:5,min_on_minutes:5,verify_delay_seconds:10}:{},lead_actions:[],exit_actions:[],suspend_windows_during_native:!1,cycle:n?ae():null,ackCycle:!1},await this.loadAux(t.entity)}async loadAux(t){this.suggestions=await this.api.call("device/suggest",{entity:t}).catch(()=>[]),this.cycleSuggestion=this.draft?.cycle?(await this.api.call("device/suggest_cycle",{entity:t}).catch(()=>null))?.suggestion??null:null;let e=await this.api.call("device/power_sensors",{entity:t}).catch(()=>[]);this.powerSensors=Array.isArray(e)?e:[]}async edit(t){this.draft=Rt(t),this.picking=!1,await this.loadAux(t.entity)}async save(){let t=this.draft;if(t.cycle)return this.saveCycle(t);let e=this.adapter,n=o=>We(e,o),r={name:t.name,entity:t.entity,enabled:t.enabled,mode:t.mode,settings:n(t.settings),windows:t.windows.map(o=>({id:o.id,from:o.from,to:o.to,settings:n(o.settings)})),outside_behavior:t.outside_behavior,outside_settings:n(t.outside_settings),entry_behavior:t.entry_behavior,entry_settings:n(t.entry_settings),exit_action:t.exit_action,exit_settings:n(t.exit_settings),away_action:t.away_action,away_settings:n(t.away_settings),skip_behavior:t.skip_behavior,safety:t.safety,guard:t.guard,lead_actions:t.lead_actions,exit_actions:t.exit_actions,suspend_windows_during_native:t.suspend_windows_during_native};await this.run(async()=>{let o=await this.api.call("device/save",{...t.id?{device_id:t.id,expected_revision:t.revision}:{},fields:r});this.draft=Rt({...o,entity_id:t.entityId})},a("settings.saved"))}async saveCycle(t){let e={name:t.name,entity:t.entity,enabled:t.enabled,windows:t.windows.map(n=>({id:n.id,from:n.from,to:n.to,settings:n.settings.program?{program:n.settings.program}:{}})),safety:{...t.safety,class:"appliance",...t.ackCycle?{ack_cycle:!0}:{}},lead_actions:t.lead_actions,exit_actions:t.exit_actions,cycle:ei(t.cycle)};await this.run(async()=>{let n=await this.api.call("device/save",{...t.id?{device_id:t.id,expected_revision:t.revision}:{},fields:e});this.draft=Rt({...n,entity_id:t.entityId})},a("settings.saved"))}async quickEnable(t,e){await this.run(async()=>{let n=await this.api.call("device/save",{device_id:t.id,expected_revision:t.revision,fields:{enabled:e}});this.draft?.id===t.id&&(this.draft=Rt({...n,entity_id:t.entity_id}))},a("settings.saved"))}async deleteDevice(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("device/delete",{device_id:this.draft.id}),this.draft=null})}async showPreview(){await this.run(async()=>{let t=await this.api.call("simulate");this.preview=t.events,this.previewProjected=!!t.projected})}fieldInput(t,e,n){let r=e[t.key],o=a(`field.${t.key}`),d=c=>n({...e,[t.key]:c});if(t.type==="bool"){let c=r===void 0?t.key==="on":r===!0;return b({label:o,value:c,onChange:d,trueText:a(`field.${t.key}.true`),falseText:a(`field.${t.key}.false`)})}if(t.type==="cover"){let c=Ye(e);return l`<label class="field">${a("field.cover")}
        <select @change=${u=>n(te(e,u.target.value))}>
          <option value="" ?selected=${c===""}>—</option>
          <option value="open" ?selected=${c==="open"}>${a("cover.open")}</option>
          <option value="closed" ?selected=${c==="closed"}>${a("cover.closed")}</option>
          <option value="percent" ?selected=${c==="percent"}>${a("cover.percent")}</option>
        </select></label>
        ${c==="percent"?l`<label class="field">${a("field.position")}
              <input type="number" style="width:90px" min="0" max="100" step="1" .value=${String(e.position)}
                @change=${u=>n(te(e,"percent",Number(u.target.value)))} /></label>`:p}`}return t.type==="select"?l`<label class="field">${o}
        <select @change=${c=>d(c.target.value||void 0)}>
          <option value="">—</option>
          ${t.options.map(c=>l`<option value=${c} ?selected=${r===c}>${c}</option>`)}
        </select></label>`:l`<label class="field">${o}
      <input type="number" style="width:90px" min=${t.min??p} max=${t.max??p}
        step=${t.step??p} .value=${r===void 0?"":String(r)}
        @change=${c=>{let u=c.target.value;d(u===""?void 0:Number(u))}} /></label>`}settingsForm(t,e){let n=this.adapter;return n?l`<span class="row">${qe(n,this.attrs).map(r=>this.fieldInput(r,t,e))}</span>`:p}ring(t){let e=this.snapshot.display??T;return l`<svg viewBox="0 0 200 200" style="max-width:260px;direction:ltr" role="img"
      aria-label=${a("settings.windows")}>
      <circle cx="100" cy="100" r="80" fill="none" stroke="var(--divider-color,#ccc)" stroke-width="14" />
      ${t.windows.map((n,r)=>{try{let o=x(n.from),d=x(n.to),c=H(o,d===1440&&o===0?1439.9:d,80,e);return _`<path d=${c} fill="none" stroke=${et[r%et.length]} stroke-width="14"
            stroke-dasharray=${r%2?"6 2":"none"}><title>${n.from}–${n.to} ${z(n.settings)}</title></path>`}catch{return p}})}
      <text x="100" y="104" text-anchor="middle" font-size="9" fill="currentColor">${t.windows.length} ${a("settings.windows")}</text>
    </svg>`}windowsEditor(t){let e=this.adapter,n=(r,o)=>{let d=[...t.windows];d[r]=o,this.patch({windows:d})};return l`<h3>${a("settings.windows")}</h3>
      <div class="row">${this.ring(t)}
        <div>
          ${t.windows.map((r,o)=>l`<div class="row" style="border-inline-start:6px solid ${et[o%et.length]};padding-inline-start:6px">
              <input type="time" step="900" .value=${r.from} @change=${d=>n(o,{...r,from:d.target.value})} />
              <input type="time" step="900" .value=${r.to==="24:00"?"00:00":r.to}
                @change=${d=>n(o,{...r,to:d.target.value})} />
              ${this.settingsForm(r.settings,d=>n(o,{...r,settings:d}))}
              <button class="danger" @click=${()=>this.patch({windows:t.windows.filter((d,c)=>c!==o)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let r=t.windows.at(-1),o=r?r.to:"20:00",d=x(o==="24:00"?"00:00":o),c=(d+180)%1440,u=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;this.patch({windows:[...t.windows,{id:`w${Date.now()%1e5}`,from:u(d),to:u(c),settings:Qt(e,this.attrs)}]})}}>＋ ${a("settings.add_window")}</button>
        </div>
      </div>`}cycleWindows(t){let e=t.cycle,n=ii(e,this.hass.states),r=si(e),o=(d,c)=>{let u=[...t.windows];u[d]=c,this.patch({windows:u})};return l`<h3>${a("cycle.windows_title")}</h3>
      <div class="muted">${a("cycle.windows_help")}</div>
      <div class="row">${this.ring(t)}
        <div>
          ${t.windows.map((d,c)=>l`<div class="row" style="border-inline-start:6px solid ${et[c%et.length]};padding-inline-start:6px">
              <label class="field">${a("cycle.from")}<input type="time" step="900" .value=${d.from}
                @change=${u=>o(c,{...d,from:u.target.value})} /></label>
              <label class="field">${a("cycle.to")}<input type="time" step="900" .value=${d.to==="24:00"?"00:00":d.to}
                @change=${u=>o(c,{...d,to:u.target.value})} /></label>
              ${r?n.length?l`<label class="field">${a("cycle.program")}
                      <select @change=${u=>o(c,{...d,settings:{program:u.target.value}})}>
                        <option value="">—</option>
                        ${n.map(u=>l`<option value=${u} ?selected=${d.settings.program===u}>${u}</option>`)}
                      </select></label>`:l`<label class="field">${a("cycle.program")}<input style="width:130px" .value=${d.settings.program??""}
                      @change=${u=>o(c,{...d,settings:{program:u.target.value}})} /></label>`:p}
              <button class="danger" @click=${()=>this.patch({windows:t.windows.filter((u,m)=>m!==c)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let d=t.windows.at(-1),c=d?x(d.to==="24:00"?"00:00":d.to):1230,u=(c+120)%1440,m=f=>`${String(Math.floor(f/60)).padStart(2,"0")}:${String(f%60).padStart(2,"0")}`;this.patch({windows:[...t.windows,{id:`w${Date.now()%1e5}`,from:m(c),to:m(u),settings:{}}]})}}>＋ ${a("cycle.add_window")}</button>
        </div>
      </div>`}cycleEditor(t){let e=t.cycle,n=this.snapshot?.devices.find(d=>d.id===t.id)?.cycle_status,r=ni(e,t.windows.length),o=(t.safety.acks?.length??0)>0||t.ackCycle;return l`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter(d=>/^(switch|input_boolean|button|input_button|select|input_select|number|input_number|script|scene|sensor|binary_sensor)\./.test(d)).map(d=>l`<option value=${d}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${a("settings.name")}
          <input .value=${t.name} @input=${d=>this.patch({name:d.target.value})} /></label>
        <span class="muted">${t.entityId} · ${a("cycle.kind")}</span>
        ${b({value:t.enabled,onChange:d=>this.patch({enabled:d}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
      </div>
      <div class="muted">${a("cycle.intro")}</div>
      ${t.id?Pt(n):p}
      ${this.cycleSuggestion?l`<div class="warn">
            <button @click=${()=>this.patch({cycle:re(this.cycleSuggestion.cycle)})}>
              ${a("cycle.fill",{name:this.cycleSuggestion.profile})}</button>
            <div class="muted">${a("cycle.fill_notes")}</div>
          </div>`:p}
      ${this.cycleWindows(t)}
      ${oi(e,d=>this.patch({cycle:d}))}
      <h3>${a("device.safety")}</h3>
      <div class="warn">
        ${a("cycle.ack_text")}
        ${b({label:a("cycle.ack"),value:o,onChange:d=>this.patch({ackCycle:d}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      </div>
      ${r.map(d=>l`<div class="warn">${a(d)}</div>`)}
      <div class="row">
        <button class="primary" ?disabled=${!t.name.trim()||!o||r.length>0} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${t.id?l`<button class="danger" @click=${()=>this.deleteDevice()}>${a("settings.delete")}</button>`:p}
        <button @click=${()=>this.showPreview()}>${a("device.preview")}</button>
        ${Q(t.entityId)?l`<button @click=${()=>this.patch({cycle:null,windows:[],safety:{class:"none",acks:[]}})}>${a("cycle.make_normal")}</button>`:p}
      </div>
    </div>`}behaviour(t,e,n,r){let o=this.draft;return l`<div class="row"><label class="field">${t}
      <select @change=${d=>this.patch({[e]:d.target.value})}>
        ${n.map(d=>l`<option value=${d} ?selected=${o[e]===d}>${a(`device.opt.${d}`)}</option>`)}
      </select></label>
      ${r&&o[e]==="set"?this.settingsForm(o[r],d=>this.patch({[r]:d})):p}</div>`}actionRows(t,e){let n=e[t],r=(o,d)=>{let c=[...n];c[o]=d,this.patch({[t]:c})};return l`${n.map((o,d)=>l`<div class="row">
        <label class="field">${a("device.action_target")}
          <input list="shabbat-entities" .value=${o.target?.entity??""}
            @change=${c=>r(d,{...o,target:{entity:c.target.value}})} /></label>
        <label class="field">${a("device.action_service")}
          <input style="width:110px" .value=${o.action??""} @change=${c=>r(d,{...o,action:c.target.value})} /></label>
        ${t==="lead_actions"?l`<label class="field">${a("device.lead_minutes")}
              <input type="number" style="width:70px" .value=${String(o.lead_minutes??20)}
                @change=${c=>r(d,{...o,lead_minutes:Number(c.target.value)})} /></label>`:l`<label class="field">${a("device.retry_minutes")}
              <input type="number" style="width:70px" .value=${String(o.retry_until_minutes??15)}
                @change=${c=>r(d,{...o,retry_until_minutes:Number(c.target.value)})} /></label>
              ${b({label:a("device.restore"),value:!!o.restore,onChange:c=>r(d,{...o,restore:c}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}`}
        <label class="field">${a("device.verify_state")}
          <input style="width:80px" .value=${o.verify?.state??""}
            @change=${c=>{let u=c.target.value;r(d,{...o,verify:u?{entity:o.target?.entity,state:u,timeout_seconds:60}:null})}} /></label>
        <button class="danger" @click=${()=>this.patch({[t]:n.filter((c,u)=>u!==d)})}>✕</button>
      </div>`)}
    <button @click=${()=>this.patch({[t]:[...n,{target:{entity:""},action:"turn_on"}]})}>
      ＋ ${a(t==="lead_actions"?"device.add_lead":"device.add_exit")}</button>`}safety(t){let e=["heating","water","access"].includes(t.safety.class);return l`<h3>${a("device.safety")}</h3>
      <div class="row">
        <label class="field">${a("device.safety_class")}
          <select @change=${n=>this.patch({safety:{...t.safety,class:n.target.value}})}>
            ${Ke.map(n=>l`<option value=${n} ?selected=${t.safety.class===n}>${a(`safety.${n}`)}</option>`)}
          </select></label>
        <span class="muted">${a(`safety.${t.safety.class}.help`)}</span>
      </div>
      ${e?l`<div class="warn">
            ${a("device.safety_disclaimer")}
            <div class="row">
              ${b({label:a("device.allow_auto_on"),value:!!t.safety.allow_auto_on,onChange:n=>this.patch({safety:{...t.safety,allow_auto_on:n}}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
              <label class="field">${a("device.max_on_minutes")}
                <input type="number" style="width:90px" .value=${String(t.safety.max_continuous_on_minutes??"")}
                  @change=${n=>this.patch({safety:{...t.safety,max_continuous_on_minutes:Number(n.target.value)}})} /></label>
            </div>
            ${t.safety.acks?.length?l`<div class="muted">${a("device.acked",{count:t.safety.acks.length})}</div>`:p}
            ${t.id&&t.safety.allow_auto_on?l`<button @click=${()=>this.run(async()=>{await this.api.call("device/ack_auto_on",{device_id:t.id,max_continuous_on_minutes:t.safety.max_continuous_on_minutes??60})},a("device.ack_done"))}>${a("device.ack")}</button>`:p}
          </div>`:p}`}editor(t){if(t.cycle)return this.cycleEditor(t);let e=this.adapter,n=e==="climate";return l`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter(r=>/^(switch|input_boolean|button|select|number|script|scene|climate|fan)\./.test(r)).map(r=>l`<option value=${r}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${a("settings.name")}
          <input .value=${t.name} @input=${r=>this.patch({name:r.target.value})} /></label>
        <span class="muted">${t.entityId} · ${e??""}</span>
        ${Qe(t.entityId)?l`<button @click=${()=>this.patch({cycle:ae(),windows:[],safety:{class:"appliance",acks:[]}})}>${a("cycle.make_cycle")}</button>`:p}
        ${b({value:t.enabled,onChange:r=>this.patch({enabled:r}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
        <label class="field">${a("device.mode")}
          <select @change=${r=>this.patch({mode:r.target.value})}>
            ${["schedule","always","entry_only"].map(r=>l`<option value=${r} ?selected=${t.mode===r}>${a(`device.mode.${r}`)}</option>`)}
          </select></label>
      </div>
      ${t.mode==="schedule"?this.windowsEditor(t):p}
      ${t.mode==="always"?l`<h3>${a("device.always_settings")}</h3>${this.settingsForm(t.settings,r=>this.patch({settings:r}))}`:p}
      ${t.mode==="schedule"?this.behaviour(a("device.outside"),"outside_behavior",["off","leave","set"],"outside_settings"):p}
      ${t.mode!=="always"?this.behaviour(a("device.entry"),"entry_behavior",t.mode==="entry_only"?["none","set"]:["follow_windows","none","set"],"entry_settings"):p}
      ${this.behaviour(a("device.exit"),"exit_action",["none","off","set"],"exit_settings")}
      ${this.behaviour(a("device.away"),"away_action",["off","none","set"],"away_settings")}
      ${this.behaviour(a("device.skip"),"skip_behavior",["off","none"])}
      ${n?l`<div class="row">
            <label class="field">${a("device.min_off")}<input type="number" style="width:80px" .value=${String(t.guard.min_off_minutes??0)}
              @change=${r=>this.patch({guard:{...t.guard,min_off_minutes:Number(r.target.value)}})} /></label>
            <label class="field">${a("device.min_on")}<input type="number" style="width:80px" .value=${String(t.guard.min_on_minutes??0)}
              @change=${r=>this.patch({guard:{...t.guard,min_on_minutes:Number(r.target.value)}})} /></label>
          </div>`:p}
      ${e==="onoff"?this.idleGuard(t):p}
      <h3>${a("device.lead_actions")}</h3>
      <div class="muted">${a("device.lead_help")}</div>
      ${this.suggestions.length?l`<div class="warn">${a("device.suggestions")}:
            ${this.suggestions.map(r=>l`<button @click=${()=>this.patch({lead_actions:[...t.lead_actions,{target:{entity:r.entity_id},action:r.action,lead_minutes:30,verify:{entity:r.entity_id,state:"on",timeout_seconds:60}}]})}>${r.entity_id}</button>`)}</div>`:p}
      ${this.actionRows("lead_actions",t)}
      ${b({label:a("device.suspend_windows"),value:t.suspend_windows_during_native,onChange:r=>this.patch({suspend_windows_during_native:r}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      <h3>${a("device.exit_actions")}</h3>
      ${this.actionRows("exit_actions",t)}
      ${this.safety(t)}
      <div class="row">
        <button class="primary" ?disabled=${!t.name.trim()} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${t.id?l`<button @click=${()=>this.run(()=>this.api.call("device/test",{device_id:t.id}),a("settings.test_sent"))}>${a("settings.test")}</button>
              <button class="danger" @click=${()=>this.deleteDevice()}>${a("settings.delete")}</button>`:p}
        <button @click=${()=>this.showPreview()}>${a("device.preview")}</button>
      </div>
    </div>`}idleGuard(t){let e=o=>this.patch({guard:{...t.guard,...o}}),n=t.guard.idle_entity??"",r=n?this.hass.states[n]?.attributes?.unit_of_measurement??"":"";return l`<h3>${a("device.idle_title")}</h3>
      <div class="muted">${a("device.idle_help")}</div>
      ${t.id&&this.snapshot?.devices.find(o=>o.id===t.id)?.waiting_idle?l`<div class="warn">${a("device.idle_waiting_now")}</div>`:p}
      <div class="row">
        <label class="field">${a("device.idle_sensor")}
          <select @change=${o=>e({idle_entity:o.target.value})}>
            <option value="" ?selected=${!n}>${a("device.idle_none")}</option>
            ${this.powerSensors.map(o=>l`<option value=${o.entity_id} ?selected=${o.entity_id===n}>
              ${o.name}${o.unit?` (${o.unit})`:""}${o.same_device?" \u2605":""}</option>`)}
          </select></label>
        ${n?l`<label class="field">${a("device.idle_below")} ${r}<input type="number" min="0" step="any" style="width:80px"
                .value=${String(t.guard.idle_below??"")}
                @change=${o=>e({idle_below:Number(o.target.value)})} /></label>
              <label class="field">${a("device.idle_stable")}<input type="number" min="0" style="width:80px"
                .value=${String(t.guard.idle_stable_minutes??5)}
                @change=${o=>e({idle_stable_minutes:Number(o.target.value)})} /></label>`:p}
      </div>`}picker(){let t=this.filter.toLowerCase(),e=u=>!t||[u.entity_id,u.name,u.device_name,u.area,u.integration].some(m=>(m??"").toLowerCase().includes(t)),n=u=>u.hidden||u.category!==null,r=this.found.filter(e),o=this.showAll?r:r.filter(u=>!n(u)),d=r.length-o.length,c=[...new Set(o.map(u=>u.adapter))];return l`<div class="card">
      <input placeholder=${a("device.search")} .value=${this.filter} @input=${u=>this.filter=u.target.value} />
      ${c.map(u=>l`<h3>${a(`adapter.${u}`)}</h3>
        <ul class="pick">${o.filter(m=>m.adapter===u).map(m=>l`<li @click=${()=>this.pick(m)}>
          ${m.name} <span class="muted">${m.area?`${m.area} \xB7 `:""}${m.entity_id}</span>${m.in_use?l` <span class="badge">${a("device.in_use")}</span>`:p}</li>`)}</ul>`)}
      ${d>0||this.showAll?l`<button @click=${()=>this.showAll=!this.showAll}>${this.showAll?a("device.hide_noise"):a("device.show_noise",{count:d})}</button>`:p}
    </div>`}previewBox(){return this.preview?l`<div class="card"><h3>${a("device.preview")}</h3>
      ${this.previewProjected?l`<div class="muted">${a("device.preview_projected")}</div>`:p}
      ${this.preview.length===0?l`<div class="muted">${a("device.preview_empty")}</div>`:p}
      <table>${this.preview.map(t=>l`<tr>
        <td>${new Intl.DateTimeFormat(this.snapshot.ui_language||this.hass.language,{timeZone:this.snapshot.time_zone,weekday:"short",hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(t.at))}</td>
        <td>${t.name}</td><td>${t.what}</td><td class="muted">${t.reason}</td></tr>`)}</table>
      <button @click=${()=>this.preview=null}>${a("settings.close")}</button></div>`:p}render(){let t=this.snapshot.devices;return l`${this.feedback()}
      <div class="two">
        <div class="card">
          <ul class="pick">
            ${t.map(e=>l`<li class=${this.draft?.id===e.id?"selected":""} @click=${()=>this.edit(e)}>
              ${e.name} <span @click=${n=>n.stopPropagation()}>${b({value:e.enabled,onChange:n=>this.quickEnable(e,n),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}</span><br /><span class="muted">${e.entity_id}</span></li>`)}
          </ul>
          <button @click=${()=>this.startAdding()}>＋ ${a("device.add")}</button>
        </div>
        ${this.picking?this.picker():this.draft?this.editor(this.draft):l`<div class="card muted">${a("device.pick")}</div>`}
      </div>
      ${this.previewBox()}`}};h([v()],A.prototype,"selectId",2),h([g()],A.prototype,"draft",2),h([g()],A.prototype,"found",2),h([g()],A.prototype,"filter",2),h([g()],A.prototype,"picking",2),h([g()],A.prototype,"preview",2),h([g()],A.prototype,"previewProjected",2),h([g()],A.prototype,"suggestions",2),h([g()],A.prototype,"powerSensors",2),h([g()],A.prototype,"showAll",2),h([g()],A.prototype,"cycleSuggestion",2);y("shabbat-tab-devices",A);function de(s){return s.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u0591-\u05c7]/g,"").replace(/[_\-.]+/g," ").trim()}function hi(s,i,t=[]){let e=de(i).split(/\s+/).filter(Boolean),n=new Set(t),r=o=>de(o.name).startsWith(e[0]??"")?0:1;return s.filter(o=>!n.has(o.id)).filter(o=>{let d=de(`${o.name} ${o.sub??""}`);return e.every(c=>d.includes(c))}).sort((o,d)=>e.length?r(o)-r(d):0)}var pe=60,j=class extends S{constructor(){super(...arguments);this.options=[];this.value=[];this.disabled=!1;this.adding=!1;this.query=""}static{this.styles=w`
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
  `}fire(t){this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:t}}))}add(t){this.fire([...this.value,t]),this.adding=!1,this.query=""}removeItem(t){this.fire(this.value.filter(e=>e!==t))}open(){this.adding=!0,this.updateComplete.then(()=>this.renderRoot.querySelector("input")?.focus())}onKey(t,e){t.key==="Escape"?(this.adding=!1,this.query=""):t.key==="Enter"&&e.length===1&&(t.preventDefault(),this.add(e[0].id))}render(){let t=new Map(this.options.map(n=>[n.id,n])),e=this.adding?hi(this.options,this.query,this.value):[];return l`
      ${this.value.length===0?l`<div class="empty">${a("list.empty")}</div>`:l`<ul>
            ${this.value.map(n=>{let r=t.get(n);return l`<li class="chosen">
                <span class="text">
                  ${r?l`${r.name}<span class="sub">${r.sub??""}</span>`:l`<span class="missing">${a("list.missing")}</span
                        ><span class="sub">${n}</span>`}
                </span>
                <button
                  class="remove"
                  ?disabled=${this.disabled}
                  title=${a("list.remove")}
                  aria-label=${a("list.remove")}
                  @click=${()=>this.removeItem(n)}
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
              @input=${n=>this.query=n.target.value}
              @keydown=${n=>this.onKey(n,e)}
            />
            <ul class="results" role="listbox">
              ${e.slice(0,pe).map(n=>l`<li
                  role="option"
                  tabindex="0"
                  @click=${()=>this.add(n.id)}
                  @keydown=${r=>r.key==="Enter"&&this.add(n.id)}
                >
                  ${n.name}<span class="sub">${n.sub??""}</span>
                </li>`)}
            </ul>
            ${e.length===0?l`<div class="empty">${a("list.none_found")}</div>`:e.length>pe?l`<div class="count">${a("list.more",{count:e.length-pe})}</div>`:p}
            <button @click=${()=>(this.adding=!1,this.query="")}>
              ${a("settings.close")}
            </button>
          </div>`:l`<button ?disabled=${this.disabled} @click=${()=>this.open()}>＋ ${a("list.add")}</button>`}
    `}};h([v({attribute:!1})],j.prototype,"options",2),h([v({attribute:!1})],j.prototype,"value",2),h([v({type:Boolean})],j.prototype,"disabled",2),h([g()],j.prototype,"adding",2),h([g()],j.prototype,"query",2);y("shabbat-entity-list",j);var Ki=(s,i)=>s==="entry"?i==="before"?a("melody.when_entry_before"):i==="after"?a("melody.when_entry_after"):a("melody.when_entry_at"):i==="before"?a("melody.when_exit_before"):i==="after"?a("melody.when_exit_after"):a("melody.when_exit_at"),Yi=s=>s<0?"before":s>0?"after":"at",Zi=(s,i)=>s==="at"?0:s==="before"?-Math.abs(i):Math.abs(i),vt=class extends ${constructor(){super(...arguments);this.files=[];this.busy=!1}connectedCallback(){super.connectedCallback(),this.loadFiles()}async loadFiles(){this.api&&await this.run(async()=>{let t=await this.api.call("music_list");this.files=t?.files??[]})}change(t){return this.run(()=>this.api.call("set_settings",{changes:t,expected_revision:this.snapshot.settings.revision}),a("settings.saved"))}players(){return Object.entries(this.hass.states).filter(([t])=>t.startsWith("media_player.")).map(([t,e])=>({id:t,name:String(e.attributes.friendly_name??t),sub:t}))}async upload(t){let e=t.target,n=e.files?.[0];n&&(this.busy=!0,await this.run(async()=>{let r=new FormData;r.append("file",n,n.name);let d=await this.hass.fetchWithAuth("/api/shabbat_clock/music_upload",{method:"POST",body:r});if(!d.ok){let c=String(d.status);try{c=(await d.json()).message??c}catch{}throw new Error(c)}await this.loadFiles()},a("melody.uploaded")),this.busy=!1,e.value="")}async deleteFile(t){confirm(a("melody.confirm_delete",{name:t}))&&await this.run(async()=>{await this.api.call("music_delete",{name:t}),await this.loadFiles()},a("melody.deleted"))}test(t){return this.run(async()=>{let e=await this.api.call("music_test",{name:t});if(e.failed.length)throw new Error(`${a("melody.failed")}: ${e.failed.join(", ")}`)},a("melody.playing"))}moment(t){let e=this.snapshot.settings,n=Number(e[`melody_${t}_offset_min`]??0),r=Yi(n),o=String(e[`melody_${t}_file`]??""),d=(c,u)=>this.change({[`melody_${t}_offset_min`]:Zi(c,u)});return l`<div class="row">
      ${b({label:t==="entry"?a("melody.entry"):a("melody.exit"),value:!!e[`melody_${t}_enabled`],onChange:c=>this.change({[`melody_${t}_enabled`]:c}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      <label class="field">${a("melody.when")}
        <select @change=${c=>d(c.target.value,Math.abs(n)||5)}>
          ${["before","at","after"].map(c=>l`<option value=${c} ?selected=${r===c}>${Ki(t,c)}</option>`)}
        </select></label>
      ${r==="at"?p:l`<label class="field">${a("melody.minutes")}
            <input type="number" min="1" max="180" step="1" style="width:90px" .value=${String(Math.abs(n))}
              @change=${c=>d(r,Number(c.target.value))} /></label>`}
      <label class="field">${a("melody.file")}
        <select @change=${c=>this.change({[`melody_${t}_file`]:c.target.value})}>
          <option value="" ?selected=${o===""}>${a("melody.default")}</option>
          ${this.files.map(c=>l`<option value=${c.name} ?selected=${o===c.name}>${c.name}</option>`)}
        </select></label>
      <button @click=${()=>this.test(o)}>▶ ${a("melody.try")}</button>
    </div>`}render(){let t=this.snapshot.settings;return l`<h3>${a("melody.title")}</h3>
      <p class="muted">${a("melody.help")}</p>
      ${this.feedback()}
      <label class="field">${a("melody.devices")}</label>
      <shabbat-entity-list
        .options=${this.players()}
        .value=${t.melody_players??[]}
        @value-changed=${e=>this.change({melody_players:e.detail.value})}
      ></shabbat-entity-list>
      <div class="row">
        <label class="field">${a("melody.volume")}
          <input type="number" min="0" max="100" step="5" style="width:90px" .value=${String(t.melody_volume??0)}
            @change=${e=>this.change({melody_volume:Number(e.target.value)})} /></label>
        <span class="muted">${a("melody.volume_help")}</span>
      </div>
      ${this.moment("entry")} ${this.moment("exit")}
      <h3>${a("melody.library")}</h3>
      <ul class="pick">
        <li>${a("melody.default")} <button @click=${()=>this.test("")}>▶</button></li>
        ${this.files.map(e=>l`<li>${e.name} <span class="muted">${Math.max(1,Math.round(e.size/1024))} KB</span>
            <button @click=${()=>this.test(e.name)}>▶</button>
            <button class="danger" @click=${()=>this.deleteFile(e.name)}>✕</button></li>`)}
      </ul>
      <label class="field">${a("melody.upload")}
        <input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" ?disabled=${this.busy}
          @change=${e=>this.upload(e)} /></label>
      <p class="muted">${a("melody.upload_help")}</p>`}};h([g()],vt.prototype,"files",2),h([g()],vt.prototype,"busy",2);y("shabbat-melody-section",vt);var C=class extends S{constructor(){super(...arguments);this.pins=new Array(96).fill(!1);this.editable=!1;this.display=T;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.locked="";this.focused=0;this.painting=null;this.lastSlot=-1}static{this.styles=w`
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
  `}angleToSlot(t){let n=this.renderRoot.querySelector("svg").getBoundingClientRect(),r=t.clientX-(n.left+n.width/2),o=t.clientY-(n.top+n.height/2);return ci(di(r,o),this.display)}set(t,e){let n=[...this.pins];for(let r of this.display.grid_minutes===30?ui(t):t)n[r]=e;this.emit(n)}emit(t){this.pins=t,this.dispatchEvent(new CustomEvent("pins-changed",{detail:{pins:t,ranges:ft(t)}}))}onDown(t){if(!this.editable||this.locked)return;let e=this.angleToSlot(t);this.painting=!this.pins[e],this.lastSlot=e,this.focused=e,t.currentTarget.setPointerCapture(t.pointerId),this.set([e],this.painting)}onMove(t){if(this.painting===null)return;let e=this.angleToSlot(t);e!==this.lastSlot&&(this.set(pi(this.lastSlot,e),this.painting),this.lastSlot=e,this.focused=e)}onUp(){this.painting=null}onKey(t){if(!this.editable||this.locked)return;let e=this.display.direction==="cw"?1:-1,n={ArrowRight:e,ArrowDown:e,ArrowLeft:-e,ArrowUp:-e};t.key in n?(this.focused=(this.focused+n[t.key]+96)%96,t.preventDefault()):(t.key===" "||t.key==="Enter")&&(this.set([this.focused],!this.pins[this.focused]),t.preventDefault())}pin(t){let e=this.pins[t],n=le(t,this.display),r=e?66:73,o=`${Y(t*15)} ${e?a("dial.on"):a("dial.off")}`;return _`<rect
      class=${e?"pin-on":"pin-off"}
      x="97.6" y=${100-r-6} width="4.8" height="12" rx="1.6"
      transform="rotate(${n} 100 100)"
      aria-label=${o}><title>${o}</title></rect>`}ticks(){let t=[];for(let e=0;e<24;e+=3){let n=tt(e*60,this.display)*Math.PI/180,r=100+52*Math.sin(n),o=100-52*Math.cos(n);t.push(_`<text class="tick" x=${r} y=${o}>${String(e).padStart(2,"0")}</text>`)}return t}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:_`
      <path class="arc evening" d=${H(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${H(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let t=tt(this.nowMinute,this.display);return _`<g transform="rotate(${t} 100 100)">
      <line class="hand" x1="100" y1="12" x2="100" y2="40"></line>
      <circle class="hand-dot" cx="100" cy="12" r="2.6"></circle>
      <title>${Y(this.nowMinute)}</title></g>`}render(){let t=this.label.length>11?`${this.label.slice(0,10)}\u2026`:this.label,e=le(this.focused,this.display);return l`<svg
      viewBox="0 0 200 200"
      role=${this.editable?"application":"img"}
      tabindex=${this.editable&&!this.locked?0:-1}
      aria-label=${`${this.label} ${a("dial.summary",{count:Lt(this.pins)/(60/15)})}`}
      class=${this.locked?"locked":""}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
      @keydown=${this.onKey}
    >
      ${this.shabbatArcs()} ${Array.from({length:96},(n,r)=>this.pin(r))}
      ${this.ticks()}
      ${this.editable&&!this.locked?_`<rect class="focus-ring" x="95.8" y=${19} width="8.4" height="16" rx="2"
            transform="rotate(${e} 100 100)"></rect>`:p}
      ${this.hand()}
      <text class="name ${this.label.length>11?"small":""}" x="100" y="94">
        <title>${this.label}</title>${t}
      </text>
      <text class="sub" x="100" y="106">${this.subLabel}</text>
      ${this.locked?_`<text class="lock" x="100" y="118">🔒 ${this.locked}</text>`:p}
    </svg>`}};h([v({attribute:!1})],C.prototype,"pins",2),h([v({type:Boolean,reflect:!0})],C.prototype,"editable",2),h([v({attribute:!1})],C.prototype,"display",2),h([v({type:Number})],C.prototype,"nowMinute",2),h([v({type:Number})],C.prototype,"entryMinute",2),h([v({type:Number})],C.prototype,"exitMinute",2),h([v()],C.prototype,"label",2),h([v()],C.prototype,"subLabel",2),h([v()],C.prototype,"locked",2),h([g()],C.prototype,"focused",2);y("shabbat-dial",C);function it(s,i,t){let e=s.indexOf(i),n=e+t;if(e<0||n<0||n>=s.length)return[...s];let r=[...s];return[r[e],r[n]]=[r[n],r[e]],r}function Dt(s,i,t){let e=s.filter(n=>n!==i);return t?[...e,i]:e}function gi(s,i,t){return t?[...s]:s.filter(e=>!i.includes(e))}function ue(s){return s.startsWith("device:")?"device":"zone"}function fi(s){return s.slice(s.indexOf(":")+1)}var he=class extends ${clockName(i){let t=fi(i);return(ue(i)==="zone"?this.snapshot.zones.find(n=>n.id===t):this.snapshot.devices.find(n=>n.id===t))?.name??i}saveOrder(i){return this.run(()=>this.api.call("order/set",{order:i}),a("settings.saved"))}saveHidden(i){return this.run(()=>this.api.call("visibility/set",{hidden:i}),a("settings.saved"))}clockList(){let i=this.snapshot.order,t=this.snapshot.hidden;return l`<div class="card">
      <h3>${a("order.title")}</h3>
      <p class="muted">${a("order.help")}</p>
      <table>
        ${i.map((e,n)=>l`<tr>
          <td>${this.clockName(e)} <span class="badge">${a(ue(e)==="zone"?"order.zone":"order.device")}</span></td>
          <td>
            <button ?disabled=${n===0} aria-label=${a("order.up")} title=${a("order.up")}
              @click=${()=>this.saveOrder(it(i,e,-1))}>↑</button>
            <button ?disabled=${n===i.length-1} aria-label=${a("order.down")} title=${a("order.down")}
              @click=${()=>this.saveOrder(it(i,e,1))}>↓</button>
          </td>
          <td>${b({value:!t.includes(e),onChange:r=>this.saveHidden(Dt(t,e,!r)),trueText:a("order.shown"),falseText:a("order.hidden")})}</td>
        </tr>`)}
      </table>
    </div>`}async set(i){await this.run(()=>this.api.call("display/set",{changes:i}),a("settings.saved"))}render(){let i=this.snapshot.display??T,t=R([{from:"17:00",to:"01:00"}]),e=(n,r,o)=>l`
      <label class="field">${n}
        <select @change=${d=>{let c=d.target.value;this.set({[r]:r==="grid_minutes"?Number(c):c})}}>
          ${o.map(d=>l`<option value=${d} ?selected=${i[r]===d}>${a(`display.${r}.${d}`)}</option>`)}
        </select></label>`;return l`${this.feedback()}
      ${this.clockList()}
      <div class="card">
        <p class="muted">${a("display.help")}</p>
        <div class="row">
          ${e(a("display.zero"),"zero",["top","bottom"])}
          ${e(a("display.direction"),"direction",["cw","ccw"])}
          ${e(a("display.grid_minutes"),"grid_minutes",[15,30])}
        </div>
        <shabbat-dial .pins=${t} .display=${i} label=${a("display.sample")}
          .nowMinute=${M(new Date(this.snapshot.now),this.snapshot.time_zone)}></shabbat-dial>
      </div>`}};y("shabbat-tab-display",he);var bt=class extends ${constructor(){super(...arguments);this.discovered=[];this.phones=[]}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&this.phones.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{this.phones=await this.api.call("phone/list"),this.discovered=await this.api.call("phone/discover")})}async save(t){await this.run(()=>this.api.call("phone/save",{phone:t}),a("settings.saved"))&&await this.load()}render(){return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("phone.language_note")}</p>
        <table>
          <tr><th>${a("settings.name")}</th><th>${a("phone.notify")}</th><th>${a("phone.presence")}</th><th></th></tr>
          ${this.phones.map(t=>l`<tr>
            <td>${t.name}</td>
            <td>${b({value:t.receive_notifications,onChange:e=>this.save({...t,receive_notifications:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}</td>
            <td>${b({value:t.counts_for_presence,onChange:e=>this.save({...t,counts_for_presence:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}</td>
            <td>
              <button @click=${()=>this.run(()=>this.api.call("phone/test_notify",{phone_id:t.id}),a("settings.test_sent"))}>${a("settings.test")}</button>
              <button class="danger" @click=${async()=>{confirm(a("settings.confirm_delete",{name:t.name}))&&await this.run(()=>this.api.call("phone/remove",{phone_id:t.id}))&&await this.load()}}>${a("settings.delete")}</button>
            </td></tr>`)}
        </table>
      </div>
      ${this.discovered.length?l`<div class="card"><h3>${a("phone.discovered")}</h3>
            ${this.discovered.map(t=>l`<div class="row">${t.name}
              <button @click=${()=>this.save(t)}>＋ ${a("phone.add")}</button></div>`)}</div>`:p}`}};h([g()],bt.prototype,"discovered",2),h([g()],bt.prototype,"phones",2);y("shabbat-tab-phones",bt);var Ot=class extends ${constructor(){super(...arguments);this.preview=null}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&!this.preview&&this.load()}async load(){this.api&&await this.run(async()=>{this.preview=await this.api.call("away/preview")})}async change(t){await this.run(()=>this.api.call("set_settings",{changes:t}),a("settings.saved"))&&await this.load()}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("away.help")}</p>
        <div class="row">
          ${b({label:a("away.off_all"),value:t.away_off_all_lights,onChange:e=>this.change({away_off_all_lights:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
          <label class="field">${a("away.timing")}
            <select @change=${e=>this.change({away_timing:e.target.value})}>
              ${["on_entry","on_decision"].map(e=>l`<option value=${e} ?selected=${t.away_timing===e}>${a(`away.timing.${e}`)}</option>`)}
            </select></label>
        </div>
        ${this.preview?l`<h3>${a("away.preview")}</h3>
              ${Object.entries(this.preview.rooms).map(([e,n])=>l`<div><strong>${e||"\u2014"}</strong>
                <span class="muted">${n.join(", ")}</span></div>`)}
              ${this.preview.protected.length?l`<div class="muted">${a("away.protected")}: ${this.preview.protected.join(", ")}</div>`:p}`:p}
        <h3>${a("away.devices")}</h3>
        ${this.snapshot.devices.map(e=>l`<div>${e.name}: <span class="badge">${a(`device.opt.${e.away_action}`)}</span></div>`)}
      </div>`}};h([g()],Ot.prototype,"preview",2);y("shabbat-tab-away",Ot);var me=class extends ${async move(i,t){let e=this.snapshot.checklist.map(o=>o.uid),n=e.indexOf(i),r=n+t;r<0||r>=e.length||([e[n],e[r]]=[e[r],e[n]],await this.run(()=>this.api.call("todo/reorder",{uids:e})))}render(){return l`${this.feedback()}
      <div class="card">
        <table>
          ${this.snapshot.checklist.map(i=>l`<tr>
            <td><input style="width:100%" .value=${i.summary}
              @change=${t=>this.run(()=>this.api.call("todo/update",{uid:i.uid,summary:t.target.value}))} /></td>
            <td>
              <button @click=${()=>this.move(i.uid,-1)}>↑</button>
              <button @click=${()=>this.move(i.uid,1)}>↓</button>
              <button class="danger" @click=${()=>this.run(()=>this.api.call("todo/delete",{uid:i.uid}))}>✕</button>
            </td></tr>`)}
        </table>
        <form @submit=${i=>{i.preventDefault();let t=i.currentTarget.querySelector("input[name=item]");t&&t.value.trim()&&this.run(()=>this.api.call("todo/add",{summary:t.value})).then(()=>t.value="")}}>
          <input name="item" placeholder=${a("view.add_item")} />
        </form>
        <div class="row">
          ${b({label:a("checklist.reset_on_exit"),value:this.snapshot.settings.reset_checklist_on_exit,onChange:i=>this.run(()=>this.api.call("set_settings",{changes:{reset_checklist_on_exit:i}})),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
          <button @click=${()=>this.run(()=>this.api.call("todo/reset"),a("settings.done"))}>${a("checklist.reset_now")}</button>
        </div>
      </div>`}};y("shabbat-tab-checklist",me);var $t=class extends ${constructor(){super(...arguments);this.users=[];this.defaultRole="viewer"}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&this.users.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{let t=await this.api.call("users/list");this.users=t.users,this.defaultRole=t.default_role})}render(){let t=["member","viewer","none"];return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("users.help")}</p>
        <table>
          <tr><th>${a("settings.name")}</th><th>${a("users.role")}</th><th>${a("users.language")}</th></tr>
          ${this.users.map(e=>l`<tr><td>${e.name}</td><td>
            ${e.ha_admin?l`<span class="badge">${a("role.admin")}</span> <span class="muted">${a("users.ha_admin")}</span>`:l`<select @change=${async n=>{await this.run(()=>this.api.call("users/set_role",{user:e.id,role:n.target.value}),a("settings.saved"))&&await this.load()}}>${t.map(n=>l`<option value=${n} ?selected=${e.role===n}>${a(`role.${n}`)}</option>`)}</select>`}
          </td><td>
            <select @change=${async n=>{await this.run(()=>this.api.call("users/set_language",{user:e.id,language:n.target.value}),a("settings.saved"))&&await this.load()}}>
              <option value="auto" ?selected=${(e.language??"auto")==="auto"}>${a("lang.auto")}</option>
              ${this.snapshot.available_languages.map(n=>l`<option value=${n} ?selected=${e.language===n}>${n}</option>`)}
            </select>
          </td></tr>`)}
        </table>
        <div class="row">
          <label class="field">${a("users.default_role")}
            <select @change=${async e=>{await this.run(()=>this.api.call("users/set_default",{role:e.target.value}),a("settings.saved"))&&await this.load()}}>${t.map(e=>l`<option value=${e} ?selected=${this.defaultRole===e}>${a(`role.${e}`)}</option>`)}</select></label>
        </div>
        <p class="muted">${a("users.none_note")}</p>
      </div>`}};h([g()],$t.prototype,"users",2),h([g()],$t.prototype,"defaultRole",2);y("shabbat-tab-users",$t);var Gi=[["ask_hours_before",0,48,.5],["checklist_minutes_before",0,240,5],["preflight_minutes_before",0,720,5],["entry_offset_min",-60,60,1],["exit_offset_min",-60,120,1],["away_confirm_minutes",0,240,5]],Ji=s=>s.settings?.suspend_automations??[],It=class extends ${constructor(){super(...arguments);this.automations=[]}connectedCallback(){super.connectedCallback(),this.loadAutomations()}updated(t){t.has("api")&&this.api&&this.automations.length===0&&this.loadAutomations()}async loadAutomations(){this.api&&await this.run(async()=>{let t=await this.api.call("automation/list");this.automations=t.map(e=>({id:e.registry_id,name:e.name,sub:e.entity_id}))})}change(t){return this.run(()=>this.api.call("set_settings",{changes:t,expected_revision:this.snapshot.settings.revision}),a("settings.saved"))}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <div class="row">
          ${Gi.map(([e,n,r,o])=>l`<label class="field">${a(`general.${e}`)}
            <input type="number" min=${n} max=${r} step=${o} style="width:110px" .value=${String(t[e])}
              @change=${d=>this.change({[e]:Number(d.target.value)})} /></label>`)}
        </div>
        <div class="row">
          <label class="field">${a("general.no_answer_policy")}
            <select @change=${e=>this.change({no_answer_policy:e.target.value})}>
              ${["safe","home","away"].map(e=>l`<option value=${e} ?selected=${t.no_answer_policy===e}>${a(`general.policy.${e}`)}</option>`)}
            </select></label>
          <label class="field">${a("general.restart_policy")}
            <select @change=${e=>this.change({restart_policy:e.target.value})}>
              ${["keep","reapply"].map(e=>l`<option value=${e} ?selected=${t.restart_policy===e}>${a(`general.restart.${e}`)}</option>`)}
            </select></label>
          <label class="field">${a("general.entry_alert")}
            <select @change=${e=>this.change({entry_failure_alert:e.target.value})}>
              ${["all","failed","off"].map(e=>l`<option value=${e} ?selected=${(t.entry_failure_alert??"all")===e}>${a(`general.entry_alert.${e}`)}</option>`)}
            </select></label>
          ${b({label:a("general.quiet"),value:t.quiet_during_shabbat,onChange:e=>this.change({quiet_during_shabbat:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
        </div>
        <h3>${a("general.suspend_automations")}</h3>
        <p class="muted">${a("general.suspend_help")}</p>
        <shabbat-entity-list
          .options=${this.automations}
          .value=${Ji(this.snapshot)}
          @value-changed=${e=>this.change({suspend_automations:e.detail.value})}
        ></shabbat-entity-list>
        <shabbat-melody-section .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbat-melody-section>
      </div>`}};h([g()],It.prototype,"automations",2);y("shabbat-tab-general",It);var _t=class extends ${constructor(){super(...arguments);this.report=null;this.log=[]}async loadLog(){await this.run(async()=>{this.log=(await this.api.call("log",{limit:100})).reverse()})}async download(){let t=await this.api.call("config/export"),e=new Blob([JSON.stringify(t,null,2)],{type:"application/json"}),n=document.createElement("a");n.href=URL.createObjectURL(e),n.download="shabbat-clock.json",n.click(),URL.revokeObjectURL(n.href)}async upload(t){if(!confirm(a("diag.confirm_import")))return;let e=JSON.parse(await t.text());await this.run(()=>this.api.call("config/import",{config:e}),a("settings.saved"))}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        ${b({label:a("diag.dry_run"),value:t.dry_run,onChange:e=>this.run(()=>this.api.call("set_settings",{changes:{dry_run:e}}),a("settings.saved")),trueText:a("field.on.true"),falseText:a("field.on.false")})}
        <p class="muted">${a("diag.dry_run_help")}</p>
        <div class="row">
          <button class="primary" @click=${()=>this.run(async()=>{this.report=await this.api.call("preflight")})}>${a("diag.run_preflight")}</button>
          <button @click=${()=>this.loadLog()}>${a("diag.show_log")}</button>
          <button @click=${()=>this.download()}>${a("diag.export")}</button>
          <label class="inline"><span class="muted">${a("diag.import")}</span>
            <input type="file" accept="application/json" @change=${e=>{let n=e.target.files?.[0];n&&this.upload(n)}} /></label>
        </div>
        ${this.report?l`<h3>${this.report.ok?a("diag.all_ok"):a("diag.problems")}</h3>
              <ul>${this.report.problems.map(e=>l`<li>${a(`preflight.${e.code}`)} ${e.detail?l`<span class="muted">${e.detail}</span>`:p}</li>`)}</ul>
              ${this.report.unassigned_lights.length?l`<div class="muted">${a("diag.unassigned")}: ${this.report.unassigned_lights.join(", ")}</div>`:p}`:p}
        ${this.log.length?l`<table>${this.log.map(e=>l`<tr><td class="muted">${new Date(e.ts).toLocaleString(this.snapshot.ui_language||this.hass.language,{timeZone:this.snapshot.time_zone})}</td><td>${e.event}</td>
              <td class="muted">${Object.entries(e).filter(([n])=>n!=="ts"&&n!=="event").map(([n,r])=>`${n}=${typeof r=="object"?JSON.stringify(r):r}`).join(" ")}</td></tr>`)}</table>`:p}
      </div>`}};h([g()],_t.prototype,"report",2),h([g()],_t.prototype,"log",2);y("shabbat-tab-diagnostics",_t);var Xi=()=>({id:null,revision:null,name:"",enabled:!0,mode:"schedule",entry_behavior:"follow_dial",exit_action:"none",skip_behavior:"off",pins:R([{from:"17:00",to:"01:00"}]),rooms:[]}),ge=s=>({id:s.id,revision:s.revision,name:s.name,enabled:s.enabled,mode:s.mode,entry_behavior:s.entry_behavior,exit_action:s.exit_action,skip_behavior:s.skip_behavior,pins:R(s.on_ranges),rooms:[...s.rooms]}),Z=class extends ${constructor(){super(...arguments);this.selectId="";this.draft=null;this.rooms=[];this.lights=[]}connectedCallback(){super.connectedCallback(),this.reload()}async reload(){this.api&&await this.run(async()=>{this.rooms=await this.api.call("room/list"),this.lights=await this.api.call("light/list")})}updated(t){if(this.selectId&&!this.draft){let e=this.snapshot?.zones.find(n=>n.id===this.selectId);e&&this.select(e)}t.has("api")&&this.api&&this.rooms.length===0&&this.reload()}select(t){this.draft=t?ge(t):Xi(),this.notice=""}patch(t){this.draft&&(this.draft={...this.draft,...t})}async save(){let t=this.draft,e={name:t.name,enabled:t.enabled,mode:t.mode,entry_behavior:t.entry_behavior,exit_action:t.exit_action,skip_behavior:t.skip_behavior,on_ranges:ft(t.pins)};await this.run(async()=>{let r=await this.api.call("zone/save",{...t.id?{zone_id:t.id,expected_revision:t.revision}:{},fields:e,rooms:t.rooms});this.draft=ge(r),await this.reload()},a("settings.saved"))}async quickEnable(t,e){await this.run(async()=>{let n=await this.api.call("zone/save",{zone_id:t.id,expected_revision:t.revision,fields:{enabled:e}});this.draft?.id===t.id&&(this.draft=ge(n)),await this.reload()},a("settings.saved"))}async deleteZone(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("zone/delete",{zone_id:this.draft.id}),this.draft=null,await this.reload()})}toggleRoom(t,e){if(!this.draft)return;let n=e?[...this.draft.rooms,t.id]:this.draft.rooms.filter(r=>r!==t.id);this.patch({rooms:n})}roomOwner(t){let e=this.snapshot.zones.find(n=>n.rooms.includes(t.id));return e&&e.id!==this.draft?.id?e.name:null}lightOverride(t,e){let n=e==="";this.run(async()=>{await this.api.call("light/assign",{light:t.registry_id,zone:n||e==="__none__"?null:e,clear:n}),await this.reload()})}editor(t){let e=this.snapshot.display??T,n=this.snapshot.cycle,r=t.mode==="always_on"?a("view.always_on"):"",o=Lt(t.pins)/4,d=this.lights.filter(c=>c.zone===t.id&&t.id);return l`<div class="card">
      <div class="row">
        <label class="field"
          >${a("settings.name")}
          <input .value=${t.name} @input=${c=>this.patch({name:c.target.value})}
        /></label>
        ${b({value:t.enabled,onChange:c=>this.patch({enabled:c}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
        <label class="field"
          >${a("zone.mode")}
          <select .value=${t.mode} @change=${c=>this.patch({mode:c.target.value})}>
            <option value="schedule" ?selected=${t.mode==="schedule"}>${a("zone.mode.schedule")}</option>
            <option value="always_on" ?selected=${t.mode==="always_on"}>${a("zone.mode.always_on")}</option>
          </select></label
        >
      </div>
      <div class="two">
        <div>
          <shabbat-dial
            editable
            .pins=${t.pins}
            .display=${e}
            .nowMinute=${M(new Date(this.snapshot.now),this.snapshot.time_zone)}
            .entryMinute=${n?M(new Date(n.entry_at),this.snapshot.time_zone):null}
            .exitMinute=${n?M(new Date(n.exit_at),this.snapshot.time_zone):null}
            .label=${t.name||a("settings.new_zone")}
            .subLabel=${a("settings.hours_on",{hours:o})}
            .locked=${r}
            @pins-changed=${c=>this.patch({pins:c.detail.pins})}
          ></shabbat-dial>
          <div class="row">
            ${["allOn","allOff","invert","offNight","eveningUntilMidnight"].map(c=>l`<button ?disabled=${!!r}
                @click=${()=>this.patch({pins:ce[c](t.pins)})}>${a(`preset.${c}`)}</button>`)}
          </div>
          <div class="muted">
            ${ft(t.pins).map(c=>`${c.from}\u2013${c.to}`).join(" \xB7 ")||a("settings.always_off")}
          </div>
        </div>
        <div>
          <div class="row">
            <label class="field"
              >${a("zone.entry_behavior")}
              <select @change=${c=>this.patch({entry_behavior:c.target.value})}>
                ${["follow_dial","on","off"].map(c=>l`<option value=${c} ?selected=${t.entry_behavior===c}>${a(`zone.entry.${c}`)}</option>`)}
              </select></label
            >
            <label class="field"
              >${a("zone.exit_action")}
              <select @change=${c=>this.patch({exit_action:c.target.value})}>
                ${["none","on","off"].map(c=>l`<option value=${c} ?selected=${t.exit_action===c}>${a(`zone.exit.${c}`)}</option>`)}
              </select></label
            >
            <label class="field"
              >${a("zone.skip_behavior")}
              <select @change=${c=>this.patch({skip_behavior:c.target.value})}>
                ${["off","none"].map(c=>l`<option value=${c} ?selected=${t.skip_behavior===c}>${a(`zone.skip.${c}`)}</option>`)}
              </select></label
            >
          </div>
          <h3>${a("settings.rooms")}</h3>
          <div class="row">
            ${this.rooms.map(c=>{let u=this.roomOwner(c);return l`<label class="inline" title=${u?a("settings.room_taken",{zone:u}):""}>
                <input type="checkbox" .checked=${t.rooms.includes(c.id)} ?disabled=${!!u}
                  @change=${m=>this.toggleRoom(c,m.target.checked)} />
                ${c.name}${u?l` <span class="muted">(${u})</span>`:p}</label
              >`})}
          </div>
          ${d.length?l`<h3>${a("settings.lights")}</h3>
                <div class="muted">${d.map(c=>c.name).join(", ")}</div>`:p}
        </div>
      </div>
      <div class="row">
        <button class="primary" ?disabled=${!t.name.trim()} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${t.id?l`<button @click=${()=>this.run(()=>this.api.call("zone/test",{zone_id:t.id}),a("settings.test_sent"))}>
                ${a("settings.test")}</button
              ><button class="danger" @click=${()=>this.deleteZone()}>${a("settings.delete")}</button>`:p}
      </div>
    </div>`}lightTable(){if(this.lights.length===0)return p;let t=this.snapshot.zones;return l`<div class="card">
      <h3>${a("settings.lights_table")}</h3>
      <table>
        <tr><th>${a("settings.light")}</th><th>${a("settings.room")}</th><th>${a("settings.zone")}</th></tr>
        ${this.lights.map(e=>{let n=e.override==="__none__"?"":e.override===null?"__none__":e.override;return l`<tr>
            <td>${e.name}</td>
            <td>${e.room??l`<span class="warn">${a("settings.no_room")}</span>`}</td>
            <td>
              <select @change=${r=>this.lightOverride(e,r.target.value)}>
                <option value="" ?selected=${n===""}>${e.room?a("settings.by_room"):"\u2014"}</option>
                <option value="__none__" ?selected=${n==="__none__"}>${a("settings.no_zone")}</option>
                ${t.map(r=>l`<option value=${r.id} ?selected=${n===r.id}>${r.name}</option>`)}
              </select>
            </td>
          </tr>`})}
      </table>
    </div>`}render(){let t=this.snapshot.zones;return l`${this.feedback()}
      <div class="two">
        <div class="card">
          <ul class="pick">
            ${t.map(e=>l`<li class=${this.draft?.id===e.id?"selected":""} @click=${()=>this.select(e)}>
                ${e.name} <span @click=${n=>n.stopPropagation()}>${b({value:e.enabled,onChange:n=>this.quickEnable(e,n),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}</span>
              </li>`)}
          </ul>
          <button @click=${()=>this.select(null)}>＋ ${a("settings.new_zone")}</button>
        </div>
        ${this.draft?this.editor(this.draft):l`<div class="card muted">${a("settings.pick_zone")}</div>`}
      </div>
      ${this.lightTable()}`}};h([v()],Z.prototype,"selectId",2),h([g()],Z.prototype,"draft",2),h([g()],Z.prototype,"rooms",2),h([g()],Z.prototype,"lights",2);y("shabbat-tab-zones",Z);var Qi=["zones","display","phones","devices","away","checklist","users","general","diagnostics"],F=class extends E{constructor(){super(...arguments);this.tab="zones";this.selectId=""}connectedCallback(){super.connectedCallback();let t=Fe(location.search);t&&(this.tab=t.kind==="device"?"devices":"zones",this.selectId=t.id)}static{this.styles=[E.baseStyles,w`
      .page {
        padding: 12px;
        max-width: 1400px;
        margin: 0 auto;
      }
      h1 {
        font-size: 1.3em;
        margin: 0 0 8px;
      }
      nav {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 12px;
        border-bottom: 1px solid var(--divider-color, #ddd);
      }
      nav button {
        border: none;
        border-radius: 6px 6px 0 0;
        background: none;
        border-bottom: 3px solid transparent;
      }
      nav button.active {
        border-bottom-color: var(--primary-color, #03a9f4);
        font-weight: 600;
      }
    `]}body(){let t={api:this.api,snapshot:this.snapshot,hass:this.hass};switch(this.tab){case"zones":return l`<shabbat-tab-zones .selectId=${this.selectId} .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-zones>`;case"display":return l`<shabbat-tab-display .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-display>`;case"phones":return l`<shabbat-tab-phones .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-phones>`;case"devices":return l`<shabbat-tab-devices .selectId=${this.selectId} .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-devices>`;case"away":return l`<shabbat-tab-away .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-away>`;case"checklist":return l`<shabbat-tab-checklist .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-checklist>`;case"users":return l`<shabbat-tab-users .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-users>`;case"general":return l`<shabbat-tab-general .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-general>`;case"diagnostics":return l`<shabbat-tab-diagnostics .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbat-tab-diagnostics>`}}render(){return this.ready?this.snapshot?this.can("admin")?l`<div class="page">
      <h1>${this.renderMenuButton()}⚙️ ${a("settings.title")}</h1>
      <div>${this.renderLanguagePicker()}</div>
      ${this.snapshot.status.dry_run?l`<div class="badge">${a("view.dry_run")}</div>`:p}
      <nav role="tablist">
        ${Qi.map(t=>l`<button role="tab" aria-selected=${this.tab===t}
          class=${this.tab===t?"active":""} @click=${()=>this.tab=t}>${a(`tab.${t}`)}</button>`)}
      </nav>
      ${this.body()}
    </div>`:l`<div class="page">${this.noAccess()}</div>`:this.error?l`<div class="error">${this.error}</div>`:p:p}};h([g()],F.prototype,"tab",2),h([g()],F.prototype,"selectId",2);y("shabbat-clock-settings",F);function ts(s,i,t){let e=x(s),n=x(i);if(e===0&&n===1440)return!0;let r=(t%1440+1440)%1440,o=n%1440;return e<=o?r>=e&&r<o:r>=e||r<o}function vi(s,i){return[...s].sort((t,e)=>x(t.from)-x(e.from)).map(t=>({...t,text:"",current:ts(t.from,t.to,i)}))}function yi(s,i,t,e){return s.map((n,r)=>({w:n,index:r})).sort((n,r)=>x(n.w.from)-x(r.w.from)).map(({w:n,index:r})=>({from:n.from,to:n.to,text:i(n.settings),current:n.id===t,color:e[r%e.length]}))}function bi(s,i,t){let e=new Intl.DateTimeFormat(t,{timeZone:i,weekday:"long",day:"numeric",month:"numeric"}).format(new Date(s)),n=new Intl.DateTimeFormat(t,{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(s));return`${e}, ${n}`}function fe(s,i,t){let e=Math.round((new Date(i).getTime()-new Date(s).getTime())/6e4);if(e<=0)return"";let n=new Intl.RelativeTimeFormat(t,{numeric:"always"});return e>=2880?n.format(Math.floor(e/1440),"day"):e>=90?n.format(Math.round(e/60),"hour"):n.format(e,"minute")}var es=["","\u05D0","\u05D1","\u05D2","\u05D3","\u05D4","\u05D5","\u05D6","\u05D7","\u05D8"],is=["","\u05D9","\u05DB","\u05DC"];function ss(s){if(s<1||s>30)return String(s);let i;return s===15?i="\u05D8\u05D5":s===16?i="\u05D8\u05D6":i=is[Math.floor(s/10)]+es[s%10],i.length===1?`${i}\u05F3`:`${i.slice(0,-1)}\u05F4${i.slice(-1)}`}function $i(s,i,t="en",e=!1){let n=new Date(new Date(s).getTime()+(e?864e5:0)),r=t.split("-")[0],o=new Intl.DateTimeFormat(`${r}-u-ca-hebrew`,{timeZone:i,day:"numeric",month:"long"});return r!=="he"?o.format(n):o.formatToParts(n).map(d=>d.type==="day"?ss(Number(d.value)):d.value).join("")}var Ht=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"];function ns(s){let i=x(s.from),t=x(s.to);return{start:i,end:t,full:i===0&&t===1440}}function _i(s,i,t,e=100){let n=tt(s,t)*Math.PI/180;return{x:e+i*Math.sin(n),y:e-i*Math.cos(n)}}var L=class extends S{constructor(){super(...arguments);this.windows=[];this.display=T;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.activeWindow=null;this.locked=""}static{this.styles=w`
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
  `}ticks(){let t=[];for(let e=0;e<24;e+=3){let n=_i(e*60,62,this.display);t.push(_`<text class="tick" x=${n.x} y=${n.y}>${String(e).padStart(2,"0")}</text>`)}return t}windowArc(t,e){let n;try{n=ns(t)}catch{return p}let r=Ht[e%Ht.length],o=e%2?"7 2":"none",d=t.id===this.activeWindow?"active":"",c=`${t.from}\u2013${t.to} ${z(t.settings)}`,u=(n.end-n.start+1440)%1440||1440,m=(n.start+u/2)%1440,f=_i(m,78,this.display),k=z(t.settings),P=n.full?_`<circle class="win ${d}" cx="100" cy="100" r="78" stroke=${r}
          stroke-dasharray=${o}><title>${c}</title></circle>`:_`<path class="win ${d}" d=${H(n.start,n.end,78,this.display)}
          stroke=${r} stroke-dasharray=${o}><title>${c}</title></path>`,G=u>=120&&k?_`<text class="win-label" x=${f.x} y=${f.y}>${k}</text>`:p;return _`${P}${G}`}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:_`
      <path class="arc evening" d=${H(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${H(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let t=tt(this.nowMinute,this.display);return _`<g transform="rotate(${t} 100 100)">
      <line class="hand" x1="100" y1="10" x2="100" y2="44"></line>
      <circle class="hand-dot" cx="100" cy="10" r="2.6"></circle>
      <title>${Y(this.nowMinute)}</title></g>`}render(){let t=this.label.length>14?`${this.label.slice(0,13)}\u2026`:this.label;return l`<svg
      viewBox="0 0 200 200"
      role="img"
      aria-label=${`${this.label}: ${this.windows.map(e=>`${e.from}\u2013${e.to} ${z(e.settings)}`).join(", ")}`}
      class=${this.locked?"locked":""}
    >
      ${this.shabbatArcs()}
      <circle class="track" cx="100" cy="100" r="78"></circle>
      ${this.windows.map((e,n)=>this.windowArc(e,n))} ${this.ticks()}
      ${this.hand()}
      <text class="name ${this.label.length>14?"small":""}" x="100" y="97">
        <title>${this.label}</title>${t}
      </text>
      <text class="sub" x="100" y="108">${this.subLabel}</text>
      ${this.locked?_`<text class="sub" x="100" y="119">🔒 ${this.locked}</text>`:p}
    </svg>`}};h([v({attribute:!1})],L.prototype,"windows",2),h([v({attribute:!1})],L.prototype,"display",2),h([v({type:Number})],L.prototype,"nowMinute",2),h([v({type:Number})],L.prototype,"entryMinute",2),h([v({type:Number})],L.prototype,"exitMinute",2),h([v()],L.prototype,"label",2),h([v()],L.prototype,"subLabel",2),h([v()],L.prototype,"activeWindow",2),h([v()],L.prototype,"locked",2);y("shabbat-window-ring",L);var U=class extends E{constructor(){super(...arguments);this.kiosk=!1;this.arranging=!1;this.describe=t=>{let e=Object.keys(t);return e.length===1&&e[0]==="on"?a(t.on?"field.on.true":"field.on.false"):e.length===1&&e[0]==="activate"?a("field.activate.true"):z(t)}}static{this.styles=[E.baseStyles,w`
      .page {
        padding: 12px;
        max-width: 1600px;
        margin: 0 auto;
      }
      .status {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 20px;
        align-items: center;
        margin-bottom: 12px;
      }
      .status h1 {
        font-size: 1.3em;
        margin: 0;
      }
      .layout {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 900px) {
        .layout {
          grid-template-columns: 1fr 300px;
        }
      }
      .grid {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
        align-content: start;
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
      .skipped {
        opacity: 0.6;
      }
      .zone h3 {
        margin: 4px 0;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      details {
        margin-top: 6px;
      }
      .toggle {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
      }
      .side {
        display: flex;
        flex-direction: column;
        gap: 12px;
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
      .devices {
        grid-column: 1 / -1;
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      }
      .times {
        margin-bottom: 12px;
      }
      .times-title {
        font-size: 1.15em;
        font-weight: 600;
        margin-bottom: 6px;
      }
      .times-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 32px;
      }
      .time {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .time strong {
        font-size: 1.25em;
      }
      .foot {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 16px;
        align-items: flex-start;
        justify-content: space-between;
        margin-top: 6px;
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
      .dry {
        background: var(--warning-color, #f4b400);
        color: #000;
        padding: 2px 10px;
        border-radius: 10px;
      }
    `]}openEditor(t,e){this.can("admin")&&Be(je(t,e))}onDouble(t,e,n){Ve(t.target)||this.openEditor(e,n)}editButton(t,e){return this.can("admin")?l`<button class="edit" title=${a("view.edit")} aria-label=${a("view.edit")}
          @click=${()=>this.openEditor(t,e)}>✎</button>`:p}saveOrder(t){return this.run(()=>this.api.call("order/set",{order:t}))}saveHidden(t){return this.run(()=>this.api.call("visibility/set",{hidden:t}))}arrangeBar(t){let e=this.snapshot,n=this.dir==="rtl",r=!e.hidden.includes(t);return l`<div class="arrange">
      <button class="move" title=${a("view.move_earlier")} aria-label=${a("view.move_earlier")}
        ?disabled=${e.order[0]===t}
        @click=${()=>this.saveOrder(it(e.order,t,-1))}>${n?"\u2192":"\u2190"}</button>
      <button class="move" title=${a("view.move_later")} aria-label=${a("view.move_later")}
        ?disabled=${e.order.at(-1)===t}
        @click=${()=>this.saveOrder(it(e.order,t,1))}>${n?"\u2190":"\u2192"}</button>
      ${b({value:r,onChange:o=>this.saveHidden(Dt(e.hidden,t,!o)),trueText:a("order.shown"),falseText:a("order.hidden")})}
    </div>`}clocks(){let t=this.snapshot,e=new Map(t.zones.map(r=>[`zone:${r.id}`,r])),n=new Map(t.devices.map(r=>[`device:${r.id}`,r]));return gi(t.order,t.hidden,this.arranging).flatMap(r=>{let o=e.get(r),d=n.get(r),c=o?this.zoneCard(o):d?this.deviceCard(d):null;if(!c)return[];let u=t.hidden.includes(r)?"dim":"";return[l`<div class="slot ${u}" data-key=${r}>
        ${this.arranging?this.arrangeBar(r):p}${c}
      </div>`]})}zoneItems(t,e){return t.mode==="always_on"?[]:vi(t.on_ranges,e)}deviceItems(t){return t.mode==="schedule"?yi(t.windows,this.describe,t.window_now,Ht):[]}deviceNote(t){return t.mode==="always"?`${a("device.mode.always")}: ${this.describe(t.settings)}`:t.mode==="entry_only"?a("device.mode.entry_only"):t.windows.length===0?a("view.no_windows"):""}scheduleList(t,e){return t.length===0&&!e?l`<ul class="schedule"><li class="muted">${a("settings.always_off")}</li></ul>`:l`<ul class="schedule" aria-label=${a("view.schedule")}>
      ${e?l`<li class="muted">${e}</li>`:p}
      ${t.map(n=>l`<li class=${n.current?"current":""}>
          <span class="dot" style=${n.color?`background:${n.color}`:""}></span>
          <bdi class="range">${n.from}–${n.to}</bdi>
          <span class="what"><bdi>${n.text}</bdi></span>
        </li>`)}
    </ul>`}lightsText(t){return a("view.counts",{rooms:t.rooms.length,lights:t.lights.length})}zoneLock(t){let e=this.snapshot.status;return t.enabled?t.skipped?a("view.skipped"):e.plan==="away"?a("view.away_locked"):t.mode==="always_on"?a("view.always_on"):"":a("view.disabled")}zoneBadge(t){return t.enabled?t.skipped?a("view.skipped"):t.mode==="always_on"?a("view.always_on"):a("view.by_dial"):a("view.disabled")}started(){let t=this.snapshot?.cycle;return!!t&&new Date(this.snapshot.now).getTime()>=new Date(t.entry_at).getTime()}skip(t,e,n){return this.run(()=>this.api.call("skip",{kind:t,item_id:e,skipped:n}))}zoneCard(t){let e=this.snapshot,n=e.cycle,r=M(new Date(e.now),this.zone),o=this.zoneLock(t),d=t.mode==="always_on"?R([{from:"00:00",to:"24:00"}]):R(t.on_ranges),c=t.lights.map(u=>this.hass.states[u]?.attributes?.friendly_name??u);return l`<div
      class="card zone ${t.skipped?"skipped":""}"
      title=${this.can("admin")?a("view.edit_hint"):""}
      @dblclick=${u=>this.onDouble(u,"zone",t.id)}
    >
      <h3>
        ${t.name}<span class="badge">${this.zoneBadge(t)}</span>${this.editButton("zone",t.id)}
        ${t.on_now&&!o?l`<span class="badge">💡 ${a("view.on_now")}</span>`:p}
      </h3>
      <shabbat-dial
        .pins=${d}
        .display=${e.display}
        .nowMinute=${r}
        .entryMinute=${n?M(new Date(n.entry_at),this.zone):null}
        .exitMinute=${n?M(new Date(n.exit_at),this.zone):null}
        .label=${t.name}
        .subLabel=${this.lightsText(t)}
        .locked=${o}
      ></shabbat-dial>
      ${t.skipped?l`<div class="muted">
            ${t.skip_behavior_now==="off"?a("view.skip_off"):a("view.skip_none")}
          </div>`:p}
      <div class="foot">
        ${b({label:a("view.active_this_shabbat"),value:!t.skipped,onChange:u=>this.skip("zone",t.id,!u),trueText:a("toggle.active"),falseText:a("toggle.skipped"),disabled:!this.can("member")||this.started()})}
        ${this.scheduleList(this.zoneItems(t,r),t.mode==="always_on"?a("view.always_on"):"")}
      </div>
      <details>
        <summary>${this.lightsText(t)}</summary>
        <div class="muted">${[...t.rooms,...c].join(", ")||"-"}</div>
      </details>
    </div>`}deviceLock(t){return t.enabled?t.skipped?a("view.skipped"):this.snapshot.status.plan==="away"&&t.away_action!=="none"?a("view.away_locked"):t.mode==="always"?a("device.mode.always"):t.mode==="entry_only"?a("device.mode.entry_only"):"":a("view.disabled")}deviceClock(t){let e=this.snapshot,n=e.cycle,r={display:e.display,nowMinute:M(new Date(e.now),this.zone),entryMinute:n?M(new Date(n.entry_at),this.zone):null,exitMinute:n?M(new Date(n.exit_at),this.zone):null},o=this.deviceLock(t),d=a("view.windows_count",{count:t.windows.length});if(Q(t.entity_id)==="onoff"&&t.mode==="schedule"&&!t.cycle){let u=t.windows.filter(m=>m.settings.on!==!1).map(m=>({from:m.from,to:m.to}));return l`<shabbat-dial
        .pins=${R(u)}
        .display=${r.display}
        .nowMinute=${r.nowMinute}
        .entryMinute=${r.entryMinute}
        .exitMinute=${r.exitMinute}
        .label=${t.name}
        .subLabel=${d}
        .locked=${o}
      ></shabbat-dial>`}let c=t.mode==="always"?[{id:"always",from:"00:00",to:"24:00",settings:t.settings}]:t.mode==="schedule"?t.windows:[];return l`<shabbat-window-ring
      .windows=${c}
      .display=${r.display}
      .nowMinute=${r.nowMinute}
      .entryMinute=${r.entryMinute}
      .exitMinute=${r.exitMinute}
      .activeWindow=${t.window_now}
      .label=${t.name}
      .subLabel=${t.mode==="schedule"?d:""}
      .locked=${o}
    ></shabbat-window-ring>`}deviceCard(t){let e=t.entity_id?this.hass.states[t.entity_id]?.state:void 0;return l`<div
      class="card zone ${t.skipped?"skipped":""}"
      title=${this.can("admin")?a("view.edit_hint"):""}
      @dblclick=${n=>this.onDouble(n,"device",t.id)}
    >
      <h3>
        ${t.name}
        <span class="badge">${t.skipped?a("view.skipped"):e??"-"}</span>
        ${this.editButton("device",t.id)}
      </h3>
      ${this.deviceClock(t)}
      ${t.cycle?Pt(t.cycle_status):p}
      ${t.skipped?l`<div class="muted">
            ${t.skip_behavior_now==="off"?a("view.skip_off_device"):a("view.skip_none")}
          </div>`:p}
      <div class="foot">
        ${b({label:a("view.active_this_shabbat"),value:!t.skipped,onChange:n=>this.skip("device",t.id,!n),trueText:a("toggle.active"),falseText:a("toggle.skipped"),disabled:!this.can("member")||this.started()||!t.enabled})}
        ${this.scheduleList(this.deviceItems(t),this.deviceNote(t))}
      </div>
    </div>`}statusBar(){let t=this.snapshot,e=n=>this.run(()=>this.api.call("set_plan",{plan:n}));return l`<div class="status">
      ${this.renderMenuButton()}
      <h1>🕯️ ${a("view.title")}</h1>
      <span class="badge">${a(`phase.${t.status.phase}`)}</span>
      <span>${a("view.decision")}: <strong>${a(`plan.${t.status.plan}`)}</strong></span>
      <span class="muted">
        ${t.phones.map(n=>`${n.name}: ${a(`presence.${n.presence??"unknown"}`)}`).join(" \xB7 ")}
      </span>
      ${t.status.dry_run?l`<span class="dry">${a("view.dry_run")}</span>`:p}
      ${this.can("admin")?l`<button class=${this.arranging?"primary":""} @click=${()=>this.arranging=!this.arranging}>
            ↕ ${this.arranging?a("view.done_arranging"):a("view.arrange")}
            ${!this.arranging&&t.hidden.length?`(${a("view.hidden_count",{count:t.hidden.length})})`:""}
          </button>`:p}
      ${this.renderLanguagePicker()}
      ${this.can("member")?l`<span>
            <button ?disabled=${this.started()} @click=${()=>e("home")}>
              ${a("plan.home")}
            </button>
            <button ?disabled=${this.started()} @click=${()=>e("away")}>
              ${a("plan.away")}
            </button>
          </span>`:p}
    </div>`}timesCard(){let t=this.snapshot,e=t.cycle?.entry_at??t.next_entry,n=t.cycle?.exit_at??t.next_exit;if(!e||!n)return p;let{holiday:r,parasha:o}=t.calendar,d=r||(o?`${a("view.shabbat")} \xB7 ${o}`:a("view.shabbat")),c=new Date(t.now).getTime()>=new Date(e).getTime(),u=(m,f,k,P=!1)=>l`<div class="time">
      <span class="muted">${m}</span>
      <strong>${bi(f,this.zone,this.uiLanguage)}</strong>
      <span>${$i(f,this.zone,this.uiLanguage,P)}</span>
      ${k?l`<span class="muted">${k}</span>`:p}
    </div>`;return l`<div class="card times" aria-label=${d}>
      <div class="times-title">🕯️ ${d}</div>
      <div class="times-row">
        ${u(a("view.candles"),e,c?"":fe(t.now,e,this.uiLanguage))}
        ${u(a("view.havdalah"),n,c?fe(t.now,n,this.uiLanguage):"",!0)}
      </div>
    </div>`}addItem(t){t.preventDefault();let e=t.currentTarget.querySelector("input[name=item]");e&&e.value.trim()&&this.run(()=>this.api.call("todo/add",{summary:e.value})).then(n=>{n&&(e.value="")})}checklist(){let t=this.snapshot;return l`<div class="card">
      <strong>${a("view.checklist")}</strong>
      <ul>
        ${t.checklist.map(e=>l`<li class=${e.done?"done":""}>
            <label>
              <input
                type="checkbox"
                .checked=${e.done}
                ?disabled=${!this.can("member")}
                @change=${n=>this.run(()=>this.api.call("todo/update",{uid:e.uid,done:n.target.checked}))}
              />
              <span>${e.summary}</span>
            </label>
          </li>`)}
      </ul>
      ${this.can("member")?l`<form @submit=${e=>this.addItem(e)}>
            <input name="item" placeholder=${a("view.add_item")} />
          </form>`:p}
    </div>`}render(){if(!this.ready)return p;if(!this.snapshot)return this.error?l`<div class="error">${this.error}</div>`:p;if(this.snapshot.role==="none")return l`<div class="page">${this.noAccess()}</div>`;let t=this.snapshot;return l`<div class="page">
      ${this.error?l`<div class="error">${this.error}</div>`:p}
      ${this.kiosk?p:this.statusBar()} ${this.timesCard()}
      <div class="layout">
        <div class="grid">
          ${this.clocks()}
          ${t.order.length===0?l`<div class="card muted">${a("view.no_zones")}</div>`:p}
        </div>
        ${this.kiosk?p:l`<div class="side">${this.checklist()}</div>`}
      </div>
    </div>`}};h([v({type:Boolean})],U.prototype,"kiosk",2),h([g()],U.prototype,"arranging",2);y("shabbat-clock-view",U);var wi=w`
  :host {
    display: block;
    box-sizing: border-box;
    min-height: 100%;
    background: var(--primary-background-color, #fafafa);
  }
`,ve=class extends U{static{this.styles=[...U.styles,wi]}},ye=class extends F{static{this.styles=[...F.styles,wi]}},be=class extends U{constructor(){super(...arguments);this.cardConfig={}}setConfig(t){this.cardConfig=t??{},this.kiosk=!!this.cardConfig.kiosk}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}};y("shabbat-clock-view-panel",ve);y("shabbat-clock-settings-panel",ye);y("shabbat-clock-view-card",be);var $e=window;$e.customCards=$e.customCards??[];$e.customCards.push({type:"shabbat-clock-view-card",name:"Shabbat Clock",description:"All the Shabbat clocks at once",preview:!1});
