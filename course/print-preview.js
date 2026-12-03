const printButton=document.querySelector('.print-tools button');
printButton.hidden=false;
printButton.addEventListener('click',()=>window.print());
