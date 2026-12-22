const data=portfolio, $=id=>document.getElementById(id)
const sections={home:'Home',projects:'Projects',games:'3D Games',library:'Library',about:'About',contact:'Contact'}
const icons={
games:'M12 2 3 7v10l9 5 9-5V7L12 2M3 7l9 5 9-5M12 12v10',
projects:'M12 2 2 7l10 5 10-5-10-5M2 12l10 5 10-5M2 17l10 5 10-5',
library:'M12 5Q7 2 2 4v16q5-2 10 1 5-3 10-1V4q-5-2-10 1v16',
about:'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 22c0-10 18-10 18 0Z',
arrow:'M2 12h19m-7-7 7 7-7 7'}
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`
const button=(url,title)=>`<a class="btn" href="${url}">${title} ${icon('arrow')}</a>`
const nav=$('nav'),menu=$('toggle'),main=$('content'),dialog=document.querySelector('dialog'),input=document.querySelector('input')
nav.innerHTML=Object.entries(sections).map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')
function toggle(open){menu.setAttribute('aria-expanded',open);nav.classList.toggle('open',open)}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
function home(){
 return `<div class="hero"><div class="scene" aria-hidden="true"></div><div class="wrap copy">
 <h1><strong>Architecture.</strong><br>Spaces. Experiences.</h1>
 <p>Architectural projects, interactive 3D models<br>and a digital library for design and learning.</p>
 ${button('#projects','Explore Projects')}</div></div>
 <section class="wrap explore"><h2>Explore</h2><div class="grid">${Object.entries({games:'Walk inside projects',projects:'Architectural works',library:'Books & materials',about:'My story & contact'}).map(([id,sub])=>`<a class="tile" href="#${id}">${icon(id)}<strong>${sections[id]}</strong><span>${sub}</span></a>`).join('')}</div></section>`
}
function feature(item,game){
 const url=game?item.url:'#projects/'+item.id
 return `<article class="feature"><a href="${url}"><img src="${item.image}" alt="${item.title}"></a><div><small>${game?'Interactive walkthrough':item.type}</small><h2>${item.title}</h2><p>${item.description}</p>${button(url,game?'Play in 3D':'View project')}</div></article>`
}
function project(p){
 return `<a class="link" href="#projects">← All projects</a><h1>${p.title}</h1><small>${p.type}</small><p>${p.description}</p>
 ${data.games.filter(g=>g.project===p.id).map(g=>button(g.url,'Play in 3D')).join(' ')}
 ${(p.files||[]).map(f=>`<a class="link" href="${f.url}">${f.title} ↗</a>`).join(' ')}
 ${[{image:p.image,title:p.title},...p.gallery||[]].map(f=>`<figure><a href="${f.image}"><img src="${f.image}" alt="${f.title}"></a><figcaption>${f.title}</figcaption></figure>`).join('')}`
}
function page(id){
 switch(id){
 case 'projects': case 'games':return data[id].map(i=>feature(i,id==='games')).join('')||'<p>No entries yet.</p>'
 case 'library':return data.library.map(i=>`<a class="row" href="${i.url}"><small>${i.type}</small><h2>${i.title} ↗</h2><p>${i.description}</p></a>`).join('')||'<p>No entries yet.</p>'
 case 'about':return `<h2>${data.name}</h2><p>${data.about}</p>${button('#contact','Contact')}`
 case 'contact':return `<h2>${data.name}</h2><p>${data.email?button('mailto:'+data.email,data.email):'Email contact has not been added yet.'}</p><a class="link" href="${data.profile}">GitHub profile ↗</a>`
 }}
function render(){
 let [id,slug]=location.hash.slice(1).split('/')
 if(!Object.hasOwn(sections,id))id='home'
 const p=id==='projects'&&data.projects.find(i=>i.id===slug)
 toggle(false);dialog.close()
 for(const a of nav.children){a.removeAttribute('aria-current');if(a.hash==='#'+id)a.setAttribute('aria-current','page')}
 document.title=(id==='home'?'':(p?.title||sections[id])+' | ')+'ARBI MAKSUTI — Architecture'
 main.innerHTML=id==='home'?home():`<section class="wrap page">${p?project(p):'<h1>'+sections[id]+'</h1>'+page(id)}</section>`
 window.scrollTo(0,0)
}
const entries=[...Object.entries(sections).map(([id,title])=>[title,'#'+id]),...data.projects.map(p=>[p.title+' · Project','#projects/'+p.id]),...data.games.map(g=>[g.title+' · Play in 3D',g.url]),...data.library.map(i=>[i.title+' · '+i.type,i.url])]
function results(){$('results').innerHTML=entries.filter(([t])=>t.toLowerCase().includes(input.value.trim().toLowerCase())).map(([t,u])=>`<a href="${u}">${t}</a>`).join('')||'<p>No matches found.</p>'}
$('search').onclick=()=>{toggle(false);input.value='';results();dialog.showModal();input.focus()}
$('results').onclick=()=>dialog.close();input.oninput=results
input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('results').querySelector('a')?.click()}}
window.addEventListener('hashchange',render);render()
