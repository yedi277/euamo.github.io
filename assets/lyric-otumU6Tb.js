import{c as _,a as P,b as H,d as Q,o as u,e as v,n as N,f as w,u as Rt,g as Ot,h as Pt,i as ge,j as rr,p as Nt,k as or,l as Ue,t as be,m as ct,q as ye,r as _e,s as $e,v as Oe,w as Le,x as qt,y as xt,z as he,A as Ct,B as wt,C as s,D as y,E as D,F as C,G as Ne,H as qe,I as lr,J as q,K as Wt,L as jt,M as ut,N as Je,O as St,P as _t,Q as $t,R as nr,S as te,T as ar,U as Tt,V as Gt,W as ir,X as sr,Y as cr,Z as Ut,_ as fe,$ as ur,a0 as Lt,a1 as dr,a2 as tt,a3 as It,a4 as rt,a5 as hr,a6 as kt,a7 as Vt,a8 as vr,a9 as Ft,aa as pr,ab as mr,ac as fr,ad as gr,ae as Ht,af as br,ag as At,ah as yr,ai as kr,aj as xr,ak as Cr,al as wr,am as ie,an as j,ao as ae,ap as Ee,aq as Sr,ar as _r,as as me,at as Pe,au as ot,av as $r,aw as Tr,ax as Kt,ay as lt,az as nt,aA as Ar,aB as Re,aC as Rr,aD as Mr}from"./index-sIn0tXhP.js";import{I as zr}from"./Input-BDgXF2UL.js";var Pr=_("input-group",`
 display: inline-flex;
 width: 100%;
 flex-wrap: nowrap;
 vertical-align: bottom;
`,[P(">",[_("input",[P("&:not(:last-child)",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `),P("&:not(:first-child)",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 margin-left: -1px!important;
 `)]),_("button",[P("&:not(:last-child)",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `,[H("state-border, border",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `)]),P("&:not(:first-child)",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `,[H("state-border, border",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `)])]),P("*",[P("&:not(:last-child)",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `,[P(">",[_("input",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `),_("base-selection",[_("base-selection-label",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `),_("base-selection-tags",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `),H("box-shadow, border, state-border",`
 border-top-right-radius: 0!important;
 border-bottom-right-radius: 0!important;
 `)])])]),P("&:not(:first-child)",`
 margin-left: -1px!important;
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `,[P(">",[_("input",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `),_("base-selection",[_("base-selection-label",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `),_("base-selection-tags",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `),H("box-shadow, border, state-border",`
 border-top-left-radius: 0!important;
 border-bottom-left-radius: 0!important;
 `)])])])])])]);const Ur={};var Lr=Q({name:"InputGroup",props:Ur,setup(e){const{mergedClsPrefixRef:o}=Rt(e);return Ot("-input-group",Pr,o),{mergedClsPrefix:o}},render(){const{mergedClsPrefix:e}=this;return u(),v("div",{class:w(`${e}-input-group`)},[N(()=>this.$slots.default?.())],2)}});const L="0!important",Xt="-1px!important";function He(e){return ge(`${e}-type`,[P("& +",[_("button",{},[ge(`${e}-type`,[H("border",{borderLeftWidth:L}),H("state-border",{left:Xt})])])])])}function De(e){return ge(`${e}-type`,[P("& +",[_("button",[ge(`${e}-type`,[H("border",{borderTopWidth:L}),H("state-border",{top:Xt})])])])])}var Ir=_("button-group",`
 flex-wrap: nowrap;
 display: inline-flex;
 position: relative;
`,[Pt("vertical",{flexDirection:"row"},[Pt("rtl",[_("button",[P("&:first-child:not(:last-child)",`
 margin-right: ${L};
 border-top-right-radius: ${L};
 border-bottom-right-radius: ${L};
 `),P("&:last-child:not(:first-child)",`
 margin-left: ${L};
 border-top-left-radius: ${L};
 border-bottom-left-radius: ${L};
 `),P("&:not(:first-child):not(:last-child)",`
 margin-left: ${L};
 margin-right: ${L};
 border-radius: ${L};
 `),He("default"),ge("ghost",[He("primary"),He("info"),He("success"),He("warning"),He("error")])])])]),ge("vertical",{flexDirection:"column"},[_("button",[P("&:first-child:not(:last-child)",`
 margin-bottom: ${L};
 margin-left: ${L};
 margin-right: ${L};
 border-bottom-left-radius: ${L};
 border-bottom-right-radius: ${L};
 `),P("&:last-child:not(:first-child)",`
 margin-top: ${L};
 margin-left: ${L};
 margin-right: ${L};
 border-top-left-radius: ${L};
 border-top-right-radius: ${L};
 `),P("&:not(:first-child):not(:last-child)",`
 margin: ${L};
 border-radius: ${L};
 `),De("default"),ge("ghost",[De("primary"),De("info"),De("success"),De("warning"),De("error")])])])]);const Vr={size:String,vertical:Boolean};var Fr=Q({name:"ButtonGroup",props:Vr,setup(e){const{mergedClsPrefixRef:o,mergedRtlRef:r}=Rt(e);return Ot("-button-group",Ir,o),Nt(or,e),{rtlEnabled:rr("ButtonGroup",r,o),mergedClsPrefix:o}},render(){const{mergedClsPrefix:e}=this;return u(),v("div",{class:w([`${e}-button-group`,this.rtlEnabled&&`${e}-button-group--rtl`,this.vertical&&`${e}-button-group--vertical`]),role:"group"},[N(()=>this.$slots.default?.())],2)}});function Hr(e,o){switch(e[0]){case"hex":return o?"#000000FF":"#000000";case"rgb":return o?"rgba(0, 0, 0, 1)":"rgb(0, 0, 0)";case"hsl":return o?"hsla(0, 0%, 0%, 1)":"hsl(0, 0%, 0%)";case"hsv":return o?"hsva(0, 0%, 0%, 1)":"hsv(0, 0%, 0%)"}return"#000000"}function Qe(e){return e===null?null:/^ *#/.test(e)?"hex":e.includes("rgb")?"rgb":e.includes("hsl")?"hsl":e.includes("hsv")?"hsv":null}function Dr(e,o=[255,255,255],r="AA"){const[a,n,h,c]=he(be(e));if(c===1){const V=at([a,n,h]),S=at(o);return(Math.max(V,S)+.05)/(Math.min(V,S)+.05)>=(r==="AA"?4.5:7)}const d=at([Math.round(a*c+o[0]*(1-c)),Math.round(n*c+o[1]*(1-c)),Math.round(h*c+o[2]*(1-c))]),g=at(o);return(Math.max(d,g)+.05)/(Math.min(d,g)+.05)>=(r==="AA"?4.5:7)}function at(e){const[o,r,a]=e.map(n=>(n/=255,n<=.03928?n/12.92:((n+.055)/1.055)**2.4));return .2126*o+.7152*r+.0722*a}function Br(e){return e=Math.round(e),e>=360?359:e<0?0:e}function Er(e){return e=Math.round(e*100)/100,e>1?1:e<0?0:e}const Or={rgb:{hex(e){return $e(he(e))},hsl(e){const[o,r,a,n]=he(e);return be([...wt(o,r,a),n])},hsv(e){const[o,r,a,n]=he(e);return Le([...Ct(o,r,a),n])}},hex:{rgb(e){return ye(he(e))},hsl(e){const[o,r,a,n]=he(e);return be([...wt(o,r,a),n])},hsv(e){const[o,r,a,n]=he(e);return Le([...Ct(o,r,a),n])}},hsl:{hex(e){const[o,r,a,n]=Oe(e);return $e([...xt(o,r,a),n])},rgb(e){const[o,r,a,n]=Oe(e);return ye([...xt(o,r,a),n])},hsv(e){const[o,r,a,n]=Oe(e);return Le([...qt(o,r,a),n])}},hsv:{hex(e){const[o,r,a,n]=Ue(e);return $e([..._e(o,r,a),n])},rgb(e){const[o,r,a,n]=Ue(e);return ye([..._e(o,r,a),n])},hsl(e){const[o,r,a,n]=Ue(e);return be([...ct(o,r,a),n])}}};function Yt(e,o,r){return r=r||Qe(e),r?r===o?e:Or[r][o](e):null}const Nr=["onMousedown"],Ze="12px",qr=12,Me="6px";var Wr=Q({name:"AlphaSlider",props:{clsPrefix:{type:String,required:!0},rgba:{type:Array,default:null},alpha:{type:Number,default:0},onUpdateAlpha:{type:Function,required:!0},onComplete:Function},setup(e){const o=C(null);function r(h){!o.value||!e.rgba||(Ne("mousemove",document,a),Ne("mouseup",document,n),a(h))}function a(h){const{value:c}=o;if(!c)return;const{width:d,left:g}=c.getBoundingClientRect(),V=(h.clientX-g)/(d-qr);e.onUpdateAlpha(Er(V))}function n(){qe("mousemove",document,a),qe("mouseup",document,n),e.onComplete?.()}return{railRef:o,railBackgroundImage:D(()=>{const{rgba:h}=e;return h?`linear-gradient(to right, rgba(${h[0]}, ${h[1]}, ${h[2]}, 0) 0%, rgba(${h[0]}, ${h[1]}, ${h[2]}, 1) 100%)`:""}),handleMouseDown:r}},render(){const{clsPrefix:e}=this;return u(),v("div",{class:w(`${e}-color-picker-slider`),ref:"railRef",style:y({height:Ze,borderRadius:Me}),onMousedown:this.handleMouseDown},[s("div",{style:y({borderRadius:Me,position:"absolute",left:0,right:0,top:0,bottom:0,overflow:"hidden"})},[s("div",{class:w(`${e}-color-picker-checkboard`)},null,2),s("div",{class:w(`${e}-color-picker-slider__image`),style:y({backgroundImage:this.railBackgroundImage})},null,6)],4),N(()=>this.rgba&&(u(),v("div",{style:y({position:"absolute",left:Me,right:Me,top:0,bottom:0})},[s("div",{class:w(`${e}-color-picker-handle`),style:y({left:`calc(${this.alpha*100}% - ${Me})`,borderRadius:Me,width:Ze,height:Ze})},[s("div",{class:w(`${e}-color-picker-handle__fill`),style:y({backgroundColor:ye(this.rgba),borderRadius:Me,width:Ze,height:Ze})},null,6)],6)],4)))],46,Nr)}});const Mt=lr("n-color-picker");function jr(e){return/^\d{1,3}\.?\d*$/.test(e.trim())?Math.max(0,Math.min(Number.parseInt(e),255)):!1}function Gr(e){return/^\d{1,3}\.?\d*$/.test(e.trim())?Math.max(0,Math.min(Number.parseInt(e),360)):!1}function Kr(e){return/^\d{1,3}\.?\d*$/.test(e.trim())?Math.max(0,Math.min(Number.parseInt(e),100)):!1}function Xr(e){const o=e.trim();return/^#[0-9a-fA-F]+$/.test(o)?[4,5,7,9].includes(o.length):!1}function Yr(e){return/^\d{1,3}\.?\d*%$/.test(e.trim())?Math.max(0,Math.min(Number.parseInt(e)/100,100)):!1}const Zr={paddingSmall:"0 4px"};var Dt=Q({name:"ColorInputUnit",props:{label:{type:String,required:!0},value:{type:[Number,String],default:null},showAlpha:Boolean,onUpdateValue:{type:Function,required:!0}},setup(e){const o=C(""),{themeRef:r}=Wt(Mt,null);jt(()=>{o.value=a()});function a(){const{value:c}=e;if(c===null)return"";const{label:d}=e;return d==="HEX"?c:d==="A"?`${Math.floor(c*100)}%`:String(Math.floor(c))}function n(c){o.value=c}function h(c){let d,g;switch(e.label){case"HEX":g=Xr(c),g&&e.onUpdateValue(c),o.value=a();break;case"H":d=Gr(c),d===!1?o.value=a():e.onUpdateValue(d);break;case"S":case"L":case"V":d=Kr(c),d===!1?o.value=a():e.onUpdateValue(d);break;case"A":d=Yr(c),d===!1?o.value=a():e.onUpdateValue(d);break;case"R":case"G":case"B":d=jr(c),d===!1?o.value=a():e.onUpdateValue(d)}}return{mergedTheme:r,inputValue:o,handleInputChange:h,handleInputUpdateValue:n}},render(){const{mergedTheme:e}=this;return u(),q(zr,{size:"small",placeholder:this.label,theme:e.peers.Input,themeOverrides:e.peerOverrides.Input,builtinThemeOverrides:Zr,value:this.inputValue,onUpdateValue:this.handleInputUpdateValue,onChange:this.handleInputChange,style:y(this.label==="A"?"flex-grow: 1.25;":"")},null,8,["placeholder","theme","themeOverrides","builtinThemeOverrides","value","onUpdateValue","onChange","style"])}});const Jr=["onClick"];var Qr=Q({name:"ColorInput",props:{clsPrefix:{type:String,required:!0},mode:{type:String,required:!0},modes:{type:Array,required:!0},showAlpha:{type:Boolean,required:!0},value:{type:String,default:null},valueArr:{type:Array,default:null},onUpdateValue:{type:Function,required:!0},onUpdateMode:{type:Function,required:!0}},setup(e){return{handleUnitUpdateValue(o,r){const{showAlpha:a}=e;if(e.mode==="hex"){e.onUpdateValue((a?$e:Je)(r));return}let n;switch(e.valueArr===null?n=[0,0,0,0]:n=Array.from(e.valueArr),e.mode){case"hsv":n[o]=r,e.onUpdateValue((a?Le:$t)(n));break;case"rgb":n[o]=r,e.onUpdateValue((a?ye:_t)(n));break;case"hsl":n[o]=r,e.onUpdateValue((a?be:St)(n))}}}},render(){const{clsPrefix:e,modes:o}=this;return u(),v("div",{class:w(`${e}-color-picker-input`)},[s("div",{class:w(`${e}-color-picker-input__mode`),onClick:this.onUpdateMode,style:y({cursor:o.length===1?"":"pointer"})},[N(()=>this.mode.toUpperCase()+(this.showAlpha?"A":""))],14,Jr),ut(Lr,null,{default:()=>{const{mode:r,valueArr:a,showAlpha:n}=this;if(r==="hex"){let h=null;try{h=a===null?null:(n?$e:Je)(a)}catch{}return u(),q(Dt,{key:1,label:"HEX",showAlpha:n,value:h,onUpdateValue:c=>{this.handleUnitUpdateValue(0,c)}},null,8,["showAlpha","value","onUpdateValue"])}return(r+(n?"a":"")).split("").map((h,c)=>(u(),q(Dt,{label:h.toUpperCase(),value:a===null?null:a[c],onUpdateValue:d=>{this.handleUnitUpdateValue(c,d)}},null,8,["label","value","onUpdateValue"])))}},1024)],2)}});const eo=["onClick","onKeydown"];function to(e,o){if(o==="hsv"){const[r,a,n,h]=Ue(e);return ye([..._e(r,a,n),h])}return e}function ro(e){const o=document.createElement("canvas").getContext("2d");return o?(o.fillStyle=e,o.fillStyle):"#000000"}var oo=Q({name:"ColorPickerSwatches",props:{clsPrefix:{type:String,required:!0},mode:{type:String,required:!0},swatches:{type:Array,required:!0},onUpdateColor:{type:Function,required:!0}},setup(e){const o=D(()=>e.swatches.map(h=>{const c=Qe(h);return{value:h,mode:c,legalValue:to(h,c)}}));function r(h){const{mode:c}=e;let{value:d,mode:g}=h;return g||(g="hex",/^[a-zA-Z]+$/.test(d)?d=ro(d):(nr("color-picker",`color ${d} in swatches is invalid.`),d="#000000")),g===c?d:Yt(d,c,g)}function a(h){e.onUpdateColor(r(h))}function n(h,c){h.key==="Enter"&&a(c)}return{parsedSwatchesRef:o,handleSwatchSelect:a,handleSwatchKeyDown:n}},render(){const{clsPrefix:e}=this;return u(),v("div",{class:w(`${e}-color-picker-swatches`)},[N(()=>this.parsedSwatchesRef.map(o=>(u(),v("div",{class:w(`${e}-color-picker-swatch`),tabindex:0,onClick:()=>{this.handleSwatchSelect(o)},onKeydown:r=>{this.handleSwatchKeyDown(r,o)}},[s("div",{class:w(`${e}-color-picker-swatch__fill`),style:y({background:o.legalValue})},null,6)],42,eo))))],2)}});const lo=["onClick"];var no=Q({name:"ColorPickerTrigger",slots:Object,props:{clsPrefix:{type:String,required:!0},value:{type:String,default:null},hsla:{type:Array,default:null},disabled:Boolean,onClick:Function},setup(e){const{colorPickerSlots:o,renderLabelRef:r}=Wt(Mt,null);return()=>{const{hsla:a,value:n,clsPrefix:h,onClick:c,disabled:d}=e,g=o.label||r.value;return u(),v("div",{class:w([`${h}-color-picker`,d&&`${h}-color-picker--disabled`]),onClick:d?void 0:c},[s("div",{class:w(`${h}-color-picker__fill`)},[s("div",{class:w(`${h}-color-picker-checkboard`)},null,2),s("div",{style:y({position:"absolute",left:0,right:0,top:0,bottom:0,backgroundColor:a?be(a):""})},null,4),n&&a?(u(),v("div",{key:0,class:w(`${h}-color-picker__value`),style:y({color:Dr(a)?"white":"black"})},[g?(u(),v(te,{key:0},[N(()=>g(n))],64)):(u(),v(te,{key:1},[N(()=>n)],64))],6)):N(()=>null)],2)],10,lo)}}});const ao=["value","onChange"];var io=Q({name:"ColorPreview",props:{clsPrefix:{type:String,required:!0},mode:{type:String,required:!0},color:{type:String,default:null,validator:e=>{const o=Qe(e);return!!(!e||o&&o!=="hsv")}},onUpdateColor:{type:Function,required:!0}},setup(e){function o(r){const a=r.target.value;e.onUpdateColor?.(Yt(a.toUpperCase(),e.mode,"hex")),r.stopPropagation()}return{handleChange:o}},render(){const{clsPrefix:e}=this;return u(),v("div",{class:w(`${e}-color-picker-preview__preview`)},[s("span",{class:w(`${e}-color-picker-preview__fill`),style:y({background:this.color||"#000000"})},null,6),s("input",{class:w(`${e}-color-picker-preview__input`),type:"color",value:this.color,onChange:this.handleChange},null,42,ao)],2)}});const so=["onMousedown"],Be="12px",co=12,ze="6px",uo=6,ho="linear-gradient(90deg,red,#ff0 16.66%,#0f0 33.33%,#0ff 50%,#00f 66.66%,#f0f 83.33%,red)";var vo=Q({name:"HueSlider",props:{clsPrefix:{type:String,required:!0},hue:{type:Number,required:!0},onUpdateHue:{type:Function,required:!0},onComplete:Function},setup(e){const o=C(null);function r(h){o.value&&(Ne("mousemove",document,a),Ne("mouseup",document,n),a(h))}function a(h){const{value:c}=o;if(!c)return;const{width:d,left:g}=c.getBoundingClientRect(),V=Br((h.clientX-g-uo)/(d-co)*360);e.onUpdateHue(V)}function n(){qe("mousemove",document,a),qe("mouseup",document,n),e.onComplete?.()}return{railRef:o,handleMouseDown:r}},render(){const{clsPrefix:e}=this;return u(),v("div",{class:w(`${e}-color-picker-slider`),style:y({height:Be,borderRadius:ze})},[s("div",{ref:"railRef",style:y({boxShadow:"inset 0 0 2px 0 rgba(0, 0, 0, .24)",boxSizing:"border-box",backgroundImage:ho,height:Be,borderRadius:ze,position:"relative"}),onMousedown:this.handleMouseDown},[s("div",{style:y({position:"absolute",left:ze,right:ze,top:0,bottom:0})},[s("div",{class:w(`${e}-color-picker-handle`),style:y({left:`calc((${this.hue}%) / 359 * 100 - ${ze})`,borderRadius:ze,width:Be,height:Be})},[s("div",{class:w(`${e}-color-picker-handle__fill`),style:y({backgroundColor:`hsl(${this.hue}, 100%, 50%)`,borderRadius:ze,width:Be,height:Be})},null,6)],6)],4)],44,so)],6)}});const po=["onMousedown"],it="12px",st="6px";var mo=Q({name:"Pallete",props:{clsPrefix:{type:String,required:!0},rgba:{type:Array,default:null},displayedHue:{type:Number,required:!0},displayedSv:{type:Array,required:!0},onUpdateSV:{type:Function,required:!0},onComplete:Function},setup(e){const o=C(null);function r(h){o.value&&(Ne("mousemove",document,a),Ne("mouseup",document,n),a(h))}function a(h){const{value:c}=o;if(!c)return;const{width:d,height:g,left:V,bottom:S}=c.getBoundingClientRect(),B=(S-h.clientY)/g,J=(h.clientX-V)/d,p=100*(J>1?1:J<0?0:J),ke=100*(B>1?1:B<0?0:B);e.onUpdateSV(p,ke)}function n(){qe("mousemove",document,a),qe("mouseup",document,n),e.onComplete?.()}return{palleteRef:o,handleColor:D(()=>{const{rgba:h}=e;return h?`rgb(${h[0]}, ${h[1]}, ${h[2]})`:""}),handleMouseDown:r}},render(){const{clsPrefix:e}=this;return u(),v("div",{class:w(`${e}-color-picker-pallete`),onMousedown:this.handleMouseDown,ref:"palleteRef"},[s("div",{class:w(`${e}-color-picker-pallete__layer`),style:y({backgroundImage:`linear-gradient(90deg, white, hsl(${this.displayedHue}, 100%, 50%))`})},null,6),s("div",{class:w(`${e}-color-picker-pallete__layer ${e}-color-picker-pallete__layer--shadowed`),style:{backgroundImage:"linear-gradient(180deg, rgba(0, 0, 0, 0%), rgba(0, 0, 0, 100%))"}},null,2),N(()=>this.rgba&&(u(),v("div",{class:w(`${e}-color-picker-handle`),style:y({width:it,height:it,borderRadius:st,left:`calc(${this.displayedSv[0]}% - ${st})`,bottom:`calc(${this.displayedSv[1]}% - ${st})`})},[s("div",{class:w(`${e}-color-picker-handle__fill`),style:y({backgroundColor:this.handleColor,borderRadius:st,width:it,height:it})},null,6)],6)))],42,po)}}),fo=P([_("color-picker-panel",`
 margin: 4px 0;
 width: 240px;
 font-size: var(--n-panel-font-size);
 color: var(--n-text-color);
 background-color: var(--n-color);
 transition:
 box-shadow .3s var(--n-bezier),
 color .3s var(--n-bezier),
 background-color .3s var(--n-bezier);
 border-radius: var(--n-border-radius);
 box-shadow: var(--n-box-shadow);
 `,[ar(),_("input",`
 text-align: center;
 `)]),_("color-picker-checkboard",`
 background: white; 
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 `,[P("&::after",`
 background-image: linear-gradient(45deg, #DDD 25%, #0000 25%), linear-gradient(-45deg, #DDD 25%, #0000 25%), linear-gradient(45deg, #0000 75%, #DDD 75%), linear-gradient(-45deg, #0000 75%, #DDD 75%);
 background-size: 12px 12px;
 background-position: 0 0, 0 6px, 6px -6px, -6px 0px;
 background-repeat: repeat;
 content: "";
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 `)]),_("color-picker-slider",`
 margin-bottom: 8px;
 position: relative;
 box-sizing: border-box;
 `,[H("image",`
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 `),P("&::after",`
 content: "";
 position: absolute;
 border-radius: inherit;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 box-shadow: inset 0 0 2px 0 rgba(0, 0, 0, .24);
 pointer-events: none;
 `)]),_("color-picker-handle",`
 z-index: 1;
 box-shadow: 0 0 2px 0 rgba(0, 0, 0, .45);
 position: absolute;
 background-color: white;
 overflow: hidden;
 `,[H("fill",`
 box-sizing: border-box;
 border: 2px solid white;
 `)]),_("color-picker-pallete",`
 height: 180px;
 position: relative;
 margin-bottom: 8px;
 cursor: crosshair;
 `,[H("layer",`
 position: absolute;
 left: 0;
 right: 0;
 top: 0;
 bottom: 0;
 `,[ge("shadowed",`
 box-shadow: inset 0 0 2px 0 rgba(0, 0, 0, .24);
 `)])]),_("color-picker-preview",`
 display: flex;
 `,[H("sliders",`
 flex: 1 0 auto;
 `),H("preview",`
 position: relative;
 height: 30px;
 width: 30px;
 margin: 0 0 8px 6px;
 border-radius: 50%;
 box-shadow: rgba(0, 0, 0, .15) 0px 0px 0px 1px inset;
 overflow: hidden;
 `),H("fill",`
 display: block;
 width: 30px;
 height: 30px;
 `),H("input",`
 position: absolute;
 top: 0;
 left: 0;
 width: 30px;
 height: 30px;
 opacity: 0;
 z-index: 1;
 `)]),_("color-picker-input",`
 display: flex;
 align-items: center;
 `,[_("input",`
 flex-grow: 1;
 flex-basis: 0;
 `),H("mode",`
 width: 72px;
 text-align: center;
 `)]),_("color-picker-control",`
 padding: 12px;
 `),_("color-picker-action",`
 display: flex;
 margin-top: -4px;
 border-top: 1px solid var(--n-divider-color);
 padding: 8px 12px;
 justify-content: flex-end;
 `,[_("button","margin-left: 8px;")]),_("color-picker",`
 display: inline-block;
 box-sizing: border-box;
 height: var(--n-height);
 font-size: var(--n-font-size);
 width: 100%;
 position: relative;
 cursor: pointer;
 border: var(--n-border);
 border-radius: var(--n-border-radius);
 transition: border-color .3s var(--n-bezier);
 `,[ge("disabled","cursor: not-allowed"),H("value",`
 white-space: nowrap;
 position: relative;
 `),H("fill",`
 border-radius: var(--n-border-radius);
 position: absolute;
 display: flex;
 align-items: center;
 justify-content: center;
 left: 4px;
 right: 4px;
 top: 4px;
 bottom: 4px;
 `),_("color-picker-checkboard",`
 border-radius: var(--n-border-radius);
 `,[P("&::after",`
 --n-block-size: calc((var(--n-height) - 8px) / 3);
 background-size: calc(var(--n-block-size) * 2) calc(var(--n-block-size) * 2);
 background-position: 0 0, 0 var(--n-block-size), var(--n-block-size) calc(-1 * var(--n-block-size)), calc(-1 * var(--n-block-size)) 0px; 
 `)])]),_("color-picker-swatches",`
 display: grid;
 grid-gap: 8px;
 flex-wrap: wrap;
 position: relative;
 grid-template-columns: repeat(auto-fill, 18px);
 margin-top: 10px;
 `,[_("color-picker-swatch",`
 width: 18px;
 height: 18px;
 background-image: linear-gradient(45deg, #DDD 25%, #0000 25%), linear-gradient(-45deg, #DDD 25%, #0000 25%), linear-gradient(45deg, #0000 75%, #DDD 75%), linear-gradient(-45deg, #0000 75%, #DDD 75%);
 background-size: 8px 8px;
 background-position: 0px 0, 0px 4px, 4px -4px, -4px 0px;
 background-repeat: repeat;
 `,[H("fill",`
 position: relative;
 width: 100%;
 height: 100%;
 border-radius: 3px;
 box-shadow: rgba(0, 0, 0, .15) 0px 0px 0px 1px inset;
 cursor: pointer;
 `),P("&:focus",`
 outline: none;
 `,[H("fill",[P("&::after",`
 position: absolute;
 top: 0;
 right: 0;
 bottom: 0;
 left: 0;
 background: inherit;
 filter: blur(2px);
 content: "";
 `)])])])])]);const go={...Gt.props,value:String,show:{type:Boolean,default:void 0},defaultShow:Boolean,defaultValue:String,modes:{type:Array,default:()=>["rgb","hex","hsl"]},placement:{type:String,default:"bottom-start"},to:Tt.propTo,showAlpha:{type:Boolean,default:!0},showPreview:Boolean,swatches:Array,disabled:{type:Boolean,default:void 0},actions:{type:Array,default:null},internalActions:Array,size:String,renderLabel:Function,onComplete:Function,onConfirm:Function,onClear:Function,"onUpdate:show":[Function,Array],onUpdateShow:[Function,Array],"onUpdate:value":[Function,Array],onUpdateValue:[Function,Array]};var bo=Q({name:"ColorPicker",inheritAttrs:!1,props:go,slots:Object,setup(e,{slots:o}){let r=null;function a(l){r=l}let n=null;const{mergedClsPrefixRef:h,namespaceRef:c,inlineThemeDisabled:d,mergedComponentPropsRef:g}=Rt(e),V=sr(e,{mergedSize:l=>{const{size:x}=e;if(x)return x;const{mergedSize:T}=l||{};if(T?.value)return T.value;const z=g?.value?.ColorPicker?.size;return z||"medium"}}),{mergedSizeRef:S,mergedDisabledRef:B}=V,{localeRef:J}=cr("global"),p=Gt("ColorPicker","-color-picker",fo,hr,e,h);Nt(Mt,{themeRef:p,renderLabelRef:kt(e,"renderLabel"),colorPickerSlots:o});const ke=C(e.defaultShow),Te=Ut(kt(e,"show"),ke);function xe(l){const{onUpdateShow:x,"onUpdate:show":T}=e;x&&tt(x,l),T&&tt(T,l),ke.value=l}const{defaultValue:Ce}=e,G=C(Ce===void 0?Hr(e.modes,e.showAlpha):Ce),m=Ut(kt(e,"value"),G),b=C([m.value]),$=C(0),ve=D(()=>Qe(m.value)),{modes:ee}=e,M=C(Qe(m.value)||ee[0]||"rgb");function K(){const{modes:l}=e,{value:x}=M,T=l.findIndex(z=>z===x);~T?M.value=l[(T+1)%l.length]:M.value="rgb"}let X,E,se,ce,re,oe,le,O;const Ae=D(()=>{const{value:l}=m;if(!l)return null;switch(ve.value){case"hsv":return Ue(l);case"hsl":return[X,E,se,O]=Oe(l),[...qt(X,E,se),O];case"rgb":case"hex":return[re,oe,le,O]=he(l),[...Ct(re,oe,le),O]}}),pe=D(()=>{const{value:l}=m;if(!l)return null;switch(ve.value){case"rgb":case"hex":return he(l);case"hsv":return[X,E,ce,O]=Ue(l),[..._e(X,E,ce),O];case"hsl":return[X,E,se,O]=Oe(l),[...xt(X,E,se),O]}}),We=D(()=>{const{value:l}=m;if(!l)return null;switch(ve.value){case"hsl":return Oe(l);case"hsv":return[X,E,ce,O]=Ue(l),[...ct(X,E,ce),O];case"rgb":case"hex":return[re,oe,le,O]=he(l),[...wt(re,oe,le),O]}}),dt=D(()=>{switch(M.value){case"rgb":case"hex":return pe.value;case"hsv":return Ae.value;case"hsl":return We.value}}),ue=C(0),Ie=C(1),je=C([0,0]);function ht(l,x){const{value:T}=Ae,z=ue.value,U=T?T[3]:1;je.value=[l,x];const{showAlpha:A}=e;switch(M.value){case"hsv":F((A?Le:$t)([z,l,x,U]),"cursor");break;case"hsl":F((A?be:St)([...ct(z,l,x),U]),"cursor");break;case"rgb":F((A?ye:_t)([..._e(z,l,x),U]),"cursor");break;case"hex":F((A?$e:Je)([..._e(z,l,x),U]),"cursor")}}function vt(l){ue.value=l;const{value:x}=Ae;if(!x)return;const[,T,z,U]=x,{showAlpha:A}=e;switch(M.value){case"hsv":F((A?Le:$t)([l,T,z,U]),"cursor");break;case"rgb":F((A?ye:_t)([..._e(l,T,z),U]),"cursor");break;case"hex":F((A?$e:Je)([..._e(l,T,z),U]),"cursor");break;case"hsl":F((A?be:St)([...ct(l,T,z),U]),"cursor")}}function Ve(l){switch(M.value){case"hsv":[X,E,ce]=Ae.value,F(Le([X,E,ce,l]),"cursor");break;case"rgb":[re,oe,le]=pe.value,F(ye([re,oe,le,l]),"cursor");break;case"hex":[re,oe,le]=pe.value,F($e([re,oe,le,l]),"cursor");break;case"hsl":[X,E,se]=We.value,F(be([X,E,se,l]),"cursor")}Ie.value=l}function F(l,x){x==="cursor"?n=l:n=null;const{nTriggerFormChange:T,nTriggerFormInput:z}=V,{onUpdateValue:U,"onUpdate:value":A}=e;U&&tt(U,l),A&&tt(A,l),T(),z(),G.value=l}function Ge(l){F(l,"input"),kr(de)}function de(l=!0){const{value:x}=m;if(x){const{nTriggerFormChange:T,nTriggerFormInput:z}=V,{onComplete:U}=e;U&&U(x);const{value:A}=b,{value:I}=$;l&&(A.splice(I+1,A.length,x),$.value=I+1),T(),z()}}function Ke(){const{value:l}=$;l-1<0||(F(b.value[l-1],"input"),de(!1),$.value=l-1)}function pt(){const{value:l}=$;l<0||l+1>=b.value.length||(F(b.value[l+1],"input"),de(!1),$.value=l+1)}function mt(){F(null,"input");const{onClear:l}=e;l&&l(),xe(!1)}function ft(){const{value:l}=m,{onConfirm:x}=e;x&&x(l),xe(!1)}const gt=D(()=>$.value>=1),bt=D(()=>{const{value:l}=b;return l.length>1&&$.value<l.length-1});fe(Te,l=>{l||(b.value=[m.value],$.value=0)}),jt(()=>{if(!(n&&n===m.value)){const{value:l}=Ae;l&&(ue.value=l[0],Ie.value=l[3],je.value=[l[1],l[2]])}n=null});const Xe=D(()=>{const{value:l}=S,{common:{cubicBezierEaseInOut:x},self:{textColor:T,color:z,panelFontSize:U,boxShadow:A,border:I,borderRadius:Y,dividerColor:Z,[Vt("height",l)]:we,[Vt("fontSize",l)]:Ye}}=p.value;return{"--n-bezier":x,"--n-text-color":T,"--n-color":z,"--n-panel-font-size":U,"--n-font-size":Ye,"--n-box-shadow":A,"--n-border":I,"--n-border-radius":Y,"--n-height":we,"--n-divider-color":Z}}),Fe=d?ur("color-picker",D(()=>S.value[0]),Xe,e):void 0;function et(){const{value:l}=pe,{value:x}=ue,{internalActions:T,modes:z,actions:U}=e,{value:A}=p,{value:I}=h;return(()=>{const Y=It("550d4636453f407b");return u(),v("div",{class:w([`${I}-color-picker-panel`,Fe?.themeClass.value]),onDragstart:Y[0]||(Y[0]=Z=>{Z.preventDefault()}),style:y(d?void 0:Xe.value)},[s("div",{class:w(`${I}-color-picker-control`)},[(u(),q(mo,{clsPrefix:I,rgba:l,displayedHue:x,displayedSv:je.value,onUpdateSV:ht,onComplete:de},null,8,["clsPrefix","rgba","displayedHue","displayedSv","onUpdateSV","onComplete"])),s("div",{class:w(`${I}-color-picker-preview`)},[s("div",{class:w(`${I}-color-picker-preview__sliders`)},[(u(),q(vo,{clsPrefix:I,hue:x,onUpdateHue:vt,onComplete:de},null,8,["clsPrefix","hue","onUpdateHue","onComplete"])),e.showAlpha?(u(),q(Wr,{key:0,clsPrefix:I,rgba:l,alpha:Ie.value,onUpdateAlpha:Ve,onComplete:de},null,8,["clsPrefix","rgba","alpha","onUpdateAlpha","onComplete"])):N(()=>null)],2),e.showPreview?(u(),q(io,{key:0,clsPrefix:I,mode:M.value,color:pe.value&&Je(pe.value),onUpdateColor:Y[1]||(Y[1]=Z=>{F(Z,"input")})},null,8,["clsPrefix","mode","color"])):N(()=>null)],2),(u(),q(Qr,{clsPrefix:I,showAlpha:e.showAlpha,mode:M.value,modes:z,onUpdateMode:K,value:m.value,valueArr:dt.value,onUpdateValue:Ge},null,8,["clsPrefix","showAlpha","mode","modes","onUpdateMode","value","valueArr","onUpdateValue"])),N(()=>e.swatches?.length&&(()=>{const Z=It("1de0b88852ebf5cb");return u(),q(oo,{clsPrefix:I,mode:M.value,swatches:e.swatches,onUpdateColor:Z[0]||(Z[0]=we=>{F(we,"input")})},null,8,["clsPrefix","mode","swatches"])})())],2),U?.length?(u(),v("div",{key:0,class:w(`${I}-color-picker-action`)},[N(()=>U.includes("confirm")&&(u(),q(rt,{size:"small",onClick:ft,theme:A.peers.Button,themeOverrides:A.peerOverrides.Button},{default:()=>J.value.confirm},1032,["onClick","theme","themeOverrides"]))),N(()=>U.includes("clear")&&(u(),q(rt,{size:"small",onClick:mt,disabled:!m.value,theme:A.peers.Button,themeOverrides:A.peerOverrides.Button},{default:()=>J.value.clear},1032,["onClick","disabled","theme","themeOverrides"])))],2)):N(()=>null),o.action?(u(),v("div",{key:2,class:w(`${I}-color-picker-action`)},[N(()=>o.action?.())],2)):(u(),v(te,{key:3},[T?(u(),v("div",{key:0,class:w(`${I}-color-picker-action`)},[N(()=>T.includes("undo")&&(u(),q(rt,{size:"small",onClick:Ke,disabled:!gt.value,theme:A.peers.Button,themeOverrides:A.peerOverrides.Button},{default:()=>J.value.undo},1032,["onClick","disabled","theme","themeOverrides"]))),N(()=>T.includes("redo")&&(u(),q(rt,{size:"small",onClick:pt,disabled:!bt.value,theme:A.peers.Button,themeOverrides:A.peerOverrides.Button},{default:()=>J.value.redo},1032,["onClick","disabled","theme","themeOverrides"])))],2)):N(()=>null)],64))],38)})()}return{mergedClsPrefix:h,namespace:c,hsla:We,rgba:pe,mergedShow:Te,mergedDisabled:B,isMounted:dr(),adjustedTo:Tt(e),mergedValue:m,handleTriggerClick(){B.value||xe(!0)},setTriggerRef:a,handleClickOutside(l){if(r instanceof Element){if(r.contains(Lt(l)))return}else if(r&&r.$el.contains(Lt(l)))return;xe(!1)},renderPanel:et,cssVars:d?void 0:Xe,themeClass:Fe?.themeClass,onRender:Fe?.onRender}},render(){const{mergedClsPrefix:e,onRender:o}=this;return o?.(),u(),q(ir,null,{default:()=>[(u(),q(vr,null,{default:()=>{const r=Ft(this.$attrs,{ref:this.setTriggerRef,value:this.mergedValue,style:this.cssVars,class:this.themeClass});return r.onClick=pr([this.mergedDisabled?void 0:this.handleTriggerClick,this.$attrs.onClick]),mr(this.$slots.trigger,fr(r,["value","onClick","ref"]),a=>a||(u(),q(no,Ft(r,{clsPrefix:e,hsla:this.hsla,disabled:this.mergedDisabled}),null,16,["clsPrefix","hsla","disabled"])))}},1024)),(u(),q(gr,{placement:this.placement,show:this.mergedShow,containerClass:this.namespace,teleportDisabled:this.adjustedTo===Tt.tdkey,to:this.adjustedTo},{_:1,default:Ht(()=>(u(),q(br,{name:"fade-in-scale-up-transition",appear:this.isMounted},{_:1,default:Ht(()=>this.mergedShow?At(this.renderPanel(),[[yr,this.handleClickOutside,void 0,{capture:!0}]]):null)},8,["appear"])))},8,["placement","show","containerClass","teleportDisabled","to"]))]},1024)}});const yo={class:"panel-header"},ko={class:"panel-title"},xo={class:"header-actions"},Co=["title"],wo={class:"panel-content"},So={class:"compact-layout"},_o={class:"preset-section"},$o={class:"section-label"},To={class:"preset-colors"},Ao=["title","onClick"],Ro={key:0,class:"ri-check-line"},Mo={class:"custom-section"},zo={class:"section-label"},Po={class:"custom-controls"},Uo=["title"],Lo=["placeholder"],Io={class:"preview-section"},Vo={class:"section-label"},Fo={key:0,class:"color-picker-dropdown"},Ho=Q({__name:"ThemeColorPanel",props:{visible:{type:Boolean,default:!1},currentColor:{default:"#1db954"},theme:{default:"dark"}},emits:["colorChange","close","reset"],setup(e,{emit:o}){const r=e,a=o,{t:n}=xr(),h=C(Tr()),c=C(!1),d=C(""),g=C(r.currentColor),V=m=>$r(m.id,r.theme),S=m=>V(m)===r.currentColor,B=m=>n(`settings.themeColor.colorNames.${m.id}`)||m.name,J=()=>({background:`linear-gradient(to right, ${r.currentColor} 60%, var(--text-color) 60%)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",fontSize:"18px",fontWeight:"600"}),p=()=>{c.value=!1,a("close")},ke=()=>{c.value=!1,a("reset")},Te=m=>{const b=V(m),$=ot(b,r.theme);a("colorChange",$),d.value=$,g.value=$},xe=()=>{if(Pe(d.value))try{const m=ot(d.value,r.theme);g.value=m,a("colorChange",m)}catch(m){console.error("Failed to optimize color:",m),d.value=r.currentColor,g.value=r.currentColor}},Ce=()=>{if(Pe(d.value))try{const m=ot(d.value,r.theme);a("colorChange",m)}catch(m){console.error("Failed to optimize color:",m),d.value=r.currentColor,g.value=r.currentColor}else console.warn("Invalid color input:",d.value),d.value=r.currentColor,g.value=r.currentColor},G=m=>{if(Pe(m))try{const b=ot(m,r.theme);d.value=b,a("colorChange",b)}catch(b){console.error("Failed to optimize picker color:",b),d.value=r.currentColor,g.value=r.currentColor}else console.warn("Invalid picker color:",m)};return fe(()=>r.currentColor,m=>{d.value=m,g.value=m},{immediate:!0}),fe(()=>r.visible,m=>{m||(c.value=!1)}),(m,b)=>At((u(),v("div",{class:ie(["theme-color-panel",{visible:e.visible,hidden:!e.visible}]),onClick:b[3]||(b[3]=wr(()=>{},["stop"]))},[s("div",yo,[s("span",ko,j(ae(n)("settings.themeColor.title")),1),s("div",xo,[s("div",{class:"reset-button",title:ae(n)("settings.themeColor.reset"),onClick:ke},[b[4]||(b[4]=s("i",{class:"ri-arrow-go-back-line"},null,-1)),s("span",null,j(ae(n)("settings.themeColor.reset")),1)],8,Co),s("div",{class:"close-button",onClick:p},[...b[5]||(b[5]=[s("i",{class:"ri-close-line"},null,-1)])])])]),s("div",wo,[s("div",So,[s("div",_o,[s("div",$o,j(ae(n)("settings.themeColor.presetColors")),1),s("div",To,[(u(!0),v(te,null,Ee(h.value,$=>(u(),v("div",{key:$.id,class:ie(["color-dot",{active:S($)}]),style:y({backgroundColor:V($)}),title:B($),onClick:ve=>Te($)},[S($)?(u(),v("i",Ro)):me("",!0)],14,Ao))),128))])]),b[7]||(b[7]=s("div",{class:"divider"},null,-1)),s("div",Mo,[s("div",zo,j(ae(n)("settings.themeColor.customColor")),1),s("div",Po,[s("div",{class:"color-preview",style:y({backgroundColor:e.currentColor}),onClick:b[0]||(b[0]=$=>c.value=!c.value),title:c.value?ae(n)("settings.themeColor.tooltips.closeColorPicker"):ae(n)("settings.themeColor.tooltips.openColorPicker")},[...b[6]||(b[6]=[s("i",{class:"ri-palette-line"},null,-1)])],12,Uo),At(s("input",{"onUpdate:modelValue":b[1]||(b[1]=$=>d.value=$),type:"text",class:"color-input",placeholder:ae(n)("settings.themeColor.placeholder"),onInput:xe,onKeyup:Sr(Ce,["enter"])},null,40,Lo),[[_r,d.value]])])]),b[8]||(b[8]=s("div",{class:"divider"},null,-1)),s("div",Io,[s("div",Vo,j(ae(n)("settings.themeColor.preview")),1),s("div",{class:"preview-text",style:y(J())},j(ae(n)("settings.themeColor.previewText")),5)])]),c.value?(u(),v("div",Fo,[ut(ae(bo),{value:g.value,"onUpdate:value":[b[2]||(b[2]=$=>g.value=$),G],"show-alpha":!1,modes:["hex"],size:"small"},null,8,["value"])])):me("",!0)])],2)),[[Cr,e.visible]])}}),Do=Kt(Ho,[["__scopeId","data-v-3742c864"]]),Bo={class:"font-size-controls"},Eo=["innerHTML"],Oo={class:"play-controls"},No={class:"control-buttons"},qo={key:0,class:"ri-sun-line"},Wo={key:1,class:"ri-moon-line"},jo=["title"],Go=["title"],Ko={key:0,class:"ri-lock-line"},Xo={key:1,class:"ri-lock-unlock-line"},Yo={key:0,class:"lyric-scroll"},Zo={key:0,class:"word-by-word-lyric"},Jo={key:0,class:"lyric-word"},Qo={key:1,class:"lyric-empty"},el={key:1,class:"lyric-single-mode"},tl={key:0,class:"lyric-line lyric-line-current"},rl={key:0,class:"word-by-word-lyric"},ol={key:0,class:"lyric-word"},ll={key:1,class:"lyric-empty"},nl={key:0,class:"word-by-word-lyric"},al={key:0,class:"lyric-word"},il={key:1,class:"lyric-empty"},Bt=2,sl=2500,cl=90,Et=400,ul=10,dl=Q({name:"Lyric",__name:"index",setup(e,{expose:o}){const r=window,a=C(null),n=C(0),h=C(60),c=C(0),d=C(24),g=C(null),V=C(performance.now()),S=C({lrcArray:[],lrcTimeArray:[],allTime:0,playMusic:{}}),B=C({nowTime:0,startCurrentTime:0,nextTime:0,isPlay:!0}),J=()=>{try{const t=localStorage.getItem("lyricData");if(t){const i=JSON.parse(t);let k=i.highlightColor;return k&&!Pe(k)&&(console.warn("Invalid stored highlight color, removing it"),k=void 0),{isTop:i.isTop??!1,theme:i.theme==="light"||i.theme==="dark"?i.theme:"dark",isLock:i.isLock??!1,highlightColor:k,showTranslation:i.showTranslation??!0,displayMode:["scroll","single","double"].includes(i.displayMode)?i.displayMode:"scroll"}}}catch(t){console.error("Failed to load lyric settings:",t)}return{isTop:!1,theme:"dark",isLock:!1,highlightColor:void 0,showTranslation:!0,displayMode:"scroll"}},p=C(J()),ke=D(()=>S.value.lrcArray.some(t=>t.trText)),Te=D(()=>Math.floor(c.value/2)),xe=D(()=>{const t=Te.value*2;return S.value.lrcArray.slice(t,t+2).map((i,k)=>({...i,index:t+k}))}),Ce=C(!1),G=D(()=>p.value.displayMode),m=D(()=>p.value.showTranslation);let b=null,$=null,ve=null;const ee=C(!1),M=C(!1),K=C("#1db954"),X=D(()=>p.value.isLock?ee.value:!0),E=()=>{b&&(clearTimeout(b),b=null)},se=()=>{E(),!M.value&&(b=window.setTimeout(()=>{b=null,p.value.isLock&&!M.value&&(ee.value=!1,r.electron.ipcRenderer.send("set-ignore-mouse",!0))},sl))},ce=()=>{p.value.isLock&&se()},re=()=>{p.value.isLock&&(ee.value||(ee.value=!0,r.electron.ipcRenderer.send("set-ignore-mouse",!1)),se())},oe=()=>{p.value.isLock&&re()},le=C(!1),O=()=>{try{const t=window.screen.availTop??0;le.value=window.screenY-t<cl}catch(t){console.error("计算控制栏位置失败:",t)}},Ae=()=>{O(),p.value.isLock?(ee.value=!0,r.electron.ipcRenderer.send("set-ignore-mouse",!0),se()):r.electron.ipcRenderer.send("set-ignore-mouse",!1)},pe=()=>{if(!p.value.isLock)return;E(),ee.value=!1,M.value=!1,r.electron.ipcRenderer.send("set-ignore-mouse",!1);const t=document.querySelector(".lyric-window");t&&(t.style.background="transparent",requestAnimationFrame(()=>{t.style.background="transparent"}))};fe(()=>p.value.isLock,t=>{E(),t&&(ee.value=!1,M.value=!1),r.electron.ipcRenderer.send("set-lyric-lock-state",t)}),lt(()=>{p.value.isLock&&(ee.value=!1),O(),document.addEventListener("mousemove",oe),window.addEventListener("resize",O)}),nt(()=>{E(),document.removeEventListener("mousemove",oe),window.removeEventListener("resize",O)});const We=D(()=>{if(G.value!=="scroll")return{};if(!n.value)return{transform:"translateY(0)",transition:"none"};const t=n.value/2,i=Se=>{const zt=h.value;if(m.value&&Se.trText){const tr=Math.round(d.value*.6*1.4);return zt+tr}return zt};let k=n.value*.2;for(let Se=0;Se<c.value;Se++)Se<S.value.lrcArray.length?k+=i(S.value.lrcArray[Se]):k+=h.value;const f=c.value<S.value.lrcArray.length?i(S.value.lrcArray[c.value]):h.value;k+=f;const R=t-k;let W=n.value*.4;for(const Se of S.value.lrcArray)W+=i(Se);const ne=-(W-n.value);return{transform:`translateY(${Math.min(0,Math.max(ne,R))}px)`,transition:"transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"}}),dt=(t,i=!0)=>{const k=h.value;if(i&&t.trText){const f=Math.round(d.value*.6*1.4);return{height:`${k+f}px`}}return{height:`${k}px`}},ue=()=>{if(!a.value)return;n.value=a.value.clientHeight;const t=d.value*2.5,i=n.value/3;h.value=Math.min(i,Math.max(40,t))},Ie=async()=>{vt(),ue()},je=async()=>{d.value<48&&(d.value+=Bt,await Ie())},ht=async()=>{d.value>12&&(d.value-=Bt,await Ie())},vt=()=>{localStorage.setItem("lyricFontSize",d.value.toString())};lt(()=>{const t=new ResizeObserver(()=>{ue()});a.value&&t.observe(a.value),nt(()=>{t.disconnect()})});const Ve=C(0),F=D(()=>{const t=S.value.lrcTimeArray,i=c.value,k=t[i],f=t[i+1];if(k===void 0||f===void 0||f<=k)return 0;const W=Ve.value*1e3-k,ne=f-k;return Math.min(Math.max(W/ne,0),1)}),Ge=t=>{if(t!==c.value)return{};const i=F.value*100;return{background:`linear-gradient(to right, var(--highlight-color) ${i}%, var(--text-color) ${i}%)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",textRendering:"optimizeLegibility",WebkitFontSmoothing:"antialiased",MozOsxFontSmoothing:"grayscale",transform:"translateZ(0)",backfaceVisibility:"hidden",transition:"background 0.1s linear"}},de=(t,i,k)=>{if(t!==c.value)return{color:"var(--text-color)",transition:"color 0.3s ease",backgroundImage:"none",WebkitTextFillColor:"initial"};const f=Ve.value*1e3,R=k.startTime,W=k.startTime+k.duration;if(f>=R&&f<W){const ne=Math.min((f-R)/k.duration,1),yt=Math.round(ne*100);return{backgroundImage:`linear-gradient(to right, var(--highlight-color) 0%, var(--highlight-color) ${yt}%, var(--text-color) ${yt}%, var(--text-color) 100%)`,backgroundClip:"text",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",transition:"all 0.1s ease"}}else return f>=W?{color:"var(--highlight-color)",WebkitTextFillColor:"initial",transition:"none"}:{color:"var(--text-color)",WebkitTextFillColor:"initial",transition:"none"}},Ke=()=>{if(!B.value.isPlay){g.value&&(cancelAnimationFrame(g.value),g.value=null);return}const t=(performance.now()-V.value)/1e3;Ve.value=B.value.nowTime+t+Et/1e3,g.value=requestAnimationFrame(Ke)};fe(()=>B.value,t=>{V.value=performance.now(),Ve.value=t.nowTime+Et/1e3,t.isPlay&&!g.value&&Ke()},{deep:!0}),fe(()=>B.value.isPlay,t=>{t?(V.value=performance.now(),Ke()):g.value&&(cancelAnimationFrame(g.value),g.value=null)});const pt=t=>{if(!t){console.error("Invalid update data received:",t);return}if(t.type==="update"){B.value={...B.value,nowTime:t.nowTime||B.value.nowTime,isPlay:typeof t.isPlay=="boolean"?t.isPlay:B.value.isPlay},typeof t.nowIndex=="number"&&(c.value=t.nowIndex);return}S.value={lrcArray:t.lrcArray||[],lrcTimeArray:t.lrcTimeArray||[],allTime:t.allTime||0,playMusic:t.playMusic||{}},B.value={nowTime:t.nowTime||0,startCurrentTime:t.startCurrentTime||0,nextTime:t.nextTime||0,isPlay:t.isPlay},typeof t.nowIndex=="number"&&(c.value=t.nowIndex)};lt(()=>{const t=localStorage.getItem("lyricFontSize");t&&(d.value=Number(t),h.value=d.value*2.5),ue(),window.addEventListener("resize",ue);const i=r.electron.ipcRenderer.on("receive-lyric",(k,f)=>{try{const R=JSON.parse(f);pt(R)}catch(R){console.error("Error parsing lyric data:",R)}});typeof i=="function"&&(ve=i),r.electron.ipcRenderer.send("lyric-ready"),$=window.ipcRenderer.on("lyric-mouse-presence",k=>{p.value.isLock?k?re():(E(),ee.value=!1,M.value=!1,r.electron.ipcRenderer.send("set-ignore-mouse",!0)):ee.value=k}),r.electron.ipcRenderer.send("set-lyric-lock-state",p.value.isLock)}),nt(()=>{window.removeEventListener("resize",ue),$&&($(),$=null),ve&&(ve(),ve=null)});const mt=()=>{p.value.theme==="light"?p.value.theme="dark":p.value.theme="light"},ft=()=>{M.value=!M.value,M.value?(E(),p.value.isLock&&r.electron.ipcRenderer.send("set-ignore-mouse",!1)):ce()},gt=t=>{if(!Pe(t)){console.error("Invalid color received:",t);return}try{K.value=t,x(t),p.value.highlightColor=t,Rr(t)}catch(i){console.error("Failed to handle color change:",i);const k=Re(p.value.theme);K.value=k,x(k)}},bt=()=>{M.value=!1,ce()},Xe=()=>{Fe(),M.value=!1,ce()},Fe=()=>{const t=Re(p.value.theme);K.value=t,p.value.highlightColor=void 0,x(t);try{const i=J();delete i.highlightColor,I(i)}catch(i){console.error("Failed to reset theme color:",i)}},et=()=>{try{if(K.value&&!Pe(K.value)){console.warn("Current highlight color is invalid, resetting to default");const t=Re(p.value.theme);K.value=t,p.value.highlightColor=void 0,l("--lyric-highlight-color",t)}p.value.highlightColor&&!Pe(p.value.highlightColor)&&(console.warn("Stored highlight color is invalid, removing it"),p.value.highlightColor=void 0)}catch(t){console.error("Failed to validate color settings:",t);const i=Re(p.value.theme);K.value=i,p.value.highlightColor=void 0,l("--lyric-highlight-color",i)}};o({resetThemeColor:Fe,validateAndFixColorSettings:et});const l=(t,i)=>{document.documentElement.style.setProperty(t,i)},x=t=>{const i=document.querySelector(".lyric-window");i&&i.classList.add("color-transitioning"),l("--lyric-highlight-color",t),setTimeout(()=>{i&&i.classList.remove("color-transitioning")},300)},T=()=>{let t=p.value.highlightColor;if(t||(t=Mr(),t&&(p.value.highlightColor=t)),t){const i=Re(p.value.theme);K.value=i,l("--lyric-highlight-color",i)}else{const i=Re(p.value.theme);K.value=i,l("--lyric-highlight-color",i)}},z=()=>{p.value.isLock=!p.value.isLock,r.electron.ipcRenderer.send("set-ignore-mouse",p.value.isLock)},U=()=>{r.electron.ipcRenderer.send("close-lyric")},A=()=>{const t=["scroll","single","double"],i=t.indexOf(p.value.displayMode);p.value.displayMode=t[(i+1)%t.length]},I=t=>{try{localStorage.setItem("lyricData",JSON.stringify(t))}catch(i){console.error("Failed to save lyric settings:",i)}};fe(()=>p.value,t=>{I(t)},{deep:!0}),fe(()=>p.value.theme,t=>{if(K.value){const i=Re(t);K.value=i,x(i)}});let Y=null;fe(Te,()=>{G.value==="double"&&(Y!==null&&clearTimeout(Y),Ce.value=!0,Y=setTimeout(()=>{Ce.value=!1,Y=null},300))});const Z=C(!1),we=C({x:0,y:0}),Ye=C(0),Zt=t=>{if(p.value.isLock||t.target.closest(".control-buttons")||t.target.closest(".font-size-controls")||t.target.closest(".play-controls")||t.button!==0)return;Z.value=!0,we.value={x:t.screenX,y:t.screenY},Ye.value=performance.now(),r.electron.ipcRenderer.send("lyric-drag-start");const i=f=>{if(!Z.value)return;const R=performance.now();if(R-Ye.value<ul)return;Ye.value=R;const W=f.screenX-we.value.x,ne=f.screenY-we.value.y;(Math.abs(W)>0||Math.abs(ne)>0)&&(r.electron.ipcRenderer.send("lyric-drag-move",{deltaX:W,deltaY:ne}),we.value={x:f.screenX,y:f.screenY},O())},k=()=>{Z.value&&(Z.value=!1,r.electron.ipcRenderer.send("lyric-drag-end"),O(),document.removeEventListener("mousemove",i),document.removeEventListener("mouseup",k))};document.addEventListener("mousemove",i),document.addEventListener("mouseup",k)};nt(()=>{Z.value=!1,Y!==null&&(clearTimeout(Y),Y=null)}),lt(()=>{const t=document.getElementById("lyric-lock");t&&(t.onmouseenter=()=>{p.value.isLock&&r.electron.ipcRenderer.send("set-ignore-mouse",!1)},t.onmouseleave=()=>{p.value.isLock&&!M.value&&r.electron.ipcRenderer.send("set-ignore-mouse",!0)});const i=document.querySelector(".theme-color-button");i&&(i.onmouseenter=()=>{p.value.isLock&&r.electron.ipcRenderer.send("set-ignore-mouse",!1)}),T(),et()});const Jt=()=>{r.electron.ipcRenderer.send("control-back","playpause")},Qt=()=>{r.electron.ipcRenderer.send("control-back","prev")},er=()=>{r.electron.ipcRenderer.send("control-back","next")};return(t,i)=>{const k=Fr;return u(),v("div",{class:ie(["lyric-window",[p.value.theme,{lyric_lock:p.value.isLock,"bar-bottom":le.value}]]),onMousedown:Zt,onMouseenter:Ae,onMouseleave:pe},[i[7]||(i[7]=s("div",{class:"drag-overlay"},null,-1)),s("div",{class:ie(["control-bar",{"control-bar-show":X.value}])},[s("div",Bo,[ut(k,null,{default:Ar(()=>[s("div",{class:"control-button",onClick:ht},[...i[1]||(i[1]=[s("i",{class:"ri-subtract-line"},null,-1)])]),s("div",{class:"control-button",onClick:je},[...i[2]||(i[2]=[s("i",{class:"ri-add-line"},null,-1)])])]),_:1}),s("div",{innerHTML:S.value.playMusic.name},null,8,Eo)]),s("div",Oo,[s("div",{class:"control-button",onClick:Qt},[...i[3]||(i[3]=[s("i",{class:"ri-skip-back-fill"},null,-1)])]),s("div",{class:"control-button play-button",onClick:Jt},[s("i",{class:ie(B.value.isPlay?"ri-pause-fill":"ri-play-fill")},null,2)]),s("div",{class:"control-button",onClick:er},[...i[4]||(i[4]=[s("i",{class:"ri-skip-forward-fill"},null,-1)])])]),s("div",No,[s("div",{class:"control-button",onClick:mt},[p.value.theme==="light"?(u(),v("i",qo)):(u(),v("i",Wo))]),s("div",{class:ie(["control-button theme-color-button",{active:M.value}]),onClick:ft},[...i[5]||(i[5]=[s("i",{class:"ri-palette-line"},null,-1)])],2),ke.value?(u(),v("div",{key:0,class:"control-button",title:m.value?"隐藏翻译":"显示翻译",onClick:i[0]||(i[0]=f=>p.value.showTranslation=!p.value.showTranslation)},[s("i",{class:ie(["ri-translate-2",{active:m.value}])},null,2)],8,jo)):me("",!0),s("div",{class:"control-button",title:G.value==="scroll"?"滚动模式":G.value==="single"?"单行模式":"双行模式",onClick:A},[s("i",{class:ie({"ri-align-justify":G.value==="scroll","ri-subtract-line":G.value==="single","ri-layout-row-line":G.value==="double"})},null,2)],8,Go),s("div",{id:"lyric-lock",class:"control-button",onClick:z},[p.value.isLock?(u(),v("i",Ko)):(u(),v("i",Xo))]),s("div",{class:"control-button",onClick:U},[...i[6]||(i[6]=[s("i",{class:"ri-close-line"},null,-1)])])])],2),ut(Do,{visible:M.value,"current-color":K.value,theme:p.value.theme,onColorChange:gt,onClose:bt,onReset:Xe},null,8,["visible","current-color","theme"]),s("div",{ref_key:"containerRef",ref:a,class:"lyric-container"},[G.value==="scroll"?(u(),v("div",Yo,[s("div",{class:"lyric-wrapper",style:y(We.value)},[S.value.lrcArray?.length>0?(u(!0),v(te,{key:0},Ee(S.value.lrcArray,(f,R)=>(u(),v("div",{key:R,class:ie(["lyric-line",{"lyric-line-current":R===c.value,"lyric-line-passed":R<c.value,"lyric-line-next":R===c.value+1}]),style:y(dt(f,m.value))},[s("div",{class:"lyric-text",style:y({fontSize:`${d.value}px`})},[f.hasWordByWord&&f.words&&f.words.length>0?(u(),v("div",Zo,[(u(!0),v(te,null,Ee(f.words,(W,ne)=>(u(),v(te,{key:ne},[s("span",{class:"lyric-word",style:y(de(R,ne,W))},j(W.text),5),W.space?(u(),v("span",Jo," ")):me("",!0)],64))),128))])):(u(),v("span",{key:1,class:"lyric-text-inner",style:y(Ge(R))},j(f.text||""),5))],4),m.value&&f.trText?(u(),v("div",{key:0,class:"lyric-translation",style:y({fontSize:`${d.value*.6}px`})},j(f.trText),5)):me("",!0)],6))),128)):(u(),v("div",Qo,"无歌词"))],4)])):G.value==="single"?(u(),v("div",el,[S.value.lrcArray?.length>0?(u(),v("div",tl,[s("div",{class:"lyric-text",style:y({fontSize:`${d.value}px`})},[S.value.lrcArray[c.value]!=null&&S.value.lrcArray[c.value].hasWordByWord&&(S.value.lrcArray[c.value].words?.length??0)>0?(u(),v("div",rl,[(u(!0),v(te,null,Ee(S.value.lrcArray[c.value].words,(f,R)=>(u(),v(te,{key:R},[s("span",{class:"lyric-word",style:y(de(c.value,R,f))},j(f.text),5),f.space?(u(),v("span",ol," ")):me("",!0)],64))),128))])):(u(),v("span",{key:1,class:"lyric-text-inner",style:y(Ge(c.value))},j(S.value.lrcArray[c.value]?.text||""),5))],4),m.value&&S.value.lrcArray[c.value]?.trText?(u(),v("div",{key:0,class:"lyric-translation",style:y({fontSize:`${d.value*.6}px`})},j(S.value.lrcArray[c.value]?.trText),5)):me("",!0)])):(u(),v("div",ll,"无歌词"))])):(u(),v("div",{key:2,class:ie(["lyric-double-mode",{"group-fade":Ce.value}])},[S.value.lrcArray?.length>0?(u(!0),v(te,{key:0},Ee(xe.value,f=>(u(),v("div",{key:f.index,class:ie(["lyric-line",{"lyric-line-current":f.index===c.value}])},[s("div",{class:"lyric-text",style:y({fontSize:`${d.value}px`})},[f.hasWordByWord&&f.words&&f.words.length>0?(u(),v("div",nl,[(u(!0),v(te,null,Ee(f.words,(R,W)=>(u(),v(te,{key:W},[s("span",{class:"lyric-word",style:y(de(f.index,W,R))},j(R.text),5),R.space?(u(),v("span",al," ")):me("",!0)],64))),128))])):(u(),v("span",{key:1,class:"lyric-text-inner",style:y(Ge(f.index))},j(f.text||""),5))],4),m.value&&f.trText?(u(),v("div",{key:0,class:"lyric-translation",style:y({fontSize:`${d.value*.6}px`})},j(f.trText),5)):me("",!0)],2))),128)):(u(),v("div",il,"无歌词"))],2))],512)],34)}}}),ml=Kt(dl,[["__scopeId","data-v-a14c2533"]]);export{ml as default};
