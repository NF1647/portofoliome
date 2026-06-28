window.ChatApp = (function () {
  const config = window.CHAT_CONFIG || {};
  let client = null;

  function isConfigured() {
    return Boolean(config.supabaseUrl && config.supabaseAnonKey);
  }

  function getClient() {
    if (!isConfigured() || !window.supabase) return null;
    if (!client) {
      client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    }
    return client;
  }

  function formatTime(iso) {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function formatListTime(iso) {
    const date = new Date(iso);
    const now = new Date();
    const sameDay =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (sameDay) return formatTime(iso);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    config,
    isConfigured,
    getClient,
    formatTime,
    formatListTime,
    escapeHtml,
  };
})();
