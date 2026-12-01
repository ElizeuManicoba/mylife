(function(){
  if (window.claude) return;
  var KEY='mylife.db.v1', MKEY='mylife.meta.v1', TKEY='mylife.gh.token', LKEY='mylife.gh.last';
  var API='https://api.github.com/repos/ElizeuManicoba/mylife-data/contents/data.json';
  var SEED={cards:{
    '1':{col:'ativo',note:'Meta: aprovação na lista classificatória',order:1,title:'🎯 Concurso — Controle (TCU/CGU/CGE)'},
    '2':{col:'obrigacoes',note:'Ter/Qui/Sex — conteúdos prontos',order:1,title:'📊 Aulas UNI-RN'},
    '3':{col:'obrigacoes',note:'Seg/Qui/Sex — mínimo 3× no escritório',order:2,title:'💼 XP Investimentos'},
    '4':{col:'obrigacoes',note:'UNI-RN — semestre atual',order:3,title:'🏛️ Projeto de Extensão'},
    '5':{col:'incubadora',note:'Pós-concurso — sonho principal',order:1,title:'🎓 PhD / Doutorado'},
    '6':{col:'incubadora',note:'Biblioteca PDF concurso',order:2,title:'📄 Resumos Estruturados'},
    '7':{col:'incubadora',note:'HugoBlox / GitHub Pages',order:3,title:'🌐 Site Pessoal'},
    '8':{col:'incubadora',note:'Curso comercial',order:4,title:'⚙️ LaTeX / Prism'},
    '9':{col:'incubadora',note:'Ferramentas técnicas',order:5,title:'🐍 Python / Git / GitHub'}}};
  var mem=null, meta=null, subs=[];
  function clone(o){ return JSON.parse(JSON.stringify(o)) }
  function keys(o){ return Object.keys(o||{}) }
  function union(a,b){ var s={}; a.concat(b).forEach(function(k){ s[k]=1 }); return keys(s) }
  function load(){
    if(mem) return mem;
    try{ mem=JSON.parse(localStorage.getItem(KEY)||'null') }catch(e){ mem=null }
    try{ meta=JSON.parse(localStorage.getItem(MKEY)||'null') }catch(e){ meta=null }
    if(!mem){ mem=clone(SEED); meta=null }
    if(!meta) meta={};
    keys(mem).forEach(function(p){ meta[p]=meta[p]||{}; keys(mem[p]).forEach(function(id){ if(!meta[p][id]) meta[p][id]={t:1} }) });
    if(!localStorage.getItem(KEY)) save();
    return mem;
  }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(mem)); localStorage.setItem(MKEY,JSON.stringify(meta)) }catch(e){} }
  function notify(){ subs.slice().forEach(function(f){ f() }) }
  function touch(p,id,del){ meta[p]=meta[p]||{}; meta[p][id]=del?{t:Date.now(),d:1}:{t:Date.now()}; save(); notify(); schedule(1500) }
  window.addEventListener('storage', function(e){ if(e.key===KEY||e.key===MKEY){ mem=null; meta=null; load(); notify() } });
  function snapOf(path, field){
    var col=load()[path]||{}, ids=keys(col);
    if(field) ids.sort(function(a,b){ var x=col[a][field], y=col[b][field]; return x<y?-1:x>y?1:0 });
    return { docs: ids.map(function(id){ return { id:id, data:function(){ return clone(col[id]) } } }) };
  }
  function query(path, field){
    return {
      orderBy:function(f){ return query(path, f) },
      onSnapshot:function(next, err){
        var f=function(){ try{ next(snapOf(path, field)) }catch(e){ if(err) err(e) } };
        subs.push(f); setTimeout(f,0);
        return function(){ subs=subs.filter(function(x){ return x!==f }) };
      }
    };
  }
  function uuid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8) }
  var db={ collection:function(path){
    var q=query(path);
    return {
      orderBy:q.orderBy, onSnapshot:q.onSnapshot,
      add:function(data){ load(); var id=uuid(); (mem[path]=mem[path]||{})[id]=data; touch(path,id); return Promise.resolve({id:id}) },
      doc:function(id){ return {
        set:function(data){ load(); (mem[path]=mem[path]||{})[id]=data; touch(path,id); return Promise.resolve() },
        update:function(p){ load(); var c=(mem[path]=mem[path]||{}); c[id]=Object.assign({}, c[id]||{}, p); touch(path,id); return Promise.resolve() },
        delete:function(){ load(); if(mem[path]) delete mem[path][id]; touch(path,id,true); return Promise.resolve() }
      } }
    };
  } };

  // ── sync com repositório privado do GitHub ──
  var state='off', lastErr='', lastOk=0, busy=false, again=false, timer=null, lastRun=0, listeners=[];
  try{ lastOk=+localStorage.getItem(LKEY)||0 }catch(e){}
  function token(){ try{ return localStorage.getItem(TKEY)||'' }catch(e){ return '' } }
  function setState(s,err){ state=s; if(err!==undefined) lastErr=err; listeners.slice().forEach(function(f){ f() }) }
  function H(extra){ return Object.assign({ 'Authorization':'Bearer '+token(), 'Accept':'application/vnd.github+json' }, extra||{}) }
  function bust(){ return API+'?_='+Date.now() }
  function enc(s){ var b=new TextEncoder().encode(s), bin='', i; for(i=0;i<b.length;i+=0x8000) bin+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000)); return btoa(bin) }
  function dec(s){ var bin=atob(s.replace(/\s/g,'')), a=new Uint8Array(bin.length), i; for(i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new TextDecoder().decode(a) }
  function pack(p,id){ var m=meta[p][id]; return m.d?{t:m.t,d:1}:{t:m.t,x:mem[p][id]} }
  function applyRemote(p,id,r){ mem[p]=mem[p]||{}; meta[p]=meta[p]||{}; if(r.d){ delete mem[p][id]; meta[p][id]={t:r.t,d:1} } else { mem[p][id]=r.x; meta[p][id]={t:r.t} } }
  function merge(remote){
    var R=(remote&&remote.docs)||{}, cl=false, cr=false;
    union(keys(meta),keys(R)).forEach(function(p){
      var lm=meta[p]||{}, rm=R[p]||{};
      union(keys(lm),keys(rm)).forEach(function(id){
        var l=lm[id], r=rm[id];
        if(!r){ R[p]=R[p]||{}; R[p][id]=pack(p,id); cr=true }
        else if(!l){ applyRemote(p,id,r); cl=true }
        else if(r.t>l.t){ applyRemote(p,id,r); cl=true }
        else if(l.t>r.t){ R[p][id]=pack(p,id); cr=true }
      });
    });
    return { remote:{v:1,docs:R}, cl:cl, cr:cr };
  }
  function schedule(ms){ if(!token()) return; clearTimeout(timer); timer=setTimeout(syncNow, ms) }
  async function syncNow(){
    if(!token()){ setState('off',''); return }
    if(busy){ again=true; return }
    busy=true; lastRun=Date.now(); setState('syncing');
    var done=false;
    try{
      load();
      for(var i=0;i<4 && !done;i++){
        var res=await fetch(bust(),{headers:H()}), remote=null, rsha=null;
        if(res.status===401) throw new Error('Token inválido ou expirado.');
        if(res.status===403) throw new Error('Token sem permissão (precisa de Contents: Read and write) ou limite de uso.');
        if(res.status!==404){
          if(!res.ok) throw new Error('GitHub respondeu '+res.status+'.');
          var j=await res.json(); rsha=j.sha;
          var txt;
          if(j.content){ txt=dec(j.content) } else { var r2=await fetch(bust(),{headers:H({Accept:'application/vnd.github.raw+json'})}); txt=await r2.text() }
          remote=JSON.parse(txt);
        }
        var m=merge(remote);
        if(m.cl){ save(); notify() }
        if(m.cr || !remote){
          var body={ message:'sync '+new Date().toISOString(), content:enc(JSON.stringify(m.remote)) };
          if(rsha) body.sha=rsha;
          var put=await fetch(API,{method:'PUT',headers:H({'Content-Type':'application/json'}),body:JSON.stringify(body)});
          if(put.status===409||put.status===422) continue;
          if(put.status===404) throw new Error('Repositório mylife-data não encontrado ou token sem acesso a ele.');
          if(put.status===401) throw new Error('Token inválido ou expirado.');
          if(!put.ok) throw new Error('Falha ao gravar ('+put.status+').');
        }
        done=true;
      }
      if(!done) throw new Error('Conflito de gravação. Tente de novo.');
      lastOk=Date.now(); try{ localStorage.setItem(LKEY,String(lastOk)) }catch(e){}
      setState('idle','');
    }catch(e){
      var msg=e && e.message ? e.message : 'Erro ao sincronizar.';
      if(e instanceof TypeError){
        msg='Não consegui falar com o GitHub.';
        try{ var z=await fetch('https://api.github.com/zen'); msg= z.ok ? 'O navegador bloqueou a chamada autenticada ao GitHub (CORS).' : 'Sem conexão com api.github.com.' }
        catch(_){ msg='Sem conexão com api.github.com (rede, bloqueador de anúncios ou extensão de privacidade).' }
      }
      setState('error', msg);
    }
    finally{ busy=false; if(again){ again=false; schedule(500) } }
  }
  window.mylifeSync={
    get state(){ return state }, get error(){ return lastErr }, get last(){ return lastOk },
    hasToken:function(){ return !!token() },
    setToken:function(t){ try{ localStorage.setItem(TKEY,t.trim()) }catch(e){} return syncNow() },
    clearToken:function(){ try{ localStorage.removeItem(TKEY) }catch(e){} setState('off','') },
    syncNow:syncNow,
    onChange:function(f){ listeners.push(f) }
  };
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible' && token() && Date.now()-lastRun>10000) syncNow() });
  window.addEventListener('focus',function(){ if(token() && Date.now()-lastRun>10000) syncNow() });
  setInterval(function(){ if(document.visibilityState==='visible' && token()) syncNow() }, 60000);
  setTimeout(function(){ if(token()) syncNow(); else setState('off','') }, 400);

  var modules={
    db:db,
    user:{ id:function(){ return Promise.resolve('local') } },
    downloads:{ save:function(o){
      var a=document.createElement('a'); a.href=URL.createObjectURL(o.data); a.download=o.filename;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href) },4000);
      return Promise.resolve({status:'saved'});
    } }
  };
  window.claude={ use:function(n){ return Promise.resolve(modules[n]) } };
})();
