const $=s=>document.getElementById(s);
const el=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const out=(href,txt,klass='')=>`<a class="${klass}" href="${href}" target="_blank" rel="noopener">${txt} <span aria-hidden="true">↗</span></a>`;
function fig(file,alt){return `<figure><button class="image" data-img="${file}" aria-label="확대 · ${alt}"><img src="${file}" loading="lazy" alt="${alt}">${file.startsWith("context/model")?`<svg class="locate" viewBox="0 0 1920 1080" aria-hidden="true"><polygon points="1040,165 1095,163 1091,908 1037,903" fill="none" stroke="#ff451d" stroke-width="10"/><path d="M1067 127V29" stroke="#ff451d" stroke-width="7"/><path d="M1039 96L1067 133L1096 96" fill="#ff451d"/></svg>`:""}<span>↗</span></button><figcaption>${alt}</figcaption></figure>`}
const lead=(n,topic,title,text)=>`<div class="split lead"><div class="label">${n} / ${topic}</div><div><h2>${title}</h2><p>${text}</p></div></div>`;
const row=(k,t)=>`<div class="row"><h3>${k}</h3><p>${t}</p></div>`;

export {$,el,all,fig,out,row,lead};
