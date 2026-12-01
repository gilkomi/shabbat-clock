var We=Object.defineProperty;var Ze=Object.getOwnPropertyDescriptor;var u=(n,i,t,e)=>{for(var s=e>1?void 0:e?Ze(i,t):i,r=n.length-1,o;r>=0;r--)(o=n[r])&&(s=(e?o(i,t,s):o(s))||s);return e&&s&&We(i,t,s),s};var mt=globalThis,ft=mt.ShadowRoot&&(mt.ShadyCSS===void 0||mt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Lt=Symbol(),ne=new WeakMap,tt=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==Lt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(ft&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=ne.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&ne.set(t,i))}return i}toString(){return this.cssText}},vt=n=>new tt(typeof n=="string"?n:n+"",void 0,Lt),w=(n,...i)=>{let t=n.length===1?n[0]:i.reduce((e,s,r)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[r+1],n[0]);return new tt(t,n,Lt)},ae=(n,i)=>{if(ft)n.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),s=mt.litNonce;s!==void 0&&e.setAttribute("nonce",s),e.textContent=t.cssText,n.appendChild(e)}},Dt=ft?n=>n:n=>n instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return vt(t)})(n):n;var{is:Ge,defineProperty:Je,getOwnPropertyDescriptor:Xe,getOwnPropertyNames:Qe,getOwnPropertySymbols:ti,getPrototypeOf:ei}=Object,$t=globalThis,re=$t.trustedTypes,ii=re?re.emptyScript:"",si=$t.reactiveElementPolyfillSupport,et=(n,i)=>n,it={toAttribute(n,i){switch(i){case Boolean:n=n?ii:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,i){let t=n;switch(i){case Boolean:t=n!==null;break;case Number:t=n===null?null:Number(n);break;case Object:case Array:try{t=JSON.parse(n)}catch{t=null}}return t}},bt=(n,i)=>!Ge(n,i),oe={attribute:!0,type:String,converter:it,reflect:!1,useDefault:!1,hasChanged:bt};Symbol.metadata??=Symbol("metadata"),$t.litPropertyMetadata??=new WeakMap;var I=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=oe){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),s=this.getPropertyDescriptor(i,e,t);s!==void 0&&Je(this.prototype,i,s)}}static getPropertyDescriptor(i,t,e){let{get:s,set:r}=Xe(this.prototype,i)??{get(){return this[t]},set(o){this[t]=o}};return{get:s,set(o){let c=s?.call(this);r?.call(this,o),this.requestUpdate(i,c,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??oe}static _$Ei(){if(this.hasOwnProperty(et("elementProperties")))return;let i=ei(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(et("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(et("properties"))){let t=this.properties,e=[...Qe(t),...ti(t)];for(let s of e)this.createProperty(s,t[s])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let s=this._$Eu(t,e);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let s of e)t.unshift(Dt(s))}else i!==void 0&&t.push(Dt(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ae(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,e);if(s!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:it).toAttribute(t,e.type);this._$Em=i,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(i,t){let e=this.constructor,s=e._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let r=e.getPropertyOptions(s),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:it;this._$Em=s;let c=o.fromAttribute(t,r.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(i,t,e,s=!1,r){if(i!==void 0){let o=this.constructor;if(s===!1&&(r=this[i]),e??=o.getPropertyOptions(i),!((e.hasChanged??bt)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:s,wrapped:r},o){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??t??this[i]),r!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[s,r]of e){let{wrapped:o}=r,c=this[s];o!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,r,c)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};I.elementStyles=[],I.shadowRootOptions={mode:"open"},I[et("elementProperties")]=new Map,I[et("finalized")]=new Map,si?.({ReactiveElement:I}),($t.reactiveElementVersions??=[]).push("2.1.2");var Nt=globalThis,le=n=>n,yt=Nt.trustedTypes,de=yt?yt.createPolicy("lit-html",{createHTML:n=>n}):void 0,me="$lit$",z=`lit$${Math.random().toFixed(9).slice(2)}$`,fe="?"+z,ni=`<${fe}>`,V=document,nt=()=>V.createComment(""),at=n=>n===null||typeof n!="object"&&typeof n!="function",zt=Array.isArray,ai=n=>zt(n)||typeof n?.[Symbol.iterator]=="function",Pt=`[ 	
\f\r]`,st=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ce=/-->/g,pe=/>/g,F=RegExp(`>|${Pt}(?:([^\\s"'>=/]+)(${Pt}*=${Pt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),he=/'/g,ue=/"/g,ve=/^(?:script|style|textarea|title)$/i,Ut=n=>(i,...t)=>({_$litType$:n,strings:i,values:t}),l=Ut(1),_=Ut(2),Mi=Ut(3),K=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),ge=new WeakMap,q=V.createTreeWalker(V,129);function $e(n,i){if(!zt(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return de!==void 0?de.createHTML(i):i}var ri=(n,i)=>{let t=n.length-1,e=[],s,r=i===2?"<svg>":i===3?"<math>":"",o=st;for(let c=0;c<t;c++){let d=n[c],h,g,v=-1,x=0;for(;x<d.length&&(o.lastIndex=x,g=o.exec(d),g!==null);)x=o.lastIndex,o===st?g[1]==="!--"?o=ce:g[1]!==void 0?o=pe:g[2]!==void 0?(ve.test(g[2])&&(s=RegExp("</"+g[2],"g")),o=F):g[3]!==void 0&&(o=F):o===F?g[0]===">"?(o=s??st,v=-1):g[1]===void 0?v=-2:(v=o.lastIndex-g[2].length,h=g[1],o=g[3]===void 0?F:g[3]==='"'?ue:he):o===ue||o===he?o=F:o===ce||o===pe?o=st:(o=F,s=void 0);let L=o===F&&n[c+1].startsWith("/>")?" ":"";r+=o===st?d+ni:v>=0?(e.push(h),d.slice(0,v)+me+d.slice(v)+z+L):d+z+(v===-2?c:L)}return[$e(n,r+(n[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},rt=class n{constructor({strings:i,_$litType$:t},e){let s;this.parts=[];let r=0,o=0,c=i.length-1,d=this.parts,[h,g]=ri(i,t);if(this.el=n.createElement(h,e),q.currentNode=this.el.content,t===2||t===3){let v=this.el.content.firstChild;v.replaceWith(...v.childNodes)}for(;(s=q.nextNode())!==null&&d.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let v of s.getAttributeNames())if(v.endsWith(me)){let x=g[o++],L=s.getAttribute(v).split(z),Z=/([.?@])?(.*)/.exec(x);d.push({type:1,index:r,name:Z[2],strings:L,ctor:Z[1]==="."?Ct:Z[1]==="?"?Ot:Z[1]==="@"?It:J}),s.removeAttribute(v)}else v.startsWith(z)&&(d.push({type:6,index:r}),s.removeAttribute(v));if(ve.test(s.tagName)){let v=s.textContent.split(z),x=v.length-1;if(x>0){s.textContent=yt?yt.emptyScript:"";for(let L=0;L<x;L++)s.append(v[L],nt()),q.nextNode(),d.push({type:2,index:++r});s.append(v[x],nt())}}}else if(s.nodeType===8)if(s.data===fe)d.push({type:2,index:r});else{let v=-1;for(;(v=s.data.indexOf(z,v+1))!==-1;)d.push({type:7,index:r}),v+=z.length-1}r++}}static createElement(i,t){let e=V.createElement("template");return e.innerHTML=i,e}};function G(n,i,t=n,e){if(i===K)return i;let s=e!==void 0?t._$Co?.[e]:t._$Cl,r=at(i)?void 0:i._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(n),s._$AT(n,t,e)),e!==void 0?(t._$Co??=[])[e]=s:t._$Cl=s),s!==void 0&&(i=G(n,s._$AS(n,i.values),s,e)),i}var Rt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,s=(i?.creationScope??V).importNode(t,!0);q.currentNode=s;let r=q.nextNode(),o=0,c=0,d=e[0];for(;d!==void 0;){if(o===d.index){let h;d.type===2?h=new ot(r,r.nextSibling,this,i):d.type===1?h=new d.ctor(r,d.name,d.strings,this,i):d.type===6&&(h=new Ht(r,this,i)),this._$AV.push(h),d=e[++c]}o!==d?.index&&(r=q.nextNode(),o++)}return q.currentNode=V,s}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},ot=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=G(this,i,t),at(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==K&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):ai(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&at(this._$AH)?this._$AA.nextSibling.data=i:this.T(V.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,s=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=rt.createElement($e(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===s)this._$AH.p(t);else{let r=new Rt(s,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(i){let t=ge.get(i.strings);return t===void 0&&ge.set(i.strings,t=new rt(i)),t}k(i){zt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,s=0;for(let r of i)s===t.length?t.push(e=new n(this.O(nt()),this.O(nt()),this,this.options)):e=t[s],e._$AI(r),s++;s<t.length&&(this._$AR(e&&e._$AB.nextSibling,s),t.length=s)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=le(i).nextSibling;le(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,s,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=t,this._$AM=s,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(i,t=this,e,s){let r=this.strings,o=!1;if(r===void 0)i=G(this,i,t,0),o=!at(i)||i!==this._$AH&&i!==K,o&&(this._$AH=i);else{let c=i,d,h;for(i=r[0],d=0;d<r.length-1;d++)h=G(this,c[e+d],t,d),h===K&&(h=this._$AH[d]),o||=!at(h)||h!==this._$AH[d],h===p?i=p:i!==p&&(i+=(h??"")+r[d+1]),this._$AH[d]=h}o&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},Ct=class extends J{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},Ot=class extends J{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},It=class extends J{constructor(i,t,e,s,r){super(i,t,e,s,r),this.type=5}_$AI(i,t=this){if((i=G(this,i,t,0)??p)===K)return;let e=this._$AH,s=i===p&&e!==p||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,r=i!==p&&(e===p||s);s&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},Ht=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){G(this,i)}};var oi=Nt.litHtmlPolyfillSupport;oi?.(rt,ot),(Nt.litHtmlVersions??=[]).push("3.3.3");var be=(n,i,t)=>{let e=t?.renderBefore??i,s=e._$litPart$;if(s===void 0){let r=t?.renderBefore??null;e._$litPart$=s=new ot(i.insertBefore(nt(),r),r,void 0,t??{})}return s._$AI(n),s};var jt=globalThis,k=class extends I{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=be(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return K}};k._$litElement$=!0,k.finalized=!0,jt.litElementHydrateSupport?.({LitElement:k});var li=jt.litElementPolyfillSupport;li?.({LitElement:k});(jt.litElementVersions??=[]).push("4.2.2");function $(n,i){customElements.get(n)||customElements.define(n,i)}var di={attribute:!0,type:String,converter:it,reflect:!1,hasChanged:bt},ci=(n=di,i,t)=>{let{kind:e,metadata:s}=t,r=globalThis.litPropertyMetadata.get(s);if(r===void 0&&globalThis.litPropertyMetadata.set(s,r=new Map),e==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(t.name,n),e==="accessor"){let{name:o}=t;return{set(c){let d=i.get.call(this);i.set.call(this,c),this.requestUpdate(o,d,n,!0,c)},init(c){return c!==void 0&&this.C(o,void 0,n,c),c}}}if(e==="setter"){let{name:o}=t;return function(c){let d=this[o];i.call(this,c),this.requestUpdate(o,d,n,!0,c)}}throw Error("Unsupported decorator location: "+e)};function m(n){return(i,t)=>typeof t=="object"?ci(n,i,t):((e,s,r)=>{let o=s.hasOwnProperty(r);return s.constructor.createProperty(r,e),o?Object.getOwnPropertyDescriptor(s,r):void 0})(n,i,t)}function f(n){return m({...n,state:!0,attribute:!1})}var wt=class{constructor(i){this.hass=i}call(i,t={}){return this.hass.connection.sendMessagePromise({type:`shabbat_clock/${i}`,...t})}subscribe(i){return this.hass.connection.subscribeMessage(i,{type:"shabbat_clock/subscribe"})}};function lt(n){return n&&typeof n=="object"&&"message"in n?String(n.message):String(n)}var xt=new Map,_e={},we={},ye="";function pi(n){return new URL(`./translations/${n}.json`,import.meta.url).toString()}async function Bt(n){if(xt.has(n))return xt.get(n);try{let i=await fetch(pi(n)),t=i.ok?await i.json():{};return xt.set(n,t),t}catch{return xt.set(n,{}),{}}}var hi=new Set(["he","ar","fa","ur"]);function Ft(n){return hi.has(n.split("-")[0])?"rtl":"ltr"}async function qt(n){if(n===ye)return;ye=n,we=await Bt("en");let i=n.split("-")[0],t=n!=="en"?await Bt(n):{};_e={...i!==n&&i!=="en"?await Bt(i):{},...t}}function a(n,i={}){return(_e[n]??we[n]??n).replace(/\{(\w+)\}/g,(e,s)=>String(i[s]??`{${s}}`))}function b(n){let{label:i,value:t,onChange:e,trueText:s,falseText:r,disabled:o}=n;return l`<span class="tog">
    ${i?l`<span class="tog-label">${i}</span>`:""}
    <span class="seg" role="radiogroup" aria-label=${i??s}>
      <button
        type="button"
        role="radio"
        aria-checked=${t}
        class=${t?"chosen":""}
        ?disabled=${o}
        @click=${()=>e(!0)}
      >
        ${s}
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
  </span>`}var xe=`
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
`;var E=class extends k{constructor(){super(...arguments);this.narrow=!1;this.snapshot=null;this.error="";this.ready=!1;this.unsubscribe=null;this.subscribing=!1;this.appliedLanguage=""}static{this.baseStyles=w`
    :host {
      display: block;
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    ${vt(xe)}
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
  `}get language(){return this.hass?.locale?.language??this.hass?.language??"en"}get uiLanguage(){return this.snapshot?.ui_language||this.language}get zone(){return this.snapshot?.time_zone??this.hass?.config?.time_zone??"UTC"}can(t){let e={none:0,viewer:1,member:2,admin:3};return e[this.snapshot?.role??"none"]>=e[t]}async run(t){try{return await t(),this.error="",!0}catch(e){return this.error=lt(e),!1}}willUpdate(t){t.has("hass")&&this.hass&&!this.api&&(this.api=new wt(this.hass),this.start())}async applyLanguage(t){let e=t?.ui_language||this.language;e!==this.appliedLanguage&&(this.appliedLanguage=e,await qt(e),this.dir=Ft(e),this.requestUpdate())}async start(){this.appliedLanguage=this.language,await qt(this.language),this.dir=Ft(this.language),this.ready=!0,await this.connect()}async connect(){if(!(this.subscribing||this.unsubscribe)){this.subscribing=!0;try{this.unsubscribe=await this.api.subscribe(t=>{if(t?.reauth){this.unsubscribe?.(),this.unsubscribe=null,this.connect();return}this.snapshot=t,this.applyLanguage(t)})}catch(t){this.error=lt(t)}finally{this.subscribing=!1}}}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe?.(),this.unsubscribe=null}connectedCallback(){super.connectedCallback(),this.api&&this.connect()}renderLanguagePicker(){let t=this.snapshot;if(!t||t.role==="none")return p;let e=r=>{try{return new Intl.DisplayNames([r],{type:"language"}).of(r)??r}catch{return r}},s=t.ui_language??"auto";return l`<label class="lang">
      <span class="muted">${a("page.language")}</span>
      <select
        .value=${s}
        @change=${r=>this.run(()=>this.api.call("me/set_language",{language:r.target.value}))}
      >
        <option value="auto" ?selected=${s==="auto"}>${a("lang.auto")}</option>
        ${t.available_languages.map(r=>l`<option value=${r} ?selected=${s===r}>${e(r)}</option>`)}
      </select>
    </label>`}renderMenuButton(){return this.narrow?l`<button
      class="menu"
      aria-label=${a("page.menu")}
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))}
    >
      ☰
    </button>`:p}noAccess(){return a("page.no_access")}};u([m({attribute:!1})],E.prototype,"hass",2),u([m({type:Boolean})],E.prototype,"narrow",2),u([f()],E.prototype,"snapshot",2),u([f()],E.prototype,"error",2),u([f()],E.prototype,"ready",2);var ui="/shabbat-clock-settings";function ke(n,i){return`${ui}?edit=${n}:${encodeURIComponent(i)}`}function Se(n){let i=new URLSearchParams(n).get("edit");if(!i)return null;let t=i.indexOf(":"),e=i.slice(0,t),s=i.slice(t+1);return e!=="zone"&&e!=="device"||!s?null:{kind:e,id:s}}function Ee(n){history.pushState(null,"",n),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function Ae(n){return!!n?.closest?.("input, button, select, textarea, summary, a, label")}var gi={switch:"onoff",input_boolean:"onoff",fan:"fan",climate:"climate",cover:"cover",media_player:"media",scene:"activation",script:"activation"};function dt(n){return n?gi[n.split(".")[0]]??null:null}var O=n=>Array.isArray(n)?n.map(String):void 0;function Te(n,i={}){switch(n){case"onoff":return[{key:"on",type:"bool"}];case"fan":return[{key:"on",type:"bool"},{key:"percentage",type:"number",min:0,max:100,step:1},...O(i.preset_modes)?[{key:"preset_mode",type:"select",options:O(i.preset_modes)}]:[]];case"climate":{let t=[{key:"hvac_mode",type:"select",options:O(i.hvac_modes)??["off","cool","heat"]}],e=i.target_temp_low!==void 0&&i.target_temp_high!==void 0,s={type:"number",min:i.min_temp,max:i.max_temp,step:i.target_temp_step??.5};return e?t.push({key:"target_temp_low",...s},{key:"target_temp_high",...s}):t.push({key:"temperature",...s}),O(i.fan_modes)&&t.push({key:"fan_mode",type:"select",options:O(i.fan_modes)}),O(i.preset_modes)&&t.push({key:"preset_mode",type:"select",options:O(i.preset_modes)}),O(i.swing_modes)&&t.push({key:"swing_mode",type:"select",options:O(i.swing_modes)}),t}case"cover":return[{key:"state",type:"select",options:["open","closed"]},{key:"position",type:"number",min:0,max:100,step:1},{key:"tilt_position",type:"number",min:0,max:100,step:1}];case"media":return[{key:"on",type:"bool"}];case"activation":return[{key:"activate",type:"bool"}]}}function Vt(n,i={}){switch(n){case"onoff":case"fan":return{on:!0};case"media":return{on:!1};case"activation":return{activate:!0};case"cover":return{state:"closed"};case"climate":return{hvac_mode:(O(i.hvac_modes)??[]).find(e=>e!=="off")??"cool",temperature:i.min_temp&&i.max_temp?Math.round((i.min_temp+i.max_temp)/2):24}}}function Me(n,i){let t={};for(let[e,s]of Object.entries(i))s===""||s===void 0||s===null||Number.isNaN(s)||(t[e]=s);return n==="cover"&&"state"in t&&"position"in t&&delete t.state,n==="climate"&&"temperature"in t&&("target_temp_low"in t||"target_temp_high"in t)&&delete t.temperature,t}function U(n){let i=[];return n.hvac_mode&&i.push(String(n.hvac_mode)),n.temperature!==void 0&&i.push(`${n.temperature}\xB0`),n.target_temp_low!==void 0&&i.push(`${n.target_temp_low}\u2013${n.target_temp_high}\xB0`),n.fan_mode&&i.push(String(n.fan_mode)),n.percentage!==void 0&&i.push(`${n.percentage}%`),n.position!==void 0&&i.push(`${n.position}%`),n.state&&i.push(String(n.state)),n.on!==void 0&&i.length===0&&i.push(n.on?"on":"off"),n.activate&&i.push("\u25B6"),i.join(" ")}var Le=["none","motion","heating","water","access"];var A={zero:"top",direction:"cw",grid_minutes:15};function S(n){let i=/^(\d{1,2}):(\d{2})$/.exec(n);if(!i)throw new Error(`Invalid time ${n}`);let t=Number(i[1]),e=Number(i[2]);if(e>59||t>24||t===24&&e!==0)throw new Error(`Invalid time ${n}`);return t*60+e}function Y(n){let i=(n%1440+1440)%1440,t=Math.floor(i/60),e=i%60;return`${String(t).padStart(2,"0")}:${String(e).padStart(2,"0")}`}var De=n=>Math.floor((n+15/2)/15);function R(n){let i=new Array(96).fill(!1);for(let t of n){let e=S(t.from),s=S(t.to);if(e===0&&s===1440)return new Array(96).fill(!0);let r=De(e)%96,o=De(s)%96;if(r!==o)for(;r!==o;)i[r]=!0,r=(r+1)%96}return i}function ct(n){if(n.length!==96)throw new Error("Expected 96 pins");if(n.every(Boolean))return[{from:"00:00",to:"24:00"}];if(!n.some(Boolean))return[];let i=n.indexOf(!1),t=[],e=null;for(let s=1;s<=96;s++){let r=(i+s)%96;n[r]?e===null&&(e=r):e!==null&&(t.push([e,r]),e=null)}return t.sort((s,r)=>s[0]-r[0]),t.map(([s,r])=>({from:Y(s*15),to:Y(r*15)}))}function Kt(n,i=A){let t=(n+.5)/96*360;return(((i.direction==="cw"?t:-t)+(i.zero==="top"?0:180))%360+360)%360}function Pe(n,i=A){let t=n-(i.zero==="top"?0:180);return i.direction==="ccw"&&(t=-t),t=(t%360+360)%360,Math.min(95,Math.floor(t/360*96))}function Re(n,i){return(Math.atan2(n,-i)*180/Math.PI%360+360)%360}function Ce(n,i){if(n===i)return[i];let t=(i-n+96)%96,e=(n-i+96)%96,s=t<=e?1:-1,r=Math.min(t,e),o=[];for(let c=1;c<=r;c++)o.push((n+s*c+96)%96);return o}var Yt={allOn:()=>new Array(96).fill(!0),allOff:()=>new Array(96).fill(!1),invert:n=>n.map(i=>!i),offNight:()=>R([{from:"09:00",to:"01:00"}]),eveningUntilMidnight:()=>R([{from:"17:00",to:"24:00"}])};function kt(n){return n.filter(Boolean).length}function T(n,i){let t=new Intl.DateTimeFormat("en-GB",{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).formatToParts(n),e=Number(t.find(r=>r.type==="hour")?.value??0)%24,s=Number(t.find(r=>r.type==="minute")?.value??0);return e*60+s}function H(n,i,t,e=A,s=100){let r=g=>{let v=g/1440*360;return((e.direction==="cw"?v:-v)+(e.zero==="top"?0:180))*(Math.PI/180)},o=g=>{let v=r(g);return`${(s+t*Math.sin(v)).toFixed(2)} ${(s-t*Math.cos(v)).toFixed(2)}`},d=((i-n)%1440+1440)%1440>1440/2?1:0,h=e.direction==="cw"?1:0;return`M ${o(n)} A ${t} ${t} 0 ${d} ${h} ${o(i)}`}function X(n,i=A){let t=n/1440*360;return(((i.direction==="cw"?t:-t)+(i.zero==="top"?0:180))%360+360)%360}function Oe(n){let i=new Set;for(let t of n){let e=t-t%2;i.add(e),i.add(e+1)}return[...i]}var y=class extends k{constructor(){super(...arguments);this.error="";this.notice=""}static{this.styles=[E.baseStyles,w`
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
    `]}async run(t,e=""){try{return await t(),this.error="",this.notice=e,!0}catch(s){return this.error=lt(s),this.notice="",!1}}feedback(){return l`${this.error?l`<div class="error">${this.error}</div>`:p}
    ${this.notice?l`<div class="notice">${this.notice}</div>`:p}`}};u([m({attribute:!1})],y.prototype,"api",2),u([m({attribute:!1})],y.prototype,"snapshot",2),u([m({attribute:!1})],y.prototype,"hass",2),u([f()],y.prototype,"error",2),u([f()],y.prototype,"notice",2);var St=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"],Ie=n=>({id:n.id,revision:n.revision,name:n.name,entity:n.entity,entityId:n.entity_id??"",enabled:n.enabled,mode:n.mode,settings:{...n.settings},windows:n.windows.map(i=>({...i,settings:{...i.settings}})),outside_behavior:n.outside_behavior,outside_settings:{...n.outside_settings},entry_behavior:n.entry_behavior,entry_settings:{...n.entry_settings},exit_action:n.exit_action,exit_settings:{...n.exit_settings},away_action:n.away_action,away_settings:{...n.away_settings},skip_behavior:n.skip_behavior,safety:{...n.safety,acks:[...n.safety.acks??[]]},guard:{...n.guard},lead_actions:n.lead_actions.map(i=>({...i})),exit_actions:n.exit_actions.map(i=>({...i})),suspend_windows_during_native:n.suspend_windows_during_native}),D=class extends y{constructor(){super(...arguments);this.selectId="";this.draft=null;this.found=[];this.filter="";this.picking=!1;this.preview=null;this.suggestions=[];this.powerSensors=[];this.showAll=!1}updated(){if(this.selectId&&!this.draft&&!this.picking){let t=this.snapshot?.devices.find(e=>e.id===this.selectId);t&&this.edit(t)}}get attrs(){return this.draft?this.hass.states[this.draft.entityId]?.attributes??{}:{}}get adapter(){return this.draft?dt(this.draft.entityId):null}patch(t){this.draft&&(this.draft={...this.draft,...t})}async startAdding(){this.picking=!0,this.draft=null,await this.run(async()=>{this.found=await this.api.call("device/discover")})}async pick(t){let e=dt(t.entity_id);this.picking=!1,this.draft={id:null,revision:null,name:t.name,entity:t.entity,entityId:t.entity_id,enabled:!0,mode:"schedule",settings:Vt(e,this.hass.states[t.entity_id]?.attributes),windows:[],outside_behavior:"off",outside_settings:{},entry_behavior:"follow_windows",entry_settings:{},exit_action:"none",exit_settings:{},away_action:"off",away_settings:{},skip_behavior:"off",safety:{class:t.default_safety,acks:[]},guard:e==="climate"?{min_off_minutes:5,min_on_minutes:5,verify_delay_seconds:10}:{},lead_actions:[],exit_actions:[],suspend_windows_during_native:!1},await this.loadAux(t.entity)}async loadAux(t){this.suggestions=await this.api.call("device/suggest",{entity:t}).catch(()=>[]),this.powerSensors=await this.api.call("device/power_sensors",{entity:t}).catch(()=>[])}async edit(t){this.draft=Ie(t),this.picking=!1,await this.loadAux(t.entity)}async save(){let t=this.draft,e=this.adapter,s=o=>Me(e,o),r={name:t.name,entity:t.entity,enabled:t.enabled,mode:t.mode,settings:s(t.settings),windows:t.windows.map(o=>({id:o.id,from:o.from,to:o.to,settings:s(o.settings)})),outside_behavior:t.outside_behavior,outside_settings:s(t.outside_settings),entry_behavior:t.entry_behavior,entry_settings:s(t.entry_settings),exit_action:t.exit_action,exit_settings:s(t.exit_settings),away_action:t.away_action,away_settings:s(t.away_settings),skip_behavior:t.skip_behavior,safety:t.safety,guard:t.guard,lead_actions:t.lead_actions,exit_actions:t.exit_actions,suspend_windows_during_native:t.suspend_windows_during_native};await this.run(async()=>{let o=await this.api.call("device/save",{...t.id?{device_id:t.id,expected_revision:t.revision}:{},fields:r});this.draft=Ie({...o,entity_id:t.entityId})},a("settings.saved"))}async deleteDevice(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("device/delete",{device_id:this.draft.id}),this.draft=null})}async showPreview(){await this.run(async()=>{let t=await this.api.call("simulate");this.preview=t.events})}fieldInput(t,e,s){let r=e[t.key],o=a(`field.${t.key}`),c=d=>s({...e,[t.key]:d});if(t.type==="bool"){let d=r===void 0?t.key==="on":r===!0;return b({label:o,value:d,onChange:c,trueText:a(`field.${t.key}.true`),falseText:a(`field.${t.key}.false`)})}return t.type==="select"?l`<label class="field">${o}
        <select @change=${d=>c(d.target.value||void 0)}>
          <option value="">—</option>
          ${t.options.map(d=>l`<option value=${d} ?selected=${r===d}>${d}</option>`)}
        </select></label>`:l`<label class="field">${o}
      <input type="number" style="width:90px" min=${t.min??p} max=${t.max??p}
        step=${t.step??p} .value=${r===void 0?"":String(r)}
        @change=${d=>{let h=d.target.value;c(h===""?void 0:Number(h))}} /></label>`}settingsForm(t,e){let s=this.adapter;return s?l`<span class="row">${Te(s,this.attrs).map(r=>this.fieldInput(r,t,e))}</span>`:p}ring(t){let e=this.snapshot.display??A;return l`<svg viewBox="0 0 200 200" style="max-width:260px;direction:ltr" role="img"
      aria-label=${a("settings.windows")}>
      <circle cx="100" cy="100" r="80" fill="none" stroke="var(--divider-color,#ccc)" stroke-width="14" />
      ${t.windows.map((s,r)=>{try{let o=S(s.from),c=S(s.to),d=H(o,c===1440&&o===0?1439.9:c,80,e);return _`<path d=${d} fill="none" stroke=${St[r%St.length]} stroke-width="14"
            stroke-dasharray=${r%2?"6 2":"none"}><title>${s.from}–${s.to} ${U(s.settings)}</title></path>`}catch{return p}})}
      <text x="100" y="104" text-anchor="middle" font-size="9" fill="currentColor">${t.windows.length} ${a("settings.windows")}</text>
    </svg>`}windowsEditor(t){let e=this.adapter,s=(r,o)=>{let c=[...t.windows];c[r]=o,this.patch({windows:c})};return l`<h3>${a("settings.windows")}</h3>
      <div class="row">${this.ring(t)}
        <div>
          ${t.windows.map((r,o)=>l`<div class="row" style="border-inline-start:6px solid ${St[o%St.length]};padding-inline-start:6px">
              <input type="time" step="900" .value=${r.from} @change=${c=>s(o,{...r,from:c.target.value})} />
              <input type="time" step="900" .value=${r.to==="24:00"?"00:00":r.to}
                @change=${c=>s(o,{...r,to:c.target.value})} />
              ${this.settingsForm(r.settings,c=>s(o,{...r,settings:c}))}
              <button class="danger" @click=${()=>this.patch({windows:t.windows.filter((c,d)=>d!==o)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let r=t.windows.at(-1),o=r?r.to:"20:00",c=S(o==="24:00"?"00:00":o),d=(c+180)%1440,h=g=>`${String(Math.floor(g/60)).padStart(2,"0")}:${String(g%60).padStart(2,"0")}`;this.patch({windows:[...t.windows,{id:`w${Date.now()%1e5}`,from:h(c),to:h(d),settings:Vt(e,this.attrs)}]})}}>＋ ${a("settings.add_window")}</button>
        </div>
      </div>`}behaviour(t,e,s,r){let o=this.draft;return l`<div class="row"><label class="field">${t}
      <select @change=${c=>this.patch({[e]:c.target.value})}>
        ${s.map(c=>l`<option value=${c} ?selected=${o[e]===c}>${a(`device.opt.${c}`)}</option>`)}
      </select></label>
      ${r&&o[e]==="set"?this.settingsForm(o[r],c=>this.patch({[r]:c})):p}</div>`}actionRows(t,e){let s=e[t],r=(o,c)=>{let d=[...s];d[o]=c,this.patch({[t]:d})};return l`${s.map((o,c)=>l`<div class="row">
        <label class="field">${a("device.action_target")}
          <input list="shabbat-entities" .value=${o.target?.entity??""}
            @change=${d=>r(c,{...o,target:{entity:d.target.value}})} /></label>
        <label class="field">${a("device.action_service")}
          <input style="width:110px" .value=${o.action??""} @change=${d=>r(c,{...o,action:d.target.value})} /></label>
        ${t==="lead_actions"?l`<label class="field">${a("device.lead_minutes")}
              <input type="number" style="width:70px" .value=${String(o.lead_minutes??20)}
                @change=${d=>r(c,{...o,lead_minutes:Number(d.target.value)})} /></label>`:l`<label class="field">${a("device.retry_minutes")}
              <input type="number" style="width:70px" .value=${String(o.retry_until_minutes??15)}
                @change=${d=>r(c,{...o,retry_until_minutes:Number(d.target.value)})} /></label>
              ${b({label:a("device.restore"),value:!!o.restore,onChange:d=>r(c,{...o,restore:d}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}`}
        <label class="field">${a("device.verify_state")}
          <input style="width:80px" .value=${o.verify?.state??""}
            @change=${d=>{let h=d.target.value;r(c,{...o,verify:h?{entity:o.target?.entity,state:h,timeout_seconds:60}:null})}} /></label>
        <button class="danger" @click=${()=>this.patch({[t]:s.filter((d,h)=>h!==c)})}>✕</button>
      </div>`)}
    <button @click=${()=>this.patch({[t]:[...s,{target:{entity:""},action:"turn_on"}]})}>
      ＋ ${a(t==="lead_actions"?"device.add_lead":"device.add_exit")}</button>`}safety(t){let e=["heating","water","access"].includes(t.safety.class);return l`<h3>${a("device.safety")}</h3>
      <div class="row">
        <label class="field">${a("device.safety_class")}
          <select @change=${s=>this.patch({safety:{...t.safety,class:s.target.value}})}>
            ${Le.map(s=>l`<option value=${s} ?selected=${t.safety.class===s}>${a(`safety.${s}`)}</option>`)}
          </select></label>
        <span class="muted">${a(`safety.${t.safety.class}.help`)}</span>
      </div>
      ${e?l`<div class="warn">
            ${a("device.safety_disclaimer")}
            <div class="row">
              ${b({label:a("device.allow_auto_on"),value:!!t.safety.allow_auto_on,onChange:s=>this.patch({safety:{...t.safety,allow_auto_on:s}}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
              <label class="field">${a("device.max_on_minutes")}
                <input type="number" style="width:90px" .value=${String(t.safety.max_continuous_on_minutes??"")}
                  @change=${s=>this.patch({safety:{...t.safety,max_continuous_on_minutes:Number(s.target.value)}})} /></label>
            </div>
            ${t.safety.acks?.length?l`<div class="muted">${a("device.acked",{count:t.safety.acks.length})}</div>`:p}
            ${t.id&&t.safety.allow_auto_on?l`<button @click=${()=>this.run(async()=>{await this.api.call("device/ack_auto_on",{device_id:t.id,max_continuous_on_minutes:t.safety.max_continuous_on_minutes??60})},a("device.ack_done"))}>${a("device.ack")}</button>`:p}
          </div>`:p}`}editor(t){let e=this.adapter,s=e==="climate";return l`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter(r=>/^(switch|input_boolean|button|select|number|script|scene|climate|fan)\./.test(r)).map(r=>l`<option value=${r}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${a("settings.name")}
          <input .value=${t.name} @input=${r=>this.patch({name:r.target.value})} /></label>
        <span class="muted">${t.entityId} · ${e??""}</span>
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
      ${s?l`<div class="row">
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
    </div>`}idleGuard(t){let e=o=>this.patch({guard:{...t.guard,...o}}),s=t.guard.idle_entity??"",r=s?this.hass.states[s]?.attributes?.unit_of_measurement??"":"";return l`<h3>${a("device.idle_title")}</h3>
      <div class="muted">${a("device.idle_help")}</div>
      ${t.id&&this.snapshot?.devices.find(o=>o.id===t.id)?.waiting_idle?l`<div class="warn">${a("device.idle_waiting_now")}</div>`:p}
      <div class="row">
        <label class="field">${a("device.idle_sensor")}
          <select @change=${o=>e({idle_entity:o.target.value})}>
            <option value="" ?selected=${!s}>${a("device.idle_none")}</option>
            ${this.powerSensors.map(o=>l`<option value=${o.entity_id} ?selected=${o.entity_id===s}>
              ${o.name}${o.unit?` (${o.unit})`:""}${o.same_device?" \u2605":""}</option>`)}
          </select></label>
        ${s?l`<label class="field">${a("device.idle_below")} ${r}<input type="number" min="0" step="any" style="width:80px"
                .value=${String(t.guard.idle_below??"")}
                @change=${o=>e({idle_below:Number(o.target.value)})} /></label>
              <label class="field">${a("device.idle_stable")}<input type="number" min="0" style="width:80px"
                .value=${String(t.guard.idle_stable_minutes??5)}
                @change=${o=>e({idle_stable_minutes:Number(o.target.value)})} /></label>`:p}
      </div>`}picker(){let t=this.filter.toLowerCase(),e=h=>!t||[h.entity_id,h.name,h.device_name,h.area,h.integration].some(g=>(g??"").toLowerCase().includes(t)),s=h=>h.hidden||h.category!==null,r=this.found.filter(e),o=this.showAll?r:r.filter(h=>!s(h)),c=r.length-o.length,d=[...new Set(o.map(h=>h.adapter))];return l`<div class="card">
      <input placeholder=${a("device.search")} .value=${this.filter} @input=${h=>this.filter=h.target.value} />
      ${d.map(h=>l`<h3>${a(`adapter.${h}`)}</h3>
        <ul class="pick">${o.filter(g=>g.adapter===h).map(g=>l`<li @click=${()=>this.pick(g)}>
          ${g.name} <span class="muted">${g.area?`${g.area} \xB7 `:""}${g.entity_id}</span>${g.in_use?l` <span class="badge">${a("device.in_use")}</span>`:p}</li>`)}</ul>`)}
      ${c>0||this.showAll?l`<button @click=${()=>this.showAll=!this.showAll}>${this.showAll?a("device.hide_noise"):a("device.show_noise",{count:c})}</button>`:p}
    </div>`}previewBox(){return this.preview?l`<div class="card"><h3>${a("device.preview")}</h3>
      <table>${this.preview.map(t=>l`<tr>
        <td>${new Intl.DateTimeFormat(this.snapshot.ui_language||this.hass.language,{timeZone:this.snapshot.time_zone,weekday:"short",hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(t.at))}</td>
        <td>${t.name}</td><td>${t.what}</td><td class="muted">${t.reason}</td></tr>`)}</table>
      <button @click=${()=>this.preview=null}>${a("settings.close")}</button></div>`:p}render(){let t=this.snapshot.devices;return l`${this.feedback()}
      <div class="two">
        <div class="card">
          <ul class="pick">
            ${t.map(e=>l`<li class=${this.draft?.id===e.id?"selected":""} @click=${()=>this.edit(e)}>
              ${e.name}<br /><span class="muted">${e.entity_id}</span></li>`)}
          </ul>
          <button @click=${()=>this.startAdding()}>＋ ${a("device.add")}</button>
        </div>
        ${this.picking?this.picker():this.draft?this.editor(this.draft):l`<div class="card muted">${a("device.pick")}</div>`}
      </div>
      ${this.previewBox()}`}};u([m()],D.prototype,"selectId",2),u([f()],D.prototype,"draft",2),u([f()],D.prototype,"found",2),u([f()],D.prototype,"filter",2),u([f()],D.prototype,"picking",2),u([f()],D.prototype,"preview",2),u([f()],D.prototype,"suggestions",2),u([f()],D.prototype,"powerSensors",2),u([f()],D.prototype,"showAll",2);$("shabbat-tab-devices",D);function Wt(n){return n.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u0591-\u05c7]/g,"").replace(/[_\-.]+/g," ").trim()}function He(n,i,t=[]){let e=Wt(i).split(/\s+/).filter(Boolean),s=new Set(t),r=o=>Wt(o.name).startsWith(e[0]??"")?0:1;return n.filter(o=>!s.has(o.id)).filter(o=>{let c=Wt(`${o.name} ${o.sub??""}`);return e.every(d=>c.includes(d))}).sort((o,c)=>e.length?r(o)-r(c):0)}var Zt=60,j=class extends k{constructor(){super(...arguments);this.options=[];this.value=[];this.disabled=!1;this.adding=!1;this.query=""}static{this.styles=w`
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
  `}fire(t){this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:t}}))}add(t){this.fire([...this.value,t]),this.adding=!1,this.query=""}removeItem(t){this.fire(this.value.filter(e=>e!==t))}open(){this.adding=!0,this.updateComplete.then(()=>this.renderRoot.querySelector("input")?.focus())}onKey(t,e){t.key==="Escape"?(this.adding=!1,this.query=""):t.key==="Enter"&&e.length===1&&(t.preventDefault(),this.add(e[0].id))}render(){let t=new Map(this.options.map(s=>[s.id,s])),e=this.adding?He(this.options,this.query,this.value):[];return l`
      ${this.value.length===0?l`<div class="empty">${a("list.empty")}</div>`:l`<ul>
            ${this.value.map(s=>{let r=t.get(s);return l`<li class="chosen">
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
              @keydown=${s=>this.onKey(s,e)}
            />
            <ul class="results" role="listbox">
              ${e.slice(0,Zt).map(s=>l`<li
                  role="option"
                  tabindex="0"
                  @click=${()=>this.add(s.id)}
                  @keydown=${r=>r.key==="Enter"&&this.add(s.id)}
                >
                  ${s.name}<span class="sub">${s.sub??""}</span>
                </li>`)}
            </ul>
            ${e.length===0?l`<div class="empty">${a("list.none_found")}</div>`:e.length>Zt?l`<div class="count">${a("list.more",{count:e.length-Zt})}</div>`:p}
            <button @click=${()=>(this.adding=!1,this.query="")}>
              ${a("settings.close")}
            </button>
          </div>`:l`<button ?disabled=${this.disabled} @click=${()=>this.open()}>＋ ${a("list.add")}</button>`}
    `}};u([m({attribute:!1})],j.prototype,"options",2),u([m({attribute:!1})],j.prototype,"value",2),u([m({type:Boolean})],j.prototype,"disabled",2),u([f()],j.prototype,"adding",2),u([f()],j.prototype,"query",2);$("shabbat-entity-list",j);var M=class extends k{constructor(){super(...arguments);this.pins=new Array(96).fill(!1);this.editable=!1;this.display=A;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.locked="";this.focused=0;this.painting=null;this.lastSlot=-1}static{this.styles=w`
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
  `}angleToSlot(t){let s=this.renderRoot.querySelector("svg").getBoundingClientRect(),r=t.clientX-(s.left+s.width/2),o=t.clientY-(s.top+s.height/2);return Pe(Re(r,o),this.display)}set(t,e){let s=[...this.pins];for(let r of this.display.grid_minutes===30?Oe(t):t)s[r]=e;this.emit(s)}emit(t){this.pins=t,this.dispatchEvent(new CustomEvent("pins-changed",{detail:{pins:t,ranges:ct(t)}}))}onDown(t){if(!this.editable||this.locked)return;let e=this.angleToSlot(t);this.painting=!this.pins[e],this.lastSlot=e,this.focused=e,t.currentTarget.setPointerCapture(t.pointerId),this.set([e],this.painting)}onMove(t){if(this.painting===null)return;let e=this.angleToSlot(t);e!==this.lastSlot&&(this.set(Ce(this.lastSlot,e),this.painting),this.lastSlot=e,this.focused=e)}onUp(){this.painting=null}onKey(t){if(!this.editable||this.locked)return;let e=this.display.direction==="cw"?1:-1,s={ArrowRight:e,ArrowDown:e,ArrowLeft:-e,ArrowUp:-e};t.key in s?(this.focused=(this.focused+s[t.key]+96)%96,t.preventDefault()):(t.key===" "||t.key==="Enter")&&(this.set([this.focused],!this.pins[this.focused]),t.preventDefault())}pin(t){let e=this.pins[t],s=Kt(t,this.display),r=e?66:73,o=`${Y(t*15)} ${e?a("dial.on"):a("dial.off")}`;return _`<rect
      class=${e?"pin-on":"pin-off"}
      x="97.6" y=${100-r-6} width="4.8" height="12" rx="1.6"
      transform="rotate(${s} 100 100)"
      aria-label=${o}><title>${o}</title></rect>`}ticks(){let t=[];for(let e=0;e<24;e+=3){let s=X(e*60,this.display)*Math.PI/180,r=100+52*Math.sin(s),o=100-52*Math.cos(s);t.push(_`<text class="tick" x=${r} y=${o}>${String(e).padStart(2,"0")}</text>`)}return t}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:_`
      <path class="arc evening" d=${H(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${H(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let t=X(this.nowMinute,this.display);return _`<g transform="rotate(${t} 100 100)">
      <line class="hand" x1="100" y1="12" x2="100" y2="40"></line>
      <circle class="hand-dot" cx="100" cy="12" r="2.6"></circle>
      <title>${Y(this.nowMinute)}</title></g>`}render(){let t=this.label.length>11?`${this.label.slice(0,10)}\u2026`:this.label,e=Kt(this.focused,this.display);return l`<svg
      viewBox="0 0 200 200"
      role=${this.editable?"application":"img"}
      tabindex=${this.editable&&!this.locked?0:-1}
      aria-label=${`${this.label} ${a("dial.summary",{count:kt(this.pins)/(60/15)})}`}
      class=${this.locked?"locked":""}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
      @keydown=${this.onKey}
    >
      ${this.shabbatArcs()} ${Array.from({length:96},(s,r)=>this.pin(r))}
      ${this.ticks()}
      ${this.editable&&!this.locked?_`<rect class="focus-ring" x="95.8" y=${19} width="8.4" height="16" rx="2"
            transform="rotate(${e} 100 100)"></rect>`:p}
      ${this.hand()}
      <text class="name ${this.label.length>11?"small":""}" x="100" y="94">
        <title>${this.label}</title>${t}
      </text>
      <text class="sub" x="100" y="106">${this.subLabel}</text>
      ${this.locked?_`<text class="lock" x="100" y="118">🔒 ${this.locked}</text>`:p}
    </svg>`}};u([m({attribute:!1})],M.prototype,"pins",2),u([m({type:Boolean,reflect:!0})],M.prototype,"editable",2),u([m({attribute:!1})],M.prototype,"display",2),u([m({type:Number})],M.prototype,"nowMinute",2),u([m({type:Number})],M.prototype,"entryMinute",2),u([m({type:Number})],M.prototype,"exitMinute",2),u([m()],M.prototype,"label",2),u([m()],M.prototype,"subLabel",2),u([m()],M.prototype,"locked",2),u([f()],M.prototype,"focused",2);$("shabbat-dial",M);function Q(n,i,t){let e=n.indexOf(i),s=e+t;if(e<0||s<0||s>=n.length)return[...n];let r=[...n];return[r[e],r[s]]=[r[s],r[e]],r}function Et(n,i,t){let e=n.filter(s=>s!==i);return t?[...e,i]:e}function ze(n,i,t){return t?[...n]:n.filter(e=>!i.includes(e))}function Gt(n){return n.startsWith("device:")?"device":"zone"}function Ue(n){return n.slice(n.indexOf(":")+1)}var Jt=class extends y{clockName(i){let t=Ue(i);return(Gt(i)==="zone"?this.snapshot.zones.find(s=>s.id===t):this.snapshot.devices.find(s=>s.id===t))?.name??i}saveOrder(i){return this.run(()=>this.api.call("order/set",{order:i}),a("settings.saved"))}saveHidden(i){return this.run(()=>this.api.call("visibility/set",{hidden:i}),a("settings.saved"))}clockList(){let i=this.snapshot.order,t=this.snapshot.hidden;return l`<div class="card">
      <h3>${a("order.title")}</h3>
      <p class="muted">${a("order.help")}</p>
      <table>
        ${i.map((e,s)=>l`<tr>
          <td>${this.clockName(e)} <span class="badge">${a(Gt(e)==="zone"?"order.zone":"order.device")}</span></td>
          <td>
            <button ?disabled=${s===0} aria-label=${a("order.up")} title=${a("order.up")}
              @click=${()=>this.saveOrder(Q(i,e,-1))}>↑</button>
            <button ?disabled=${s===i.length-1} aria-label=${a("order.down")} title=${a("order.down")}
              @click=${()=>this.saveOrder(Q(i,e,1))}>↓</button>
          </td>
          <td>${b({value:!t.includes(e),onChange:r=>this.saveHidden(Et(t,e,!r)),trueText:a("order.shown"),falseText:a("order.hidden")})}</td>
        </tr>`)}
      </table>
    </div>`}async set(i){await this.run(()=>this.api.call("display/set",{changes:i}),a("settings.saved"))}render(){let i=this.snapshot.display??A,t=R([{from:"17:00",to:"01:00"}]),e=(s,r,o)=>l`
      <label class="field">${s}
        <select @change=${c=>{let d=c.target.value;this.set({[r]:r==="grid_minutes"?Number(d):d})}}>
          ${o.map(c=>l`<option value=${c} ?selected=${i[r]===c}>${a(`display.${r}.${c}`)}</option>`)}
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
          .nowMinute=${T(new Date(this.snapshot.now),this.snapshot.time_zone)}></shabbat-dial>
      </div>`}};$("shabbat-tab-display",Jt);var ht=class extends y{constructor(){super(...arguments);this.discovered=[];this.phones=[]}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&this.phones.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{this.phones=await this.api.call("phone/list"),this.discovered=await this.api.call("phone/discover")})}async save(t){await this.run(()=>this.api.call("phone/save",{phone:t}),a("settings.saved"))&&await this.load()}render(){return l`${this.feedback()}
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
              <button @click=${()=>this.save(t)}>＋ ${a("phone.add")}</button></div>`)}</div>`:p}`}};u([f()],ht.prototype,"discovered",2),u([f()],ht.prototype,"phones",2);$("shabbat-tab-phones",ht);var At=class extends y{constructor(){super(...arguments);this.preview=null}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&!this.preview&&this.load()}async load(){this.api&&await this.run(async()=>{this.preview=await this.api.call("away/preview")})}async change(t){await this.run(()=>this.api.call("set_settings",{changes:t}),a("settings.saved"))&&await this.load()}render(){let t=this.snapshot.settings;return l`${this.feedback()}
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
              ${Object.entries(this.preview.rooms).map(([e,s])=>l`<div><strong>${e||"\u2014"}</strong>
                <span class="muted">${s.join(", ")}</span></div>`)}
              ${this.preview.protected.length?l`<div class="muted">${a("away.protected")}: ${this.preview.protected.join(", ")}</div>`:p}`:p}
        <h3>${a("away.devices")}</h3>
        ${this.snapshot.devices.map(e=>l`<div>${e.name}: <span class="badge">${a(`device.opt.${e.away_action}`)}</span></div>`)}
      </div>`}};u([f()],At.prototype,"preview",2);$("shabbat-tab-away",At);var Xt=class extends y{async move(i,t){let e=this.snapshot.checklist.map(o=>o.uid),s=e.indexOf(i),r=s+t;r<0||r>=e.length||([e[s],e[r]]=[e[r],e[s]],await this.run(()=>this.api.call("todo/reorder",{uids:e})))}render(){return l`${this.feedback()}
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
      </div>`}};$("shabbat-tab-checklist",Xt);var ut=class extends y{constructor(){super(...arguments);this.users=[];this.defaultRole="viewer"}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&this.users.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{let t=await this.api.call("users/list");this.users=t.users,this.defaultRole=t.default_role})}render(){let t=["member","viewer","none"];return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("users.help")}</p>
        <table>
          <tr><th>${a("settings.name")}</th><th>${a("users.role")}</th><th>${a("users.language")}</th></tr>
          ${this.users.map(e=>l`<tr><td>${e.name}</td><td>
            ${e.ha_admin?l`<span class="badge">${a("role.admin")}</span> <span class="muted">${a("users.ha_admin")}</span>`:l`<select @change=${async s=>{await this.run(()=>this.api.call("users/set_role",{user:e.id,role:s.target.value}),a("settings.saved"))&&await this.load()}}>${t.map(s=>l`<option value=${s} ?selected=${e.role===s}>${a(`role.${s}`)}</option>`)}</select>`}
          </td><td>
            <select @change=${async s=>{await this.run(()=>this.api.call("users/set_language",{user:e.id,language:s.target.value}),a("settings.saved"))&&await this.load()}}>
              <option value="auto" ?selected=${(e.language??"auto")==="auto"}>${a("lang.auto")}</option>
              ${this.snapshot.available_languages.map(s=>l`<option value=${s} ?selected=${e.language===s}>${s}</option>`)}
            </select>
          </td></tr>`)}
        </table>
        <div class="row">
          <label class="field">${a("users.default_role")}
            <select @change=${async e=>{await this.run(()=>this.api.call("users/set_default",{role:e.target.value}),a("settings.saved"))&&await this.load()}}>${t.map(e=>l`<option value=${e} ?selected=${this.defaultRole===e}>${a(`role.${e}`)}</option>`)}</select></label>
        </div>
        <p class="muted">${a("users.none_note")}</p>
      </div>`}};u([f()],ut.prototype,"users",2),u([f()],ut.prototype,"defaultRole",2);$("shabbat-tab-users",ut);var mi=[["ask_hours_before",0,48,.5],["checklist_minutes_before",0,240,5],["preflight_minutes_before",0,720,5],["entry_offset_min",-60,60,1],["exit_offset_min",-60,120,1],["away_confirm_minutes",0,240,5]],fi=n=>n.settings?.suspend_automations??[],Tt=class extends y{constructor(){super(...arguments);this.automations=[]}connectedCallback(){super.connectedCallback(),this.loadAutomations()}updated(t){t.has("api")&&this.api&&this.automations.length===0&&this.loadAutomations()}async loadAutomations(){this.api&&await this.run(async()=>{let t=await this.api.call("automation/list");this.automations=t.map(e=>({id:e.registry_id,name:e.name,sub:e.entity_id}))})}change(t){return this.run(()=>this.api.call("set_settings",{changes:t,expected_revision:this.snapshot.settings.revision}),a("settings.saved"))}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <div class="row">
          ${mi.map(([e,s,r,o])=>l`<label class="field">${a(`general.${e}`)}
            <input type="number" min=${s} max=${r} step=${o} style="width:110px" .value=${String(t[e])}
              @change=${c=>this.change({[e]:Number(c.target.value)})} /></label>`)}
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
          ${b({label:a("general.quiet"),value:t.quiet_during_shabbat,onChange:e=>this.change({quiet_during_shabbat:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
        </div>
        <h3>${a("general.suspend_automations")}</h3>
        <p class="muted">${a("general.suspend_help")}</p>
        <shabbat-entity-list
          .options=${this.automations}
          .value=${fi(this.snapshot)}
          @value-changed=${e=>this.change({suspend_automations:e.detail.value})}
        ></shabbat-entity-list>
      </div>`}};u([f()],Tt.prototype,"automations",2);$("shabbat-tab-general",Tt);var gt=class extends y{constructor(){super(...arguments);this.report=null;this.log=[]}async loadLog(){await this.run(async()=>{this.log=(await this.api.call("log",{limit:100})).reverse()})}async download(){let t=await this.api.call("config/export"),e=new Blob([JSON.stringify(t,null,2)],{type:"application/json"}),s=document.createElement("a");s.href=URL.createObjectURL(e),s.download="shabbat-clock.json",s.click(),URL.revokeObjectURL(s.href)}async upload(t){if(!confirm(a("diag.confirm_import")))return;let e=JSON.parse(await t.text());await this.run(()=>this.api.call("config/import",{config:e}),a("settings.saved"))}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        ${b({label:a("diag.dry_run"),value:t.dry_run,onChange:e=>this.run(()=>this.api.call("set_settings",{changes:{dry_run:e}}),a("settings.saved")),trueText:a("field.on.true"),falseText:a("field.on.false")})}
        <p class="muted">${a("diag.dry_run_help")}</p>
        <div class="row">
          <button class="primary" @click=${()=>this.run(async()=>{this.report=await this.api.call("preflight")})}>${a("diag.run_preflight")}</button>
          <button @click=${()=>this.loadLog()}>${a("diag.show_log")}</button>
          <button @click=${()=>this.download()}>${a("diag.export")}</button>
          <label class="inline"><span class="muted">${a("diag.import")}</span>
            <input type="file" accept="application/json" @change=${e=>{let s=e.target.files?.[0];s&&this.upload(s)}} /></label>
        </div>
        ${this.report?l`<h3>${this.report.ok?a("diag.all_ok"):a("diag.problems")}</h3>
              <ul>${this.report.problems.map(e=>l`<li>${a(`preflight.${e.code}`)} ${e.detail?l`<span class="muted">${e.detail}</span>`:p}</li>`)}</ul>
              ${this.report.unassigned_lights.length?l`<div class="muted">${a("diag.unassigned")}: ${this.report.unassigned_lights.join(", ")}</div>`:p}`:p}
        ${this.log.length?l`<table>${this.log.map(e=>l`<tr><td class="muted">${new Date(e.ts).toLocaleString(this.snapshot.ui_language||this.hass.language,{timeZone:this.snapshot.time_zone})}</td><td>${e.event}</td>
              <td class="muted">${Object.entries(e).filter(([s])=>s!=="ts"&&s!=="event").map(([s,r])=>`${s}=${typeof r=="object"?JSON.stringify(r):r}`).join(" ")}</td></tr>`)}</table>`:p}
      </div>`}};u([f()],gt.prototype,"report",2),u([f()],gt.prototype,"log",2);$("shabbat-tab-diagnostics",gt);var vi=()=>({id:null,revision:null,name:"",enabled:!0,mode:"schedule",entry_behavior:"follow_dial",exit_action:"none",skip_behavior:"off",pins:R([{from:"17:00",to:"01:00"}]),rooms:[]}),je=n=>({id:n.id,revision:n.revision,name:n.name,enabled:n.enabled,mode:n.mode,entry_behavior:n.entry_behavior,exit_action:n.exit_action,skip_behavior:n.skip_behavior,pins:R(n.on_ranges),rooms:[...n.rooms]}),W=class extends y{constructor(){super(...arguments);this.selectId="";this.draft=null;this.rooms=[];this.lights=[]}connectedCallback(){super.connectedCallback(),this.reload()}async reload(){this.api&&await this.run(async()=>{this.rooms=await this.api.call("room/list"),this.lights=await this.api.call("light/list")})}updated(t){if(this.selectId&&!this.draft){let e=this.snapshot?.zones.find(s=>s.id===this.selectId);e&&this.select(e)}t.has("api")&&this.api&&this.rooms.length===0&&this.reload()}select(t){this.draft=t?je(t):vi(),this.notice=""}patch(t){this.draft&&(this.draft={...this.draft,...t})}async save(){let t=this.draft,e={name:t.name,enabled:t.enabled,mode:t.mode,entry_behavior:t.entry_behavior,exit_action:t.exit_action,skip_behavior:t.skip_behavior,on_ranges:ct(t.pins)};await this.run(async()=>{let r=await this.api.call("zone/save",{...t.id?{zone_id:t.id,expected_revision:t.revision}:{},fields:e,rooms:t.rooms});this.draft=je(r),await this.reload()},a("settings.saved"))}async deleteZone(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("zone/delete",{zone_id:this.draft.id}),this.draft=null,await this.reload()})}toggleRoom(t,e){if(!this.draft)return;let s=e?[...this.draft.rooms,t.id]:this.draft.rooms.filter(r=>r!==t.id);this.patch({rooms:s})}roomOwner(t){let e=this.snapshot.zones.find(s=>s.rooms.includes(t.id));return e&&e.id!==this.draft?.id?e.name:null}lightOverride(t,e){let s=e==="";this.run(async()=>{await this.api.call("light/assign",{light:t.registry_id,zone:s||e==="__none__"?null:e,clear:s}),await this.reload()})}editor(t){let e=this.snapshot.display??A,s=this.snapshot.cycle,r=t.mode==="always_on"?a("view.always_on"):"",o=kt(t.pins)/4,c=this.lights.filter(d=>d.zone===t.id&&t.id);return l`<div class="card">
      <div class="row">
        <label class="field"
          >${a("settings.name")}
          <input .value=${t.name} @input=${d=>this.patch({name:d.target.value})}
        /></label>
        ${b({value:t.enabled,onChange:d=>this.patch({enabled:d}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
        <label class="field"
          >${a("zone.mode")}
          <select .value=${t.mode} @change=${d=>this.patch({mode:d.target.value})}>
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
            .nowMinute=${T(new Date(this.snapshot.now),this.snapshot.time_zone)}
            .entryMinute=${s?T(new Date(s.entry_at),this.snapshot.time_zone):null}
            .exitMinute=${s?T(new Date(s.exit_at),this.snapshot.time_zone):null}
            .label=${t.name||a("settings.new_zone")}
            .subLabel=${a("settings.hours_on",{hours:o})}
            .locked=${r}
            @pins-changed=${d=>this.patch({pins:d.detail.pins})}
          ></shabbat-dial>
          <div class="row">
            ${["allOn","allOff","invert","offNight","eveningUntilMidnight"].map(d=>l`<button ?disabled=${!!r}
                @click=${()=>this.patch({pins:Yt[d](t.pins)})}>${a(`preset.${d}`)}</button>`)}
          </div>
          <div class="muted">
            ${ct(t.pins).map(d=>`${d.from}\u2013${d.to}`).join(" \xB7 ")||a("settings.always_off")}
          </div>
        </div>
        <div>
          <div class="row">
            <label class="field"
              >${a("zone.entry_behavior")}
              <select @change=${d=>this.patch({entry_behavior:d.target.value})}>
                ${["follow_dial","on","off"].map(d=>l`<option value=${d} ?selected=${t.entry_behavior===d}>${a(`zone.entry.${d}`)}</option>`)}
              </select></label
            >
            <label class="field"
              >${a("zone.exit_action")}
              <select @change=${d=>this.patch({exit_action:d.target.value})}>
                ${["none","on","off"].map(d=>l`<option value=${d} ?selected=${t.exit_action===d}>${a(`zone.exit.${d}`)}</option>`)}
              </select></label
            >
            <label class="field"
              >${a("zone.skip_behavior")}
              <select @change=${d=>this.patch({skip_behavior:d.target.value})}>
                ${["off","none"].map(d=>l`<option value=${d} ?selected=${t.skip_behavior===d}>${a(`zone.skip.${d}`)}</option>`)}
              </select></label
            >
          </div>
          <h3>${a("settings.rooms")}</h3>
          <div class="row">
            ${this.rooms.map(d=>{let h=this.roomOwner(d);return l`<label class="inline" title=${h?a("settings.room_taken",{zone:h}):""}>
                <input type="checkbox" .checked=${t.rooms.includes(d.id)} ?disabled=${!!h}
                  @change=${g=>this.toggleRoom(d,g.target.checked)} />
                ${d.name}${h?l` <span class="muted">(${h})</span>`:p}</label
              >`})}
          </div>
          ${c.length?l`<h3>${a("settings.lights")}</h3>
                <div class="muted">${c.map(d=>d.name).join(", ")}</div>`:p}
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
        ${this.lights.map(e=>{let s=e.override==="__none__"?"":e.override===null?"__none__":e.override;return l`<tr>
            <td>${e.name}</td>
            <td>${e.room??l`<span class="warn">${a("settings.no_room")}</span>`}</td>
            <td>
              <select @change=${r=>this.lightOverride(e,r.target.value)}>
                <option value="" ?selected=${s===""}>${e.room?a("settings.by_room"):"\u2014"}</option>
                <option value="__none__" ?selected=${s==="__none__"}>${a("settings.no_zone")}</option>
                ${t.map(r=>l`<option value=${r.id} ?selected=${s===r.id}>${r.name}</option>`)}
              </select>
            </td>
          </tr>`})}
      </table>
    </div>`}render(){let t=this.snapshot.zones;return l`${this.feedback()}
      <div class="two">
        <div class="card">
          <ul class="pick">
            ${t.map(e=>l`<li class=${this.draft?.id===e.id?"selected":""} @click=${()=>this.select(e)}>
                ${e.name}${e.enabled?"":l` <span class="badge">${a("view.disabled")}</span>`}
              </li>`)}
          </ul>
          <button @click=${()=>this.select(null)}>＋ ${a("settings.new_zone")}</button>
        </div>
        ${this.draft?this.editor(this.draft):l`<div class="card muted">${a("settings.pick_zone")}</div>`}
      </div>
      ${this.lightTable()}`}};u([m()],W.prototype,"selectId",2),u([f()],W.prototype,"draft",2),u([f()],W.prototype,"rooms",2),u([f()],W.prototype,"lights",2);$("shabbat-tab-zones",W);var $i=["zones","display","phones","devices","away","checklist","users","general","diagnostics"],B=class extends E{constructor(){super(...arguments);this.tab="zones";this.selectId=""}connectedCallback(){super.connectedCallback();let t=Se(location.search);t&&(this.tab=t.kind==="device"?"devices":"zones",this.selectId=t.id)}static{this.styles=[E.baseStyles,w`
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
        ${$i.map(t=>l`<button role="tab" aria-selected=${this.tab===t}
          class=${this.tab===t?"active":""} @click=${()=>this.tab=t}>${a(`tab.${t}`)}</button>`)}
      </nav>
      ${this.body()}
    </div>`:l`<div class="page">${this.noAccess()}</div>`:this.error?l`<div class="error">${this.error}</div>`:p:p}};u([f()],B.prototype,"tab",2),u([f()],B.prototype,"selectId",2);$("shabbat-clock-settings",B);function bi(n,i,t){let e=S(n),s=S(i);if(e===0&&s===1440)return!0;let r=(t%1440+1440)%1440,o=s%1440;return e<=o?r>=e&&r<o:r>=e||r<o}function Be(n,i){return[...n].sort((t,e)=>S(t.from)-S(e.from)).map(t=>({...t,text:"",current:bi(t.from,t.to,i)}))}function Fe(n,i,t,e){return n.map((s,r)=>({w:s,index:r})).sort((s,r)=>S(s.w.from)-S(r.w.from)).map(({w:s,index:r})=>({from:s.from,to:s.to,text:i(s.settings),current:s.id===t,color:e[r%e.length]}))}function qe(n,i,t){let e=new Intl.DateTimeFormat(t,{timeZone:i,weekday:"long",day:"numeric",month:"numeric"}).format(new Date(n)),s=new Intl.DateTimeFormat(t,{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(n));return`${e}, ${s}`}function Qt(n,i,t){let e=Math.round((new Date(i).getTime()-new Date(n).getTime())/6e4);if(e<=0)return"";let s=new Intl.RelativeTimeFormat(t,{numeric:"always"});return e>=2880?s.format(Math.floor(e/1440),"day"):e>=90?s.format(Math.round(e/60),"hour"):s.format(e,"minute")}var yi=["","\u05D0","\u05D1","\u05D2","\u05D3","\u05D4","\u05D5","\u05D6","\u05D7","\u05D8"],_i=["","\u05D9","\u05DB","\u05DC"];function wi(n){if(n<1||n>30)return String(n);let i;return n===15?i="\u05D8\u05D5":n===16?i="\u05D8\u05D6":i=_i[Math.floor(n/10)]+yi[n%10],i.length===1?`${i}\u05F3`:`${i.slice(0,-1)}\u05F4${i.slice(-1)}`}function Ve(n,i,t="en",e=!1){let s=new Date(new Date(n).getTime()+(e?864e5:0)),r=t.split("-")[0],o=new Intl.DateTimeFormat(`${r}-u-ca-hebrew`,{timeZone:i,day:"numeric",month:"long"});return r!=="he"?o.format(s):o.formatToParts(s).map(c=>c.type==="day"?wi(Number(c.value)):c.value).join("")}var Mt=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"];function xi(n){let i=S(n.from),t=S(n.to);return{start:i,end:t,full:i===0&&t===1440}}function Ke(n,i,t,e=100){let s=X(n,t)*Math.PI/180;return{x:e+i*Math.sin(s),y:e-i*Math.cos(s)}}var P=class extends k{constructor(){super(...arguments);this.windows=[];this.display=A;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.activeWindow=null;this.locked=""}static{this.styles=w`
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
  `}ticks(){let t=[];for(let e=0;e<24;e+=3){let s=Ke(e*60,62,this.display);t.push(_`<text class="tick" x=${s.x} y=${s.y}>${String(e).padStart(2,"0")}</text>`)}return t}windowArc(t,e){let s;try{s=xi(t)}catch{return p}let r=Mt[e%Mt.length],o=e%2?"7 2":"none",c=t.id===this.activeWindow?"active":"",d=`${t.from}\u2013${t.to} ${U(t.settings)}`,h=(s.end-s.start+1440)%1440||1440,g=(s.start+h/2)%1440,v=Ke(g,78,this.display),x=U(t.settings),L=s.full?_`<circle class="win ${c}" cx="100" cy="100" r="78" stroke=${r}
          stroke-dasharray=${o}><title>${d}</title></circle>`:_`<path class="win ${c}" d=${H(s.start,s.end,78,this.display)}
          stroke=${r} stroke-dasharray=${o}><title>${d}</title></path>`,Z=h>=120&&x?_`<text class="win-label" x=${v.x} y=${v.y}>${x}</text>`:p;return _`${L}${Z}`}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:_`
      <path class="arc evening" d=${H(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${H(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let t=X(this.nowMinute,this.display);return _`<g transform="rotate(${t} 100 100)">
      <line class="hand" x1="100" y1="10" x2="100" y2="44"></line>
      <circle class="hand-dot" cx="100" cy="10" r="2.6"></circle>
      <title>${Y(this.nowMinute)}</title></g>`}render(){let t=this.label.length>14?`${this.label.slice(0,13)}\u2026`:this.label;return l`<svg
      viewBox="0 0 200 200"
      role="img"
      aria-label=${`${this.label}: ${this.windows.map(e=>`${e.from}\u2013${e.to} ${U(e.settings)}`).join(", ")}`}
      class=${this.locked?"locked":""}
    >
      ${this.shabbatArcs()}
      <circle class="track" cx="100" cy="100" r="78"></circle>
      ${this.windows.map((e,s)=>this.windowArc(e,s))} ${this.ticks()}
      ${this.hand()}
      <text class="name ${this.label.length>14?"small":""}" x="100" y="97">
        <title>${this.label}</title>${t}
      </text>
      <text class="sub" x="100" y="108">${this.subLabel}</text>
      ${this.locked?_`<text class="sub" x="100" y="119">🔒 ${this.locked}</text>`:p}
    </svg>`}};u([m({attribute:!1})],P.prototype,"windows",2),u([m({attribute:!1})],P.prototype,"display",2),u([m({type:Number})],P.prototype,"nowMinute",2),u([m({type:Number})],P.prototype,"entryMinute",2),u([m({type:Number})],P.prototype,"exitMinute",2),u([m()],P.prototype,"label",2),u([m()],P.prototype,"subLabel",2),u([m()],P.prototype,"activeWindow",2),u([m()],P.prototype,"locked",2);$("shabbat-window-ring",P);var N=class extends E{constructor(){super(...arguments);this.kiosk=!1;this.arranging=!1;this.describe=t=>{let e=Object.keys(t);return e.length===1&&e[0]==="on"?a(t.on?"field.on.true":"field.on.false"):e.length===1&&e[0]==="activate"?a("field.activate.true"):U(t)}}static{this.styles=[E.baseStyles,w`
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
    `]}openEditor(t,e){this.can("admin")&&Ee(ke(t,e))}onDouble(t,e,s){Ae(t.target)||this.openEditor(e,s)}editButton(t,e){return this.can("admin")?l`<button class="edit" title=${a("view.edit")} aria-label=${a("view.edit")}
          @click=${()=>this.openEditor(t,e)}>✎</button>`:p}saveOrder(t){return this.run(()=>this.api.call("order/set",{order:t}))}saveHidden(t){return this.run(()=>this.api.call("visibility/set",{hidden:t}))}arrangeBar(t){let e=this.snapshot,s=this.dir==="rtl",r=!e.hidden.includes(t);return l`<div class="arrange">
      <button class="move" title=${a("view.move_earlier")} aria-label=${a("view.move_earlier")}
        ?disabled=${e.order[0]===t}
        @click=${()=>this.saveOrder(Q(e.order,t,-1))}>${s?"\u2192":"\u2190"}</button>
      <button class="move" title=${a("view.move_later")} aria-label=${a("view.move_later")}
        ?disabled=${e.order.at(-1)===t}
        @click=${()=>this.saveOrder(Q(e.order,t,1))}>${s?"\u2190":"\u2192"}</button>
      ${b({value:r,onChange:o=>this.saveHidden(Et(e.hidden,t,!o)),trueText:a("order.shown"),falseText:a("order.hidden")})}
    </div>`}clocks(){let t=this.snapshot,e=new Map(t.zones.map(r=>[`zone:${r.id}`,r])),s=new Map(t.devices.map(r=>[`device:${r.id}`,r]));return ze(t.order,t.hidden,this.arranging).flatMap(r=>{let o=e.get(r),c=s.get(r),d=o?this.zoneCard(o):c?this.deviceCard(c):null;if(!d)return[];let h=t.hidden.includes(r)?"dim":"";return[l`<div class="slot ${h}" data-key=${r}>
        ${this.arranging?this.arrangeBar(r):p}${d}
      </div>`]})}zoneItems(t,e){return t.mode==="always_on"?[]:Be(t.on_ranges,e)}deviceItems(t){return t.mode==="schedule"?Fe(t.windows,this.describe,t.window_now,Mt):[]}deviceNote(t){return t.mode==="always"?`${a("device.mode.always")}: ${this.describe(t.settings)}`:t.mode==="entry_only"?a("device.mode.entry_only"):t.windows.length===0?a("view.no_windows"):""}scheduleList(t,e){return t.length===0&&!e?l`<ul class="schedule"><li class="muted">${a("settings.always_off")}</li></ul>`:l`<ul class="schedule" aria-label=${a("view.schedule")}>
      ${e?l`<li class="muted">${e}</li>`:p}
      ${t.map(s=>l`<li class=${s.current?"current":""}>
          <span class="dot" style=${s.color?`background:${s.color}`:""}></span>
          <bdi class="range">${s.from}–${s.to}</bdi>
          <span class="what"><bdi>${s.text}</bdi></span>
        </li>`)}
    </ul>`}lightsText(t){return a("view.counts",{rooms:t.rooms.length,lights:t.lights.length})}zoneLock(t){let e=this.snapshot.status;return t.enabled?t.skipped?a("view.skipped"):e.plan==="away"?a("view.away_locked"):t.mode==="always_on"?a("view.always_on"):"":a("view.disabled")}zoneBadge(t){return t.enabled?t.skipped?a("view.skipped"):t.mode==="always_on"?a("view.always_on"):a("view.by_dial"):a("view.disabled")}started(){let t=this.snapshot?.cycle;return!!t&&new Date(this.snapshot.now).getTime()>=new Date(t.entry_at).getTime()}skip(t,e,s){return this.run(()=>this.api.call("skip",{kind:t,item_id:e,skipped:s}))}zoneCard(t){let e=this.snapshot,s=e.cycle,r=T(new Date(e.now),this.zone),o=this.zoneLock(t),c=t.mode==="always_on"?R([{from:"00:00",to:"24:00"}]):R(t.on_ranges),d=t.lights.map(h=>this.hass.states[h]?.attributes?.friendly_name??h);return l`<div
      class="card zone ${t.skipped?"skipped":""}"
      title=${this.can("admin")?a("view.edit_hint"):""}
      @dblclick=${h=>this.onDouble(h,"zone",t.id)}
    >
      <h3>
        ${t.name}<span class="badge">${this.zoneBadge(t)}</span>${this.editButton("zone",t.id)}
        ${t.on_now&&!o?l`<span class="badge">💡 ${a("view.on_now")}</span>`:p}
      </h3>
      <shabbat-dial
        .pins=${c}
        .display=${e.display}
        .nowMinute=${r}
        .entryMinute=${s?T(new Date(s.entry_at),this.zone):null}
        .exitMinute=${s?T(new Date(s.exit_at),this.zone):null}
        .label=${t.name}
        .subLabel=${this.lightsText(t)}
        .locked=${o}
      ></shabbat-dial>
      ${t.skipped?l`<div class="muted">
            ${t.skip_behavior_now==="off"?a("view.skip_off"):a("view.skip_none")}
          </div>`:p}
      <div class="foot">
        ${b({label:a("view.active_this_shabbat"),value:!t.skipped,onChange:h=>this.skip("zone",t.id,!h),trueText:a("toggle.active"),falseText:a("toggle.skipped"),disabled:!this.can("member")||this.started()})}
        ${this.scheduleList(this.zoneItems(t,r),t.mode==="always_on"?a("view.always_on"):"")}
      </div>
      <details>
        <summary>${this.lightsText(t)}</summary>
        <div class="muted">${[...t.rooms,...d].join(", ")||"-"}</div>
      </details>
    </div>`}deviceLock(t){return t.enabled?t.skipped?a("view.skipped"):this.snapshot.status.plan==="away"&&t.away_action!=="none"?a("view.away_locked"):t.mode==="always"?a("device.mode.always"):t.mode==="entry_only"?a("device.mode.entry_only"):"":a("view.disabled")}deviceClock(t){let e=this.snapshot,s=e.cycle,r={display:e.display,nowMinute:T(new Date(e.now),this.zone),entryMinute:s?T(new Date(s.entry_at),this.zone):null,exitMinute:s?T(new Date(s.exit_at),this.zone):null},o=this.deviceLock(t),c=a("view.windows_count",{count:t.windows.length});if(dt(t.entity_id)==="onoff"&&t.mode==="schedule"){let h=t.windows.filter(g=>g.settings.on!==!1).map(g=>({from:g.from,to:g.to}));return l`<shabbat-dial
        .pins=${R(h)}
        .display=${r.display}
        .nowMinute=${r.nowMinute}
        .entryMinute=${r.entryMinute}
        .exitMinute=${r.exitMinute}
        .label=${t.name}
        .subLabel=${c}
        .locked=${o}
      ></shabbat-dial>`}let d=t.mode==="always"?[{id:"always",from:"00:00",to:"24:00",settings:t.settings}]:t.mode==="schedule"?t.windows:[];return l`<shabbat-window-ring
      .windows=${d}
      .display=${r.display}
      .nowMinute=${r.nowMinute}
      .entryMinute=${r.entryMinute}
      .exitMinute=${r.exitMinute}
      .activeWindow=${t.window_now}
      .label=${t.name}
      .subLabel=${t.mode==="schedule"?c:""}
      .locked=${o}
    ></shabbat-window-ring>`}deviceCard(t){let e=t.entity_id?this.hass.states[t.entity_id]?.state:void 0;return l`<div
      class="card zone ${t.skipped?"skipped":""}"
      title=${this.can("admin")?a("view.edit_hint"):""}
      @dblclick=${s=>this.onDouble(s,"device",t.id)}
    >
      <h3>
        ${t.name}
        <span class="badge">${t.skipped?a("view.skipped"):e??"-"}</span>
        ${this.editButton("device",t.id)}
      </h3>
      ${this.deviceClock(t)}
      ${t.skipped?l`<div class="muted">
            ${t.skip_behavior_now==="off"?a("view.skip_off_device"):a("view.skip_none")}
          </div>`:p}
      <div class="foot">
        ${b({label:a("view.active_this_shabbat"),value:!t.skipped,onChange:s=>this.skip("device",t.id,!s),trueText:a("toggle.active"),falseText:a("toggle.skipped"),disabled:!this.can("member")||this.started()||!t.enabled})}
        ${this.scheduleList(this.deviceItems(t),this.deviceNote(t))}
      </div>
    </div>`}statusBar(){let t=this.snapshot,e=s=>this.run(()=>this.api.call("set_plan",{plan:s}));return l`<div class="status">
      ${this.renderMenuButton()}
      <h1>🕯️ ${a("view.title")}</h1>
      <span class="badge">${a(`phase.${t.status.phase}`)}</span>
      <span>${a("view.decision")}: <strong>${a(`plan.${t.status.plan}`)}</strong></span>
      <span class="muted">
        ${t.phones.map(s=>`${s.name}: ${a(`presence.${s.presence??"unknown"}`)}`).join(" \xB7 ")}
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
    </div>`}timesCard(){let t=this.snapshot,e=t.cycle?.entry_at??t.next_entry,s=t.cycle?.exit_at??t.next_exit;if(!e||!s)return p;let{holiday:r,parasha:o}=t.calendar,c=r||(o?`${a("view.shabbat")} \xB7 ${o}`:a("view.shabbat")),d=new Date(t.now).getTime()>=new Date(e).getTime(),h=(g,v,x,L=!1)=>l`<div class="time">
      <span class="muted">${g}</span>
      <strong>${qe(v,this.zone,this.uiLanguage)}</strong>
      <span>${Ve(v,this.zone,this.uiLanguage,L)}</span>
      ${x?l`<span class="muted">${x}</span>`:p}
    </div>`;return l`<div class="card times" aria-label=${c}>
      <div class="times-title">🕯️ ${c}</div>
      <div class="times-row">
        ${h(a("view.candles"),e,d?"":Qt(t.now,e,this.uiLanguage))}
        ${h(a("view.havdalah"),s,d?Qt(t.now,s,this.uiLanguage):"",!0)}
      </div>
    </div>`}addItem(t){t.preventDefault();let e=t.currentTarget.querySelector("input[name=item]");e&&e.value.trim()&&this.run(()=>this.api.call("todo/add",{summary:e.value})).then(s=>{s&&(e.value="")})}checklist(){let t=this.snapshot;return l`<div class="card">
      <strong>${a("view.checklist")}</strong>
      <ul>
        ${t.checklist.map(e=>l`<li class=${e.done?"done":""}>
            <label>
              <input
                type="checkbox"
                .checked=${e.done}
                ?disabled=${!this.can("member")}
                @change=${s=>this.run(()=>this.api.call("todo/update",{uid:e.uid,done:s.target.checked}))}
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
    </div>`}};u([m({type:Boolean})],N.prototype,"kiosk",2),u([f()],N.prototype,"arranging",2);$("shabbat-clock-view",N);var Ye=w`
  :host {
    display: block;
    box-sizing: border-box;
    min-height: 100%;
    background: var(--primary-background-color, #fafafa);
  }
`,te=class extends N{static{this.styles=[...N.styles,Ye]}},ee=class extends B{static{this.styles=[...B.styles,Ye]}},ie=class extends N{constructor(){super(...arguments);this.cardConfig={}}setConfig(t){this.cardConfig=t??{},this.kiosk=!!this.cardConfig.kiosk}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}};$("shabbat-clock-view-panel",te);$("shabbat-clock-settings-panel",ee);$("shabbat-clock-view-card",ie);var se=window;se.customCards=se.customCards??[];se.customCards.push({type:"shabbat-clock-view-card",name:"Shabbat Clock",description:"All the Shabbat clocks at once",preview:!1});
