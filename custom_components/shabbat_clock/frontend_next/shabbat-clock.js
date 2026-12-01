var Di=Object.defineProperty;var Ri=Object.getOwnPropertyDescriptor;var h=(s,i,t,e)=>{for(var n=e>1?void 0:e?Ri(i,t):i,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=(e?o(i,t,n):o(n))||n);return e&&n&&Di(i,t,n),n};var kt=globalThis,St=kt.ShadowRoot&&(kt.ShadyCSS===void 0||kt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ut=Symbol(),ke=new WeakMap,rt=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==Ut)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(St&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=ke.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&ke.set(t,i))}return i}toString(){return this.cssText}},tt=s=>new rt(typeof s=="string"?s:s+"",void 0,Ut),S=(s,...i)=>{let t=s.length===1?s[0]:i.reduce((e,n,r)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new rt(t,s,Ut)},Se=(s,i)=>{if(St)s.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),n=kt.litNonce;n!==void 0&&e.setAttribute("nonce",n),e.textContent=t.cssText,s.appendChild(e)}},Nt=St?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return tt(t)})(s):s;var{is:Ci,defineProperty:Pi,getOwnPropertyDescriptor:Li,getOwnPropertyNames:Oi,getOwnPropertySymbols:Ii,getPrototypeOf:Ui}=Object,Et=globalThis,Ee=Et.trustedTypes,Ni=Ee?Ee.emptyScript:"",Hi=Et.reactiveElementPolyfillSupport,ot=(s,i)=>s,lt={toAttribute(s,i){switch(i){case Boolean:s=s?Ni:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let t=s;switch(i){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},Tt=(s,i)=>!Ci(s,i),Te={attribute:!0,type:String,converter:lt,reflect:!1,useDefault:!1,hasChanged:Tt};Symbol.metadata??=Symbol("metadata"),Et.litPropertyMetadata??=new WeakMap;var H=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=Te){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),n=this.getPropertyDescriptor(i,e,t);n!==void 0&&Pi(this.prototype,i,n)}}static getPropertyDescriptor(i,t,e){let{get:n,set:r}=Li(this.prototype,i)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let c=n?.call(this);r?.call(this,o),this.requestUpdate(i,c,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Te}static _$Ei(){if(this.hasOwnProperty(ot("elementProperties")))return;let i=Ui(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(ot("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ot("properties"))){let t=this.properties,e=[...Oi(t),...Ii(t)];for(let n of e)this.createProperty(n,t[n])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let n=this._$Eu(t,e);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let n of e)t.unshift(Nt(n))}else i!==void 0&&t.push(Nt(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Se(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,e);if(n!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:lt).toAttribute(t,e.type);this._$Em=i,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(i,t){let e=this.constructor,n=e._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let r=e.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:lt;this._$Em=n;let c=o.fromAttribute(t,r.type);this[n]=c??this._$Ej?.get(n)??c,this._$Em=null}}requestUpdate(i,t,e,n=!1,r){if(i!==void 0){let o=this.constructor;if(n===!1&&(r=this[i]),e??=o.getPropertyOptions(i),!((e.hasChanged??Tt)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:n,wrapped:r},o){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??t??this[i]),r!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[n,r]of e){let{wrapped:o}=r,c=this[n];o!==!0||this._$AL.has(n)||c===void 0||this.C(n,void 0,r,c)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};H.elementStyles=[],H.shadowRootOptions={mode:"open"},H[ot("elementProperties")]=new Map,H[ot("finalized")]=new Map,Hi?.({ReactiveElement:H}),(Et.reactiveElementVersions??=[]).push("2.1.2");var Bt=globalThis,Ae=s=>s,At=Bt.trustedTypes,Me=At?At.createPolicy("lit-html",{createHTML:s=>s}):void 0,Oe="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,Ie="?"+j,zi=`<${Ie}>`,Y=document,dt=()=>Y.createComment(""),pt=s=>s===null||typeof s!="object"&&typeof s!="function",Kt=Array.isArray,ji=s=>Kt(s)||typeof s?.[Symbol.iterator]=="function",Ht=`[ 	
\f\r]`,ct=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,De=/-->/g,Re=/>/g,B=RegExp(`>|${Ht}(?:([^\\s"'>=/]+)(${Ht}*=${Ht}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ce=/'/g,Pe=/"/g,Ue=/^(?:script|style|textarea|title)$/i,Yt=s=>(i,...t)=>({_$litType$:s,strings:i,values:t}),l=Yt(1),k=Yt(2),gs=Yt(3),W=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Le=new WeakMap,K=Y.createTreeWalker(Y,129);function Ne(s,i){if(!Kt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Me!==void 0?Me.createHTML(i):i}var Fi=(s,i)=>{let t=s.length-1,e=[],n,r=i===2?"<svg>":i===3?"<math>":"",o=ct;for(let c=0;c<t;c++){let d=s[c],u,m,g=-1,E=0;for(;E<d.length&&(o.lastIndex=E,m=o.exec(d),m!==null);)E=o.lastIndex,o===ct?m[1]==="!--"?o=De:m[1]!==void 0?o=Re:m[2]!==void 0?(Ue.test(m[2])&&(n=RegExp("</"+m[2],"g")),o=B):m[3]!==void 0&&(o=B):o===B?m[0]===">"?(o=n??ct,g=-1):m[1]===void 0?g=-2:(g=o.lastIndex-m[2].length,u=m[1],o=m[3]===void 0?B:m[3]==='"'?Pe:Ce):o===Pe||o===Ce?o=B:o===De||o===Re?o=ct:(o=B,n=void 0);let $=o===B&&s[c+1].startsWith("/>")?" ":"";r+=o===ct?d+zi:g>=0?(e.push(u),d.slice(0,g)+Oe+d.slice(g)+j+$):d+j+(g===-2?c:$)}return[Ne(s,r+(s[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},ut=class s{constructor({strings:i,_$litType$:t},e){let n;this.parts=[];let r=0,o=0,c=i.length-1,d=this.parts,[u,m]=Fi(i,t);if(this.el=s.createElement(u,e),K.currentNode=this.el.content,t===2||t===3){let g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(n=K.nextNode())!==null&&d.length<c;){if(n.nodeType===1){if(n.hasAttributes())for(let g of n.getAttributeNames())if(g.endsWith(Oe)){let E=m[o++],$=n.getAttribute(g).split(j),N=/([.?@])?(.*)/.exec(E);d.push({type:1,index:r,name:N[2],strings:$,ctor:N[1]==="."?jt:N[1]==="?"?Ft:N[1]==="@"?Vt:it}),n.removeAttribute(g)}else g.startsWith(j)&&(d.push({type:6,index:r}),n.removeAttribute(g));if(Ue.test(n.tagName)){let g=n.textContent.split(j),E=g.length-1;if(E>0){n.textContent=At?At.emptyScript:"";for(let $=0;$<E;$++)n.append(g[$],dt()),K.nextNode(),d.push({type:2,index:++r});n.append(g[E],dt())}}}else if(n.nodeType===8)if(n.data===Ie)d.push({type:2,index:r});else{let g=-1;for(;(g=n.data.indexOf(j,g+1))!==-1;)d.push({type:7,index:r}),g+=j.length-1}r++}}static createElement(i,t){let e=Y.createElement("template");return e.innerHTML=i,e}};function et(s,i,t=s,e){if(i===W)return i;let n=e!==void 0?t._$Co?.[e]:t._$Cl,r=pt(i)?void 0:i._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,t,e)),e!==void 0?(t._$Co??=[])[e]=n:t._$Cl=n),n!==void 0&&(i=et(s,n._$AS(s,i.values),n,e)),i}var zt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,n=(i?.creationScope??Y).importNode(t,!0);K.currentNode=n;let r=K.nextNode(),o=0,c=0,d=e[0];for(;d!==void 0;){if(o===d.index){let u;d.type===2?u=new ht(r,r.nextSibling,this,i):d.type===1?u=new d.ctor(r,d.name,d.strings,this,i):d.type===6&&(u=new qt(r,this,i)),this._$AV.push(u),d=e[++c]}o!==d?.index&&(r=K.nextNode(),o++)}return K.currentNode=Y,n}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},ht=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=et(this,i,t),pt(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==W&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):ji(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&pt(this._$AH)?this._$AA.nextSibling.data=i:this.T(Y.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,n=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=ut.createElement(Ne(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===n)this._$AH.p(t);else{let r=new zt(n,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(i){let t=Le.get(i.strings);return t===void 0&&Le.set(i.strings,t=new ut(i)),t}k(i){Kt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,n=0;for(let r of i)n===t.length?t.push(e=new s(this.O(dt()),this.O(dt()),this,this.options)):e=t[n],e._$AI(r),n++;n<t.length&&(this._$AR(e&&e._$AB.nextSibling,n),t.length=n)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=Ae(i).nextSibling;Ae(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},it=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,n,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=t,this._$AM=n,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(i,t=this,e,n){let r=this.strings,o=!1;if(r===void 0)i=et(this,i,t,0),o=!pt(i)||i!==this._$AH&&i!==W,o&&(this._$AH=i);else{let c=i,d,u;for(i=r[0],d=0;d<r.length-1;d++)u=et(this,c[e+d],t,d),u===W&&(u=this._$AH[d]),o||=!pt(u)||u!==this._$AH[d],u===p?i=p:i!==p&&(i+=(u??"")+r[d+1]),this._$AH[d]=u}o&&!n&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},jt=class extends it{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},Ft=class extends it{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},Vt=class extends it{constructor(i,t,e,n,r){super(i,t,e,n,r),this.type=5}_$AI(i,t=this){if((i=et(this,i,t,0)??p)===W)return;let e=this._$AH,n=i===p&&e!==p||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,r=i!==p&&(e===p||n);n&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},qt=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){et(this,i)}};var Vi=Bt.litHtmlPolyfillSupport;Vi?.(ut,ht),(Bt.litHtmlVersions??=[]).push("3.3.3");var He=(s,i,t)=>{let e=t?.renderBefore??i,n=e._$litPart$;if(n===void 0){let r=t?.renderBefore??null;e._$litPart$=n=new ht(i.insertBefore(dt(),r),r,void 0,t??{})}return n._$AI(s),n};var Wt=globalThis,T=class extends H{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=He(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};T._$litElement$=!0,T.finalized=!0,Wt.litElementHydrateSupport?.({LitElement:T});var qi=Wt.litElementPolyfillSupport;qi?.({LitElement:T});(Wt.litElementVersions??=[]).push("4.2.2");function b(s,i){customElements.get(s)||customElements.define(s,i)}var Bi={attribute:!0,type:String,converter:lt,reflect:!1,hasChanged:Tt},Ki=(s=Bi,i,t)=>{let{kind:e,metadata:n}=t,r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),e==="setter"&&((s=Object.create(s)).wrapped=!0),r.set(t.name,s),e==="accessor"){let{name:o}=t;return{set(c){let d=i.get.call(this);i.set.call(this,c),this.requestUpdate(o,d,s,!0,c)},init(c){return c!==void 0&&this.C(o,void 0,s,c),c}}}if(e==="setter"){let{name:o}=t;return function(c){let d=this[o];i.call(this,c),this.requestUpdate(o,d,s,!0,c)}}throw Error("Unsupported decorator location: "+e)};function v(s){return(i,t)=>typeof t=="object"?Ki(s,i,t):((e,n,r)=>{let o=n.hasOwnProperty(r);return n.constructor.createProperty(r,e),o?Object.getOwnPropertyDescriptor(n,r):void 0})(s,i,t)}function f(s){return v({...s,state:!0,attribute:!1})}var Dt=class{constructor(i){this.hass=i}call(i,t={}){return this.hass.connection.sendMessagePromise({type:`shabbat_clock/${i}`,...t})}subscribe(i){return this.hass.connection.subscribeMessage(i,{type:"shabbat_clock/subscribe"})}};function mt(s){return s&&typeof s=="object"&&"message"in s?String(s.message):String(s)}var Rt=new Map,je={},Fe={},ze="";function Yi(s){return new URL(`./translations/${s}.json`,import.meta.url).toString()}async function Zt(s){if(Rt.has(s))return Rt.get(s);try{let i=await fetch(Yi(s)),t=i.ok?await i.json():{};return Rt.set(s,t),t}catch{return Rt.set(s,{}),{}}}var Wi=new Set(["he","ar","fa","ur"]);function Gt(s){return Wi.has(s.split("-")[0])?"rtl":"ltr"}async function Jt(s){if(s===ze)return;ze=s,Fe=await Zt("en");let i=s.split("-")[0],t=s!=="en"?await Zt(s):{};je={...i!==s&&i!=="en"?await Zt(i):{},...t}}function a(s,i={}){return(je[s]??Fe[s]??s).replace(/\{(\w+)\}/g,(e,n)=>String(i[n]??`{${n}}`))}function w(s){let{label:i,value:t,onChange:e,trueText:n,falseText:r,disabled:o}=s;return l`<span class="tog">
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
  </span>`}var Ve=`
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
`;var qe=s=>tt(`
  ${s} {
    --sc-line: var(--divider-color, #e4e4e7);
    --sc-soft: var(--secondary-background-color, #f4f5f7);
    --sc-accent: var(--primary-color, #03a9f4);
    --sc-on: var(--success-color, #43a047);
    --sc-radius: 16px;
  }
  ${s} .card {
    box-shadow: none;
    border: 1px solid var(--sc-line);
    border-radius: var(--sc-radius);
    padding: 16px;
  }
  ${s} button {
    border-radius: 999px;
    padding: 6px 14px;
    background: transparent;
    border-color: var(--sc-line);
  }
  ${s} button:hover:not(:disabled) {
    background: var(--sc-soft);
  }
  ${s} button.primary {
    background: var(--sc-accent);
    border-color: transparent;
    color: var(--text-primary-color, #fff);
  }
  ${s} button.primary:hover:not(:disabled) {
    filter: brightness(1.06);
    background: var(--sc-accent);
  }
  ${s} button.danger {
    border-color: transparent;
  }
  ${s} input,
  ${s} select,
  ${s} textarea {
    border-radius: 10px;
    padding: 7px 10px;
    border-color: var(--sc-line);
  }
  ${s} input:focus-visible,
  ${s} select:focus-visible,
  ${s} button:focus-visible {
    outline: 2px solid var(--sc-accent);
    outline-offset: 1px;
  }
  ${s} .seg {
    border-radius: 999px;
    background: var(--sc-soft);
    border: 0;
    padding: 2px;
    gap: 2px;
  }
  ${s} .seg button {
    border-radius: 999px;
    border: 0;
    background: transparent;
    padding: 4px 14px;
  }
  ${s} .seg button + button {
    border-inline-start: 0;
  }
  ${s} .seg button.chosen {
    background: var(--sc-accent);
    color: var(--text-primary-color, #fff);
  }
  ${s} .badge {
    background: var(--sc-soft);
    color: var(--secondary-text-color);
    padding: 2px 10px;
  }
  ${s} .error {
    border-radius: 12px;
  }
`);var M=class extends T{constructor(){super(...arguments);this.narrow=!1;this.snapshot=null;this.error="";this.ready=!1;this.unsubscribe=null;this.subscribing=!1;this.appliedLanguage=""}static{this.baseStyles=S`
    :host {
      display: block;
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    ${tt(Ve)}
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
    ${qe(":host")}
  
  `}get language(){return this.hass?.locale?.language??this.hass?.language??"en"}get uiLanguage(){return this.snapshot?.ui_language||this.language}get zone(){return this.snapshot?.time_zone??this.hass?.config?.time_zone??"UTC"}can(t){let e={none:0,viewer:1,member:2,admin:3};return e[this.snapshot?.role??"none"]>=e[t]}async run(t){try{return await t(),this.error="",!0}catch(e){return this.error=mt(e),!1}}willUpdate(t){t.has("hass")&&this.hass&&!this.api&&(this.api=new Dt(this.hass),this.start())}async applyLanguage(t){let e=t?.ui_language||this.language;e!==this.appliedLanguage&&(this.appliedLanguage=e,await Jt(e),this.dir=Gt(e),this.requestUpdate())}async start(){this.appliedLanguage=this.language,await Jt(this.language),this.dir=Gt(this.language),this.ready=!0,await this.connect()}async connect(){if(!(this.subscribing||this.unsubscribe)){this.subscribing=!0;try{this.unsubscribe=await this.api.subscribe(t=>{if(t?.reauth){this.unsubscribe?.(),this.unsubscribe=null,this.connect();return}this.snapshot=t,this.applyLanguage(t)})}catch(t){this.error=mt(t)}finally{this.subscribing=!1}}}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe?.(),this.unsubscribe=null}connectedCallback(){super.connectedCallback(),this.api&&this.connect()}renderLanguagePicker(){let t=this.snapshot;if(!t||t.role==="none")return p;let e=r=>{try{return new Intl.DisplayNames([r],{type:"language"}).of(r)??r}catch{return r}},n=t.ui_language??"auto";return l`<label class="lang">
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
    </button>`:p}noAccess(){return a("page.no_access")}};h([v({attribute:!1})],M.prototype,"hass",2),h([v({type:Boolean})],M.prototype,"narrow",2),h([f()],M.prototype,"snapshot",2),h([f()],M.prototype,"error",2),h([f()],M.prototype,"ready",2);var Zi="/shabbat-clock-settings-next";function Be(s,i){return`${Zi}?edit=${s}:${encodeURIComponent(i)}`}function Ke(s){let i=new URLSearchParams(s).get("edit");if(!i)return null;let t=i.indexOf(":"),e=i.slice(0,t),n=i.slice(t+1);return e!=="zone"&&e!=="device"||!n?null:{kind:e,id:n}}function Ye(s){history.pushState(null,"",s),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}var Gi={switch:"onoff",input_boolean:"onoff",fan:"fan",climate:"climate",cover:"cover",media_player:"media",scene:"activation",script:"activation"};function Z(s){return s?Gi[s.split(".")[0]]??null:null}var U=s=>Array.isArray(s)?s.map(String):void 0;function We(s,i={}){switch(s){case"onoff":return[{key:"on",type:"bool"}];case"fan":return[{key:"on",type:"bool"},{key:"percentage",type:"number",min:0,max:100,step:1},...U(i.preset_modes)?[{key:"preset_mode",type:"select",options:U(i.preset_modes)}]:[]];case"climate":{let t=[{key:"hvac_mode",type:"select",options:U(i.hvac_modes)??["off","cool","heat"]}],e=i.target_temp_low!==void 0&&i.target_temp_high!==void 0,n={type:"number",min:i.min_temp,max:i.max_temp,step:i.target_temp_step??.5};return e?t.push({key:"target_temp_low",...n},{key:"target_temp_high",...n}):t.push({key:"temperature",...n}),U(i.fan_modes)&&t.push({key:"fan_mode",type:"select",options:U(i.fan_modes)}),U(i.preset_modes)&&t.push({key:"preset_mode",type:"select",options:U(i.preset_modes)}),U(i.swing_modes)&&t.push({key:"swing_mode",type:"select",options:U(i.swing_modes)}),t}case"cover":return[{key:"state",type:"select",options:["open","closed"]},{key:"position",type:"number",min:0,max:100,step:1},{key:"tilt_position",type:"number",min:0,max:100,step:1}];case"media":return[{key:"on",type:"bool"}];case"activation":return[{key:"activate",type:"bool"}]}}function Xt(s,i={}){switch(s){case"onoff":case"fan":return{on:!0};case"media":return{on:!1};case"activation":return{activate:!0};case"cover":return{state:"closed"};case"climate":return{hvac_mode:(U(i.hvac_modes)??[]).find(e=>e!=="off")??"cool",temperature:i.min_temp&&i.max_temp?Math.round((i.min_temp+i.max_temp)/2):24}}}function Ze(s,i){let t={};for(let[e,n]of Object.entries(i))n===""||n===void 0||n===null||Number.isNaN(n)||(t[e]=n);return s==="cover"&&"state"in t&&"position"in t&&delete t.state,s==="climate"&&"temperature"in t&&("target_temp_low"in t||"target_temp_high"in t)&&delete t.temperature,t}function F(s){let i=[];return s.hvac_mode&&i.push(String(s.hvac_mode)),s.temperature!==void 0&&i.push(`${s.temperature}\xB0`),s.target_temp_low!==void 0&&i.push(`${s.target_temp_low}\u2013${s.target_temp_high}\xB0`),s.fan_mode&&i.push(String(s.fan_mode)),s.percentage!==void 0&&i.push(`${s.percentage}%`),s.position!==void 0&&i.push(`${s.position}%`),s.state&&i.push(String(s.state)),s.on!==void 0&&i.length===0&&i.push(s.on?"on":"off"),s.activate&&i.push("\u25B6"),s.program&&i.push(String(s.program)),i.join(" ")}var Ge=["none","motion","heating","water","access"];var ee=["state","in","not_in","above","below"],ft="{{program}}",Qe={switch:["turn_on","turn_off"],input_boolean:["turn_on","turn_off"],button:["press"],input_button:["press"],select:["select_option"],input_select:["select_option"],number:["set_value"],input_number:["set_value"],script:["turn_on"],scene:["turn_on"]},yn=Object.keys(Qe),Ji=["button","input_button","switch","input_boolean","script","scene"],ti=s=>s.split(".")[0]??"";function ie(s){return Qe[ti(s)]??[]}function ei(s){return!!s&&Ji.includes(ti(s))}function vt(){return{entity:"",op:"state",value:"",label:""}}function ii(){return{entity:"",action:"turn_on",value:"",verify_state:""}}function se(){return{prepare_steps:[],ready_when:[vt()],started_when:null,finished_when:null,after_finish_steps:[],retry_every_minutes:10,max_starts_per_shabbat:2,max_runtime_minutes:240}}var Xi=s=>s.split(",").map(i=>i.trim()).filter(Boolean);function Qt(s){let i={entity:s.entity.trim()};return s.op==="in"||s.op==="not_in"?i[s.op]=Xi(s.value):s.op==="above"||s.op==="below"?i[s.op]=Number(s.value):i.state=s.value.trim(),s.label.trim()&&(i.label=s.label.trim()),i}function Je(s){let i={};s.action==="select_option"?i.option=s.value.trim()||ft:s.action==="set_value"&&s.value.trim()!==""&&(i.value=Number(s.value));let t={entity:s.entity.trim(),action:s.action,data:i};return s.verify_state.trim()&&(t.verify={entity:s.entity.trim(),state:s.verify_state.trim(),timeout_seconds:20}),t}var gt=s=>s.filter(i=>i.entity.trim()!=="");function si(s){let i=s.started_when&&s.started_when.entity.trim()?s.started_when:null,t=s.finished_when&&s.finished_when.entity.trim()?s.finished_when:null;return{prepare_steps:gt(s.prepare_steps).map(Je),ready_when:gt(s.ready_when).map(Qt),started_when:i?{...Qt(i),timeout_minutes:i.timeout_minutes}:null,finished_when:t?{...Qt(t),stable_minutes:t.stable_minutes}:null,after_finish_steps:gt(s.after_finish_steps).map(Je),retry_every_minutes:s.retry_every_minutes,max_starts_per_shabbat:s.max_starts_per_shabbat,max_runtime_minutes:s.max_runtime_minutes}}function te(s){let i=ee.find(e=>e in s)??"state",t=Array.isArray(s[i])?s[i].join(", "):String(s[i]??"");return{entity:s.entity??"",op:i,value:t,label:s.label??""}}function Xe(s){let i=s.data??{};return{entity:s.entity??"",action:s.action??"turn_on",value:String(i.option??i.value??""),verify_state:s.verify?.state??""}}function ne(s){return{prepare_steps:(s.prepare_steps??[]).map(Xe),ready_when:(s.ready_when??[]).map(te),started_when:s.started_when?{...te(s.started_when),timeout_minutes:s.started_when.timeout_minutes??5}:null,finished_when:s.finished_when?{...te(s.finished_when),stable_minutes:s.finished_when.stable_minutes??10}:null,after_finish_steps:(s.after_finish_steps??[]).map(Xe),retry_every_minutes:s.retry_every_minutes??10,max_starts_per_shabbat:s.max_starts_per_shabbat??2,max_runtime_minutes:s.max_runtime_minutes??240}}function ni(s,i){for(let t of s.prepare_steps){if(t.action!=="select_option"||t.value&&t.value!==ft)continue;let e=i[t.entity]?.attributes?.options;if(Array.isArray(e))return e.map(String)}return[]}function ai(s){return s.prepare_steps.some(i=>i.entity.trim()&&i.action==="select_option"&&(!i.value.trim()||i.value===ft))}function ri(s,i){let t=[];i||t.push("cycle.problem.no_windows"),gt(s.ready_when).length||t.push("cycle.problem.no_ready");for(let e of[...gt(s.ready_when),...s.started_when?[s.started_when]:[],...s.finished_when?[s.finished_when]:[]])e.entity.trim()&&((e.op==="above"||e.op==="below")&&e.value.trim()===""&&t.push("cycle.problem.number"),e.op!=="above"&&e.op!=="below"&&e.value.trim()===""&&t.push("cycle.problem.value"));return[...new Set(t)]}var Qi="shabbat-entities",bt=s=>Number(s.target.value),G=s=>s.target.value;function li(s,i){return l`<label class="field">${a("cycle.entity")}
    <input list=${Qi} .value=${s} @change=${t=>i(G(t))} /></label>`}function ae(s,i,t=p){return l`<div class="row">
    ${li(s.entity,e=>i({...s,entity:e}))}
    <label class="field">${a("cycle.op")}
      <select @change=${e=>i({...s,op:G(e)})}>
        ${ee.map(e=>l`<option value=${e} ?selected=${s.op===e}>${a(`cycle.op.${e}`)}</option>`)}
      </select></label>
    <label class="field">${a(s.op==="in"||s.op==="not_in"?"cycle.values":"cycle.value")}
      <input style="width:130px" .value=${s.value} @change=${e=>i({...s,value:G(e)})} /></label>
    <label class="field">${a("cycle.label")}
      <input style="width:100px" .value=${s.label} @change=${e=>i({...s,label:G(e)})} /></label>
    ${t}
  </div>`}function oi(s,i,t){let e=(n,r)=>i(s.map((o,c)=>c===n?r:o));return l`${s.map((n,r)=>{let o=ie(n.entity);return l`<div class="row">
      ${li(n.entity,c=>e(r,{...n,entity:c,action:ie(c)[0]??n.action}))}
      <label class="field">${a("cycle.action")}
        <select @change=${c=>e(r,{...n,action:G(c)})}>
          ${(o.length?o:[n.action]).map(c=>l`<option value=${c} ?selected=${n.action===c}>${c}</option>`)}
        </select></label>
      ${n.action==="select_option"||n.action==="set_value"?l`<label class="field">${a(n.action==="set_value"?"cycle.value":"cycle.option")}
            <input style="width:130px" placeholder=${n.action==="select_option"?ft:""} .value=${n.value}
              @change=${c=>e(r,{...n,value:G(c)})} /></label>`:p}
      <label class="field">${a("cycle.verify_state")}
        <input style="width:90px" .value=${n.verify_state} @change=${c=>e(r,{...n,verify_state:G(c)})} /></label>
      <button class="danger" @click=${()=>i(s.filter((c,d)=>d!==r))}>✕</button>
    </div>`})}
  <button @click=${()=>i([...s,ii()])}>＋ ${a(t)}</button>`}function ci(s,i){let t=e=>i({...s,...e});return l`
    <h3>${a("cycle.ready_title")}</h3>
    <div class="muted">${a("cycle.ready_help")}</div>
    ${s.ready_when.map((e,n)=>ae(e,r=>t({ready_when:s.ready_when.map((o,c)=>c===n?r:o)}),l`<button class="danger" @click=${()=>t({ready_when:s.ready_when.filter((r,o)=>o!==n)})}>✕</button>`))}
    <button @click=${()=>t({ready_when:[...s.ready_when,vt()]})}>＋ ${a("cycle.add_ready")}</button>

    <h3>${a("cycle.prepare_title")}</h3>
    <div class="muted">${a("cycle.prepare_help")}</div>
    ${oi(s.prepare_steps,e=>t({prepare_steps:e}),"cycle.add_step")}

    <h3>${a("cycle.started_title")}</h3>
    <div class="muted">${a("cycle.started_help")}</div>
    ${s.started_when?ae(s.started_when,e=>t({started_when:{...e,timeout_minutes:s.started_when.timeout_minutes}}),l`<label class="field">${a("cycle.timeout")}
              <input type="number" min="1" max="60" style="width:70px" .value=${String(s.started_when.timeout_minutes)}
                @change=${e=>t({started_when:{...s.started_when,timeout_minutes:bt(e)}})} /></label>
            <button class="danger" @click=${()=>t({started_when:null})}>✕</button>`):l`<button @click=${()=>t({started_when:{...vt(),timeout_minutes:5}})}>＋ ${a("cycle.add_started")}</button>`}

    <h3>${a("cycle.finished_title")}</h3>
    <div class="muted">${a("cycle.finished_help")}</div>
    ${s.finished_when?ae(s.finished_when,e=>t({finished_when:{...e,stable_minutes:s.finished_when.stable_minutes}}),l`<label class="field">${a("cycle.stable")}
              <input type="number" min="0" max="120" style="width:70px" .value=${String(s.finished_when.stable_minutes)}
                @change=${e=>t({finished_when:{...s.finished_when,stable_minutes:bt(e)}})} /></label>
            <button class="danger" @click=${()=>t({finished_when:null})}>✕</button>`):l`<button @click=${()=>t({finished_when:{...vt(),op:"below",stable_minutes:10}})}>＋ ${a("cycle.add_finished")}</button>`}

    <h3>${a("cycle.after_title")}</h3>
    ${oi(s.after_finish_steps,e=>t({after_finish_steps:e}),"cycle.add_step")}

    <h3>${a("cycle.limits_title")}</h3>
    <div class="row">
      <label class="field">${a("cycle.retry_every")}
        <input type="number" min="1" max="120" style="width:80px" .value=${String(s.retry_every_minutes)} @change=${e=>t({retry_every_minutes:bt(e)})} /></label>
      <label class="field">${a("cycle.max_starts")}
        <input type="number" min="1" max="6" style="width:80px" .value=${String(s.max_starts_per_shabbat)} @change=${e=>t({max_starts_per_shabbat:bt(e)})} /></label>
      <label class="field">${a("cycle.max_runtime")}
        <input type="number" min="10" max="1440" style="width:90px" .value=${String(s.max_runtime_minutes)} @change=${e=>t({max_runtime_minutes:bt(e)})} /></label>
    </div>`}function Ct(s){return s?l`<div class="muted">
    ${a("cycle.starts",{done:s.starts_done,max:s.starts_max??"?"})}
    ${s.runs.map(i=>l`<div>${i.day} · ${i.window} · ${a(`cycle.status.${i.status}`)}${i.not_ready?.length?` (${i.not_ready.join(", ")})`:""}</div>`)}
  </div>`:p}var D={zero:"top",direction:"cw",grid_minutes:15};function _(s){let i=/^(\d{1,2}):(\d{2})$/.exec(s);if(!i)throw new Error(`Invalid time ${s}`);let t=Number(i[1]),e=Number(i[2]);if(e>59||t>24||t===24&&e!==0)throw new Error(`Invalid time ${s}`);return t*60+e}function J(s){let i=(s%1440+1440)%1440,t=Math.floor(i/60),e=i%60;return`${String(t).padStart(2,"0")}:${String(e).padStart(2,"0")}`}var di=s=>Math.floor((s+15/2)/15);function L(s){let i=new Array(96).fill(!1);for(let t of s){let e=_(t.from),n=_(t.to);if(e===0&&n===1440)return new Array(96).fill(!0);let r=di(e)%96,o=di(n)%96;if(r!==o)for(;r!==o;)i[r]=!0,r=(r+1)%96}return i}function yt(s){if(s.length!==96)throw new Error("Expected 96 pins");if(s.every(Boolean))return[{from:"00:00",to:"24:00"}];if(!s.some(Boolean))return[];let i=s.indexOf(!1),t=[],e=null;for(let n=1;n<=96;n++){let r=(i+n)%96;s[r]?e===null&&(e=r):e!==null&&(t.push([e,r]),e=null)}return t.sort((n,r)=>n[0]-r[0]),t.map(([n,r])=>({from:J(n*15),to:J(r*15)}))}function re(s,i=D){let t=(s+.5)/96*360;return(((i.direction==="cw"?t:-t)+(i.zero==="top"?0:180))%360+360)%360}function pi(s,i=D){let t=s-(i.zero==="top"?0:180);return i.direction==="ccw"&&(t=-t),t=(t%360+360)%360,Math.min(95,Math.floor(t/360*96))}function ui(s,i){return(Math.atan2(s,-i)*180/Math.PI%360+360)%360}function hi(s,i){if(s===i)return[i];let t=(i-s+96)%96,e=(s-i+96)%96,n=t<=e?1:-1,r=Math.min(t,e),o=[];for(let c=1;c<=r;c++)o.push((s+n*c+96)%96);return o}var oe={allOn:()=>new Array(96).fill(!0),allOff:()=>new Array(96).fill(!1),invert:s=>s.map(i=>!i),offNight:()=>L([{from:"09:00",to:"01:00"}]),eveningUntilMidnight:()=>L([{from:"17:00",to:"24:00"}])};function Pt(s){return s.filter(Boolean).length}function A(s,i){let t=new Intl.DateTimeFormat("en-GB",{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).formatToParts(s),e=Number(t.find(r=>r.type==="hour")?.value??0)%24,n=Number(t.find(r=>r.type==="minute")?.value??0);return e*60+n}function z(s,i,t,e=D,n=100){let r=m=>{let g=m/1440*360;return((e.direction==="cw"?g:-g)+(e.zero==="top"?0:180))*(Math.PI/180)},o=m=>{let g=r(m);return`${(n+t*Math.sin(g)).toFixed(2)} ${(n-t*Math.cos(g)).toFixed(2)}`},d=((i-s)%1440+1440)%1440>1440/2?1:0,u=e.direction==="cw"?1:0;return`M ${o(s)} A ${t} ${t} 0 ${d} ${u} ${o(i)}`}function st(s,i=D){let t=s/1440*360;return(((i.direction==="cw"?t:-t)+(i.zero==="top"?0:180))%360+360)%360}function mi(s){let i=new Set;for(let t of s){let e=t-t%2;i.add(e),i.add(e+1)}return[...i]}var x=class extends T{constructor(){super(...arguments);this.error="";this.notice=""}static{this.styles=[M.baseStyles,S`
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
    `]}async run(t,e=""){try{return await t(),this.error="",this.notice=e,!0}catch(n){return this.error=mt(n),this.notice="",!1}}feedback(){return l`${this.error?l`<div class="error">${this.error}</div>`:p}
    ${this.notice?l`<div class="notice">${this.notice}</div>`:p}`}};h([v({attribute:!1})],x.prototype,"api",2),h([v({attribute:!1})],x.prototype,"snapshot",2),h([v({attribute:!1})],x.prototype,"hass",2),h([f()],x.prototype,"error",2),h([f()],x.prototype,"notice",2);var nt=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"],le=s=>({id:s.id,revision:s.revision,name:s.name,entity:s.entity,entityId:s.entity_id??"",enabled:s.enabled,mode:s.mode,settings:{...s.settings},windows:s.windows.map(i=>({...i,settings:{...i.settings}})),outside_behavior:s.outside_behavior,outside_settings:{...s.outside_settings},entry_behavior:s.entry_behavior,entry_settings:{...s.entry_settings},exit_action:s.exit_action,exit_settings:{...s.exit_settings},away_action:s.away_action,away_settings:{...s.away_settings},skip_behavior:s.skip_behavior,safety:{...s.safety,acks:[...s.safety.acks??[]]},guard:{...s.guard},lead_actions:s.lead_actions.map(i=>({...i})),exit_actions:s.exit_actions.map(i=>({...i})),suspend_windows_during_native:s.suspend_windows_during_native,cycle:s.cycle?ne(s.cycle):null,ackCycle:!1}),R=class extends x{constructor(){super(...arguments);this.selectId="";this.draft=null;this.found=[];this.filter="";this.picking=!1;this.preview=null;this.previewProjected=!1;this.suggestions=[];this.powerSensors=[];this.showAll=!1;this.cycleSuggestion=null}updated(){if(this.selectId&&!this.draft&&!this.picking){let t=this.snapshot?.devices.find(e=>e.id===this.selectId);t&&this.edit(t)}}get attrs(){return this.draft?this.hass.states[this.draft.entityId]?.attributes??{}:{}}get adapter(){return this.draft?Z(this.draft.entityId):null}patch(t){this.draft&&(this.draft={...this.draft,...t})}async startAdding(){this.picking=!0,this.draft=null,await this.run(async()=>{this.found=await this.api.call("device/discover")})}async pick(t){let e=Z(t.entity_id),n=t.adapter==="cycle";this.picking=!1,this.draft={id:null,revision:null,name:t.name,entity:t.entity,entityId:t.entity_id,enabled:!0,mode:"schedule",settings:e?Xt(e,this.hass.states[t.entity_id]?.attributes):{},windows:[],outside_behavior:"off",outside_settings:{},entry_behavior:"follow_windows",entry_settings:{},exit_action:"none",exit_settings:{},away_action:"off",away_settings:{},skip_behavior:"off",safety:{class:t.default_safety,acks:[]},guard:e==="climate"?{min_off_minutes:5,min_on_minutes:5,verify_delay_seconds:10}:{},lead_actions:[],exit_actions:[],suspend_windows_during_native:!1,cycle:n?se():null,ackCycle:!1},await this.loadAux(t.entity)}async loadAux(t){this.suggestions=await this.api.call("device/suggest",{entity:t}).catch(()=>[]),this.cycleSuggestion=this.draft?.cycle?(await this.api.call("device/suggest_cycle",{entity:t}).catch(()=>null))?.suggestion??null:null;let e=await this.api.call("device/power_sensors",{entity:t}).catch(()=>[]);this.powerSensors=Array.isArray(e)?e:[]}async edit(t){this.draft=le(t),this.picking=!1,await this.loadAux(t.entity)}async save(){let t=this.draft;if(t.cycle)return this.saveCycle(t);let e=this.adapter,n=o=>Ze(e,o),r={name:t.name,entity:t.entity,enabled:t.enabled,mode:t.mode,settings:n(t.settings),windows:t.windows.map(o=>({id:o.id,from:o.from,to:o.to,settings:n(o.settings)})),outside_behavior:t.outside_behavior,outside_settings:n(t.outside_settings),entry_behavior:t.entry_behavior,entry_settings:n(t.entry_settings),exit_action:t.exit_action,exit_settings:n(t.exit_settings),away_action:t.away_action,away_settings:n(t.away_settings),skip_behavior:t.skip_behavior,safety:t.safety,guard:t.guard,lead_actions:t.lead_actions,exit_actions:t.exit_actions,suspend_windows_during_native:t.suspend_windows_during_native};await this.run(async()=>{let o=await this.api.call("device/save",{...t.id?{device_id:t.id,expected_revision:t.revision}:{},fields:r});this.draft=le({...o,entity_id:t.entityId})},a("settings.saved"))}async saveCycle(t){let e={name:t.name,entity:t.entity,enabled:t.enabled,windows:t.windows.map(n=>({id:n.id,from:n.from,to:n.to,settings:n.settings.program?{program:n.settings.program}:{}})),safety:{...t.safety,class:"appliance",...t.ackCycle?{ack_cycle:!0}:{}},lead_actions:t.lead_actions,exit_actions:t.exit_actions,cycle:si(t.cycle)};await this.run(async()=>{let n=await this.api.call("device/save",{...t.id?{device_id:t.id,expected_revision:t.revision}:{},fields:e});this.draft=le({...n,entity_id:t.entityId})},a("settings.saved"))}async deleteDevice(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("device/delete",{device_id:this.draft.id}),this.draft=null})}async showPreview(){await this.run(async()=>{let t=await this.api.call("simulate");this.preview=t.events,this.previewProjected=!!t.projected})}fieldInput(t,e,n){let r=e[t.key],o=a(`field.${t.key}`),c=d=>n({...e,[t.key]:d});if(t.type==="bool"){let d=r===void 0?t.key==="on":r===!0;return w({label:o,value:d,onChange:c,trueText:a(`field.${t.key}.true`),falseText:a(`field.${t.key}.false`)})}return t.type==="select"?l`<label class="field">${o}
        <select @change=${d=>c(d.target.value||void 0)}>
          <option value="">—</option>
          ${t.options.map(d=>l`<option value=${d} ?selected=${r===d}>${d}</option>`)}
        </select></label>`:l`<label class="field">${o}
      <input type="number" style="width:90px" min=${t.min??p} max=${t.max??p}
        step=${t.step??p} .value=${r===void 0?"":String(r)}
        @change=${d=>{let u=d.target.value;c(u===""?void 0:Number(u))}} /></label>`}settingsForm(t,e){let n=this.adapter;return n?l`<span class="row">${We(n,this.attrs).map(r=>this.fieldInput(r,t,e))}</span>`:p}ring(t){let e=this.snapshot.display??D;return l`<svg viewBox="0 0 200 200" style="max-width:260px;direction:ltr" role="img"
      aria-label=${a("settings.windows")}>
      <circle cx="100" cy="100" r="80" fill="none" stroke="var(--divider-color,#ccc)" stroke-width="14" />
      ${t.windows.map((n,r)=>{try{let o=_(n.from),c=_(n.to),d=z(o,c===1440&&o===0?1439.9:c,80,e);return k`<path d=${d} fill="none" stroke=${nt[r%nt.length]} stroke-width="14"
            stroke-dasharray=${r%2?"6 2":"none"}><title>${n.from}–${n.to} ${F(n.settings)}</title></path>`}catch{return p}})}
      <text x="100" y="104" text-anchor="middle" font-size="9" fill="currentColor">${t.windows.length} ${a("settings.windows")}</text>
    </svg>`}windowsEditor(t){let e=this.adapter,n=(r,o)=>{let c=[...t.windows];c[r]=o,this.patch({windows:c})};return l`<h3>${a("settings.windows")}</h3>
      <div class="row">${this.ring(t)}
        <div class="wins">
          ${t.windows.map((r,o)=>l`<div class="row" style="border-inline-start:6px solid ${nt[o%nt.length]};padding-inline-start:6px">
              <input type="time" step="900" .value=${r.from} @change=${c=>n(o,{...r,from:c.target.value})} />
              <input type="time" step="900" .value=${r.to==="24:00"?"00:00":r.to}
                @change=${c=>n(o,{...r,to:c.target.value})} />
              ${this.settingsForm(r.settings,c=>n(o,{...r,settings:c}))}
              <button class="danger" @click=${()=>this.patch({windows:t.windows.filter((c,d)=>d!==o)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let r=t.windows.at(-1),o=r?r.to:"20:00",c=_(o==="24:00"?"00:00":o),d=(c+180)%1440,u=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;this.patch({windows:[...t.windows,{id:`w${Date.now()%1e5}`,from:u(c),to:u(d),settings:Xt(e,this.attrs)}]})}}>＋ ${a("settings.add_window")}</button>
        </div>
      </div>`}cycleWindows(t){let e=t.cycle,n=ni(e,this.hass.states),r=ai(e),o=(c,d)=>{let u=[...t.windows];u[c]=d,this.patch({windows:u})};return l`<h3>${a("cycle.windows_title")}</h3>
      <div class="muted">${a("cycle.windows_help")}</div>
      <div class="row">${this.ring(t)}
        <div>
          ${t.windows.map((c,d)=>l`<div class="row" style="border-inline-start:6px solid ${nt[d%nt.length]};padding-inline-start:6px">
              <label class="field">${a("cycle.from")}<input type="time" step="900" .value=${c.from}
                @change=${u=>o(d,{...c,from:u.target.value})} /></label>
              <label class="field">${a("cycle.to")}<input type="time" step="900" .value=${c.to==="24:00"?"00:00":c.to}
                @change=${u=>o(d,{...c,to:u.target.value})} /></label>
              ${r?n.length?l`<label class="field">${a("cycle.program")}
                      <select @change=${u=>o(d,{...c,settings:{program:u.target.value}})}>
                        <option value="">—</option>
                        ${n.map(u=>l`<option value=${u} ?selected=${c.settings.program===u}>${u}</option>`)}
                      </select></label>`:l`<label class="field">${a("cycle.program")}<input style="width:130px" .value=${c.settings.program??""}
                      @change=${u=>o(d,{...c,settings:{program:u.target.value}})} /></label>`:p}
              <button class="danger" @click=${()=>this.patch({windows:t.windows.filter((u,m)=>m!==d)})}>✕</button>
            </div>`)}
          <button @click=${()=>{let c=t.windows.at(-1),d=c?_(c.to==="24:00"?"00:00":c.to):1230,u=(d+120)%1440,m=g=>`${String(Math.floor(g/60)).padStart(2,"0")}:${String(g%60).padStart(2,"0")}`;this.patch({windows:[...t.windows,{id:`w${Date.now()%1e5}`,from:m(d),to:m(u),settings:{}}]})}}>＋ ${a("cycle.add_window")}</button>
        </div>
      </div>`}cycleEditor(t){let e=t.cycle,n=this.snapshot?.devices.find(c=>c.id===t.id)?.cycle_status,r=ri(e,t.windows.length),o=(t.safety.acks?.length??0)>0||t.ackCycle;return l`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter(c=>/^(switch|input_boolean|button|input_button|select|input_select|number|input_number|script|scene|sensor|binary_sensor)\./.test(c)).map(c=>l`<option value=${c}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${a("settings.name")}
          <input .value=${t.name} @input=${c=>this.patch({name:c.target.value})} /></label>
        <span class="muted">${t.entityId} · ${a("cycle.kind")}</span>
        ${w({value:t.enabled,onChange:c=>this.patch({enabled:c}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
      </div>
      <div class="muted">${a("cycle.intro")}</div>
      ${t.id?Ct(n):p}
      ${this.cycleSuggestion?l`<div class="warn">
            <button @click=${()=>this.patch({cycle:ne(this.cycleSuggestion.cycle)})}>
              ${a("cycle.fill",{name:this.cycleSuggestion.profile})}</button>
            <div class="muted">${a("cycle.fill_notes")}</div>
          </div>`:p}
      ${this.cycleWindows(t)}
      ${ci(e,c=>this.patch({cycle:c}))}
      <h3>${a("device.safety")}</h3>
      <div class="warn">
        ${a("cycle.ack_text")}
        ${w({label:a("cycle.ack"),value:o,onChange:c=>this.patch({ackCycle:c}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      </div>
      ${r.map(c=>l`<div class="warn">${a(c)}</div>`)}
      <div class="row">
        <button class="primary" ?disabled=${!t.name.trim()||!o||r.length>0} @click=${()=>this.save()}>${a("settings.save")}</button>
        ${t.id?l`<button class="danger" @click=${()=>this.deleteDevice()}>${a("settings.delete")}</button>`:p}
        <button @click=${()=>this.showPreview()}>${a("device.preview")}</button>
        ${Z(t.entityId)?l`<button @click=${()=>this.patch({cycle:null,windows:[],safety:{class:"none",acks:[]}})}>${a("cycle.make_normal")}</button>`:p}
      </div>
    </div>`}behaviour(t,e,n,r){let o=this.draft;return l`<div class="row"><label class="field">${t}
      <select @change=${c=>this.patch({[e]:c.target.value})}>
        ${n.map(c=>l`<option value=${c} ?selected=${o[e]===c}>${a(`device.opt.${c}`)}</option>`)}
      </select></label>
      ${r&&o[e]==="set"?this.settingsForm(o[r],c=>this.patch({[r]:c})):p}</div>`}actionRows(t,e){let n=e[t],r=(o,c)=>{let d=[...n];d[o]=c,this.patch({[t]:d})};return l`${n.map((o,c)=>l`<div class="row">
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
              ${w({label:a("device.restore"),value:!!o.restore,onChange:d=>r(c,{...o,restore:d}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}`}
        <label class="field">${a("device.verify_state")}
          <input style="width:80px" .value=${o.verify?.state??""}
            @change=${d=>{let u=d.target.value;r(c,{...o,verify:u?{entity:o.target?.entity,state:u,timeout_seconds:60}:null})}} /></label>
        <button class="danger" @click=${()=>this.patch({[t]:n.filter((d,u)=>u!==c)})}>✕</button>
      </div>`)}
    <button @click=${()=>this.patch({[t]:[...n,{target:{entity:""},action:"turn_on"}]})}>
      ＋ ${a(t==="lead_actions"?"device.add_lead":"device.add_exit")}</button>`}safety(t){let e=["heating","water","access"].includes(t.safety.class);return l`<h3>${a("device.safety")}</h3>
      <div class="row">
        <label class="field">${a("device.safety_class")}
          <select @change=${n=>this.patch({safety:{...t.safety,class:n.target.value}})}>
            ${Ge.map(n=>l`<option value=${n} ?selected=${t.safety.class===n}>${a(`safety.${n}`)}</option>`)}
          </select></label>
        <span class="muted">${a(`safety.${t.safety.class}.help`)}</span>
      </div>
      ${e?l`<div class="warn">
            ${a("device.safety_disclaimer")}
            <div class="row">
              ${w({label:a("device.allow_auto_on"),value:!!t.safety.allow_auto_on,onChange:n=>this.patch({safety:{...t.safety,allow_auto_on:n}}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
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
        ${ei(t.entityId)?l`<button @click=${()=>this.patch({cycle:se(),windows:[],safety:{class:"appliance",acks:[]}})}>${a("cycle.make_cycle")}</button>`:p}
        ${w({value:t.enabled,onChange:r=>this.patch({enabled:r}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
        <label class="field">${a("device.mode")}
          <select @change=${r=>this.patch({mode:r.target.value})}>
            ${["schedule","always","entry_only"].map(r=>l`<option value=${r} ?selected=${t.mode===r}>${a(`device.mode.${r}`)}</option>`)}
          </select></label>
      </div>
      ${t.mode==="schedule"?this.windowsEditor(t):p}
      ${t.mode==="always"?l`<h3>${a("device.always_settings")}</h3>${this.settingsForm(t.settings,r=>this.patch({settings:r}))}`:p}
      <details class="adv" ?open=${["heating","water","access"].includes(t.safety.class)}>
        <summary>${a("adv.title")}</summary>
        <div class="muted">${a("adv.help")}</div>
        <div class="muted">${a("adv.technical")}: ${t.entityId} · ${e??""}</div>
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
      ${w({label:a("device.suspend_windows"),value:t.suspend_windows_during_native,onChange:r=>this.patch({suspend_windows_during_native:r}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
      <h3>${a("device.exit_actions")}</h3>
      ${this.actionRows("exit_actions",t)}
      ${this.safety(t)}
      </details>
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
      </div>`}picker(){let t=this.filter.toLowerCase(),e=u=>!t||[u.entity_id,u.name,u.device_name,u.area,u.integration].some(m=>(m??"").toLowerCase().includes(t)),n=u=>u.hidden||u.category!==null,r=this.found.filter(e),o=this.showAll?r:r.filter(u=>!n(u)),c=r.length-o.length,d=[...new Set(o.map(u=>u.adapter))];return l`<div class="card">
      <input placeholder=${a("device.search")} .value=${this.filter} @input=${u=>this.filter=u.target.value} />
      ${d.map(u=>l`<h3>${a(`adapter.${u}`)}</h3>
        <ul class="pick">${o.filter(m=>m.adapter===u).map(m=>l`<li @click=${()=>this.pick(m)}>
          ${m.name} <span class="muted">${m.area?`${m.area} \xB7 `:""}${m.entity_id}</span>${m.in_use?l` <span class="badge">${a("device.in_use")}</span>`:p}</li>`)}</ul>`)}
      ${c>0||this.showAll?l`<button @click=${()=>this.showAll=!this.showAll}>${this.showAll?a("device.hide_noise"):a("device.show_noise",{count:c})}</button>`:p}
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
              ${e.name}<br /><span class="muted">${e.entity_id}</span></li>`)}
          </ul>
          <button @click=${()=>this.startAdding()}>＋ ${a("device.add")}</button>
        </div>
        ${this.picking?this.picker():this.draft?this.editor(this.draft):l`<div class="card muted">${a("device.pick")}</div>`}
      </div>
      ${this.previewBox()}`}};h([v()],R.prototype,"selectId",2),h([f()],R.prototype,"draft",2),h([f()],R.prototype,"found",2),h([f()],R.prototype,"filter",2),h([f()],R.prototype,"picking",2),h([f()],R.prototype,"preview",2),h([f()],R.prototype,"previewProjected",2),h([f()],R.prototype,"suggestions",2),h([f()],R.prototype,"powerSensors",2),h([f()],R.prototype,"showAll",2),h([f()],R.prototype,"cycleSuggestion",2);b("shabbatx-tab-devices",R);function ce(s){return s.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u0591-\u05c7]/g,"").replace(/[_\-.]+/g," ").trim()}function gi(s,i,t=[]){let e=ce(i).split(/\s+/).filter(Boolean),n=new Set(t),r=o=>ce(o.name).startsWith(e[0]??"")?0:1;return s.filter(o=>!n.has(o.id)).filter(o=>{let c=ce(`${o.name} ${o.sub??""}`);return e.every(d=>c.includes(d))}).sort((o,c)=>e.length?r(o)-r(c):0)}var de=60,V=class extends T{constructor(){super(...arguments);this.options=[];this.value=[];this.disabled=!1;this.adding=!1;this.query=""}static{this.styles=S`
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
  `}fire(t){this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:t}}))}add(t){this.fire([...this.value,t]),this.adding=!1,this.query=""}removeItem(t){this.fire(this.value.filter(e=>e!==t))}open(){this.adding=!0,this.updateComplete.then(()=>this.renderRoot.querySelector("input")?.focus())}onKey(t,e){t.key==="Escape"?(this.adding=!1,this.query=""):t.key==="Enter"&&e.length===1&&(t.preventDefault(),this.add(e[0].id))}render(){let t=new Map(this.options.map(n=>[n.id,n])),e=this.adding?gi(this.options,this.query,this.value):[];return l`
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
              ${e.slice(0,de).map(n=>l`<li
                  role="option"
                  tabindex="0"
                  @click=${()=>this.add(n.id)}
                  @keydown=${r=>r.key==="Enter"&&this.add(n.id)}
                >
                  ${n.name}<span class="sub">${n.sub??""}</span>
                </li>`)}
            </ul>
            ${e.length===0?l`<div class="empty">${a("list.none_found")}</div>`:e.length>de?l`<div class="count">${a("list.more",{count:e.length-de})}</div>`:p}
            <button @click=${()=>(this.adding=!1,this.query="")}>
              ${a("settings.close")}
            </button>
          </div>`:l`<button ?disabled=${this.disabled} @click=${()=>this.open()}>＋ ${a("list.add")}</button>`}
    `}};h([v({attribute:!1})],V.prototype,"options",2),h([v({attribute:!1})],V.prototype,"value",2),h([v({type:Boolean})],V.prototype,"disabled",2),h([f()],V.prototype,"adding",2),h([f()],V.prototype,"query",2);b("shabbatx-entity-list",V);var C=class extends T{constructor(){super(...arguments);this.pins=new Array(96).fill(!1);this.editable=!1;this.display=D;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.locked="";this.focused=0;this.painting=null;this.lastSlot=-1}static{this.styles=S`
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
  `}angleToSlot(t){let n=this.renderRoot.querySelector("svg").getBoundingClientRect(),r=t.clientX-(n.left+n.width/2),o=t.clientY-(n.top+n.height/2);return pi(ui(r,o),this.display)}set(t,e){let n=[...this.pins];for(let r of this.display.grid_minutes===30?mi(t):t)n[r]=e;this.emit(n)}emit(t){this.pins=t,this.dispatchEvent(new CustomEvent("pins-changed",{detail:{pins:t,ranges:yt(t)}}))}onDown(t){if(!this.editable||this.locked)return;let e=this.angleToSlot(t);this.painting=!this.pins[e],this.lastSlot=e,this.focused=e,t.currentTarget.setPointerCapture(t.pointerId),this.set([e],this.painting)}onMove(t){if(this.painting===null)return;let e=this.angleToSlot(t);e!==this.lastSlot&&(this.set(hi(this.lastSlot,e),this.painting),this.lastSlot=e,this.focused=e)}onUp(){this.painting=null}onKey(t){if(!this.editable||this.locked)return;let e=this.display.direction==="cw"?1:-1,n={ArrowRight:e,ArrowDown:e,ArrowLeft:-e,ArrowUp:-e};t.key in n?(this.focused=(this.focused+n[t.key]+96)%96,t.preventDefault()):(t.key===" "||t.key==="Enter")&&(this.set([this.focused],!this.pins[this.focused]),t.preventDefault())}pin(t){let e=this.pins[t],n=re(t,this.display),r=e?66:73,o=`${J(t*15)} ${e?a("dial.on"):a("dial.off")}`;return k`<rect
      class=${e?"pin-on":"pin-off"}
      x="97.6" y=${100-r-6} width="4.8" height="12" rx="1.6"
      transform="rotate(${n} 100 100)"
      aria-label=${o}><title>${o}</title></rect>`}ticks(){let t=[];for(let e=0;e<24;e+=3){let n=st(e*60,this.display)*Math.PI/180,r=100+52*Math.sin(n),o=100-52*Math.cos(n);t.push(k`<text class="tick" x=${r} y=${o}>${String(e).padStart(2,"0")}</text>`)}return t}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:k`
      <path class="arc evening" d=${z(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${z(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let t=st(this.nowMinute,this.display);return k`<g transform="rotate(${t} 100 100)">
      <line class="hand" x1="100" y1="12" x2="100" y2="40"></line>
      <circle class="hand-dot" cx="100" cy="12" r="2.6"></circle>
      <title>${J(this.nowMinute)}</title></g>`}render(){let t=this.label.length>11?`${this.label.slice(0,10)}\u2026`:this.label,e=re(this.focused,this.display);return l`<svg
      viewBox="0 0 200 200"
      role=${this.editable?"application":"img"}
      tabindex=${this.editable&&!this.locked?0:-1}
      aria-label=${`${this.label} ${a("dial.summary",{count:Pt(this.pins)/(60/15)})}`}
      class=${this.locked?"locked":""}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
      @keydown=${this.onKey}
    >
      ${this.shabbatArcs()} ${Array.from({length:96},(n,r)=>this.pin(r))}
      ${this.ticks()}
      ${this.editable&&!this.locked?k`<rect class="focus-ring" x="95.8" y=${19} width="8.4" height="16" rx="2"
            transform="rotate(${e} 100 100)"></rect>`:p}
      ${this.hand()}
      <text class="name ${this.label.length>11?"small":""}" x="100" y="94">
        <title>${this.label}</title>${t}
      </text>
      <text class="sub" x="100" y="106">${this.subLabel}</text>
      ${this.locked?k`<text class="lock" x="100" y="118">🔒 ${this.locked}</text>`:p}
    </svg>`}};h([v({attribute:!1})],C.prototype,"pins",2),h([v({type:Boolean,reflect:!0})],C.prototype,"editable",2),h([v({attribute:!1})],C.prototype,"display",2),h([v({type:Number})],C.prototype,"nowMinute",2),h([v({type:Number})],C.prototype,"entryMinute",2),h([v({type:Number})],C.prototype,"exitMinute",2),h([v()],C.prototype,"label",2),h([v()],C.prototype,"subLabel",2),h([v()],C.prototype,"locked",2),h([f()],C.prototype,"focused",2);b("shabbatx-dial",C);function at(s,i,t){let e=s.indexOf(i),n=e+t;if(e<0||n<0||n>=s.length)return[...s];let r=[...s];return[r[e],r[n]]=[r[n],r[e]],r}function Lt(s,i,t){let e=s.filter(n=>n!==i);return t?[...e,i]:e}function vi(s,i,t){return t?[...s]:s.filter(e=>!i.includes(e))}function pe(s){return s.startsWith("device:")?"device":"zone"}function bi(s){return s.slice(s.indexOf(":")+1)}var ue=class extends x{clockName(i){let t=bi(i);return(pe(i)==="zone"?this.snapshot.zones.find(n=>n.id===t):this.snapshot.devices.find(n=>n.id===t))?.name??i}saveOrder(i){return this.run(()=>this.api.call("order/set",{order:i}),a("settings.saved"))}saveHidden(i){return this.run(()=>this.api.call("visibility/set",{hidden:i}),a("settings.saved"))}clockList(){let i=this.snapshot.order,t=this.snapshot.hidden;return l`<div class="card">
      <h3>${a("order.title")}</h3>
      <p class="muted">${a("order.help")}</p>
      <table>
        ${i.map((e,n)=>l`<tr>
          <td>${this.clockName(e)} <span class="badge">${a(pe(e)==="zone"?"order.zone":"order.device")}</span></td>
          <td>
            <button ?disabled=${n===0} aria-label=${a("order.up")} title=${a("order.up")}
              @click=${()=>this.saveOrder(at(i,e,-1))}>↑</button>
            <button ?disabled=${n===i.length-1} aria-label=${a("order.down")} title=${a("order.down")}
              @click=${()=>this.saveOrder(at(i,e,1))}>↓</button>
          </td>
          <td>${w({value:!t.includes(e),onChange:r=>this.saveHidden(Lt(t,e,!r)),trueText:a("order.shown"),falseText:a("order.hidden")})}</td>
        </tr>`)}
      </table>
    </div>`}async set(i){await this.run(()=>this.api.call("display/set",{changes:i}),a("settings.saved"))}render(){let i=this.snapshot.display??D,t=L([{from:"17:00",to:"01:00"}]),e=(n,r,o)=>l`
      <label class="field">${n}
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
        <shabbatx-dial .pins=${t} .display=${i} label=${a("display.sample")}
          .nowMinute=${A(new Date(this.snapshot.now),this.snapshot.time_zone)}></shabbatx-dial>
      </div>`}};b("shabbatx-tab-display",ue);var _t=class extends x{constructor(){super(...arguments);this.discovered=[];this.phones=[]}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&this.phones.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{this.phones=await this.api.call("phone/list"),this.discovered=await this.api.call("phone/discover")})}async save(t){await this.run(()=>this.api.call("phone/save",{phone:t}),a("settings.saved"))&&await this.load()}render(){return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("phone.language_note")}</p>
        <table>
          <tr><th>${a("settings.name")}</th><th>${a("phone.notify")}</th><th>${a("phone.presence")}</th><th></th></tr>
          ${this.phones.map(t=>l`<tr>
            <td>${t.name}</td>
            <td>${w({value:t.receive_notifications,onChange:e=>this.save({...t,receive_notifications:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}</td>
            <td>${w({value:t.counts_for_presence,onChange:e=>this.save({...t,counts_for_presence:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}</td>
            <td>
              <button @click=${()=>this.run(()=>this.api.call("phone/test_notify",{phone_id:t.id}),a("settings.test_sent"))}>${a("settings.test")}</button>
              <button class="danger" @click=${async()=>{confirm(a("settings.confirm_delete",{name:t.name}))&&await this.run(()=>this.api.call("phone/remove",{phone_id:t.id}))&&await this.load()}}>${a("settings.delete")}</button>
            </td></tr>`)}
        </table>
      </div>
      ${this.discovered.length?l`<div class="card"><h3>${a("phone.discovered")}</h3>
            ${this.discovered.map(t=>l`<div class="row">${t.name}
              <button @click=${()=>this.save(t)}>＋ ${a("phone.add")}</button></div>`)}</div>`:p}`}};h([f()],_t.prototype,"discovered",2),h([f()],_t.prototype,"phones",2);b("shabbatx-tab-phones",_t);var Ot=class extends x{constructor(){super(...arguments);this.preview=null}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&!this.preview&&this.load()}async load(){this.api&&await this.run(async()=>{this.preview=await this.api.call("away/preview")})}async change(t){await this.run(()=>this.api.call("set_settings",{changes:t}),a("settings.saved"))&&await this.load()}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <p class="muted">${a("away.help")}</p>
        <div class="row">
          ${w({label:a("away.off_all"),value:t.away_off_all_lights,onChange:e=>this.change({away_off_all_lights:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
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
      </div>`}};h([f()],Ot.prototype,"preview",2);b("shabbatx-tab-away",Ot);var he=class extends x{async move(i,t){let e=this.snapshot.checklist.map(o=>o.uid),n=e.indexOf(i),r=n+t;r<0||r>=e.length||([e[n],e[r]]=[e[r],e[n]],await this.run(()=>this.api.call("todo/reorder",{uids:e})))}render(){return l`${this.feedback()}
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
          ${w({label:a("checklist.reset_on_exit"),value:this.snapshot.settings.reset_checklist_on_exit,onChange:i=>this.run(()=>this.api.call("set_settings",{changes:{reset_checklist_on_exit:i}})),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
          <button @click=${()=>this.run(()=>this.api.call("todo/reset"),a("settings.done"))}>${a("checklist.reset_now")}</button>
        </div>
      </div>`}};b("shabbatx-tab-checklist",he);var wt=class extends x{constructor(){super(...arguments);this.users=[];this.defaultRole="viewer"}connectedCallback(){super.connectedCallback(),this.load()}updated(t){t.has("api")&&this.api&&this.users.length===0&&this.load()}async load(){this.api&&await this.run(async()=>{let t=await this.api.call("users/list");this.users=t.users,this.defaultRole=t.default_role})}render(){let t=["member","viewer","none"];return l`${this.feedback()}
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
      </div>`}};h([f()],wt.prototype,"users",2),h([f()],wt.prototype,"defaultRole",2);b("shabbatx-tab-users",wt);var ts=[["ask_hours_before",0,48,.5],["checklist_minutes_before",0,240,5],["preflight_minutes_before",0,720,5],["entry_offset_min",-60,60,1],["exit_offset_min",-60,120,1],["away_confirm_minutes",0,240,5]],es=s=>s.settings?.suspend_automations??[],It=class extends x{constructor(){super(...arguments);this.automations=[]}connectedCallback(){super.connectedCallback(),this.loadAutomations()}updated(t){t.has("api")&&this.api&&this.automations.length===0&&this.loadAutomations()}async loadAutomations(){this.api&&await this.run(async()=>{let t=await this.api.call("automation/list");this.automations=t.map(e=>({id:e.registry_id,name:e.name,sub:e.entity_id}))})}change(t){return this.run(()=>this.api.call("set_settings",{changes:t,expected_revision:this.snapshot.settings.revision}),a("settings.saved"))}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        <h3>${a("general.section_timing")}</h3>
        <div class="fields">
          ${ts.map(([e,n,r,o])=>l`<label class="field">${a(`general.${e}`)}
            <input type="number" min=${n} max=${r} step=${o} style="width:110px" .value=${String(t[e])}
              @change=${c=>this.change({[e]:Number(c.target.value)})} /></label>`)}
        </div>
        <h3>${a("general.section_behavior")}</h3>
        <div class="fields">
          <label class="field">${a("general.no_answer_policy")}
            <select @change=${e=>this.change({no_answer_policy:e.target.value})}>
              ${["safe","home","away"].map(e=>l`<option value=${e} ?selected=${t.no_answer_policy===e}>${a(`general.policy.${e}`)}</option>`)}
            </select></label>
          <label class="field">${a("general.restart_policy")}
            <select @change=${e=>this.change({restart_policy:e.target.value})}>
              ${["keep","reapply"].map(e=>l`<option value=${e} ?selected=${t.restart_policy===e}>${a(`general.restart.${e}`)}</option>`)}
            </select></label>
          ${w({label:a("general.quiet"),value:t.quiet_during_shabbat,onChange:e=>this.change({quiet_during_shabbat:e}),trueText:a("toggle.yes"),falseText:a("toggle.no")})}
        </div>
        <h3>${a("general.suspend_automations")}</h3>
        <p class="muted">${a("general.suspend_help")}</p>
        <shabbatx-entity-list
          .options=${this.automations}
          .value=${es(this.snapshot)}
          @value-changed=${e=>this.change({suspend_automations:e.detail.value})}
        ></shabbatx-entity-list>
      </div>`}};h([f()],It.prototype,"automations",2);b("shabbatx-tab-general",It);var xt=class extends x{constructor(){super(...arguments);this.report=null;this.log=[]}async loadLog(){await this.run(async()=>{this.log=(await this.api.call("log",{limit:100})).reverse()})}async download(){let t=await this.api.call("config/export"),e=new Blob([JSON.stringify(t,null,2)],{type:"application/json"}),n=document.createElement("a");n.href=URL.createObjectURL(e),n.download="shabbat-clock.json",n.click(),URL.revokeObjectURL(n.href)}async upload(t){if(!confirm(a("diag.confirm_import")))return;let e=JSON.parse(await t.text());await this.run(()=>this.api.call("config/import",{config:e}),a("settings.saved"))}render(){let t=this.snapshot.settings;return l`${this.feedback()}
      <div class="card">
        ${w({label:a("diag.dry_run"),value:t.dry_run,onChange:e=>this.run(()=>this.api.call("set_settings",{changes:{dry_run:e}}),a("settings.saved")),trueText:a("field.on.true"),falseText:a("field.on.false")})}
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
      </div>`}};h([f()],xt.prototype,"report",2),h([f()],xt.prototype,"log",2);b("shabbatx-tab-diagnostics",xt);var is=()=>({id:null,revision:null,name:"",enabled:!0,mode:"schedule",entry_behavior:"follow_dial",exit_action:"none",skip_behavior:"off",pins:L([{from:"17:00",to:"01:00"}]),rooms:[]}),yi=s=>({id:s.id,revision:s.revision,name:s.name,enabled:s.enabled,mode:s.mode,entry_behavior:s.entry_behavior,exit_action:s.exit_action,skip_behavior:s.skip_behavior,pins:L(s.on_ranges),rooms:[...s.rooms]}),X=class extends x{constructor(){super(...arguments);this.selectId="";this.draft=null;this.rooms=[];this.lights=[]}connectedCallback(){super.connectedCallback(),this.reload()}async reload(){this.api&&await this.run(async()=>{this.rooms=await this.api.call("room/list"),this.lights=await this.api.call("light/list")})}updated(t){if(this.selectId&&!this.draft){let e=this.snapshot?.zones.find(n=>n.id===this.selectId);e&&this.select(e)}t.has("api")&&this.api&&this.rooms.length===0&&this.reload()}select(t){this.draft=t?yi(t):is(),this.notice=""}patch(t){this.draft&&(this.draft={...this.draft,...t})}async save(){let t=this.draft,e={name:t.name,enabled:t.enabled,mode:t.mode,entry_behavior:t.entry_behavior,exit_action:t.exit_action,skip_behavior:t.skip_behavior,on_ranges:yt(t.pins)};await this.run(async()=>{let r=await this.api.call("zone/save",{...t.id?{zone_id:t.id,expected_revision:t.revision}:{},fields:e,rooms:t.rooms});this.draft=yi(r),await this.reload()},a("settings.saved"))}async deleteZone(){!this.draft?.id||!confirm(a("settings.confirm_delete",{name:this.draft.name}))||await this.run(async()=>{await this.api.call("zone/delete",{zone_id:this.draft.id}),this.draft=null,await this.reload()})}toggleRoom(t,e){if(!this.draft)return;let n=e?[...this.draft.rooms,t.id]:this.draft.rooms.filter(r=>r!==t.id);this.patch({rooms:n})}roomOwner(t){let e=this.snapshot.zones.find(n=>n.rooms.includes(t.id));return e&&e.id!==this.draft?.id?e.name:null}lightOverride(t,e){let n=e==="";this.run(async()=>{await this.api.call("light/assign",{light:t.registry_id,zone:n||e==="__none__"?null:e,clear:n}),await this.reload()})}editor(t){let e=this.snapshot.display??D,n=this.snapshot.cycle,r=t.mode==="always_on"?a("view.always_on"):"",o=Pt(t.pins)/4,c=this.lights.filter(d=>d.zone===t.id&&t.id);return l`<div class="card">
      <div class="row">
        <label class="field"
          >${a("settings.name")}
          <input .value=${t.name} @input=${d=>this.patch({name:d.target.value})}
        /></label>
        ${w({value:t.enabled,onChange:d=>this.patch({enabled:d}),trueText:a("toggle.enabled"),falseText:a("toggle.disabled")})}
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
          <shabbatx-dial
            editable
            .pins=${t.pins}
            .display=${e}
            .nowMinute=${A(new Date(this.snapshot.now),this.snapshot.time_zone)}
            .entryMinute=${n?A(new Date(n.entry_at),this.snapshot.time_zone):null}
            .exitMinute=${n?A(new Date(n.exit_at),this.snapshot.time_zone):null}
            .label=${t.name||a("settings.new_zone")}
            .subLabel=${a("settings.hours_on",{hours:o})}
            .locked=${r}
            @pins-changed=${d=>this.patch({pins:d.detail.pins})}
          ></shabbatx-dial>
          <div class="row">
            ${["allOn","allOff","invert","offNight","eveningUntilMidnight"].map(d=>l`<button ?disabled=${!!r}
                @click=${()=>this.patch({pins:oe[d](t.pins)})}>${a(`preset.${d}`)}</button>`)}
          </div>
          <div class="muted">
            ${yt(t.pins).map(d=>`${d.from}\u2013${d.to}`).join(" \xB7 ")||a("settings.always_off")}
          </div>
        </div>
        <div>
          <details class="adv">
          <summary>${a("adv.title")}</summary>
          <div class="muted">${a("adv.help")}</div>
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
          </details>
          <h3>${a("settings.rooms")}</h3>
          <div class="row">
            ${this.rooms.map(d=>{let u=this.roomOwner(d);return l`<label class="inline" title=${u?a("settings.room_taken",{zone:u}):""}>
                <input type="checkbox" .checked=${t.rooms.includes(d.id)} ?disabled=${!!u}
                  @change=${m=>this.toggleRoom(d,m.target.checked)} />
                ${d.name}${u?l` <span class="muted">(${u})</span>`:p}</label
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
                ${e.name}${e.enabled?"":l` <span class="badge">${a("view.disabled")}</span>`}
              </li>`)}
          </ul>
          <button @click=${()=>this.select(null)}>＋ ${a("settings.new_zone")}</button>
        </div>
        ${this.draft?this.editor(this.draft):l`<div class="card muted">${a("settings.pick_zone")}</div>`}
      </div>
      ${this.lightTable()}`}};h([v()],X.prototype,"selectId",2),h([f()],X.prototype,"draft",2),h([f()],X.prototype,"rooms",2),h([f()],X.prototype,"lights",2);b("shabbatx-tab-zones",X);var ss=[{id:"home",tabs:["zones","devices","phones"]},{id:"shabbat",tabs:["away","checklist","display"]},{id:"advanced",tabs:["users","general","diagnostics"]}],q=class extends M{constructor(){super(...arguments);this.tab="zones";this.selectId=""}connectedCallback(){super.connectedCallback();let t=Ke(location.search);t&&(this.tab=t.kind==="device"?"devices":"zones",this.selectId=t.id)}static{this.styles=[M.baseStyles,S`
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
    `]}body(){let t={api:this.api,snapshot:this.snapshot,hass:this.hass};switch(this.tab){case"zones":return l`<shabbatx-tab-zones .selectId=${this.selectId} .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-zones>`;case"display":return l`<shabbatx-tab-display .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-display>`;case"phones":return l`<shabbatx-tab-phones .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-phones>`;case"devices":return l`<shabbatx-tab-devices .selectId=${this.selectId} .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-devices>`;case"away":return l`<shabbatx-tab-away .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-away>`;case"checklist":return l`<shabbatx-tab-checklist .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-checklist>`;case"users":return l`<shabbatx-tab-users .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-users>`;case"general":return l`<shabbatx-tab-general .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-general>`;case"diagnostics":return l`<shabbatx-tab-diagnostics .api=${t.api} .snapshot=${t.snapshot} .hass=${t.hass}></shabbatx-tab-diagnostics>`}}render(){if(!this.ready)return p;if(!this.snapshot)return this.error?l`<div class="error">${this.error}</div>`:p;if(!this.can("admin"))return l`<div class="page">${this.noAccess()}</div>`;let t={home:a("settings.group.home"),shabbat:a("settings.group.shabbat"),advanced:a("settings.group.advanced")};return l`<div class="page">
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
        ${ss.map(e=>l`<div class="grp">
            <div class="cap">${t[e.id]}</div>
            <div class="items">
              ${e.tabs.map(n=>l`<button role="tab" aria-selected=${this.tab===n}
                  class=${this.tab===n?"active":""} @click=${()=>this.tab=n}>${a(`tab.${n}`)}</button>`)}
            </div>
          </div>`)}
      </nav>
      ${this.body()}
    </div>`}};h([f()],q.prototype,"tab",2),h([f()],q.prototype,"selectId",2);b("shabbatx-clock-settings",q);var me=s=>(s%1440+1440)%1440;function ge(s,i){let t=s===null?0:me(s),e=Math.floor(t/60)*60,n=t-e,r=i===null||i<=0?1440-n:i,o=n+r;return{origin:e,entry:n,exit:o,total:Math.max(1440,Math.ceil(o/60)*60)}}function fe(s){let i=[0];for(let t=1440-s.origin;t<s.total;t+=1440)i.push(t);return i.push(s.total),i.slice(0,-1).map((t,e)=>({from:t,to:i[e+1]}))}function O(s,i){return Math.min(100,Math.max(0,i/s.total*100))}function $i(s,i){let t=[];for(let n of s){let r=_(n.from),o=_(n.to),c=r===0&&o===1440?1440:me(o-r);if(c!==0)for(let d=-1;d<=Math.ceil(i.total/1440)+1;d++){let u=r-i.origin+1440*d,m=Math.max(u,i.entry),g=Math.min(u+c,i.exit);g>m&&t.push({s:m,e:g,color:n.color})}}t.sort((n,r)=>n.s-r.s);let e=[];for(let n of t){let r=e.at(-1);r&&r.color===n.color&&n.s<=r.e?r.e=Math.max(r.e,n.e):e.push({...n})}return e.map(n=>({start:O(i,n.s),width:O(i,n.e)-O(i,n.s),color:n.color}))}function _i(s){let i=[];for(let t=0;t<s.total;t+=360)i.push({at:O(s,t),label:String(Math.floor(me(s.origin+t)/60)).padStart(2,"0")});return i}function ve(s){return s.exit-s.entry>1800}function ns(s,i,t){let e=_(s),n=_(i);if(e===0&&n===1440)return!0;let r=(t%1440+1440)%1440,o=n%1440;return e<=o?r>=e&&r<o:r>=e||r<o}function wi(s,i){return[...s].sort((t,e)=>_(t.from)-_(e.from)).map(t=>({...t,text:"",current:ns(t.from,t.to,i)}))}function xi(s,i,t,e){return s.map((n,r)=>({w:n,index:r})).sort((n,r)=>_(n.w.from)-_(r.w.from)).map(({w:n,index:r})=>({from:n.from,to:n.to,text:i(n.settings),current:n.id===t,color:e[r%e.length]}))}function ki(s,i,t){let e=new Intl.DateTimeFormat(t,{timeZone:i,weekday:"long",day:"numeric",month:"numeric"}).format(new Date(s)),n=new Intl.DateTimeFormat(t,{timeZone:i,hour:"2-digit",minute:"2-digit",hour12:!1}).format(new Date(s));return`${e}, ${n}`}function be(s,i,t){let e=Math.round((new Date(i).getTime()-new Date(s).getTime())/6e4);if(e<=0)return"";let n=new Intl.RelativeTimeFormat(t,{numeric:"always"});return e>=2880?n.format(Math.floor(e/1440),"day"):e>=90?n.format(Math.round(e/60),"hour"):n.format(e,"minute")}var as=["","\u05D0","\u05D1","\u05D2","\u05D3","\u05D4","\u05D5","\u05D6","\u05D7","\u05D8"],rs=["","\u05D9","\u05DB","\u05DC"];function os(s){if(s<1||s>30)return String(s);let i;return s===15?i="\u05D8\u05D5":s===16?i="\u05D8\u05D6":i=rs[Math.floor(s/10)]+as[s%10],i.length===1?`${i}\u05F3`:`${i.slice(0,-1)}\u05F4${i.slice(-1)}`}function Si(s,i,t="en",e=!1){let n=new Date(new Date(s).getTime()+(e?864e5:0)),r=t.split("-")[0],o=new Intl.DateTimeFormat(`${r}-u-ca-hebrew`,{timeZone:i,day:"numeric",month:"long"});return r!=="he"?o.format(n):o.formatToParts(n).map(c=>c.type==="day"?os(Number(c.value)):c.value).join("")}var Q=["#42a5f5","#ef5350","#66bb6a","#ffa726","#ab47bc","#26c6da","#8d6e63","#ec407a"];function ls(s){let i=_(s.from),t=_(s.to);return{start:i,end:t,full:i===0&&t===1440}}function Ei(s,i,t,e=100){let n=st(s,t)*Math.PI/180;return{x:e+i*Math.sin(n),y:e-i*Math.cos(n)}}var P=class extends T{constructor(){super(...arguments);this.windows=[];this.display=D;this.nowMinute=null;this.entryMinute=null;this.exitMinute=null;this.label="";this.subLabel="";this.activeWindow=null;this.locked=""}static{this.styles=S`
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
  `}ticks(){let t=[];for(let e=0;e<24;e+=3){let n=Ei(e*60,62,this.display);t.push(k`<text class="tick" x=${n.x} y=${n.y}>${String(e).padStart(2,"0")}</text>`)}return t}windowArc(t,e){let n;try{n=ls(t)}catch{return p}let r=Q[e%Q.length],o=e%2?"7 2":"none",c=t.id===this.activeWindow?"active":"",d=`${t.from}\u2013${t.to} ${F(t.settings)}`,u=(n.end-n.start+1440)%1440||1440,m=(n.start+u/2)%1440,g=Ei(m,78,this.display),E=F(t.settings),$=n.full?k`<circle class="win ${c}" cx="100" cy="100" r="78" stroke=${r}
          stroke-dasharray=${o}><title>${d}</title></circle>`:k`<path class="win ${c}" d=${z(n.start,n.end,78,this.display)}
          stroke=${r} stroke-dasharray=${o}><title>${d}</title></path>`,N=u>=120&&E?k`<text class="win-label" x=${g.x} y=${g.y}>${E}</text>`:p;return k`${$}${N}`}shabbatArcs(){return this.entryMinute===null||this.exitMinute===null?p:k`
      <path class="arc evening" d=${z(this.entryMinute,1440,94,this.display)}>
        <title>${a("dial.evening")}</title></path>
      <path class="arc day" d=${z(0,this.exitMinute,94,this.display)}>
        <title>${a("dial.day")}</title></path>`}hand(){if(this.nowMinute===null)return p;let t=st(this.nowMinute,this.display);return k`<g transform="rotate(${t} 100 100)">
      <line class="hand" x1="100" y1="10" x2="100" y2="44"></line>
      <circle class="hand-dot" cx="100" cy="10" r="2.6"></circle>
      <title>${J(this.nowMinute)}</title></g>`}render(){let t=this.label.length>14?`${this.label.slice(0,13)}\u2026`:this.label;return l`<svg
      viewBox="0 0 200 200"
      role="img"
      aria-label=${`${this.label}: ${this.windows.map(e=>`${e.from}\u2013${e.to} ${F(e.settings)}`).join(", ")}`}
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
      ${this.locked?k`<text class="sub" x="100" y="119">🔒 ${this.locked}</text>`:p}
    </svg>`}};h([v({attribute:!1})],P.prototype,"windows",2),h([v({attribute:!1})],P.prototype,"display",2),h([v({type:Number})],P.prototype,"nowMinute",2),h([v({type:Number})],P.prototype,"entryMinute",2),h([v({type:Number})],P.prototype,"exitMinute",2),h([v()],P.prototype,"label",2),h([v()],P.prototype,"subLabel",2),h([v()],P.prototype,"activeWindow",2),h([v()],P.prototype,"locked",2);b("shabbatx-window-ring",P);var Ti="shabbat_clock_next_drawing";function cs(){try{return localStorage.getItem(Ti)==="clock"?"clock":"timeline"}catch{return"timeline"}}var I=class extends M{constructor(){super(...arguments);this.kiosk=!1;this.arranging=!1;this.describe=t=>{let e=Object.keys(t);return e.length===1&&e[0]==="on"?a(t.on?"field.on.true":"field.on.false"):e.length===1&&e[0]==="activate"?a("field.activate.true"):F(t)};this.expanded=new Set;this.drawing=cs()}static{this.styles=[M.baseStyles,S`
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
        padding: 20px;
        border-radius: 20px;
        background: var(--sc-soft);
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
        font-size: 1.6em;
        font-weight: 600;
        line-height: 1.2;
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
        top: 0;
        bottom: 0;
        background: var(--sc-accent);
      }
      .l-now {
        position: absolute;
        top: -2px;
        bottom: -2px;
        width: 2px;
        margin-inline-start: -1px;
        background: var(--primary-text-color);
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
    `]}openEditor(t,e){this.can("admin")&&Ye(Be(t,e))}saveOrder(t){return this.run(()=>this.api.call("order/set",{order:t}))}saveHidden(t){return this.run(()=>this.api.call("visibility/set",{hidden:t}))}arrangeBar(t){let e=this.snapshot,n=this.dir==="rtl",r=!e.hidden.includes(t);return l`<div class="arrange">
      <button class="move" title=${a("view.move_earlier")} aria-label=${a("view.move_earlier")}
        ?disabled=${e.order[0]===t}
        @click=${()=>this.saveOrder(at(e.order,t,-1))}>${n?"\u2192":"\u2190"}</button>
      <button class="move" title=${a("view.move_later")} aria-label=${a("view.move_later")}
        ?disabled=${e.order.at(-1)===t}
        @click=${()=>this.saveOrder(at(e.order,t,1))}>${n?"\u2190":"\u2192"}</button>
      ${w({value:r,onChange:o=>this.saveHidden(Lt(e.hidden,t,!o)),trueText:a("order.shown"),falseText:a("order.hidden")})}
    </div>`}clocks(){let t=this.snapshot,e=new Map(t.zones.map(r=>[`zone:${r.id}`,r])),n=new Map(t.devices.map(r=>[`device:${r.id}`,r]));return vi(t.order,t.hidden,this.arranging).flatMap(r=>{let o=e.get(r),c=n.get(r),d=o?this.zoneCard(o):c?this.deviceCard(c):null;if(!d)return[];let u=t.hidden.includes(r)?"dim":"";return[l`<div class="slot ${u}" data-key=${r}>
        ${this.arranging?this.arrangeBar(r):p}${d}
      </div>`]})}zoneItems(t,e){return t.mode==="always_on"?[]:wi(t.on_ranges,e)}deviceItems(t){return t.mode==="schedule"?xi(t.windows,this.describe,t.window_now,Q):[]}deviceNote(t){return t.mode==="always"?`${a("device.mode.always")}: ${this.describe(t.settings)}`:t.mode==="entry_only"?a("device.mode.entry_only"):t.windows.length===0?a("view.no_windows"):""}scheduleList(t,e){return t.length===0&&!e?l`<ul class="schedule"><li class="muted">${a("settings.always_off")}</li></ul>`:l`<ul class="schedule" aria-label=${a("view.schedule")}>
      ${e?l`<li class="muted">${e}</li>`:p}
      ${t.map(n=>l`<li class=${n.current?"current":""}>
          <span class="dot" style=${n.color?`background:${n.color}`:""}></span>
          <bdi class="range">${n.from}–${n.to}</bdi>
          <span class="what"><bdi>${n.text}</bdi></span>
        </li>`)}
    </ul>`}lightsText(t){return a("view.counts",{rooms:t.rooms.length,lights:t.lights.length})}zoneLock(t){let e=this.snapshot.status;return t.enabled?t.skipped?a("view.skipped"):e.plan==="away"?a("view.away_locked"):t.mode==="always_on"?a("view.always_on"):"":a("view.disabled")}started(){let t=this.snapshot?.cycle;return!!t&&new Date(this.snapshot.now).getTime()>=new Date(t.entry_at).getTime()}skip(t,e,n){return this.run(()=>this.api.call("skip",{kind:t,item_id:e,skipped:n}))}lightNames(t){return t.lights.map(e=>this.hass.states[e]?.attributes?.friendly_name??e)}zoneDial(t){let e=this.snapshot,n=e.cycle,r=t.mode==="always_on"?L([{from:"00:00",to:"24:00"}]):L(t.on_ranges);return l`<shabbatx-dial
      .pins=${r}
      .display=${e.display}
      .nowMinute=${A(new Date(e.now),this.zone)}
      .entryMinute=${n?A(new Date(n.entry_at),this.zone):null}
      .exitMinute=${n?A(new Date(n.exit_at),this.zone):null}
      .label=${t.name}
      .subLabel=${this.lightsText(t)}
      .locked=${this.zoneLock(t)}
    ></shabbatx-dial>`}deviceLock(t){return t.enabled?t.skipped?a("view.skipped"):this.snapshot.status.plan==="away"&&t.away_action!=="none"?a("view.away_locked"):t.mode==="always"?a("device.mode.always"):t.mode==="entry_only"?a("device.mode.entry_only"):"":a("view.disabled")}deviceClock(t){let e=this.snapshot,n=e.cycle,r={display:e.display,nowMinute:A(new Date(e.now),this.zone),entryMinute:n?A(new Date(n.entry_at),this.zone):null,exitMinute:n?A(new Date(n.exit_at),this.zone):null},o=this.deviceLock(t),c=a("view.windows_count",{count:t.windows.length});if(Z(t.entity_id)==="onoff"&&t.mode==="schedule"&&!t.cycle){let u=t.windows.filter(m=>m.settings.on!==!1).map(m=>({from:m.from,to:m.to}));return l`<shabbatx-dial
        .pins=${L(u)}
        .display=${r.display}
        .nowMinute=${r.nowMinute}
        .entryMinute=${r.entryMinute}
        .exitMinute=${r.exitMinute}
        .label=${t.name}
        .subLabel=${c}
        .locked=${o}
      ></shabbatx-dial>`}let d=t.mode==="always"?[{id:"always",from:"00:00",to:"24:00",settings:t.settings}]:t.mode==="schedule"?t.windows:[];return l`<shabbatx-window-ring
      .windows=${d}
      .display=${r.display}
      .nowMinute=${r.nowMinute}
      .entryMinute=${r.entryMinute}
      .exitMinute=${r.exitMinute}
      .activeWindow=${t.window_now}
      .label=${t.name}
      .subLabel=${t.mode==="schedule"?c:""}
      .locked=${o}
    ></shabbatx-window-ring>`}toggleOpen(t){let e=new Set(this.expanded);e.delete(t)||e.add(t),this.expanded=e}sentence(t,e,n){if(t.length===0)return a("light.never_on");let r=d=>d.text||a("field.on.true"),o=t.find(d=>d.current);if(o)return n?a("light.on_until",{time:o.to}):a("light.now_until",{what:r(o),time:o.to});let c=t.find(d=>_(d.from)>e)??t[0];return n?a("light.off_until",{time:c.from}):a("light.next_at",{what:r(c),time:c.from})}zoneSentence(t,e){let n=this.zoneLock(t);return n||this.sentence(this.zoneItems(t,e),e,!0)}deviceSentence(t,e){let n=this.deviceLock(t);return n||(t.mode!=="schedule"?this.deviceNote(t):t.windows.length===0?a("view.no_windows"):this.sentence(this.deviceItems(t),e,!1))}block(){let t=this.snapshot,e=t.cycle?.entry_at??t.next_entry,n=t.cycle?.exit_at??t.next_exit;if(!e||!n)return null;let r=new Date(e).getTime(),o=(new Date(n).getTime()-r)/6e4;return{entryMs:r,lasts:o,line:ge(A(new Date(e),this.zone),o)}}dayLabels(t,e){let n=new Intl.DateTimeFormat(this.uiLanguage,{weekday:"short",timeZone:this.zone});return fe(e).filter(r=>r.to-r.from>=180).map(r=>({at:O(e,(r.from+r.to)/2),label:n.format(new Date(t+(r.from+r.to)/2*6e4))}))}strip(t){let e=this.block(),n=e?.line??ge(null,null),r=e?e.entryMs-n.entry*6e4:0,o=e?(new Date(this.snapshot.now).getTime()-r)/6e4:-1,c=ve(n),d=e?c?this.dayLabels(r,n):_i(n):[];return l`<div class="l-strip" aria-hidden="true">
      <div class="l-track">
        ${e?l`<span class="l-band" style="inset-inline-start:${O(n,n.entry)}%;width:${O(n,n.exit)-O(n,n.entry)}%"></span>`:p}
        ${$i(t,n).map(u=>l`<span class="l-seg" style="inset-inline-start:${u.start}%;width:${u.width}%${u.color?`;background:${u.color}`:""}"></span>`)}
        ${e?fe(n).slice(1).map(u=>l`<span class="l-sep" style="inset-inline-start:${O(n,u.from)}%"></span>`):p}
        ${e&&o>=n.entry&&o<=n.exit?l`<span class="l-now" style="inset-inline-start:${O(n,o)}%"></span>`:p}
      </div>
      <div class="l-ticks">
        ${d.map(u=>l`<span class=${c?"c":""} style="inset-inline-start:${u.at}%">${u.label}</span>`)}
      </div>
    </div>`}activeSwitch(t,e,n){return l`<button type="button" role="switch" class="l-switch" aria-checked=${!t}
      aria-label=${a("view.active_this_shabbat")} title=${a("view.active_this_shabbat")}
      ?disabled=${e} @click=${()=>n(t)}>
      <span class="l-knob"></span>
    </button>`}lightCard(t){let e=this.expanded.has(t.key),n=this.drawing==="clock";return l`<div class="l-card ${t.skipped?"dim":""} ${e?"open":""}">
      <div class="l-head">
        <span class="l-dot ${t.on?"on":""}" aria-hidden="true"></span>
        <div class="l-title">
          <div class="l-name">${t.name}</div>
          <div class="l-sub">${t.sentence}</div>
        </div>
        ${this.can("admin")?l`<button class="l-icon" title=${a("view.edit")} aria-label=${a("view.edit")}
              @click=${()=>this.openEditor(t.kind,t.id)}>✎</button>`:p}
        <span class="l-sw">
          <span class="l-swtext">${t.skipped?a("toggle.skipped"):a("toggle.active")}</span>
          ${this.activeSwitch(t.skipped,t.switchDisabled,t.onSwitch)}
        </span>
      </div>
      ${n?l`<div class="l-clock">${t.visual}</div>`:this.strip(t.ranges)}
      <button class="l-toggle" aria-expanded=${e} @click=${()=>this.toggleOpen(t.key)}>
        ${e?a("ui.less"):a("ui.details")} <span aria-hidden="true">${e?"\u25B4":"\u25BE"}</span>
      </button>
      ${e?l`<div class="l-body">${n?p:t.visual}${t.body}</div>`:p}
    </div>`}zoneCard(t){let e=this.snapshot,n=A(new Date(e.now),this.zone),r=this.zoneLock(t),o=t.mode==="always_on"?[{from:"00:00",to:"24:00"}]:t.on_ranges;return this.lightCard({key:`zone:${t.id}`,kind:"zone",id:t.id,name:t.name,sentence:this.zoneSentence(t,n),on:t.on_now&&!r,skipped:t.skipped,ranges:o,switchDisabled:!this.can("member")||this.started(),onSwitch:c=>this.skip("zone",t.id,!c),visual:this.zoneDial(t),body:l`${t.skipped?l`<div class="muted">${t.skip_behavior_now==="off"?a("view.skip_off"):a("view.skip_none")}</div>`:p}
        ${this.scheduleList(this.zoneItems(t,n),t.mode==="always_on"?a("view.always_on"):"")}
        <div class="muted">${this.lightsText(t)}: ${[...t.rooms,...this.lightNames(t)].join(", ")||"-"}</div>`})}deviceCard(t){let e=this.snapshot,n=A(new Date(e.now),this.zone),r=Z(t.entity_id)==="onoff"&&!t.cycle,o=t.mode==="always"?[{from:"00:00",to:"24:00",color:Q[0]}]:t.mode==="schedule"?t.windows.map((d,u)=>({w:d,index:u})).filter(({w:d})=>!r||d.settings.on!==!1).map(({w:d,index:u})=>({from:d.from,to:d.to,color:r?void 0:Q[u%Q.length]})):[],c=t.entity_id?this.hass.states[t.entity_id]?.state:void 0;return this.lightCard({key:`device:${t.id}`,kind:"device",id:t.id,name:t.name,sentence:this.deviceSentence(t,n),on:c==="on"||!!t.window_now&&c!=="off",skipped:t.skipped,ranges:o,switchDisabled:!this.can("member")||this.started()||!t.enabled,onSwitch:d=>this.skip("device",t.id,!d),visual:this.deviceClock(t),body:l`${t.cycle?Ct(t.cycle_status):p}
        ${t.skipped?l`<div class="muted">${t.skip_behavior_now==="off"?a("view.skip_off_device"):a("view.skip_none")}</div>`:p}
        ${this.scheduleList(this.deviceItems(t),this.deviceNote(t))}
        ${c?l`<div class="muted">${c}</div>`:p}`})}hero(){let t=this.snapshot,e=t.cycle?.entry_at??t.next_entry,n=t.cycle?.exit_at??t.next_exit,{holiday:r,parasha:o}=t.calendar,c=r||(o?`${a("view.shabbat")} \xB7 ${o}`:a("view.shabbat")),d=!!e&&new Date(t.now).getTime()>=new Date(e).getTime(),u=($,N,xe,Mi=!1)=>l`<div class="l-time">
      <span class="muted">${$}</span>
      <strong>${ki(N,this.zone,this.uiLanguage)}</strong>
      <span class="muted">${Si(N,this.zone,this.uiLanguage,Mi)}${xe?` \xB7 ${xe}`:""}</span>
    </div>`,m=$=>this.run(()=>this.api.call("set_plan",{plan:$})),g=t.status.plan,E=t.phones.map($=>`${$.name}: ${a(`presence.${$.presence??"unknown"}`)}`).join(" \xB7 ");return l`<section class="l-hero" aria-label=${c}>
      <div class="l-kicker">🕯️ ${c} <span class="badge">${a(`phase.${t.status.phase}`)}</span></div>
      ${e&&n?l`<div class="l-times">
            ${u(a("view.candles"),e,d?"":be(t.now,e,this.uiLanguage))}
            ${u(a("view.havdalah"),n,d?be(t.now,n,this.uiLanguage):"",!0)}
          </div>`:p}
      ${this.manyDays()}
      ${this.kiosk?p:l`<div class="l-who">
            ${this.can("member")?l`<span class="seg" role="radiogroup" aria-label=${a("view.decision")}>
                  ${["home","away"].map($=>l`<button type="button" role="radio" aria-checked=${g===$}
                      class=${g===$?"chosen":""} ?disabled=${this.started()}
                      @click=${()=>m($)}>${a(`plan.${$}`)}</button>`)}
                </span>`:l`<span>${a("view.decision")}: <strong>${a(`plan.${g}`)}</strong></span>`}
            ${E?l`<span class="muted">${E}</span>`:p}
          </div>`}
    </section>`}manyDays(){let t=this.block();if(!t||!ve(t.line))return p;let e=Math.round(t.lasts/1440);return l`<div class="l-days"><span class="badge">${a("light.days",{count:e})}</span>
      <span class="muted">${a("light.same_each_day")}</span></div>`}drawingSwitch(){return w({label:a("view.mode"),value:this.drawing==="timeline",onChange:t=>{this.drawing=t?"timeline":"clock";try{localStorage.setItem(Ti,this.drawing)}catch{}},trueText:a("view.mode.timeline"),falseText:a("view.mode.clock")})}bar(){let t=this.snapshot;return l`<header class="l-bar">
      ${this.renderMenuButton()}
      <h1>${a("view.title")}</h1>
      <span class="l-grow"></span>
      ${this.can("admin")?l`<button class=${this.arranging?"primary":""} @click=${()=>this.arranging=!this.arranging}>
            ↕ ${this.arranging?a("view.done_arranging"):a("view.arrange")}${!this.arranging&&t.hidden.length?` \xB7 ${a("view.hidden_count",{count:t.hidden.length})}`:""}
          </button>`:p}
      <details class="more">
        <summary aria-label=${a("ui.more")} title=${a("ui.more")}>⋯</summary>
        <div class="more-pop">${this.renderLanguagePicker()}</div>
      </details>
    </header>`}renderPage(t){return l`<div class="page l-page">
      ${this.error?l`<div class="error">${this.error}</div>`:p}
      ${this.kiosk?p:this.bar()}
      ${t.status.dry_run?l`<div class="l-dry">${a("view.dry_run")}</div>`:p}
      ${this.hero()}
      <div class="l-tools">${this.drawingSwitch()}</div>
      <div class="l-grid">
        ${this.clocks()}
        ${t.order.length===0?l`<div class="card muted">${a("view.no_zones")}</div>`:p}
      </div>
      ${this.kiosk?p:this.checklist()}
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
    </div>`}render(){return this.ready?this.snapshot?this.snapshot.role==="none"?l`<div class="page">${this.noAccess()}</div>`:this.renderPage(this.snapshot):this.error?l`<div class="error">${this.error}</div>`:p:p}};h([v({type:Boolean})],I.prototype,"kiosk",2),h([f()],I.prototype,"arranging",2),h([f()],I.prototype,"expanded",2),h([f()],I.prototype,"drawing",2);b("shabbatx-clock-view",I);var Ai=S`
  :host {
    display: block;
    box-sizing: border-box;
    min-height: 100%;
    background: var(--primary-background-color, #fafafa);
  }
`,ye=class extends I{static{this.styles=[...I.styles,Ai]}},$e=class extends q{static{this.styles=[...q.styles,Ai]}},_e=class extends I{constructor(){super(...arguments);this.cardConfig={}}setConfig(t){this.cardConfig=t??{},this.kiosk=!!this.cardConfig.kiosk}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6}}};b("shabbatx-clock-view-panel",ye);b("shabbatx-clock-settings-panel",$e);b("shabbatx-clock-view-card",_e);var we=window;we.customCards=we.customCards??[];we.customCards.push({type:"shabbatx-clock-view-card",name:"Shabbat Clock (new look)",description:"All the Shabbat clocks at once",preview:!1});
