import{c as n,bs as d,a as o,Q as e,b as s,d as f,e as b,n as p,f as g,u as m,g as $,bt as h,o as v,af as x,bu as B}from"./index-B0tuSrxH.js";const t="0!important",u="-1px!important";function i(r){return e(`${r}-type`,[o("& +",[n("button",{},[e(`${r}-type`,[s("border",{borderLeftWidth:t}),s("state-border",{left:u})])])])])}function a(r){return e(`${r}-type`,[o("& +",[n("button",[e(`${r}-type`,[s("border",{borderTopWidth:t}),s("state-border",{top:u})])])])])}var y=n("button-group",`
 flex-wrap: nowrap;
 display: inline-flex;
 position: relative;
`,[d("vertical",{flexDirection:"row"},[d("rtl",[n("button",[o("&:first-child:not(:last-child)",`
 margin-right: ${t};
 border-top-right-radius: ${t};
 border-bottom-right-radius: ${t};
 `),o("&:last-child:not(:first-child)",`
 margin-left: ${t};
 border-top-left-radius: ${t};
 border-bottom-left-radius: ${t};
 `),o("&:not(:first-child):not(:last-child)",`
 margin-left: ${t};
 margin-right: ${t};
 border-radius: ${t};
 `),i("default"),e("ghost",[i("primary"),i("info"),i("success"),i("warning"),i("error")])])])]),e("vertical",{flexDirection:"column"},[n("button",[o("&:first-child:not(:last-child)",`
 margin-bottom: ${t};
 margin-left: ${t};
 margin-right: ${t};
 border-bottom-left-radius: ${t};
 border-bottom-right-radius: ${t};
 `),o("&:last-child:not(:first-child)",`
 margin-top: ${t};
 margin-left: ${t};
 margin-right: ${t};
 border-top-left-radius: ${t};
 border-top-right-radius: ${t};
 `),o("&:not(:first-child):not(:last-child)",`
 margin: ${t};
 border-radius: ${t};
 `),a("default"),e("ghost",[a("primary"),a("info"),a("success"),a("warning"),a("error")])])])]);const C={size:String,vertical:Boolean};var G=f({name:"ButtonGroup",props:C,setup(r){const{mergedClsPrefixRef:l,mergedRtlRef:c}=m(r);return $("-button-group",y,l),x(B,r),{rtlEnabled:h("ButtonGroup",c,l),mergedClsPrefix:l}},render(){const{mergedClsPrefix:r}=this;return v(),b("div",{class:g([`${r}-button-group`,this.rtlEnabled&&`${r}-button-group--rtl`,this.vertical&&`${r}-button-group--vertical`]),role:"group"},[p(()=>this.$slots.default?.())],2)}});export{G as B};
