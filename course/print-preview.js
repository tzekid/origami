const printButton=document.querySelector('.print-tools button');
printButton.hidden=false;
printButton.addEventListener('click',()=>window.print());

// Browser Back also restores the guide's originating fold and scroll position.
const from=document.referrer && new URL(document.referrer);
if(from && from.origin===location.origin && history.length>1){
 const link=document.getElementById(location.hash.slice(1));
 if(link?.matches('a.return') && from.pathname===new URL(link.href).pathname){
   link.href=from.href;
   link.addEventListener('click',event=>{
     if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     event.preventDefault();
     history.back();
   });
 }
}
