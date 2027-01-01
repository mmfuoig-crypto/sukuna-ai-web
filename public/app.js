const $ = id => document.getElementById(id);

// Mock login: email/password are checked only in the browser.
// No auth endpoint is called, and the password is never stored or sent.
let currentEmail = '';
let modelGroups = {};

async function api(path, body) {
  const response = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    credentials: 'omit',
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({ error: 'استجابة غير صالحة من الخادم' }));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
}

function showChat() {
  $('auth').classList.add('hidden');
  $('app').classList.remove('hidden');
  $('status').textContent = currentEmail;
  loadModels();
}

function mockLogin() {
  const email = $('email').value.trim();
  const password = $('password').value;
  $('authmsg').textContent = '';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $('authmsg').textContent = 'اكتب بريدًا إلكترونيًا صحيحًا.';
    return;
  }
  if (!password) {
    $('authmsg').textContent = 'اكتب كلمة المرور للمتابعة.';
    return;
  }
  currentEmail = email;
  $('password').value = '';
  showChat();
}

async function loadModels() {
  $('chatmsg').textContent = 'جارٍ تحميل النماذج...';
  try {
    const data = await api('/models');
    if (!Array.isArray(data.models)) throw new Error(data.error || 'الخادم لم يُرجع قائمة النماذج.');
    modelGroups = {};
    data.models.forEach(model => {
      const provider = model.provider || 'افتراضي';
      (modelGroups[provider] ||= []).push(model);
    });

    $('provider').replaceChildren();
    Object.keys(modelGroups).forEach(provider => {
      const option = document.createElement('option');
      option.value = provider;
      option.textContent = provider;
      $('provider').append(option);
    });

    function updateModels() {
      $('model').replaceChildren();
      (modelGroups[$('provider').value] || []).forEach(model => {
        const option = document.createElement('option');
        option.value = model.id;
        option.textContent = model.name || model.id;
        $('model').append(option);
      });
    }
    $('provider').onchange = updateModels;
    updateModels();
    $('chatmsg').textContent = '';
  } catch (error) {
    $('chatmsg').textContent = 'تعذر تحميل النماذج: ' + error.message;
  }
}

function addMessage(role, content) {
  const item = document.createElement('div');
  item.className = 'bubble ' + role;
  item.textContent = content;
  $('messages').append(item);
  $('messages').scrollTop = $('messages').scrollHeight;
}

async function sendMessage() {
  const prompt = $('prompt').value.trim();
  if (!prompt) return;
  const provider = $('provider').value;
  const model = $('model').value;
  if (!provider || !model) {
    $('chatmsg').textContent = 'لا توجد نماذج متاحة. تحقق من اتصال الخادم.';
    return;
  }

  addMessage('user', prompt);
  $('prompt').value = '';
  $('send').disabled = true;
  $('chatmsg').textContent = 'جارٍ التفكير...';
  try {
    const data = await api('/chat', {
      provider,
      model,
      messages: [{ role: 'user', content: prompt }]
    });
    if (typeof data.answer !== 'string') throw new Error(data.error || 'الخادم لم يُرجع إجابة.');
    addMessage('assistant', data.answer);
    $('chatmsg').textContent = '';
  } catch (error) {
    $('chatmsg').textContent = 'تعذر إرسال الطلب: ' + error.message;
  } finally {
    $('send').disabled = false;
  }
}

$('login').addEventListener('click', mockLogin);
$('password').addEventListener('keydown', event => {
  if (event.key === 'Enter') mockLogin();
});
$('email').addEventListener('keydown', event => {
  if (event.key === 'Enter') $('password').focus();
});
$('logout').addEventListener('click', () => {
  currentEmail = '';
  $('app').classList.add('hidden');
  $('auth').classList.remove('hidden');
  $('status').textContent = 'غير مسجل';
  $('email').value = '';
  $('password').value = '';
});
$('send').addEventListener('click', sendMessage);
$('prompt').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
