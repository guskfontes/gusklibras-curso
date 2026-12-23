const STORE_KEY = 'gusklibras.acervo.v2';
const PREVIOUS_STORE_KEY = 'gusklibras.acervo.v1';
const lessonLabels = {
  'sample-1': 'Aula 1',
  'sample-2': 'Aula 2',
  'sample-3': 'Aula 3',
  'sample-pronouns': 'Aula 4'
};
const lessonVideos = {
  'sample-1': 'YklQ0x4n8Xs',
  'sample-2': 'VLWGl0wuy-8',
  'sample-3': '2l5L8bpaJxU',
  'sample-pronouns': 'oIoXzB3RtUs'
};
const samples = [
  {id:'sample-1',title:'Cumprimentos e apresentações',level:'Básico 1',type:'Aula',theme:'Cumprimentos',description:'Primeiros sinais para iniciar uma conversa e se apresentar.',body:'Objetivo: cumprimentar, dizer seu nome e iniciar uma conversa simples.\n\nVocabulário: oi, bom dia, boa tarde, boa noite, nome, prazer.\n\nPrática: construa um diálogo curto de apresentação em dupla. Experimente formas afirmativas, negativas e perguntas.',symbol:'OI',color:'#d9f36a',sample:true},
  {id:'sample-2',title:'Alfabeto manual',level:'Básico 1',type:'Material',theme:'Alfabeto',description:'Uma ficha de estudo para praticar a datilologia no dia a dia.',body:'Objetivo: praticar a sequência do alfabeto manual e soletrar nomes.\n\nAtividade: soletrar seu nome, depois três nomes de colegas e três palavras do cotidiano. Faça as letras com clareza e observe a posição da mão.',symbol:'A',color:'#d7e9e0',sample:true},
  {id:'sample-3',title:'Números Cardinais',level:'Básico 1',type:'Aula',theme:'Números',description:'Use números cardinais para falar da idade e perguntar a de alguém.',body:'Objetivo: comunicar idade e formular perguntas simples.\n\nPrática: em dupla, pergunte e responda a idade. Depois troque de papel. Preste atenção à expressão facial nas perguntas.',symbol:'12',color:'#f1d7ca',sample:true},
  {id:'sample-pronouns',title:'Pronomes Pessoais',level:'Básico 1',type:'Aula',theme:'Pronomes Pessoais',description:'Aprenda a indicar as pessoas do discurso em Libras.',body:'Prática: em dupla, use os sinais de eu, você, ele e ela em frases curtas. Depois, apresente a dupla usando nós.',symbol:'PP',color:'#d7e3ed',sample:true},
  {id:'sample-4',title:'Calendário e signos',level:'Básico 1',type:'Vídeo',theme:'Calendário',description:'Espaço de vídeo para meses, datas e conversas sobre o calendário.',body:'Objetivo: conversar sobre dias, meses e datas.\n\nPrática: diga a data do seu aniversário e pergunte a de outra pessoa. Depois organize três acontecimentos em ordem cronológica.\n\nVídeo demonstrativo: adicione o link no botão “Editar”.',symbol:'07',color:'#e8ddeb',sample:true},
  {id:'sample-5',title:'Família e relações',level:'Básico 1',type:'Aula',theme:'Família',description:'Vocabulário de família aplicado a frases e mini diálogos.',body:'Objetivo: apresentar pessoas da família e falar das relações entre elas.\n\nPrática: desenhe um pequeno mapa da família e apresente três pessoas em Libras. Monte uma frase afirmativa, uma negativa e uma pergunta.',symbol:'F',color:'#f3e6bf',sample:true},
  {id:'sample-6',title:'Frutas e alimentação',level:'Básico 2',type:'Material',theme:'Alimentação',description:'Atividade para ampliar o vocabulário de frutas e preferências.',body:'Objetivo: falar de alimentos, gostos e escolhas.\n\nPrática: selecione cinco frutas e organize uma conversa sobre preferências. Compare respostas afirmativas, negativas e interrogativas.',symbol:'FR',color:'#dcecc8',sample:true},
  {id:'sample-7',title:'Localização no espaço',level:'Básico 2',type:'Vídeo',theme:'Localização',description:'Espaço de vídeo para direita, esquerda, frente, atrás, perto e longe.',body:'Objetivo: localizar pessoas e objetos no espaço.\n\nPrática: posicione três objetos sobre uma mesa e descreva onde cada um está. Troque as posições e peça para alguém interpretar.\n\nVídeo demonstrativo: adicione o link no botão “Editar”.',symbol:'↗',color:'#c6ddd5',sample:true},
  {id:'sample-8',title:'Classificadores em histórias',level:'Intermediário',type:'Aula',theme:'Classificadores',description:'Construa cenas visuais usando classificadores e expressão facial.',body:'Objetivo: contar uma história curta com uso intencional de classificadores.\n\nPrática: escolha um lugar, uma pessoa e um objeto. Crie uma história de um minuto, marcando posições no espaço e usando expressão facial.',symbol:'CL',color:'#f0d9bf',sample:true},
  {id:'sample-9',title:'Mini diálogos do cotidiano',level:'Intermediário',type:'Material',theme:'Conversação',description:'Roteiros breves para praticar respostas e perguntas em dupla.',body:'Objetivo: ganhar fluidez em conversas curtas.\n\nPrática: escolha um tema conhecido, escreva quatro falas para cada pessoa e apresente em dupla. Depois repita sem consultar o roteiro.',symbol:'\u201c\u201d',color:'#d7e3ed',sample:true}
];

const $ = (selector) => document.querySelector(selector);
const els = {cards:$('#cards'),search:$('#search'),theme:$('#themeFilter'),levels:$('#levelFilters'),types:$('#typeFilters'),count:$('#resultCount'),empty:$('#emptyState'),detail:$('#detailDialog'),detailContent:$('#detailContent'),editor:$('#editorDialog'),form:$('#contentForm'),toast:$('#toast')};
const allowedLevels = ['Básico 1','Básico 2','Intermediário'];
const allowedTypes = ['Aula','Vídeo','Material'];
const palette = ['#d9f36a','#d7e9e0','#f1d7ca','#e8ddeb','#f3e6bf','#dcecc8','#c6ddd5','#f0d9bf','#d7e3ed'];
let items = readItems();
let state = {level:'Todos',type:'Todos',query:'',theme:'all'};
let editingId = null;
let lastFocus = null;
let toastTimer;

function readItems() {
  const defaults = samples.map(item => ({
    ...item,
    favorite: false,
    done: false,
    videoUrl: Object.hasOwn(lessonVideos, item.id) ? `https://youtu.be/${lessonVideos[item.id]}` : '',
    materialUrl: ''
  }));
  try {
    const current = localStorage.getItem(STORE_KEY);
    const stored = JSON.parse(current ?? localStorage.getItem(PREVIOUS_STORE_KEY));
    if (Array.isArray(stored)) {
      const saved = stored.map(normalize).filter(Boolean);
      if (current !== null) return saved;
      const migrated = saved.map(item => {
        const original = defaults.find(lesson => lesson.id === item.id);
        if (!item.sample || !original?.videoUrl || original.theme !== item.theme) return item;
        const title = item.id === 'sample-3' && item.title === 'Números, idade e perguntas' ? original.title : item.title;
        return {...item, title, videoUrl: item.videoUrl || original.videoUrl};
      });
      if (!migrated.some(item => item.id === 'sample-pronouns' || fold(item.theme) === 'pronomes pessoais')) {
        const pronouns = defaults.find(item => item.id === 'sample-pronouns');
        const numbers = migrated.findIndex(item => item.id === 'sample-3');
        migrated.splice(numbers < 0 ? migrated.length : numbers + 1, 0, pronouns);
      }
      return migrated;
    }
  } catch (e) {}
  return defaults;
}
function save(){try{localStorage.setItem(STORE_KEY,JSON.stringify(items));return true}catch(e){notify('Não foi possível salvar neste navegador. Exporte uma cópia do acervo.');return false}}
function normalize(raw){if(!raw||typeof raw!=='object'||!raw.title)return null;const str=(v,n)=>String(v??'').slice(0,n);return {id:str(raw.id,90)||crypto.randomUUID(),title:str(raw.title,90),level:allowedLevels.includes(raw.level)?raw.level:'Básico 1',type:allowedTypes.includes(raw.type)?raw.type:'Aula',theme:str(raw.theme,40)||'Geral',description:str(raw.description,230),body:str(raw.body,5000),videoUrl:safeUrl(raw.videoUrl),materialUrl:safeUrl(raw.materialUrl),symbol:str(raw.symbol,3)||'✳',color:palette.includes(raw.color)?raw.color:palette[0],sample:Boolean(raw.sample),favorite:Boolean(raw.favorite),done:Boolean(raw.done)};}
function safeUrl(value){try{const u=new URL(String(value||''));return u.protocol==='https:'?u.href:''}catch(e){return ''}}
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function notify(message){clearTimeout(toastTimer);els.toast.textContent=message;els.toast.classList.add('show');toastTimer=setTimeout(()=>els.toast.classList.remove('show'),3200)}
function renderFilters(){els.levels.innerHTML=['Todos',...allowedLevels].map(v=>`<button type="button" class="chip ${v===state.level?'active':''}" data-level="${escapeHTML(v)}" aria-pressed="${v===state.level}">${escapeHTML(v)}</button>`).join('');els.types.innerHTML=['Todos',...allowedTypes].map(v=>`<button type="button" class="chip ${v===state.type?'active':''}" data-type="${escapeHTML(v)}" aria-pressed="${v===state.type}">${escapeHTML(v)}</button>`).join('');const themes=[...new Set(items.map(i=>i.theme))].sort((a,b)=>a.localeCompare(b,'pt-BR'));if(state.theme!=='all'&&!themes.includes(state.theme))state.theme='all';els.theme.innerHTML='<option value="all">Todos os temas</option>'+themes.map(t=>`<option value="${escapeHTML(t)}" ${state.theme===t?'selected':''}>${escapeHTML(t)}</option>`).join('')}
function fold(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function visibleItems(){const q=fold(state.query.trim());return items.filter(i=>(state.level==='Todos'||i.level===state.level)&&(state.type==='Todos'||i.type===state.type)&&(state.theme==='all'||i.theme===state.theme)&&(!q||fold(`${i.title} ${i.description} ${i.theme} ${i.level} ${i.type} ${i.body}`).includes(q)))}
function youtubeVideoId(url) {
  const embed = embedUrl(url);
  return embed.startsWith('https://www.youtube-nocookie.com/embed/') ? embed.split('/').pop() : '';
}
function render(){renderFilters();const shown=visibleItems();els.cards.innerHTML=shown.map((i,index)=>{const videoId = youtubeVideoId(i.videoUrl); return `<article class="card"><div class="card-visual ${videoId ? 'card-visual-thumbnail' : ''}" style="--card-bg:${i.color}">${videoId ? `<img class="card-thumbnail" src="https://i.ytimg.com/vi/${videoId}/mqdefault.jpg" alt="" decoding="async">` : ''}<span class="card-number">${String(index+1).padStart(2,'0')} / ${String(shown.length).padStart(2,'0')}</span><span class="card-type">${escapeHTML(Object.hasOwn(lessonLabels, i.id) ? lessonLabels[i.id] : i.type)}</span><span class="card-symbol">${escapeHTML(i.symbol)}</span></div><div class="card-content"><div class="card-meta">${escapeHTML(i.level)} &nbsp;•&nbsp; ${escapeHTML(i.theme)}</div><h3>${escapeHTML(i.title)}</h3><p>${escapeHTML(i.description)}</p><div class="card-bottom"><button type="button" class="card-open" data-open="${escapeHTML(i.id)}">Abrir conteúdo <span aria-hidden="true">↗</span></button><span class="card-status">${i.done?'✓ Estudado':i.sample?'EXEMPLO':'NO ACERVO'}</span><button type="button" class="favorite ${i.favorite?'active':''}" data-favorite="${escapeHTML(i.id)}" aria-label="${i.favorite?'Remover dos favoritos':'Adicionar aos favoritos'}: ${escapeHTML(i.title)}" aria-pressed="${i.favorite}">${i.favorite?'♥':'♡'}</button></div></div></article>`}).join('');els.empty.hidden=shown.length>0;els.count.textContent=`${shown.length} ${shown.length===1?'conteúdo encontrado':'conteúdos encontrados'}`}
function embedUrl(url){if(!url)return '';try{const u=new URL(url),host=u.hostname.toLowerCase().replace(/^www\./,'');let id='';if(host==='youtu.be')id=u.pathname.split('/')[1];if(host==='youtube.com'||host==='m.youtube.com'||host==='youtube-nocookie.com'){id=u.searchParams.get('v')||'';if(!id&&/^\/(shorts|embed)\//.test(u.pathname))id=u.pathname.split('/')[2]}if(id&&/^[\w-]{11}$/.test(id))return `https://www.youtube-nocookie.com/embed/${id}`;if(host==='vimeo.com'&&/^\/\d+$/.test(u.pathname))return `https://player.vimeo.com/video/${u.pathname.slice(1)}`}catch(e){}return ''}
function openDetail(id){const i=items.find(x=>x.id===id);if(!i)return;if(!els.detail.open)lastFocus=document.activeElement;const embed=embedUrl(i.videoUrl);els.detailContent.innerHTML=`<div class="detail-visual" style="--detail-bg:${i.color}"><span>${escapeHTML(i.symbol)}</span></div><div class="detail-topline">${escapeHTML(i.level)} &nbsp;/&nbsp; ${escapeHTML(i.theme)} &nbsp;/&nbsp; ${escapeHTML(i.type)} ${i.sample?'&nbsp;·&nbsp; EXEMPLO':''}</div><h2 id="detailTitle">${escapeHTML(i.title)}</h2><p class="detail-description">${escapeHTML(i.description)}</p><div class="detail-actions"><button class="button button-dark" data-done="${escapeHTML(i.id)}" type="button">${i.done?'✓ Estudado':'Marcar como estudado'}</button><button class="subtle-button owner-only" data-edit="${escapeHTML(i.id)}" type="button">Editar conteúdo ↗</button></div><div class="detail-block"><h3>Roteiro e prática</h3><p>${escapeHTML(i.body)||'Adicione um roteiro ou atividade em “Editar conteúdo”.'}</p></div><div class="detail-block"><h3>Vídeo</h3><div class="video-box">${embed?`<iframe title="Vídeo: ${escapeHTML(i.title)}" src="${escapeHTML(embed)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`:i.videoUrl?`<div><span class="play">▷</span><strong>Vídeo vinculado</strong><a class="resource-link" href="${escapeHTML(i.videoUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--lime)">Abrir vídeo em nova aba ↗</a></div>`:'<div><span class="play">▷</span><strong>Espaço para vídeo</strong>Adicione o link de uma aula gravada para assistir aqui.</div>'}</div>${youtubeVideoId(i.videoUrl) ? `<a class="resource-link" href="${escapeHTML(i.videoUrl)}" target="_blank" rel="noopener noreferrer">Assistir no YouTube</a>` : ''}</div><div class="detail-block"><h3>Material de apoio</h3>${i.materialUrl?`<a class="resource-link" href="${escapeHTML(i.materialUrl)}" target="_blank" rel="noopener noreferrer">Abrir material vinculado ↗</a>`:`<p>Material externo ainda não vinculado. Você pode adicionar um PDF ou documento em “Editar conteúdo”.</p>`}</div><div class="detail-footer"><button class="owner-only" type="button" data-delete="${escapeHTML(i.id)}">Excluir conteúdo</button><span class="card-status">${i.sample?'EXEMPLO EDITÁVEL':'SALVO NESTE NAVEGADOR'}</span></div>`;if(!els.detail.open)els.detail.showModal()}
function openEditor(id=null){const i=id?items.find(x=>x.id===id):null;editingId=i?.id||null;if(!els.detail.open)lastFocus=document.activeElement;els.detail.close();els.form.reset();$('#editorTitle').textContent=i?'Editar conteúdo':'Novo conteúdo';for(const name of ['title','level','type','theme','description','body','videoUrl','materialUrl'])if(i)els.form.elements[name].value=i[name]||'';els.editor.showModal();els.form.elements.title.focus()}
function closeDialog(dialog){dialog.close();if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}
function validateLink(value){if(!value)return true;return Boolean(safeUrl(value))}

els.search.addEventListener('input',e=>{state.query=e.target.value;render()});els.theme.addEventListener('change',e=>{state.theme=e.target.value;render()});els.levels.addEventListener('click',e=>{const b=e.target.closest('[data-level]');if(b){state.level=b.dataset.level;render()}});els.types.addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(b){state.type=b.dataset.type;render()}});
els.cards.addEventListener('error', event => {
  if (event.target.matches('.card-thumbnail')) {
    event.target.parentElement.classList.remove('card-visual-thumbnail');
    event.target.remove();
  }
}, true);
els.cards.addEventListener('click',e=>{const fav=e.target.closest('[data-favorite]');if(fav){const i=items.find(x=>x.id===fav.dataset.favorite);if(i){i.favorite=!i.favorite;save();render();notify(i.favorite?'Adicionado aos favoritos.':'Removido dos favoritos.')}return}const open=e.target.closest('[data-open]');if(open)openDetail(open.dataset.open)});
els.detail.addEventListener('click',e=>{const edit=e.target.closest('[data-edit]');if(edit){openEditor(edit.dataset.edit);return}const done=e.target.closest('[data-done]');if(done){const i=items.find(x=>x.id===done.dataset.done);if(i){i.done=!i.done;save();openDetail(i.id);render();notify(i.done?'Marcado como estudado.':'Marca de estudo removida.')}return}const del=e.target.closest('[data-delete]');if(del){const i=items.find(x=>x.id===del.dataset.delete);if(i&&confirm(`Excluir “${i.title}” do acervo deste navegador?`)){items=items.filter(x=>x.id!==i.id);save();closeDialog(els.detail);render();notify('Conteúdo excluído.')}}});
els.form.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(els.form);if(!validateLink(f.get('videoUrl'))||!validateLink(f.get('materialUrl'))){notify('Use links HTTPS completos para vídeo e material.');return}const old=items.find(x=>x.id===editingId);const next=normalize({...old,id:old?.id||crypto.randomUUID(),title:f.get('title'),level:f.get('level'),type:f.get('type'),theme:f.get('theme'),description:f.get('description'),body:f.get('body'),videoUrl:f.get('videoUrl'),materialUrl:f.get('materialUrl'),symbol:old?.symbol||String(f.get('title')||'✳').slice(0,2).toUpperCase(),color:old?.color||palette[items.length%palette.length],sample:old?.sample||false});if(!next)return;if(old)items=items.map(x=>x.id===old.id?next:x);else items.unshift(next);save();closeDialog(els.editor);render();notify(old?'Conteúdo atualizado.':'Conteúdo adicionado ao acervo.')});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeDialog(b.closest('dialog'))));[els.detail,els.editor].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)closeDialog(d)}));$('#headerAdd').addEventListener('click',()=>openEditor());$('#clearFilters').addEventListener('click',()=>{state={level:'Todos',type:'Todos',query:'',theme:'all'};els.search.value='';render()});
$('#exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({app:'GUSKLIBRAS',version:1,exportedAt:new Date().toISOString(),items},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`gusklibras-acervo-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);notify('Cópia do acervo exportada.')});
$('#importTrigger').addEventListener('click',()=>$('#importData').click());$('#importData').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2_000_000)throw Error('Arquivo grande demais.');const data=JSON.parse(await file.text());if(data.app!=='GUSKLIBRAS'||!Array.isArray(data.items)||data.items.length>1000)throw Error('Arquivo inválido.');const cleaned=data.items.map(normalize).filter(Boolean);if(!confirm(`Importar ${cleaned.length} conteúdos? Isso substituirá o acervo deste navegador.`))return;items=cleaned;state={level:'Todos',type:'Todos',query:'',theme:'all'};els.search.value='';save();render();notify(`${cleaned.length} conteúdos importados.`)}catch(err){notify(err.message||'Não foi possível importar o arquivo.')}finally{e.target.value=''}});
$('#year').textContent=new Date().getFullYear();render();
$('#studentPreview').addEventListener('click',()=>{const on=document.body.classList.toggle('student-mode');$('#studentPreview').setAttribute('aria-pressed',String(on));$('#studentPreview').textContent=on?'Sair da prévia':'Prévia do aluno';$('#modeNote').textContent=on?'Prévia do aluno: explore as aulas. Os dados deste navegador não são compartilhados.':'Um espaço feito para aprender, praticar e voltar sempre.';notify(on?'Prévia do aluno ativada.':'Visão de organização ativada.')});
