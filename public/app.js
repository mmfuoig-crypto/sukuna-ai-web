const $=id=>document.getElementById(id);
const api=async(path,body)=>{const r=await fetch('/api'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},credentials:'include',body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({error:'استجابة غير صالحة'}));if(!r.ok)throw Error(d.error||'حدث خطأ');return d};
function show(user){$('auth').classList.toggle('hidden',!!user);$('app').classList.toggle('hidden',!user);$('status').textContent=user?user.email:'غير مسجل';}
async function me(){try{const d=await api('/auth/me');show(d.user);if(d.user)await loadModels();}catch{show(null)}}
async function auth(which){$('authmsg').textContent='';try{const d=await api('/auth/'+which,{email:$('email').value,password:$('password').value});show(d.user);await loadModels();}catch(e){$('authmsg').textContent=e.message}}
$('register').onclick=()=>auth('register');$('login').onclick=()=>auth('login');
$('logout').onclick=async()=>{try{await api('/auth/logout',{})}finally{show(null)}};
async function loadModels(){try{const d=await api('/models');$('model').innerHTML='';d.models.forEach(m=>{const o=document.createElement('option');o.value=m.provider+'|'+m.id;o.textContent=m.name+' ('+m.provider+')';$('model').append(o)});await loadKeys()}catch(e){$('chatmsg').textContent=e.message}}
$('send').onclick=async()=>{const prompt=$('prompt').value.trim();if(!prompt)return;const mode=$('mode').value;const [provider,model]=($('model').value||'').split('|');add('user',prompt);$('prompt').value='';$('chatmsg').textContent='جارٍ التفكير...';try{const d=await api('/chat',{prompt,mode,provider,model});add('assistant',d.answer);$('chatmsg').textContent='';}catch(e){$('chatmsg').textContent=e.message}};
function add(role,text){const d=document.createElement('div');d.className='bubble '+role;d.textContent=text;$('messages').append(d);$('messages').scrollTop=$('messages').scrollHeight}
$('savekey').onclick=async()=>{try{await api('/keys',{provider:$('keyprovider').value.trim().toLowerCase(),name:$('keyname').value.trim(),key:$('apikey').value});$('apikey').value='';$('chatmsg').textContent='تم حفظ المفتاح.';await loadKeys()}catch(e){$('chatmsg').textContent=e.message}};
async function loadKeys(){try{const d=await api('/keys');$('keys').innerHTML='';d.keys.forEach(k=>{const p=document.createElement('p');p.textContent=k.name+' — '+k.provider+' (••••••••)';$('keys').append(p)})}catch{}}
me();
