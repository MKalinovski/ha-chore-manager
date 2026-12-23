var Jt=Object.defineProperty;var Qt=Object.getOwnPropertyDescriptor;var h=(i,e,t,o)=>{for(var s=o>1?void 0:o?Qt(e,t):e,r=i.length-1,n;r>=0;r--)(n=i[r])&&(s=(o?n(e,t,s):n(s))||s);return o&&s&&Jt(e,t,s),s};var X=globalThis,F=X.ShadowRoot&&(X.ShadyCSS===void 0||X.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,rt=Symbol(),$t=new WeakMap,U=class{constructor(e,t,o){if(this._$cssResult$=!0,o!==rt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(F&&e===void 0){let o=t!==void 0&&t.length===1;o&&(e=$t.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),o&&$t.set(t,e))}return e}toString(){return this.cssText}},wt=i=>new U(typeof i=="string"?i:i+"",void 0,rt),w=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((o,s,r)=>o+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[r+1],i[0]);return new U(t,i,rt)},kt=(i,e)=>{if(F)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let o=document.createElement("style"),s=X.litNonce;s!==void 0&&o.setAttribute("nonce",s),o.textContent=t.cssText,i.appendChild(o)}},it=F?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let o of e.cssRules)t+=o.cssText;return wt(t)})(i):i;var{is:te,defineProperty:ee,getOwnPropertyDescriptor:oe,getOwnPropertyNames:se,getOwnPropertySymbols:re,getPrototypeOf:ie}=Object,Z=globalThis,At=Z.trustedTypes,ne=At?At.emptyScript:"",ae=Z.reactiveElementPolyfillSupport,D=(i,e)=>i,j={toAttribute(i,e){switch(e){case Boolean:i=i?ne:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},Y=(i,e)=>!te(i,e),St={attribute:!0,type:String,converter:j,reflect:!1,useDefault:!1,hasChanged:Y};Symbol.metadata??=Symbol("metadata"),Z.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=St){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let o=Symbol(),s=this.getPropertyDescriptor(e,o,t);s!==void 0&&ee(this.prototype,e,s)}}static getPropertyDescriptor(e,t,o){let{get:s,set:r}=oe(this.prototype,e)??{get(){return this[t]},set(n){this[t]=n}};return{get:s,set(n){let a=s?.call(this);r?.call(this,n),this.requestUpdate(e,a,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??St}static _$Ei(){if(this.hasOwnProperty(D("elementProperties")))return;let e=ie(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(D("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(D("properties"))){let t=this.properties,o=[...se(t),...re(t)];for(let s of o)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[o,s]of t)this.elementProperties.set(o,s)}this._$Eh=new Map;for(let[t,o]of this.elementProperties){let s=this._$Eu(t,o);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let o=new Set(e.flat(1/0).reverse());for(let s of o)t.unshift(it(s))}else e!==void 0&&t.push(it(e));return t}static _$Eu(e,t){let o=t.attribute;return o===!1?void 0:typeof o=="string"?o:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let o of t.keys())this.hasOwnProperty(o)&&(e.set(o,this[o]),delete this[o]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return kt(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,o){this._$AK(e,o)}_$ET(e,t){let o=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,o);if(s!==void 0&&o.reflect===!0){let r=(o.converter?.toAttribute!==void 0?o.converter:j).toAttribute(t,o.type);this._$Em=e,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(e,t){let o=this.constructor,s=o._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let r=o.getPropertyOptions(s),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:j;this._$Em=s;let a=n.fromAttribute(t,r.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(e,t,o,s=!1,r){if(e!==void 0){let n=this.constructor;if(s===!1&&(r=this[e]),o??=n.getPropertyOptions(e),!((o.hasChanged??Y)(r,t)||o.useDefault&&o.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,o))))return;this.C(e,t,o)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:o,reflect:s,wrapped:r},n){o&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),r!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||o||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[s,r]of o){let{wrapped:n}=r,a=this[s];n!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,r,a)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(o=>o.hostUpdate?.()),this.update(t)):this._$EM()}catch(o){throw e=!1,this._$EM(),o}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[D("elementProperties")]=new Map,_[D("finalized")]=new Map,ae?.({ReactiveElement:_}),(Z.reactiveElementVersions??=[]).push("2.1.2");var ht=globalThis,zt=i=>i,G=ht.trustedTypes,Et=G?G.createPolicy("lit-html",{createHTML:i=>i}):void 0,Ot="$lit$",y=`lit$${Math.random().toFixed(9).slice(2)}$`,Ht="?"+y,ce=`<${Ht}>`,S=document,V=()=>S.createComment(""),I=i=>i===null||typeof i!="object"&&typeof i!="function",ut=Array.isArray,pe=i=>ut(i)||typeof i?.[Symbol.iterator]=="function",nt=`[ 	
\f\r]`,L=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ct=/-->/g,Tt=/>/g,k=RegExp(`>|${nt}(?:([^\\s"'>=/]+)(${nt}*=${nt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Pt=/'/g,Rt=/"/g,Mt=/^(?:script|style|textarea|title)$/i,mt=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),c=mt(1),Re=mt(2),Ne=mt(3),z=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),Nt=new WeakMap,A=S.createTreeWalker(S,129);function Ut(i,e){if(!ut(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Et!==void 0?Et.createHTML(e):e}var de=(i,e)=>{let t=i.length-1,o=[],s,r=e===2?"<svg>":e===3?"<math>":"",n=L;for(let a=0;a<t;a++){let p=i[a],m,b,l=-1,f=0;for(;f<p.length&&(n.lastIndex=f,b=n.exec(p),b!==null);)f=n.lastIndex,n===L?b[1]==="!--"?n=Ct:b[1]!==void 0?n=Tt:b[2]!==void 0?(Mt.test(b[2])&&(s=RegExp("</"+b[2],"g")),n=k):b[3]!==void 0&&(n=k):n===k?b[0]===">"?(n=s??L,l=-1):b[1]===void 0?l=-2:(l=n.lastIndex-b[2].length,m=b[1],n=b[3]===void 0?k:b[3]==='"'?Rt:Pt):n===Rt||n===Pt?n=k:n===Ct||n===Tt?n=L:(n=k,s=void 0);let x=n===k&&i[a+1].startsWith("/>")?" ":"";r+=n===L?p+ce:l>=0?(o.push(m),p.slice(0,l)+Ot+p.slice(l)+y+x):p+y+(l===-2?a:x)}return[Ut(i,r+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),o]},K=class i{constructor({strings:e,_$litType$:t},o){let s;this.parts=[];let r=0,n=0,a=e.length-1,p=this.parts,[m,b]=de(e,t);if(this.el=i.createElement(m,o),A.currentNode=this.el.content,t===2||t===3){let l=this.el.content.firstChild;l.replaceWith(...l.childNodes)}for(;(s=A.nextNode())!==null&&p.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let l of s.getAttributeNames())if(l.endsWith(Ot)){let f=b[n++],x=s.getAttribute(l).split(y),q=/([.?@])?(.*)/.exec(f);p.push({type:1,index:r,name:q[2],strings:x,ctor:q[1]==="."?ct:q[1]==="?"?pt:q[1]==="@"?dt:P}),s.removeAttribute(l)}else l.startsWith(y)&&(p.push({type:6,index:r}),s.removeAttribute(l));if(Mt.test(s.tagName)){let l=s.textContent.split(y),f=l.length-1;if(f>0){s.textContent=G?G.emptyScript:"";for(let x=0;x<f;x++)s.append(l[x],V()),A.nextNode(),p.push({type:2,index:++r});s.append(l[f],V())}}}else if(s.nodeType===8)if(s.data===Ht)p.push({type:2,index:r});else{let l=-1;for(;(l=s.data.indexOf(y,l+1))!==-1;)p.push({type:7,index:r}),l+=y.length-1}r++}}static createElement(e,t){let o=S.createElement("template");return o.innerHTML=e,o}};function T(i,e,t=i,o){if(e===z)return e;let s=o!==void 0?t._$Co?.[o]:t._$Cl,r=I(e)?void 0:e._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(i),s._$AT(i,t,o)),o!==void 0?(t._$Co??=[])[o]=s:t._$Cl=s),s!==void 0&&(e=T(i,s._$AS(i,e.values),s,o)),e}var at=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:o}=this._$AD,s=(e?.creationScope??S).importNode(t,!0);A.currentNode=s;let r=A.nextNode(),n=0,a=0,p=o[0];for(;p!==void 0;){if(n===p.index){let m;p.type===2?m=new B(r,r.nextSibling,this,e):p.type===1?m=new p.ctor(r,p.name,p.strings,this,e):p.type===6&&(m=new lt(r,this,e)),this._$AV.push(m),p=o[++a]}n!==p?.index&&(r=A.nextNode(),n++)}return A.currentNode=S,s}p(e){let t=0;for(let o of this._$AV)o!==void 0&&(o.strings!==void 0?(o._$AI(e,o,t),t+=o.strings.length-2):o._$AI(e[t])),t++}},B=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,o,s){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=o,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=T(this,e,t),I(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==z&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):pe(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&I(this._$AH)?this._$AA.nextSibling.data=e:this.T(S.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:o}=e,s=typeof o=="number"?this._$AC(e):(o.el===void 0&&(o.el=K.createElement(Ut(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===s)this._$AH.p(t);else{let r=new at(s,this),n=r.u(this.options);r.p(t),this.T(n),this._$AH=r}}_$AC(e){let t=Nt.get(e.strings);return t===void 0&&Nt.set(e.strings,t=new K(e)),t}k(e){ut(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,o,s=0;for(let r of e)s===t.length?t.push(o=new i(this.O(V()),this.O(V()),this,this.options)):o=t[s],o._$AI(r),s++;s<t.length&&(this._$AR(o&&o._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let o=zt(e).nextSibling;zt(e).remove(),e=o}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,o,s,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=r,o.length>2||o[0]!==""||o[1]!==""?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=d}_$AI(e,t=this,o,s){let r=this.strings,n=!1;if(r===void 0)e=T(this,e,t,0),n=!I(e)||e!==this._$AH&&e!==z,n&&(this._$AH=e);else{let a=e,p,m;for(e=r[0],p=0;p<r.length-1;p++)m=T(this,a[o+p],t,p),m===z&&(m=this._$AH[p]),n||=!I(m)||m!==this._$AH[p],m===d?e=d:e!==d&&(e+=(m??"")+r[p+1]),this._$AH[p]=m}n&&!s&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},ct=class extends P{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},pt=class extends P{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},dt=class extends P{constructor(e,t,o,s,r){super(e,t,o,s,r),this.type=5}_$AI(e,t=this){if((e=T(this,e,t,0)??d)===z)return;let o=this._$AH,s=e===d&&o!==d||e.capture!==o.capture||e.once!==o.once||e.passive!==o.passive,r=e!==d&&(o===d||s);s&&this.element.removeEventListener(this.name,this,o),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},lt=class{constructor(e,t,o){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(e){T(this,e)}};var le=ht.litHtmlPolyfillSupport;le?.(K,B),(ht.litHtmlVersions??=[]).push("3.3.3");var Dt=(i,e,t)=>{let o=t?.renderBefore??e,s=o._$litPart$;if(s===void 0){let r=t?.renderBefore??null;o._$litPart$=s=new B(e.insertBefore(V(),r),r,void 0,t??{})}return s._$AI(i),s};var gt=globalThis,$=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Dt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return z}};$._$litElement$=!0,$.finalized=!0,gt.litElementHydrateSupport?.({LitElement:$});var he=gt.litElementPolyfillSupport;he?.({LitElement:$});(gt.litElementVersions??=[]).push("4.2.2");var ue={attribute:!0,type:String,converter:j,reflect:!1,hasChanged:Y},me=(i=ue,e,t)=>{let{kind:o,metadata:s}=t,r=globalThis.litPropertyMetadata.get(s);if(r===void 0&&globalThis.litPropertyMetadata.set(s,r=new Map),o==="setter"&&((i=Object.create(i)).wrapped=!0),r.set(t.name,i),o==="accessor"){let{name:n}=t;return{set(a){let p=e.get.call(this);e.set.call(this,a),this.requestUpdate(n,p,i,!0,a)},init(a){return a!==void 0&&this.C(n,void 0,i,a),a}}}if(o==="setter"){let{name:n}=t;return function(a){let p=this[n];e.call(this,a),this.requestUpdate(n,p,i,!0,a)}}throw Error("Unsupported decorator location: "+o)};function R(i){return(e,t)=>typeof t=="object"?me(i,e,t):((o,s,r)=>{let n=s.hasOwnProperty(r);return s.constructor.createProperty(r,o),n?Object.getOwnPropertyDescriptor(s,r):void 0})(i,e,t)}function g(i){return R({...i,state:!0,attribute:!1})}var E=class extends ${};h([R({attribute:!1})],E.prototype,"hass",2);var Q=w`
  :host {
    color: var(--primary-text-color);
    font-family: var(--paper-font-body1_-_font-family, inherit);
  }
  a {
    color: var(--primary-color);
  }
  .muted {
    color: var(--secondary-text-color);
  }
  code {
    background: var(--secondary-background-color);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.9em;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .row:last-child {
    border-bottom: none;
  }
  .value {
    font-weight: 500;
  }
  .pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 12px;
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    font-size: 0.85em;
  }
`;var bt="chore_manager",vt="chore-manager-panel",W="chore-manager-card",jt="Karta: Obowi\u0105zki na dzi\u015B",Lt="Obowi\u0105zki na dzi\u015B i zaleg\u0142e, do odhaczenia z pulpitu.";function tt(i,e,t={}){return i.callWS({type:`${bt}/${e}`,...t})}function et(i,e){return i.connection.subscribeMessage(t=>e(t.state),{type:`${bt}/subscribe`})}async function Vt(i,e){let t=async()=>{let s=await i.callWS({type:"config/area_registry/list"});e([...s].sort((r,n)=>r.name.localeCompare(n.name)))},o=await i.connection.subscribeMessage(()=>void t(),{type:"subscribe_events",event_type:"area_registry_updated"});return await t(),o}function ft(i){return Object.values(i.states).filter(e=>e.entity_id.startsWith("person.")).map(e=>({entity_id:e.entity_id,name:e.attributes.friendly_name||e.entity_id.slice(7)})).sort((e,t)=>e.name.localeCompare(t.name))}function ot(i){let e=i.user?.name;if(e)return ft(i).find(t=>t.name===e)}var N=["#4fd1c5","#7c93ff","#ff8a65","#ba68c8","#ffca42","#81c784","#4fc3f7","#f06292","#90a4ae"],O="#0d1013";function ge(i){let e=0;for(let t=0;t<i.length;t++)e=e*31+i.charCodeAt(t)|0;return Math.abs(e)}function v(i){return i?N[ge(i)%N.length]:N[N.length-1]}function H(i){return(i||"?").trim().charAt(0).toUpperCase()||"?"}var st={chores:[],logs:[],suggestions:[],chore_types:[],rooms:[]};function It(i,e){return i.rooms.find(o=>o.name.toLowerCase()===e.toLowerCase())?.color||v(e)}function Kt(i){let e=i.chore_types.map(s=>s.name),t=new Set(e.map(s=>s.toLowerCase())),o=[...new Set(i.chores.map(s=>s.type))].filter(s=>s&&!t.has(s.toLowerCase())).sort();return[...e,...o]}function _t(i){return i.chores.filter(e=>e.active).sort((e,t)=>(e.room||"~").localeCompare(t.room||"~")||e.name.localeCompare(t.name))}function M(i,e){return i.chores.find(t=>t.id===e)}function be(i,e){if(e.ad_hoc_name)return e.ad_hoc_name;let t=M(i,e.chore_id);return t?t.name:"(usuni\u0119ty obowi\u0105zek)"}function Bt(i){return _t(i).filter(e=>e.schedule_kind==="manual")}function Wt(i){let e=new Set;for(let t of i.chores)t.active&&t.room&&e.add(t.room);for(let t of i.logs)t.room&&e.add(t.room);return[...e].sort()}function qt(i){let e=new Set;for(let t of i.logs)t.done_by&&e.add(t.done_by);return[...e].sort()}function xt(i){if(!i)return"";let e=new Date(i);return Number.isNaN(e.getTime())?i:e.toLocaleDateString("pl")}function Xt(i){let e=new Date(i);if(Number.isNaN(e.getTime()))return 0;let t=Date.now()-e.getTime();return Math.max(0,Math.floor(t/864e5))}function ve(i){let e=Xt(i);return e===0?"Dzi\u015B":e===1?"Wczoraj":e<30?`${e} dni temu`:xt(i)}function Ft(i){return i.due_in_days===0?"Na dzi\u015B":`${yt(-i.due_in_days)} po terminie`}function Zt(i,e,t){let o=i.logs.filter(a=>Xt(a.done_at)<=e),s=new Map;for(let a of t)s.set(a,{name:a,count:0,minutes:0,pct:0});let r=0;for(let a of o){if(r+=a.duration_minutes||0,!a.done_by)continue;let p=s.get(a.done_by)??{name:a.done_by,count:0,minutes:0,pct:0};p.count+=1,p.minutes+=a.duration_minutes||0,s.set(a.done_by,p)}let n=[...s.values()];for(let a of n)a.pct=o.length?Math.round(a.count/o.length*100):0;return n.sort((a,p)=>p.count-a.count||a.name.localeCompare(p.name)),{count:o.length,minutes:r,perPerson:n}}function Yt(i,e){let t=new Map;for(let s of i.logs){let r=be(i,s),n=e==="room"?s.room||"Bez pomieszczenia":e==="person"?s.done_by||"Nieprzypisane":s.chore_id||s.ad_hoc_name,a=[ve(s.done_at)];e!=="person"&&s.done_by&&a.push(s.done_by),e!=="room"&&s.room&&a.push(s.room),s.duration_minutes&&a.push(`${s.duration_minutes} min`),s.notes&&a.push(s.notes);let p=t.get(n);p||(p={key:n,label:e==="chore"?r:n,entries:[]},t.set(n,p)),p.entries.push({id:s.id,title:r,sub:a.join(" \xB7 "),sortKey:s.done_at})}let o=[...t.values()];for(let s of o)s.entries.sort((r,n)=>n.sortKey.localeCompare(r.sortKey));return o.sort((s,r)=>r.entries.length-s.entries.length||s.label.localeCompare(r.label)),o}function Gt(i,e,t,o){let s=i%10,r=i%100;return i===1?e:s>=2&&s<=4&&(r<12||r>14)?t:o}var yt=i=>i===1?"1 dzie\u0144":`${i} dni`;var fe="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z",_e="M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4",xe="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",ye=96,$e=60,we=2200,ke={week:7,month:30};function Ae(i){return i instanceof Error?i.message:i&&typeof i=="object"&&"message"in i?String(i.message):String(i)}var u=class extends E{constructor(){super(...arguments);this.narrow=!1;this._state=st;this._tab="today";this._areas=[];this._toast="";this._person="";this._dragX={};this._dragging="";this._fRoom="";this._fType="";this._newVocab={type:"",room:""};this._editingVocab=null;this._pivot="chore";this._period="week";this._dragStartX=0;this._openSettings=()=>{this._newVocab={type:"",room:""},this._editingVocab=null,this._sheet={kind:"settings"}}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsubAreas?.then(t=>t()),this._unsub=void 0,this._unsubAreas=void 0,clearTimeout(this._toastTimer)}willUpdate(t){t.has("hass")&&(this._maybeSubscribe(),!this._person&&this.hass&&(this._person=ot(this.hass)?.name??this._people()[0]??""))}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=et(this.hass,t=>{this._state=t}),this._unsubAreas=Vt(this.hass,t=>{this._areas=t.map(o=>o.name)}))}_call(t,o){return this.hass?tt(this.hass,t,o):Promise.resolve(void 0)}_people(){let t=this.hass?ft(this.hass).map(s=>s.name):[],o=qt(this._state).filter(s=>!t.includes(s));return[...t,...o]}_rooms(){let t=[],o=new Set;for(let s of[...this._state.rooms.map(r=>r.name),...this._areas,...Wt(this._state)]){let r=s.toLowerCase();s&&!o.has(r)&&(o.add(r),t.push(s))}return t}_types(){return Kt(this._state)}_showToast(t){clearTimeout(this._toastTimer),this._toast=t,this._toastTimer=setTimeout(()=>this._toast="",we)}_onDragStart(t,o){o.target.closest?.(".done-btn")||(this._dragStartX=o.clientX,this._dragging=t,o.currentTarget.setPointerCapture?.(o.pointerId))}_onDragMove(t,o){if(this._dragging!==t)return;let s=Math.min(0,Math.max(-ye,o.clientX-this._dragStartX));this._dragX={...this._dragX,[t]:s}}_onDragEnd(t){if(this._dragging!==t)return;let o=(this._dragX[t]??0)<=-$e;this._dragging="",this._dragX={...this._dragX,[t]:0},o&&(this._call("snooze",{chore_id:t,days:1}),this._showToast("Od\u0142o\u017Cono o 1 dzie\u0144"))}_openComplete(t){let o=M(this._state,t);o&&(this._sheet={kind:"complete",choreId:t,person:this._person,steps:o.steps.map(()=>!1),notes:"",duration:o.est_minutes})}_openAdhoc(){this._sheet={kind:"adhoc",name:"",room:this._rooms()[0]??"",person:this._person,duration:15}}_openAdd(){this._sheet={kind:"add",name:"",room:this._rooms()[0]??"",type:this._types()[0]??"",interval:7,est:15,steps:[]}}_patchSheet(t){this._sheet&&(this._sheet={...this._sheet,...t})}_saveComplete(){if(this._sheet?.kind!=="complete")return;let t=this._sheet,o=M(this._state,t.choreId);o&&(this._call("complete",{chore_id:t.choreId,done_by:t.person,notes:t.notes,duration_minutes:t.duration,steps_completed:o.steps.filter((s,r)=>t.steps[r])}),this._sheet=void 0,this._showToast(`Zrobione: \u201E${o.name}\u201D`))}_saveAdhoc(){if(this._sheet?.kind!=="adhoc")return;let{name:t,room:o,person:s,duration:r}=this._sheet;t.trim()&&(this._call("complete",{ad_hoc_name:t.trim(),room:o,done_by:s,duration_minutes:r}),this._sheet=void 0,this._showToast(`Zapisano \u201E${t.trim()}\u201D`))}_saveChore(){if(this._sheet?.kind!=="add")return;let t=this._sheet,o=t.name.trim();o&&(this._call("add_chore",{name:o,room:t.room,chore_type:t.type,interval_days:t.interval,grace_days:2,est_minutes:t.est,steps:t.steps.map(s=>s.trim()).filter(Boolean)}),this._sheet=void 0,this._showToast(`Dodano \u201E${o}\u201D`))}_deleteChore(t){let o=M(this._state,t);this._call("delete_chore",{chore_id:t}),o&&this._showToast(`Usuni\u0119to \u201E${o.name}\u201D \u2014 historia zostaje`)}_cyclePerson(){let t=this._people();if(t.length<2)return;let o=t.indexOf(this._person);this._person=t[(o+1)%t.length]}render(){let t=[["today","Dzi\u015B"],["all","Wszystkie"],["history","Historia"],["stats","Statystyki"]],o=this._tab==="today"||this._tab==="all";return c`
      <div class="app-header">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Obowiązki</div>
        <button
          class="header-btn"
          title="Typy i pomieszczenia"
          aria-label="Zarządzaj typami i pomieszczeniami"
          @click=${this._openSettings}
        >
          ${this._icon(fe,2)}
        </button>
        ${this._person?c`<button
              class="avatar"
              title="Działasz jako ${this._person} — dotknij, aby zmienić"
              style=${`background:${v(this._person)}`}
              @click=${this._cyclePerson}
            >
              ${H(this._person)}
            </button>`:d}
      </div>

      <div class="tabs">
        ${t.map(([s,r])=>c`
            <button
              class="tab ${this._tab===s?"active":""}"
              @click=${()=>{this._tab=s,this._sheet=void 0}}
            >
              ${r}
            </button>
          `)}
      </div>

      <div class="content">
        ${this._tab==="today"?this._renderToday():this._tab==="all"?this._renderAll():this._tab==="history"?this._renderHistory():this._renderStats()}
      </div>

      ${o?c`<button
            class="fab"
            title=${this._tab==="today"?"Zapisz jednorazow\u0105 prac\u0119":"Dodaj obowi\u0105zek"}
            @click=${this._tab==="today"?this._openAdhoc:this._openAdd}
          >
            ${this._icon("M12 5v14M5 12h14",2.6)}
          </button>`:d}
      ${this._renderSheet()}
      ${this._toast?c`<div class="toast">${this._toast}</div>`:d}
    `}_icon(t,o=2){return c`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width=${o}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d=${t}></path>
    </svg>`}get _check(){return this._icon("M4 12.5l5 5L20 6.5",2.4)}_greeting(){return new Date().getHours()<18?"Dzie\u0144 dobry":"Dobry wiecz\xF3r"}_renderToday(){let{suggestions:t}=this._state,o=t.filter(a=>a.status==="overdue"),s=t.filter(a=>a.status==="due"),r=Bt(this._state),n=o.length+s.length;return!n&&!r.length?c`
        <div class="empty-state">
          <div class="empty-badge">${this._check}</div>
          <div class="empty-title">Wszystko zrobione</div>
          <div class="muted">Na razie nic nie czeka.</div>
        </div>
      `:c`
      <div class="greeting">
        <div class="greeting-title">${this._greeting()}</div>
        <div class="muted">
          Do zrobienia: ${n}${this._person?` \xB7 kolej: ${this._person}`:""}
        </div>
      </div>

      ${o.length?c`
            ${this._sectionHeader("Zaleg\u0142e",o.length,"overdue")}
            ${o.map(a=>this._renderSwipeRow(a))}
          `:d}
      ${s.length?c`
            ${this._sectionHeader("Na dzi\u015B",s.length,"due")}
            ${s.map(a=>this._renderSwipeRow(a))}
          `:d}
      ${r.length?c`
            ${this._sectionHeader("Przypi\u0119te")}
            ${r.map(a=>c`
                <div class="chore-row">
                  ${this._roomAvatar(a.room)}
                  <div class="main">
                    <div class="name">${a.name}</div>
                    <div class="sub">
                      ${a.room?`${a.room} \xB7 `:""}bez stałego terminu
                    </div>
                  </div>
                  <button class="done-btn" title="Oznacz jako zrobione" @click=${()=>this._openComplete(a.id)}>
                    ${this._check}
                  </button>
                </div>
              `)}
          `:d}
    `}_sectionHeader(t,o,s){return c`
      <div class="section ${s??""}">
        <span class="section-label">${t}</span>
        ${o===void 0?d:c`<span class="section-count">${o}</span>`}
      </div>
    `}_roomAvatar(t){return c`<div
      class="room-avatar"
      style=${`background:${It(this._state,t)};color:${O}`}
    >
      ${H(t)}
    </div>`}_renderSwipeRow(t){let o=this._dragX[t.chore_id]??0,s=this._dragging===t.chore_id;return c`
      <div class="swipe">
        <div class="swipe-reveal">
          ${this._icon("M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z")}
          <span>Odłóż o 1 dzień</span>
        </div>
        <div
          class="chore-row swipeable"
          style=${`transform:translateX(${o}px);transition:${s?"none":"transform .25s cubic-bezier(.4,0,.2,1)"}`}
          @pointerdown=${r=>this._onDragStart(t.chore_id,r)}
          @pointermove=${r=>this._onDragMove(t.chore_id,r)}
          @pointerup=${()=>this._onDragEnd(t.chore_id)}
          @pointercancel=${()=>this._onDragEnd(t.chore_id)}
        >
          ${this._roomAvatar(t.room)}
          <div class="main">
            <div class="name">${t.name}</div>
            <div class="sub">
              ${t.room?c`<span>${t.room}</span><span class="dot"></span>`:d}
              <span class=${t.status==="overdue"?"overdue-text":"due-text"}>
                ${Ft(t)}
              </span>
            </div>
          </div>
          <button class="done-btn" title="Oznacz jako zrobione" @click=${()=>this._openComplete(t.chore_id)}>
            ${this._check}
          </button>
        </div>
      </div>
    `}_chip(t,o,s){return c`<button
      class="chip ${o?"selected":""}"
      @click=${s}
    >
      ${t}
    </button>`}_renderAll(){let t=_t(this._state).filter(s=>(!this._fRoom||s.room===this._fRoom)&&(!this._fType||s.type===this._fType)),o=this._rooms().concat("").map(s=>({room:s,chores:t.filter(r=>r.room===s)})).filter(s=>s.chores.length);return c`
      <div class="chips">
        ${this._chip("Wszystkie pomieszczenia",!this._fRoom,()=>this._fRoom="")}
        ${this._rooms().map(s=>this._chip(s,this._fRoom===s,()=>this._fRoom=this._fRoom===s?"":s))}
      </div>
      <div class="chips">
        ${this._chip("Wszystkie typy",!this._fType,()=>this._fType="")}
        ${this._types().map(s=>this._chip(s,this._fType===s,()=>this._fType=this._fType===s?"":s))}
      </div>

      ${o.length===0?c`<p class="empty">Żaden obowiązek nie pasuje do filtrów.</p>`:o.map(s=>c`
              <div class="section">
                <span class="room-dot" style=${`background:${v(s.room)}`}></span>
                <span class="section-label plain">${s.room||"Bez pomieszczenia"}</span>
                <span class="section-count muted">${s.chores.length}</span>
              </div>
              ${s.chores.map(r=>c`
                  <div class="chore-row compact">
                    <div class="main">
                      <div class="name">${r.name}</div>
                      <div class="sub">
                        ${r.type?`${r.type} \xB7 `:""}${r.schedule_kind==="manual"?"bez sta\u0142ego terminu":`co ${yt(r.interval_days)}`}${r.snoozed_until?` \xB7 od\u0142o\u017Cone do ${xt(r.snoozed_until)}`:""}
                      </div>
                    </div>
                    <ha-icon-button
                      .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
                      title="Usuń (historia zostaje)"
                      @click=${()=>this._deleteChore(r.id)}
                    ></ha-icon-button>
                  </div>
                `)}
            `)}
    `}_renderHistory(){let t=[["chore","Wg obowi\u0105zku"],["room","Wg pomieszczenia"],["person","Wg osoby"]],o=Yt(this._state,this._pivot);return c`
      <div class="segmented">
        ${t.map(([s,r])=>c`
            <button
              class="segment ${this._pivot===s?"active":""}"
              @click=${()=>this._pivot=s}
            >
              ${r}
            </button>
          `)}
      </div>

      ${o.length===0?c`<p class="empty">Brak historii.</p>`:o.map(s=>c`
              <div class="section">
                <div
                  class="group-avatar"
                  style=${`background:${v(s.key)};color:${O}`}
                >
                  ${H(s.label)}
                </div>
                <span class="section-label plain">${s.label}</span>
                <span class="section-count muted">${s.entries.length}</span>
              </div>
              ${s.entries.map(r=>c`
                  <div class="log-row">
                    <div class="name">${r.title}</div>
                    <div class="sub">${r.sub}</div>
                  </div>
                `)}
            `)}
    `}_renderStats(){let t=[["week","Ten tydzie\u0144"],["month","Ten miesi\u0105c"]],o=Zt(this._state,ke[this._period],this._people()),s=o.perPerson.filter(r=>r.pct>0);return c`
      <div class="chips">
        ${t.map(([r,n])=>this._chip(n,this._period===r,()=>this._period=r))}
      </div>

      <div class="stat-tiles">
        <div class="tile">
          <div class="stat-value">${o.count}</div>
          <div class="muted">Wykonane</div>
        </div>
        <div class="tile">
          <div class="stat-value">${o.minutes}</div>
          <div class="muted">Minuty pracy</div>
        </div>
      </div>

      <div class="section">
        <span class="section-label">Podział pracy</span>
      </div>
      ${s.length?c`<div class="balance">
            ${s.map(r=>c`<div
                  style=${`width:${r.pct}%;background:${v(r.name)}`}
                  title=${`${r.name} \xB7 ${r.pct}%`}
                ></div>`)}
          </div>`:c`<p class="empty">Nic nie wykonano w tym okresie.</p>`}

      ${o.perPerson.map(r=>c`
          <div class="chore-row">
            <div
              class="person-avatar"
              style=${`background:${v(r.name)};color:${O}`}
            >
              ${H(r.name)}
            </div>
            <div class="main">
              <div class="name">${r.name}</div>
              <div class="sub">wykonane: ${r.count} · ${r.minutes} min</div>
            </div>
            <div class="pct" style=${`color:${v(r.name)}`}>${r.pct}%</div>
          </div>
        `)}
    `}async _vocabOp(t,o){try{return await t,o&&this._showToast(o),!0}catch(s){return this._showToast(Ae(s)||"Nie uda\u0142o si\u0119"),!1}}_renderSettingsSheet(){return c`
      <div class="sheet-title">Typy i pomieszczenia</div>
      <div class="sheet-sub">
        Nowa nazwa trafia do wszystkich obowiązków i wpisów historii. Nie można
        usunąć niczego, co jest w użyciu.
      </div>
      ${this._renderVocabSection("type","Typy obowi\u0105zk\xF3w",this._state.chore_types)}
      ${this._renderVocabSection("room","Pomieszczenia",this._state.rooms)}
      <div class="vocab-close">
        <button class="linkbtn" @click=${()=>this._sheet=void 0}>Zamknij</button>
      </div>
    `}_renderVocabSection(t,o,s){return c`
      ${this._label(o)}
      <div class="new-vocab">
        <input
          placeholder=${t==="type"?"Nowy typ\u2026":"Nowe pomieszczenie\u2026"}
          aria-label=${t==="type"?"Nazwa nowego typu":"Nazwa nowego pomieszczenia"}
          .value=${this._newVocab[t]}
          @input=${r=>this._newVocab={...this._newVocab,[t]:r.target.value}}
          @keydown=${r=>r.key==="Enter"&&this._addVocab(t)}
        />
        <button
          class="vocab-add"
          ?disabled=${!this._newVocab[t].trim()}
          @click=${()=>this._addVocab(t)}
        >
          Dodaj
        </button>
      </div>
      ${s.length===0?c`<p class="empty">Jeszcze nic tu nie ma.</p>`:s.map(r=>this._renderVocabRow(t,r))}
    `}_renderVocabRow(t,o){let s=o.color||v(o.name);if(this._editingVocab?.kind===t&&this._editingVocab.name===o.name)return c`
        <div class="vocab-row editing">
          <input
            aria-label="Nazwa"
            .value=${this._editingVocab.draft}
            @input=${a=>this._editingVocab={kind:t,name:o.name,draft:a.target.value}}
            @keydown=${a=>a.key==="Enter"&&this._commitVocabRename(t,o.name)}
          />
          <div class="swatches">
            ${N.map(a=>c`<button
                class="swatch ${s.toLowerCase()===a.toLowerCase()?"on":""}"
                style=${`background:${a}`}
                aria-label=${`Kolor ${a}`}
                @click=${()=>this._setVocabColor(t,o.name,a)}
              ></button>`)}
            <button
              class="swatch auto ${o.color?"":"on"}"
              title="Kolor automatyczny"
              aria-label="Kolor automatyczny"
              @click=${()=>this._setVocabColor(t,o.name,"")}
            >
              A
            </button>
          </div>
          <button class="linkbtn" @click=${()=>this._commitVocabRename(t,o.name)}>
            Gotowe
          </button>
        </div>
      `;let n=o.usage?`${o.usage} ${Gt(o.usage,"obowi\u0105zek","obowi\u0105zki","obowi\u0105zk\xF3w")}`:"nieu\u017Cywane";return c`
      <div class="vocab-row">
        <span class="vocab-pill" style=${`background:${s};color:${O}`}>
          ${o.name}
        </span>
        <span class="vocab-usage">${n}</span>
        <button
          class="iconbtn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${o.name}`}
          @click=${()=>this._editingVocab={kind:t,name:o.name,draft:o.name}}
        >
          ${this._icon(_e,2)}
        </button>
        <button
          class="iconbtn"
          title=${o.usage?"W u\u017Cyciu \u2014 najpierw zmie\u0144 to w obowi\u0105zkach":"Usu\u0144"}
          aria-label=${`Usu\u0144 ${o.name}`}
          ?disabled=${!!o.usage}
          @click=${()=>this._deleteVocab(t,o.name)}
        >
          ${this._icon(xe,2)}
        </button>
      </div>
    `}async _addVocab(t){let o=this._newVocab[t].trim();o&&await this._vocabOp(this._call("add_vocab",{kind:t,name:o}),`Dodano \u201E${o}\u201D`)&&(this._newVocab={...this._newVocab,[t]:""})}async _commitVocabRename(t,o){let s=this._editingVocab?.draft.trim()??"";if(!s||s===o){this._editingVocab=null;return}await this._vocabOp(this._call("update_vocab",{kind:t,name:o,new_name:s}))&&(this._editingVocab=null)}async _setVocabColor(t,o,s){await this._vocabOp(this._call("update_vocab",{kind:t,name:o,color:s}))}async _deleteVocab(t,o){await this._vocabOp(this._call("delete_vocab",{kind:t,name:o}),`Usuni\u0119to \u201E${o}\u201D`)}_renderSheet(){if(!this._sheet)return d;let t=this._sheet;return c`
      <div class="backdrop" @click=${()=>this._sheet=void 0}></div>
      <div class="sheet" role="dialog" aria-modal="true">
        <div class="grabber"></div>
        ${t.kind==="complete"?this._renderCompleteSheet(t):t.kind==="adhoc"?this._renderAdhocSheet(t):t.kind==="settings"?this._renderSettingsSheet():this._renderAddSheet(t)}
      </div>
    `}_personChips(t,o){let s=this._people();return s.length?c`
      <div class="person-chips">
        ${s.map(r=>c`
            <button
              class="person-chip ${t===r?"selected":""}"
              style=${t===r?`border-color:${v(r)}`:""}
              @click=${()=>o(r)}
            >
              <span
                class="person-avatar sm"
                style=${`background:${v(r)};color:${O}`}
              >
                ${H(r)}
              </span>
              <span>${r}</span>
            </button>
          `)}
      </div>
    `:c`<p class="empty">
        W Home Assistant nie ma jeszcze osób — wykonania nie będą przypisane.
      </p>`}_stepper(t,o,s,r=5,n=0){return c`
      <div class="stepper">
        <button @click=${()=>s(Math.max(n,t-r))}>−</button>
        <div class="stepper-value">${t}${o?` ${o}`:""}</div>
        <button @click=${()=>s(t+r)}>+</button>
      </div>
    `}_label(t){return c`<div class="field-label">${t}</div>`}_renderCompleteSheet(t){let o=M(this._state,t.choreId);return o?c`
      <div class="sheet-title">${o.name}</div>
      <div class="muted sheet-sub">Oznacz jako zrobione</div>

      ${this._label("Kto to zrobi\u0142")}
      ${this._personChips(t.person,s=>this._patchSheet({person:s}))}

      ${o.steps.length?c`
            ${this._label("Lista krok\xF3w")}
            ${o.steps.map((s,r)=>c`
                <button
                  class="step ${t.steps[r]?"checked":""}"
                  @click=${()=>{let n=[...t.steps];n[r]=!n[r],this._patchSheet({steps:n})}}
                >
                  <span class="checkbox">${t.steps[r]?this._check:d}</span>
                  <span class="step-text">${s}</span>
                </button>
              `)}
          `:d}

      ${this._label("Notatka (opcjonalnie)")}
      <textarea
        placeholder="Coś wartego zapisania…"
        .value=${t.notes}
        @input=${s=>this._patchSheet({notes:s.target.value})}
      ></textarea>

      ${this._label("Czas trwania")}
      ${this._stepper(t.duration,"min",s=>this._patchSheet({duration:s}))}

      <button class="primary" @click=${this._saveComplete}>Zrobione</button>
    `:c`<p class="empty">Ten obowiązek już nie istnieje.</p>`}_renderAdhocSheet(t){return c`
      <div class="sheet-title">Zapisz jednorazową pracę</div>
      <input
        placeholder="Co zostało zrobione?"
        .value=${t.name}
        @input=${o=>this._patchSheet({name:o.target.value})}
      />

      ${this._label("Pomieszczenie")}
      <div class="chips">
        ${this._rooms().map(o=>this._chip(o,t.room===o,()=>this._patchSheet({room:o})))}
      </div>

      ${this._label("Kto to zrobi\u0142")}
      ${this._personChips(t.person,o=>this._patchSheet({person:o}))}

      ${this._label("Czas trwania")}
      ${this._stepper(t.duration,"min",o=>this._patchSheet({duration:o}))}

      <button
        class="primary"
        ?disabled=${!t.name.trim()}
        @click=${this._saveAdhoc}
      >
        Zapisz
      </button>
    `}_renderAddSheet(t){return c`
      <div class="sheet-title">Dodaj obowiązek</div>
      <input
        placeholder="Nazwa obowiązku…"
        .value=${t.name}
        @input=${o=>this._patchSheet({name:o.target.value})}
      />

      ${this._label("Pomieszczenie")}
      <div class="chips">
        ${this._rooms().map(o=>this._chip(o,t.room===o,()=>this._patchSheet({room:o})))}
      </div>

      ${this._label("Typ")}
      <div class="chips">
        ${this._types().map(o=>this._chip(o,t.type===o,()=>this._patchSheet({type:o})))}
      </div>

      <div class="two-up">
        <div>
          ${this._label("Co ile dni")}
          ${this._stepper(t.interval,"",o=>this._patchSheet({interval:o}),1,1)}
        </div>
        <div>
          ${this._label("Szacowane minuty")}
          ${this._stepper(t.est,"",o=>this._patchSheet({est:o}),5,5)}
        </div>
      </div>

      ${this._label("Lista krok\xF3w (opcjonalnie)")}
      ${t.steps.map((o,s)=>c`
          <div class="step-edit">
            <input
              placeholder="Krok…"
              .value=${o}
              @input=${r=>{let n=[...t.steps];n[s]=r.target.value,this._patchSheet({steps:n})}}
            />
            <button
              class="step-remove"
              title="Usuń krok"
              @click=${()=>this._patchSheet({steps:t.steps.filter((r,n)=>n!==s)})}
            >
              ×
            </button>
          </div>
        `)}
      <button
        class="link"
        @click=${()=>this._patchSheet({steps:[...t.steps,""]})}
      >
        + Dodaj krok
      </button>

      <button
        class="primary"
        ?disabled=${!t.name.trim()}
        @click=${this._saveChore}
      >
        Dodaj obowiązek
      </button>
    `}};u.styles=[Q,w`
      :host {
        display: block;
        /* HA wraps custom panels in <ha-panel-custom>, which has no height of
           its own, so 100% would collapse to the content height. */
        min-height: 100vh;
        min-height: 100dvh;
        background: var(--primary-background-color);
        --chore-accent: var(--primary-color);
        --chore-on-accent: var(--text-primary-color, #fff);
        --chore-surface: var(--card-background-color);
        --chore-inset: var(--secondary-background-color);
      }

      /* ---- chrome ---- */
      .app-header {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 12px;
        gap: 12px;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        --mdc-icon-button-size: 40px;
      }
      .app-header .title {
        font-size: 20px;
        flex: 1 1 auto;
      }
      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        font: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        flex: 0 0 auto;
        /* Sits on a palette fill, so it needs the palette's contrast color. */
        color: #0d1013;
      }
      .tabs {
        display: flex;
        border-bottom: 1px solid var(--divider-color);
        background: var(--primary-background-color);
      }
      .tab {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.8rem;
        font-weight: 600;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        padding: 12px 2px 10px;
        cursor: pointer;
        box-shadow: inset 0 -2px 0 0 transparent;
      }
      .tab.active {
        color: var(--chore-accent);
        box-shadow: inset 0 -2px 0 0 var(--chore-accent);
      }
      .content {
        padding: 16px 16px 96px;
        max-width: 700px;
        margin: 0 auto;
      }

      /* ---- shared bits ---- */
      .greeting {
        margin-bottom: 18px;
      }
      .greeting-title {
        font-size: 1.3rem;
        font-weight: 600;
      }
      .section {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 18px 0 10px;
      }
      .section:first-child {
        margin-top: 4px;
      }
      .section-label {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .section-label.plain {
        font-size: 0.82rem;
        letter-spacing: normal;
        text-transform: none;
        color: var(--primary-text-color);
      }
      .section-count {
        font-size: 0.72rem;
        font-weight: 600;
        padding: 1px 8px;
        border-radius: 9px;
      }
      .section.overdue .section-label,
      .section.overdue .section-count {
        color: var(--error-color);
      }
      .section.overdue .section-count {
        background: color-mix(in srgb, var(--error-color) 15%, transparent);
      }
      .section.due .section-label,
      .section.due .section-count {
        color: var(--warning-color);
      }
      .section.due .section-count {
        background: color-mix(in srgb, var(--warning-color) 15%, transparent);
      }
      .room-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex: 0 0 auto;
      }

      .chore-row {
        display: flex;
        align-items: center;
        gap: 12px;
        background: var(--chore-surface);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        padding: 12px 13px;
        margin-bottom: 9px;
      }
      .chore-row.compact {
        padding: 11px 12px;
        margin-bottom: 8px;
      }
      .log-row {
        background: var(--chore-surface);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 10px 12px;
        margin-bottom: 7px;
      }
      .main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .name {
        font-size: 0.95rem;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.8rem;
        color: var(--secondary-text-color);
        margin-top: 2px;
      }
      .dot {
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        flex: 0 0 auto;
      }
      .overdue-text {
        color: var(--error-color);
        font-weight: 600;
      }
      .due-text {
        color: var(--warning-color);
        font-weight: 600;
      }
      .room-avatar,
      .person-avatar,
      .group-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        flex: 0 0 auto;
      }
      .room-avatar {
        width: 38px;
        height: 38px;
        border-radius: 11px;
        font-size: 0.88rem;
      }
      .person-avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        font-size: 0.82rem;
      }
      .person-avatar.sm {
        width: 24px;
        height: 24px;
        font-size: 0.7rem;
      }
      .group-avatar {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        font-size: 0.7rem;
      }
      .done-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: none;
        flex: 0 0 auto;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--success-color) 20%, transparent);
        color: var(--success-color);
      }
      .done-btn svg {
        width: 20px;
        height: 20px;
      }
      ha-icon-button {
        --mdc-icon-button-size: 40px;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
      }

      /* ---- swipe to snooze ---- */
      .swipe {
        position: relative;
        border-radius: 14px;
        overflow: hidden;
        margin-bottom: 9px;
      }
      .swipe .chore-row {
        margin-bottom: 0;
        position: relative;
        touch-action: pan-y;
      }
      .swipe-reveal {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 7px;
        padding-right: 22px;
        font-size: 0.8rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--info-color, var(--primary-color)) 25%, var(--chore-surface));
        color: var(--info-color, var(--primary-color));
      }
      .swipe-reveal svg {
        width: 15px;
        height: 15px;
      }

      /* ---- chips & segments ---- */
      .chips {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 10px;
      }
      .chip {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border-radius: 16px;
        padding: 6px 13px;
        cursor: pointer;
        white-space: nowrap;
        border: 1px solid var(--divider-color);
        background: transparent;
        color: var(--primary-text-color);
      }
      .chip.selected {
        border-color: var(--chore-accent);
        background: color-mix(in srgb, var(--chore-accent) 15%, transparent);
        color: var(--chore-accent);
      }
      .segmented {
        display: flex;
        background: var(--chore-surface);
        border-radius: 12px;
        padding: 3px;
        margin-bottom: 16px;
      }
      .segment {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border: none;
        border-radius: 9px;
        padding: 8px 4px;
        cursor: pointer;
        background: transparent;
        color: var(--primary-text-color);
      }
      .segment.active {
        background: var(--chore-accent);
        color: var(--chore-on-accent);
      }

      /* ---- stats ---- */
      .stat-tiles {
        display: flex;
        gap: 10px;
        margin-bottom: 4px;
      }
      .tile {
        flex: 1 1 0;
        background: var(--chore-surface);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        padding: 14px;
      }
      .stat-value {
        font-size: 1.4rem;
        font-weight: 700;
      }
      .balance {
        display: flex;
        height: 14px;
        border-radius: 7px;
        overflow: hidden;
        margin-bottom: 12px;
        background: var(--chore-inset);
      }
      .pct {
        font-size: 1rem;
        font-weight: 700;
        flex: 0 0 auto;
      }

      /* ---- empty states ---- */
      .empty {
        color: var(--secondary-text-color);
        padding: 24px 4px;
        text-align: center;
      }
      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        padding: 56px 24px 0;
        text-align: center;
      }
      .empty-badge {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--success-color) 20%, transparent);
        color: var(--success-color);
      }
      .empty-badge svg {
        width: 26px;
        height: 26px;
      }
      .empty-title {
        font-size: 1rem;
        font-weight: 600;
      }

      /* ---- fab ---- */
      .fab {
        position: fixed;
        right: 18px;
        bottom: 22px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
        background: var(--chore-accent);
        color: var(--chore-on-accent);
        box-shadow: 0 6px 16px
          color-mix(in srgb, var(--chore-accent) 40%, transparent);
      }
      .fab svg {
        width: 24px;
        height: 24px;
      }

      /* ---- sheet ---- */
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 40;
        animation: backdropIn 0.18s ease;
      }
      .sheet {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        margin: 0 auto;
        max-width: 700px;
        max-height: 82%;
        overflow-y: auto;
        z-index: 41;
        box-sizing: border-box;
        padding: 10px 20px 26px;
        border-radius: 20px 20px 0 0;
        background: var(--chore-surface);
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.5);
        animation: sheetUp 0.22s cubic-bezier(0.32, 0.72, 0.35, 1);
      }
      .grabber {
        width: 36px;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
        margin: 6px auto 16px;
      }
      .sheet-title {
        font-size: 1.05rem;
        font-weight: 600;
      }
      .sheet-sub {
        margin-bottom: 16px;
      }
      .field-label {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
        margin: 14px 0 8px;
      }
      input,
      textarea {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 0.9rem;
        color: var(--primary-text-color);
        background: var(--chore-inset);
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 11px 12px;
      }
      textarea {
        min-height: 56px;
        resize: none;
      }
      input:focus,
      textarea:focus {
        outline: none;
        border-color: var(--chore-accent);
      }
      .two-up {
        display: flex;
        gap: 20px;
      }
      .two-up > div {
        flex: 1 1 0;
      }
      .person-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .person-chip {
        display: flex;
        align-items: center;
        gap: 7px;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--primary-text-color);
        border: 1.5px solid var(--divider-color);
        background: transparent;
        border-radius: 20px;
        padding: 6px 12px 6px 6px;
        cursor: pointer;
      }
      .person-chip.selected {
        background: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
      }
      .step {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        font: inherit;
        text-align: left;
        background: var(--chore-inset);
        border: none;
        border-radius: 10px;
        padding: 10px 12px;
        margin-bottom: 6px;
        cursor: pointer;
        color: var(--primary-text-color);
      }
      .checkbox {
        width: 19px;
        height: 19px;
        border-radius: 5px;
        border: 1.6px solid var(--divider-color);
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .step.checked .checkbox {
        background: var(--chore-accent);
        border-color: var(--chore-accent);
        color: var(--chore-on-accent);
      }
      .checkbox svg {
        width: 12px;
        height: 12px;
      }
      .step.checked .step-text {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      .step-edit {
        display: flex;
        gap: 8px;
        margin-bottom: 7px;
      }
      .step-remove {
        width: 34px;
        height: 34px;
        flex: 0 0 auto;
        border: none;
        border-radius: 9px;
        font-size: 1rem;
        cursor: pointer;
        background: var(--chore-inset);
        color: var(--secondary-text-color);
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .stepper button {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        font: inherit;
        font-size: 1.1rem;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: var(--chore-inset);
        color: var(--primary-text-color);
      }
      .stepper-value {
        font-size: 0.95rem;
        font-weight: 600;
        min-width: 64px;
        text-align: center;
      }
      button.primary {
        width: 100%;
        margin-top: 22px;
        border: none;
        border-radius: 14px;
        padding: 15px;
        font: inherit;
        font-size: 0.98rem;
        font-weight: 700;
        cursor: pointer;
        background: var(--chore-accent);
        color: var(--chore-on-accent);
      }
      button.primary[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      button.link {
        background: none;
        border: none;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--chore-accent);
        cursor: pointer;
        padding: 4px 0 8px;
      }

      /* ---- toast ---- */
      .header-btn {
        width: 40px;
        height: 40px;
        border: none;
        background: none;
        color: inherit;
        cursor: pointer;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
      }
      .header-btn:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .new-vocab {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .new-vocab input {
        flex: 1 1 auto;
      }
      .vocab-add {
        flex: 0 0 auto;
        font: inherit;
        font-weight: 600;
        border: none;
        border-radius: 10px;
        padding: 0 18px;
        min-height: 44px;
        cursor: pointer;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .vocab-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .vocab-row:last-of-type {
        border-bottom: none;
      }
      .vocab-row.editing {
        flex-wrap: wrap;
      }
      .vocab-row.editing input {
        flex: 1 1 180px;
      }
      .vocab-pill {
        font-size: 0.72rem;
        font-weight: 700;
        padding: 3px 10px;
        border-radius: 10px;
        text-transform: capitalize;
      }
      .vocab-usage {
        flex: 1 1 auto;
        text-align: right;
        font-size: 0.78rem;
        color: var(--secondary-text-color);
      }
      .iconbtn {
        width: 40px;
        height: 40px;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
      }
      .iconbtn:hover {
        background: var(--secondary-background-color);
      }
      .iconbtn[disabled],
      .vocab-add[disabled] {
        opacity: 0.35;
        cursor: default;
      }
      .iconbtn[disabled]:hover {
        background: none;
      }
      .swatches {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        flex: 1 1 100%;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 700;
      }
      .swatch.on {
        border-color: var(--primary-text-color);
      }
      .swatch.auto {
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
        border-color: var(--divider-color);
      }
      .swatch.auto.on {
        border-color: var(--primary-text-color);
      }
      .linkbtn {
        background: none;
        border: none;
        font: inherit;
        font-weight: 600;
        color: var(--primary-color);
        cursor: pointer;
        padding: 6px 0;
      }
      .vocab-close {
        display: flex;
        justify-content: flex-end;
        margin-top: 12px;
      }

      .toast {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%);
        z-index: 50;
        white-space: nowrap;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 24px;
        background: var(--chore-inset);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
        animation: toastIn 0.2s ease;
      }

      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translate(-50%, 12px);
        }
        to {
          opacity: 1;
          transform: translate(-50%, 0);
        }
      }
      @keyframes sheetUp {
        from {
          transform: translateY(100%);
        }
        to {
          transform: translateY(0);
        }
      }
      @keyframes backdropIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .toast,
        .sheet,
        .backdrop {
          animation: none;
        }
      }
    `],h([R({attribute:!1})],u.prototype,"narrow",2),h([g()],u.prototype,"_state",2),h([g()],u.prototype,"_tab",2),h([g()],u.prototype,"_areas",2),h([g()],u.prototype,"_sheet",2),h([g()],u.prototype,"_toast",2),h([g()],u.prototype,"_person",2),h([g()],u.prototype,"_dragX",2),h([g()],u.prototype,"_dragging",2),h([g()],u.prototype,"_fRoom",2),h([g()],u.prototype,"_fType",2),h([g()],u.prototype,"_newVocab",2),h([g()],u.prototype,"_editingVocab",2),h([g()],u.prototype,"_pivot",2),h([g()],u.prototype,"_period",2);var Se=4,C=class extends E{constructor(){super(...arguments);this._state=st}setConfig(t){this._config=t}getCardSize(){return 1+Math.min(this._visible().length,8)}static getStubConfig(){return{type:"custom:chore-manager-card"}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=et(this.hass,t=>{this._state=t}))}_visible(){return this._state.suggestions.slice(0,this._config?.max??Se)}_complete(t){if(!this.hass)return;let o=this._state.chores.find(s=>s.id===t);tt(this.hass,"complete",{chore_id:t,done_by:ot(this.hass)?.name??this.hass.user?.name??"",duration_minutes:o?.est_minutes??0})}render(){if(!this._config||!this.hass)return d;let t=this._state.suggestions,o=this._visible();return c`
      <ha-card>
        <div class="header">
          <span>${this._config.title??"Obowi\u0105zki na dzi\u015B"}</span>
          <span class="count muted">${t.length}</span>
        </div>
        <div class="card-content">
          ${t.length===0?c`<p class="muted empty">Nic nie czeka. Dobra robota.</p>`:o.map(s=>c`
                  <div class="row">
                    <span class="name">
                      <span class="text">${s.name}</span>
                      ${s.status==="overdue"?c`<span class="od">${-s.due_in_days} d</span>`:d}
                    </span>
                    <button class="done" @click=${()=>this._complete(s.chore_id)}>
                      Zrobione
                    </button>
                  </div>
                `)}
          ${t.length>o.length?c`<div class="more muted">
                +${t.length-o.length} więcej
              </div>`:d}
        </div>
      </ha-card>
    `}};C.styles=[Q,w`
      .header {
        display: flex;
        align-items: center;
        padding: 16px 16px 10px;
        font-size: 1.05rem;
        font-weight: 600;
      }
      .header .count {
        margin-left: auto;
        font-size: 0.8rem;
        font-weight: 500;
      }
      .card-content {
        padding: 0 16px 14px;
      }
      .empty {
        padding: 6px 0 8px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .row:last-child {
        border-bottom: none;
      }
      .name {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 0.88rem;
      }
      .name .text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .od {
        flex: 0 0 auto;
        font-size: 0.7rem;
        font-weight: 600;
        padding: 1px 7px;
        border-radius: 8px;
        color: var(--error-color);
        background: color-mix(in srgb, var(--error-color) 15%, transparent);
      }
      .done {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.75rem;
        font-weight: 700;
        border: none;
        border-radius: 14px;
        padding: 6px 12px;
        cursor: pointer;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .more {
        padding-top: 10px;
        font-size: 0.8rem;
      }
    `],h([g()],C.prototype,"_config",2),h([g()],C.prototype,"_state",2);customElements.get(vt)||customElements.define(vt,u);customElements.get(W)||customElements.define(W,C);window.customCards=window.customCards||[];window.customCards.some(i=>i.type===W)||window.customCards.push({type:W,name:jt,description:Lt,preview:!0});
