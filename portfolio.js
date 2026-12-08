const stage=document.querySelector('.demo-stage');
document.querySelectorAll('[data-mode]').forEach(button=>{if(button.tagName!=='BUTTON')return;button.onclick=()=>{stage.dataset.mode=button.dataset.mode;document.querySelectorAll('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));};});
document.querySelectorAll('[data-tour]').forEach(button=>button.onclick=()=>{document.getElementById('demoFrame').contentWindow.postMessage({type:'voltstore-tour',page:button.dataset.tour},location.origin);});
