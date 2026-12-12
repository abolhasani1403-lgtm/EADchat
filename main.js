import { Device } from '@capacitor/device';
import { PLANS, MODELS_LOCKED, WORKER_URL } from './config/plans.js';

const STORAGE_KEY = 'eadchat_app_state_v1';

async function resolveDeviceId() {
  try {
    const info = await Device.getId();
    if (info?.identifier) return 'AND-' + info.identifier.slice(0, 12).toUpperCase();
  } catch (e) {}
  let saved = localStorage.getItem('eadchat_device_id');
  if (!saved) {
    saved = 'DEV-' + Math.random().toString(36).substring(2, 10).toUpperCase();
    localStorage.setItem('eadchat_device_id', saved);
  }
  return saved;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    theme: 'dark',
    activePlan: 'free',
    planDurationDays: null,
    planExpiresAt: null,
    quotaUsed: 0,
    quotaWindowStart: Date.now(),
    selectedModel: PLANS.free.models[0],
    totalInputTokens: 0,
    totalOutputTokens: 0,
    chats: [{ id: 'c_' + Date.now(), title: 'گفتگوی جدید', messages: [] }],
    activeChatId: null,
  };
}

let state = loadState();
if (!state.activeChatId && state.chats.length) state.activeChatId = state.chats[0].id;
let deviceId = '';
let isSending = false;

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
}

function render() {
  document.documentElement.classList.toggle('dark', state.theme === 'dark');
  const plan = PLANS[state.activePlan] || PLANS.free;
  const remaining = Math.max(0, plan.limit - state.quotaUsed);
  const chat = state.chats.find(c => c.id === state.activeChatId) || state.chats[0];
  const totalTokens = state.totalInputTokens + state.totalOutputTokens;

  const app = document.getElementById('app');
  app.innerHTML = `
    <aside id="sidebar" class="fixed md:static inset-y-0 right-0 z-40 w-72 bg-white dark:bg-[#111827] border-l border-slate-200 dark:border-slate-800 flex flex-col transform translate-x-full md:translate-x-0 transition-transform">
      <div class="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold">E</div>
          <div>
            <div class="font-bold text-sm">EADchat</div>
            <div class="text-[11px] text-slate-400">دستیار هوشمند</div>
          </div>
        </div>
        <button id="btnCloseSidebar" class="md:hidden p-1.5 rounded-lg text-slate-400">✕</button>
      </div>
      <div class="p-3">
        <button id="btnNewChat" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium">+ گفتگوی جدید</button>
      </div>
      <div class="flex-1 overflow-y-auto px-3 space-y-1 scrollbar-thin">
        ${state.chats.map(c => `
          <div data-cid="${c.id}" class="chat-item px-3 py-2 rounded-xl text-xs cursor-pointer truncate ${c.id === chat.id ? 'bg-indigo-500/15 text-indigo-400 font-medium' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}">${escapeHtml(c.title)}</div>
        `).join('')}
      </div>
      <div class="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
        <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 space-y-1.5">
          <div class="flex justify-between"><span>طرح فعال:</span><span class="font-bold text-indigo-400">${plan.name}</span></div>
          <div class="flex justify-between"><span>سهمیه:</span><span>${remaining} / ${plan.limit}</span></div>
          <div class="flex justify-between"><span>کل توکن‌ها:</span><span class="font-mono">${totalTokens.toLocaleString('en-US')}</span></div>
          <div class="text-[10px] text-slate-400 ltr truncate">ID: ${deviceId}</div>
        </div>
        <button id="btnOpenActivate" class="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium">فعال‌سازی کد اشتراک</button>
      </div>
    </aside>
    <main class="flex-1 flex flex-col min-w-0">
      <header class="h-14 border-b border-slate-200 dark:border-slate-800 px-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <button id="btnOpenSidebar" class="md:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-800">☰</button>
          <select id="modelSelect" class="ltr bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono">
            ${plan.models.map(m => `<option value="${m}" ${m === state.selectedModel ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
          ${MODELS_LOCKED ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">مدل‌ها قفل شده</span>' : ''}
        </div>
        <button id="btnTheme" class="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">${state.theme === 'dark' ? '☀️' : '🌙'}</button>
      </header>
      <div id="msgList" class="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        ${chat.messages.length === 0 ? `<div class="text-center pt-16 space-y-2"><h2 class="text-xl font-bold">EADchat آماده پاسخگویی است</h2><p class="text-xs text-slate-400">مدل فعال: <span class="font-mono text-indigo-400">${state.selectedModel}</span></p></div>` :
          chat.messages.map(m => m.role === 'user'
            ? `<div class="flex justify-start"><div class="max-w-[82%] rounded-2xl bg-indigo-600 text-white px-4 py-2.5 text-sm">${escapeHtml(m.content)}</div></div>`
            : `<div class="flex flex-col gap-1"><div class="text-[10px] text-slate-400 font-mono">${m.model || ''} ${m.tokens ? `• ورودی: ${m.tokens.input} | خروجی: ${m.tokens.output}` : ''}</div><div class="rounded-2xl bg-white dark:bg-[#131b2b] border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm leading-relaxed">${escapeHtml(m.content)}</div></div>`
          ).join('')}
      </div>
      <div class="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
        <textarea id="chatInput" rows="1" placeholder="پیام خود را بنویسید..." class="flex-1 bg-white dark:bg-[#141b29] border border-slate-300 dark:border-slate-700 rounded-2xl px-3 py-2.5 text-sm resize-none focus:outline-none"></textarea>
        <button id="btnSend" class="px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium">${isSending ? '...' : 'ارسال'}</button>
      </div>
    </main>
    <div id="modalAct" class="fixed inset-0 z-50 bg-black/60 hidden items-center justify-center p-4">
      <div class="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-3">
        <div class="flex justify-between items-center"><h3 class="font-bold text-sm">فعال‌سازی اشتراک یک‌بارمصرف</h3><button id="btnCloseAct">✕</button></div>
        <p class="text-xs text-slate-400 ltr">Device ID: ${deviceId}</p>
        <input id="codeInput" type="text" placeholder="کد فعال‌سازی دریافتی از سازنده" class="w-full ltr bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-mono" />
        <p id="actMsg" class="text-xs hidden"></p>
        <button id="btnSubmitCode" class="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium">ثبت و فعال‌سازی</button>
      </div>
    </div>
  `;

  document.getElementById('btnOpenSidebar').onclick = () => document.getElementById('sidebar').classList.remove('translate-x-full');
  document.getElementById('btnCloseSidebar').onclick = () => document.getElementById('sidebar').classList.add('translate-x-full');
  document.getElementById('btnTheme').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); render(); };
  document.getElementById('btnNewChat').onclick = () => {
    const nc = { id: 'c_' + Date.now(), title: 'گفتگوی جدید', messages: [] };
    state.chats.unshift(nc); state.activeChatId = nc.id; saveState(); render();
  };
  document.querySelectorAll('.chat-item').forEach(el => {
    el.onclick = () => { state.activeChatId = el.dataset.cid; saveState(); render(); };
  });
  document.getElementById('modelSelect').onchange = (e) => { state.selectedModel = e.target.value; saveState(); };
  document.getElementById('btnOpenActivate').onclick = () => { const m = document.getElementById('modalAct'); m.classList.remove('hidden'); m.classList.add('flex'); };
  document.getElementById('btnCloseAct').onclick = () => { const m = document.getElementById('modalAct'); m.classList.add('hidden'); m.classList.remove('flex'); };

  document.getElementById('btnSubmitCode').onclick = async () => {
    const code = document.getElementById('codeInput').value.trim().toUpperCase();
    const msgEl = document.getElementById('actMsg');
    msgEl.classList.remove('hidden', 'text-rose-500', 'text-emerald-500');
    try {
      const r = await fetch(`${WORKER_URL}/api/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, deviceId }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'خطا در فعال‌سازی');
      state.activePlan = data.plan;
      state.planDurationDays = data.durationDays;
      state.planExpiresAt = data.expiresAt;
      state.quotaUsed = 0;
      state.selectedModel = PLANS[data.plan].models[0];
      saveState();
      msgEl.textContent = 'اشتراک با موفقیت روی این گوشی فعال شد!';
      msgEl.classList.add('text-emerald-500');
      setTimeout(render, 800);
    } catch (err) {
      msgEl.textContent = err.message;
      msgEl.classList.add('text-rose-500');
    }
  };

  document.getElementById('btnSend').onclick = async () => {
    if (isSending) return;
    const inp = document.getElementById('chatInput');
    const text = inp.value.trim();
    if (!text) return;
    if (chat.messages.length === 0) chat.title = text.slice(0, 28);
    chat.messages.push({ role: 'user', content: text });
    isSending = true;
    saveState();
    render();
    try {
      const r = await fetch(`${WORKER_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, model: state.selectedModel, messages: chat.messages }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'خطای سرور');
      const inTok = data.usage?.prompt_tokens || 0;
      const outTok = data.usage?.completion_tokens || 0;
      state.totalInputTokens += inTok;
      state.totalOutputTokens += outTok;
      state.quotaUsed = (PLANS[state.activePlan].limit) - (data.quotaRemaining ?? 0);
      chat.messages.push({ role: 'assistant', content: data.reply, model: state.selectedModel, tokens: { input: inTok, output: outTok } });
    } catch (err) {
      chat.messages.push({ role: 'assistant', content: 'خطا: ' + err.message, model: state.selectedModel });
    }
    isSending = false;
    saveState();
    render();
  };
}

resolveDeviceId().then(id => { deviceId = id; render(); });
