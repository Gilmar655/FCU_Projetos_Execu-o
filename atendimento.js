/* Painel de atendimento ao cliente. Todos os números são calculados a partir das linhas da base carregada. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const num=n=>Number(n||0).toLocaleString('pt-BR',{maximumFractionDigits:2}),int=n=>Number(n||0).toLocaleString('pt-BR'),brl=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const NI='Não informado',NODATE='1900-01-01';
const FILTERS=[['fContratada','Contratada','Empreiteira_Contratos'],['fPolo','Polo','Polo'],['fMunicipio','Município','municipio'],['fKpi','KPI Projeto','KPI Projeto'],['fStatus','Status do projeto','Status_Projeto'],['fTipo','Tipo de projeto','Tipo_Projeto'],['fCliente','Tipo de cliente','Tipo de Cliente'],['fMbo','KPI MBO','KPI MBO']];
const CHARTS=[['Contratada','Empreiteira_Contratos','fContratada'],['Polo','Polo','fPolo'],['KPI Projeto','KPI Projeto','fKpi'],['Status do projeto','Status_Projeto','fStatus'],['Tipo de projeto','Tipo_Projeto','fTipo'],['Tipo de cliente','Tipo de Cliente','fCliente'],['Município','municipio','fMunicipio'],['Nível de tensão','Nível_Tensão',null],['Data APRO','dataAPRO','date']];
let base,H,rows,shown=[],tab='projetos',page=0,sortCol=-1,sortDir=1,view={headers:[],rows:[]};
const ix=k=>H.findIndex(h=>norm(h)===norm(k)),val=(r,k)=>{const i=ix(k);return i<0?null:r[i]},txt=v=>v===null||v===undefined||v===''?NI:String(v);
const day=v=>{const m=String(v??'').match(/^(\d{4}-\d{2}-\d{2})/);return m?m[1]:''};
function display(v,h=''){if(v===null||v===undefined||v==='')return '';if(typeof v==='number'){if(/^custo/i.test(h))return brl(v);return Number.isInteger(v)?String(v):v.toLocaleString('pt-BR',{maximumFractionDigits:10})}const d=day(v);return d?d.split('-').reverse().join('/'):String(v)}
function link(v){try{const u=new URL(String(v));return u.protocol==='https:'&&['www.google.com','www.waze.com'].includes(u.hostname)?`<a class="map-link" href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${u.hostname.includes('waze')?'Abrir Waze ↗':'Abrir Maps ↗'}</a>`:''}catch{return ''}}
const cell=(v,h)=>link(v)||esc(display(v,h))||'—';
function load(b){
 const head=b.rows[0].map(h=>String(h??''));const need=['Projeto','nota','KPI Projeto','Status_Projeto'];const miss=need.filter(k=>!head.some(h=>norm(h)===norm(k)));if(miss.length)throw Error('A planilha não é a de atendimento ao cliente. Faltam as colunas: '+miss.join(', ')+'.');
 base=b;H=head;rows=b.rows.slice(1).filter(r=>r.some(v=>v!==null&&v!==''));
 if(ix('Google Maps')<0){const la=ix('Latitude'),lo=ix('Longitude');rows=rows.map(r=>{const a=r[la],o=r[lo],ok=typeof a==='number'&&typeof o==='number';return [...r,ok?`https://www.google.com/maps/search/?api=1&query=${a},${o}`:'',ok?`https://www.waze.com/ul?ll=${a},${o}&navigate=yes`:'',ok?'Coordenadas da planilha de atendimento':'Sem coordenadas na planilha']});H=[...H,'Google Maps','Waze','Situação da Localização']}
 $('sourceName').textContent=b.name;$('refTitle').textContent=b.reference||'data não informada';$('sideRef').textContent=b.reference||'Data não informada';
 for(const [id,label,k] of FILTERS){const vals=[...new Set(rows.map(r=>txt(val(r,k))))].sort((a,b)=>a.localeCompare(b,'pt-BR'));$(id).innerHTML='<option value="">Todos</option>'+vals.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}
 $('columnFilter').innerHTML='';clear();
}
function clear(){for(const [id] of FILTERS)$(id).value='';for(const id of ['search','dateFrom','dateTo','columnValue'])$(id).value='';refresh()}
function refresh(){
 const q=norm($('search').value),a=$('dateFrom').value,b=$('dateTo').value;
 shown=rows.filter(r=>FILTERS.every(([id,,k])=>!$(id).value||txt(val(r,k))===$(id).value)&&(!q||norm(r.map((v,i)=>v+' '+display(v,H[i])).join(' ')).includes(q))&&(!a||day(val(r,'dataAPRO'))>=a)&&(!b||(day(val(r,'dataAPRO'))&&day(val(r,'dataAPRO'))<=b)));
 $('filterSummary').textContent=`${int(shown.length)} de ${int(rows.length)} projetos no recorte.`+(a&&b&&a>b?' A data inicial é posterior à data final.':'');
 kpis();charts();page=0;setTab(tab);
}
function kpis(){
 const n=(k,v)=>shown.filter(r=>val(r,k)===v).length,notes=new Set(shown.map(r=>val(r,'nota'))).size,noUps=shown.filter(r=>val(r,'Ups_Plan')===null||val(r,'Ups_Plan')==='').length,prog=shown.filter(r=>day(val(r,'Data_Max_Prog'))>NODATE).length,loc=shown.filter(r=>link(val(r,'Google Maps'))).length;
 const t=[['Projetos',int(shown.length),int(notes)+' notas'],['Em carteira',int(n('KPI Projeto','Carteira')),'KPI Projeto'],['Em elaboração',int(n('KPI Projeto','Elaboração')),'KPI Projeto'],['Cancelados',int(n('KPI Projeto','Cancelado')),'KPI Projeto','pink'],['UPS planejada',num(shown.reduce((s,r)=>s+(Number(val(r,'Ups_Plan'))||0),0)),noUps?int(noUps)+' projetos sem UPS informada':'Todos com UPS informada'],['Marcados MBO',int(n('KPI MBO','MBO')),'KPI MBO'],['Com data de programação',int(prog),'Data_Max_Prog preenchida'],['Com localização',int(loc),int(shown.length-loc)+' sem coordenadas']];
 $('kpis').innerHTML=t.map(([a,b,c,d])=>`<article class="kpi ${d||''}"><div class="kpi-label">${a}</div><div class="kpi-value">${b}</div><div class="kpi-sub">${c}</div><div class="kpi-rule"></div></article>`).join('');
}
function charts(){
 $('charts').innerHTML=shown.length?CHARTS.map(([title,k,f])=>{const m=new Map();for(const r of shown){const v=txt(val(r,k));m.set(v,(m.get(v)||0)+1)}const e=[...m].sort((a,b)=>f==='date'?a[0].localeCompare(b[0]):b[1]-a[1]),max=Math.max(...e.map(x=>x[1]));return `<div class="att-group"><h3>${title}</h3>${e.map(([v,n])=>{const inner=`<span>${esc(display(v))}</span><span class="reason-track"><i style="width:${n/max*100}%"></i></span><strong>${int(n)}</strong>`;return f?`<button type="button" class="att-bar" data-f="${f}" data-v="${esc(v)}">${inner}</button>`:`<div class="att-bar static">${inner}</div>`}).join('')}</div>`}).join(''):'<div class="empty">Nenhum projeto corresponde aos filtros.</div>';
}
function notas(){
 const m=new Map();for(const r of shown){const k=val(r,'nota');if(!m.has(k))m.set(k,[]);m.get(k).push(r)}
 const uniq=(g,k)=>[...new Set(g.map(r=>val(r,k)).filter(v=>v!==null&&v!==''))],first=(g,k)=>{const u=uniq(g,k);return u.length>1?u.join(' / '):u[0]??null};
 return {headers:['nota','CLIENTE','Qtd de projetos','Projetos','Status_Nota','KPI Nota','Polo','municipio','UPS planejada','custo_total_cto','custo_total_clientes','data_nota'],rows:[...m].map(([k,g])=>[k,first(g,'CLIENTE'),g.length,g.map(r=>val(r,'Projeto')).join(', '),first(g,'Status_Nota'),first(g,'KPI Nota'),first(g,'Polo'),first(g,'municipio'),uniq(g,'Ups_Plan').length?Math.round(g.reduce((s,r)=>s+(Number(val(r,'Ups_Plan'))||0),0)*1e6)/1e6:null,first(g,'custo_total_cto'),first(g,'custo_total_clientes'),first(g,'data_nota')])};
}
function setTab(t){
 const changed=t!==tab||!$('columnFilter').options.length;tab=t;const n=notas();
 let data=t==='notas'?n:{headers:H,rows:shown};
 if(t==='projetos'&&$('hideEmpty').checked){const keep=H.map((_,i)=>i).filter(i=>rows.some(r=>r[i]!==null&&r[i]!==''));data={headers:keep.map(i=>H[i]),rows:shown.map(r=>{const o=keep.map(i=>r[i]);return o})}}
 if(changed||view.headers.length!==data.headers.length){sortCol=-1;$('columnValue').value='';$('columnFilter').innerHTML='<option value="">Todas as colunas</option>'+data.headers.map((h,i)=>`<option value="${i}">${esc(h)}</option>`).join('')}
 view=data;$('tabProjetos').innerHTML=`Projetos<small>${int(shown.length)}</small>`;$('tabNotas').innerHTML=`Notas<small>${int(n.rows.length)}</small>`;
 $('tabProjetos').setAttribute('aria-selected',t==='projetos');$('tabNotas').setAttribute('aria-selected',t==='notas');$('hideWrap').hidden=t==='notas';
 $('tableNote').textContent=t==='notas'?'Uma linha por nota, com os projetos do recorte. Os custos são da nota inteira e contam uma só vez.':'Todas as colunas da planilha. 01/01/1900 é o preenchimento da própria planilha para data não informada. Nomes de clientes que aparentam ser pessoas físicas não são publicados.';
 table();
}
function current(){const c=$('columnFilter').value,q=norm($('columnValue').value);let r=view.rows;if(q)r=r.filter(x=>norm((c===''?x.map((v,i)=>v+' '+display(v,view.headers[i])):[x[c]+' '+display(x[c],view.headers[c])]).join(' ')).includes(q));if(sortCol>=0)r=[...r].sort((a,b)=>{const x=a[sortCol],y=b[sortCol],ex=x===null||x==='',ey=y===null||y==='';if(ex||ey)return ex-ey;return sortDir*(typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'pt-BR',{numeric:true}))});return r}
function table(){
 const r=current(),size=Number($('pageSize').value),pages=Math.max(1,Math.ceil(r.length/size));page=Math.min(page,pages-1);
 $('tableWrap').innerHTML=r.length?`<table><thead><tr>${view.headers.map((h,i)=>`<th><button data-sort="${i}">${esc(h)} ${sortCol===i?(sortDir===1?'↑':'↓'):'↕'}</button></th>`).join('')}</tr></thead><tbody>${r.slice(page*size,(page+1)*size).map(x=>`<tr>${view.headers.map((h,i)=>{const d=display(x[i],h),key=tab==='projetos'?h==='Projeto':h==='nota';let c=cell(x[i],h);if(/^(status|kpi)/i.test(h)&&d){const n=norm(d);c=`<span class="badge ${n.includes('canc')?'pink':n.includes('elabora')||n.includes('pend')||n.includes('paralis')?'yellow':n==='carteira'?'green':''}">${c}</span>`}return `<td class="${key?'project':''}${d?'':' cell-empty'}" ${key?`tabindex="0" role="button" data-key="${esc(x[i])}"`:''} title="${esc(d)}">${c}</td>`}).join('')}</tr>`).join('')}</tbody></table>`:'<div class="empty">Nenhuma linha encontrada. Ajuste os filtros.</div>';
 $('tableCount').textContent=`${int(r.length)} linhas • ${view.headers.length} colunas`;$('pageInfo').textContent=`${page+1} / ${pages}`;$('prevPage').disabled=page===0;$('nextPage').disabled=page>=pages-1;
}
function detail(project){
 const r=rows.find(x=>String(val(x,'Projeto'))===project);if(!r)return;const mates=rows.filter(x=>val(x,'nota')===val(r,'nota')&&x!==r),maps=link(val(r,'Google Maps'));
 $('detailTitle').textContent=project;
 $('detailBody').innerHTML=`<section class="project-history"><div class="history-summary"><strong>Nota ${esc(val(r,'nota'))}</strong><span>${esc(val(r,'CLIENTE')||'Cliente não informado')}</span></div>${maps?`<div class="history-actions">${maps} ${link(val(r,'Waze'))}</div>`:'<p class="location-missing">Sem coordenadas na planilha.</p>'}${mates.length?`<h3>Outros projetos da mesma nota (${mates.length})</h3><div class="mates">${mates.map(x=>`<button type="button" class="button" data-mate="${esc(val(x,'Projeto'))}">${esc(val(x,'Projeto'))}</button>`).join('')}</div>`:'<p class="muted">Único projeto desta nota na planilha.</p>'}</section><h3 class="att-fields">Todos os campos da planilha</h3><div class="detail-grid">${H.map((h,i)=>`<div class="detail-cell"><label>${esc(h)}</label><span>${cell(r[i],h)}</span></div>`).join('')}</div>`;
 if(!$('detailDialog').open)$('detailDialog').showModal();$('detailDialog').scrollTop=0;
}
function openKey(k){if(tab==='projetos')return detail(k);const r=shown.find(x=>String(val(x,'nota'))===k);if(r)detail(String(val(r,'Projeto')))}
function toast(m){$('toast').textContent=m;$('toast').style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').style.display='none',4500)}
function download(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),20000)}
async function exportQuery(type){const out=[view.headers,...current().map(r=>r.map((v,i)=>{const d=day(v);return d?display(v):v}))],name='Atendimento_'+tab+'_consulta';if(type==='xlsx')download(await ExcelIO.write([{name:tab==='notas'?'Notas':'Projetos',rows:out}]),name+'.xlsx');else{const safe=v=>{let s=String(typeof v==='number'?String(v).replace('.',','):v??'');if(typeof v==='string'&&/^\s*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};download(new Blob(['\uFEFF'+out.map(r=>r.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),name+'.csv')}toast(int(out.length-1)+' linhas exportadas.')}
async function importFile(f){if(!f)return;const st=$('importStatus');if(!/\.(xlsx|csv)$/i.test(f.name)||f.size>40*1024*1024){st.textContent='Selecione um arquivo .xlsx ou .csv de até 40 MB.';return}st.textContent='Lendo a planilha…';try{const p=await ExcelIO.read(f),s=p.sheets.find(s=>['projeto','nota','kpi projeto'].every(k=>(s.rows[s.header]||[]).some(h=>norm(h)===k)));if(!s)throw Error('nenhuma aba tem as colunas da planilha de atendimento.');const m=f.name.match(/(\d{2})[-_](\d{2})[-_](\d{4})/);load({name:f.name,reference:m?m.slice(1).join('/'):'',file:'',rows:s.rows.slice(s.header)});$('storageState').textContent='Base importada • vale até recarregar a página';st.textContent=`Importação concluída: ${int(rows.length)} projetos.`}catch(e){st.textContent='Não foi possível importar: '+e.message}finally{$('fileInput').value=''}}
for(const [id] of FILTERS)$(id).onchange=refresh;for(const id of ['dateFrom','dateTo'])$(id).onchange=refresh;let wait;$('search').oninput=()=>{clearTimeout(wait);wait=setTimeout(refresh,150)};$('clearFilters').onclick=clear;
$('charts').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const {f,v}=b.dataset;if(f==='date'){if(!day(v))return;const same=$('dateFrom').value===v&&$('dateTo').value===v;$('dateFrom').value=$('dateTo').value=same?'':v}else $(f).value=$(f).value===v?'':v;refresh()};
$('tabProjetos').onclick=()=>{page=0;setTab('projetos')};$('tabNotas').onclick=()=>{page=0;setTab('notas')};$('hideEmpty').onchange=()=>setTab(tab);
$('columnValue').oninput=$('columnFilter').onchange=$('pageSize').onchange=()=>{page=0;table()};$('prevPage').onclick=()=>{page--;table()};$('nextPage').onclick=()=>{page++;table()};
$('tableWrap').onclick=e=>{const s=e.target.closest('[data-sort]');if(s){const c=Number(s.dataset.sort);sortDir=c===sortCol?-sortDir:1;sortCol=c;return table()}const k=e.target.closest('[data-key]');if(k)openKey(k.dataset.key)};
$('tableWrap').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-key]')){e.preventDefault();openKey(e.target.dataset.key)}};
$('detailBody').onclick=e=>{const m=e.target.closest('[data-mate]');if(m)detail(m.dataset.mate)};
for(const id of ['exportOpen','tableExport'])$(id).onclick=()=>$('exportDialog').showModal();for(const id of ['importOpen','navImport'])$(id).onclick=()=>$('importDialog').showModal();
$('fileInput').onchange=e=>importFile(e.target.files[0]);$('exportXlsx').onclick=()=>exportQuery('xlsx').catch(e=>toast(e.message));$('exportCsv').onclick=()=>exportQuery('csv').catch(e=>toast(e.message));
function tick(){const d=new Date(),z={timeZone:'America/Sao_Paulo'};$('clock').textContent=d.toLocaleTimeString('pt-BR',z);$('today').textContent=d.toLocaleDateString('pt-BR',z)}tick();setInterval(tick,1000);
load(window.FCU_BASE);
})();
