(function () {
  const { config, isConfigured, getClient, formatTime, formatListTime, escapeHtml } =
    window.ChatApp;

  const AUTH_KEY = 'oneclick_admin_auth';
  const loginEl = document.getElementById('adminLogin');
  const panelEl = document.getElementById('adminPanel');
  const setupEl = document.getElementById('adminSetup');
  const loginForm = document.getElementById('loginForm');
  const listEl = document.getElementById('conversationList');
  const chatEmptyEl = document.getElementById('adminChatEmpty');
  const chatActiveEl = document.getElementById('adminChatActive');
  const messagesEl = document.getElementById('adminMessages');
  const sendForm = document.getElementById('adminSendForm');
  const messageInput = document.getElementById('adminMessageInput');
  const chatTitleEl = document.getElementById('adminChatTitle');
  const chatMetaEl = document.getElementById('adminChatMeta');
  const logoutBtn = document.getElementById('adminLogout');

  let activeId = null;
  let messageChannel = null;
  let listChannel = null;

  function showSetup() {
    setupEl?.classList.remove('is-hidden');
    loginEl?.classList.add('is-hidden');
    panelEl?.classList.add('is-hidden');
  }

  function showLogin() {
    setupEl?.classList.add('is-hidden');
    loginEl?.classList.remove('is-hidden');
    panelEl?.classList.add('is-hidden');
  }

  function showPanel() {
    setupEl?.classList.add('is-hidden');
    loginEl?.classList.add('is-hidden');
    panelEl?.classList.remove('is-hidden');
  }

  function isAuthed() {
    return sessionStorage.getItem(AUTH_KEY) === '1';
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  function renderAdminMessage(msg) {
    const isMine = msg.sender === 'admin';
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${isMine ? 'is-mine' : 'is-theirs'}`;
    bubble.dataset.id = msg.id;
    bubble.innerHTML = `
      <p>${escapeHtml(msg.body)}</p>
      <time>${formatTime(msg.created_at)}</time>
    `;
    messagesEl.appendChild(bubble);
    scrollToBottom();
  }

  function renderConversationItem(row, preview) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `admin-convo-item${row.id === activeId ? ' is-active' : ''}`;
    item.dataset.id = row.id;
    item.innerHTML = `
      <strong>${escapeHtml(row.customer_name)}</strong>
      <span class="admin-convo-preview">${escapeHtml(preview || row.project_note || 'Percakapan baru')}</span>
      <time>${formatListTime(row.last_message_at)}</time>
    `;
    item.addEventListener('click', () => openConversation(row));
    return item;
  }

  async function loadConversationList() {
    const sb = getClient();
    if (!sb) return;

    const { data: convos, error } = await sb
      .from('conversations')
      .select('*')
      .order('last_message_at', { ascending: false });

    if (error) return;

    const previews = {};
    if (convos.length) {
      const ids = convos.map((c) => c.id);
      const { data: msgs } = await sb
        .from('messages')
        .select('conversation_id, body, created_at')
        .in('conversation_id', ids)
        .order('created_at', { ascending: false });

      for (const msg of msgs || []) {
        if (!previews[msg.conversation_id]) {
          previews[msg.conversation_id] = msg.body;
        }
      }
    }

    listEl.innerHTML = '';
    convos.forEach((row) => {
      listEl.appendChild(renderConversationItem(row, previews[row.id]));
    });
  }

  function subscribeConversationList() {
    const sb = getClient();
    if (!sb) return;

    if (listChannel) sb.removeChannel(listChannel);

    listChannel = sb
      .channel('admin-conversations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conversations' },
        () => loadConversationList()
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => loadConversationList()
      )
      .subscribe();
  }

  async function loadMessages(conversationId) {
    const sb = getClient();
    const { data, error } = await sb
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) return;

    messagesEl.innerHTML = '';
    data.forEach(renderAdminMessage);
  }

  function subscribeMessages(conversationId) {
    const sb = getClient();
    if (messageChannel) sb.removeChannel(messageChannel);

    messageChannel = sb
      .channel(`admin-room-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const msg = payload.new;
          if (document.querySelector(`[data-id="${msg.id}"]`)) return;
          renderAdminMessage(msg);
          loadConversationList();
        }
      )
      .subscribe();
  }

  async function openConversation(row) {
    activeId = row.id;
    chatEmptyEl.classList.add('is-hidden');
    chatActiveEl.classList.remove('is-hidden');
    chatTitleEl.textContent = row.customer_name;
    chatMetaEl.textContent = [row.customer_phone, row.project_note]
      .filter(Boolean)
      .join(' · ') || 'Pelanggan';

    listEl.querySelectorAll('.admin-convo-item').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.id === activeId);
    });

    await loadMessages(activeId);
    subscribeMessages(activeId);
    messageInput.focus();

    if (window.innerWidth <= 768) {
      panelEl.classList.add('show-chat');
    }
  }

  async function sendAdminMessage(text) {
    const body = text.trim();
    if (!body || !activeId) return;

    const sb = getClient();
    messageInput.value = '';

    const { error } = await sb.from('messages').insert({
      conversation_id: activeId,
      sender: 'admin',
      body,
    });

    if (error) {
      messageInput.value = body;
      alert('Pesan gagal terkirim.');
    }
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const pin = new FormData(loginForm).get('pin');
    if (pin === config.adminPin) {
      sessionStorage.setItem(AUTH_KEY, '1');
      showPanel();
      loadConversationList();
      subscribeConversationList();
    } else {
      alert('PIN salah.');
    }
  });

  sendForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendAdminMessage(messageInput.value);
  });

  messageInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendForm.requestSubmit();
    }
  });

  logoutBtn?.addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_KEY);
    activeId = null;
    showLogin();
  });

  document.getElementById('adminBackList')?.addEventListener('click', () => {
    panelEl.classList.remove('show-chat');
  });

  document.body.classList.add('is-loaded');

  if (!isConfigured()) {
    showSetup();
    return;
  }

  if (isAuthed()) {
    showPanel();
    loadConversationList();
    subscribeConversationList();
  } else {
    showLogin();
  }
})();
