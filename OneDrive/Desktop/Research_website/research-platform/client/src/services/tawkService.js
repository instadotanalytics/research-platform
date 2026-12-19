import api from './api';

export const TAWK_PROPERTY_ID = '6b25ec2111239f43c6c73c95';
export const TAWK_WIDGET_ID = '1ka624pcp';
export const TAWK_SCRIPT_SRC = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;

const TAWK_SCRIPT_ID = 'tawkto-live-chat-script';
const TAWK_SESSION_STORAGE_KEY = 'meridian_tawk_session_id';

let shouldShowWidget = false;
let shouldArchiveToDb = true;
let loadInitiated = false;
let activeScriptSrc = TAWK_SCRIPT_SRC;

export const getTawkSessionKey = () => {
  if (typeof window === 'undefined') return 'tawk-ssr';
  try {
    let key = window.localStorage.getItem(TAWK_SESSION_STORAGE_KEY);
    if (!key) {
      key = `tawk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(TAWK_SESSION_STORAGE_KEY, key);
    }
    return key;
  } catch {
    return `tawk-${Date.now()}`;
  }
};

export const isAlwaysHiddenAuthRoute = (pathname = '') => {
  const normalized = String(pathname || '').toLowerCase();
  return (
    normalized === '/admin/login' ||
    normalized.startsWith('/login') ||
    normalized.startsWith('/auth') ||
    normalized.startsWith('/register')
  );
};

export const isAdminConsoleRoute = (pathname = '') => {
  const normalized = String(pathname || '').toLowerCase();
  return normalized === '/admin' || normalized.startsWith('/admin/');
};

export const shouldRenderTawkOnRoute = (pathname = '', liveChatConfig = {}) => {
  if (isAlwaysHiddenAuthRoute(pathname)) return false;
  if (liveChatConfig?.enabled === false) return false;
  if (isAdminConsoleRoute(pathname)) {
    return Boolean(liveChatConfig?.showOnAdminPages);
  }
  return true;
};

const hideTawkDomContainers = (hidden) => {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.widget-visible, [id^="tawk-"], iframe[title*="chat" i]').forEach((el) => {
    if (el.closest?.('.tawk-min-container') || el.id?.startsWith('tawk-')) {
      el.style.display = hidden ? 'none' : '';
    }
  });
};

export const showTawk = () => {
  if (typeof window === 'undefined') return;
  try {
    window.Tawk_API?.showWidget?.();
    hideTawkDomContainers(false);
  } catch {
    // Ignore transient widget initialization states
  }
};

export const hideTawk = () => {
  if (typeof window === 'undefined') return;
  try {
    window.Tawk_API?.minimize?.();
    window.Tawk_API?.hideWidget?.();
    hideTawkDomContainers(true);
  } catch {
    // Ignore transient widget initialization states
  }
};

const applyCurrentVisibility = () => {
  if (shouldShowWidget) {
    showTawk();
  } else {
    hideTawk();
  }
};

const extractMessageText = (payload) => {
  if (!payload) return '';
  if (typeof payload === 'string') return payload.trim();
  if (typeof payload === 'object') {
    return String(payload.message || payload.text || payload.question || '').trim();
  }
  return '';
};

const persistChatEvent = (payload) => {
  if (!shouldArchiveToDb || typeof window === 'undefined') return;
  const sessionKey = getTawkSessionKey();
  api
    .post('/public/live-chat/log', {
      sessionKey,
      pageUrl: window.location.pathname || '/',
      pageTitle: document.title || '',
      ...payload,
    })
    .catch(() => {
      // Non-blocking background archiving; never break live chat UI
    });
};

const wireTawkCallbacksOnce = () => {
  if (typeof window === 'undefined') return;
  window.Tawk_API = window.Tawk_API || {};
  if (window.Tawk_API.__meridianHooked) return;

  const previousOnLoad = window.Tawk_API.onLoad;
  window.Tawk_API.onLoad = () => {
    if (typeof previousOnLoad === 'function') {
      try {
        previousOnLoad();
      } catch {
        // Ignore external handler errors
      }
    }
    applyCurrentVisibility();
  };

  window.Tawk_API.onChatStarted = () => {
    persistChatEvent({ eventType: 'chat_started', sender: 'system', message: 'Live chat session started.' });
  };

  window.Tawk_API.onChatEnded = () => {
    persistChatEvent({ eventType: 'chat_ended', sender: 'system', message: 'Live chat session ended.' });
  };

  window.Tawk_API.onChatMessageVisitor = (message) => {
    const text = extractMessageText(message);
    if (text) {
      persistChatEvent({ eventType: 'visitor_message', sender: 'visitor', message: text });
    }
  };

  window.Tawk_API.onChatMessageAgent = (message) => {
    const text = extractMessageText(message);
    if (text) {
      persistChatEvent({ eventType: 'agent_message', sender: 'agent', message: text });
    }
  };

  window.Tawk_API.onChatMessageSystem = (message) => {
    const text = extractMessageText(message);
    if (text) {
      persistChatEvent({ eventType: 'system_message', sender: 'system', message: text });
    }
  };

  window.Tawk_API.onPrechatSubmit = (data) => {
    const name = data?.name || data?.Name || '';
    const email = data?.email || data?.Email || '';
    const question = extractMessageText(data?.questions?.[0]?.answer || data?.question || data?.message);
    persistChatEvent({
      eventType: 'prechat_submit',
      sender: 'visitor',
      visitorName: name,
      visitorEmail: email,
      message: question || (name ? `Pre-chat details submitted by ${name}.` : 'Pre-chat details submitted.'),
    });
  };

  window.Tawk_API.onOfflineSubmit = (data) => {
    const name = data?.name || '';
    const email = data?.email || '';
    const question = extractMessageText(data?.questions?.[0]?.answer || data?.question || data?.message);
    persistChatEvent({
      eventType: 'offline_submit',
      sender: 'visitor',
      visitorName: name,
      visitorEmail: email,
      message: question || 'Offline inquiry submitted via tawk.to widget.',
    });
  };

  window.Tawk_API.__meridianHooked = true;
};

export const initTawkScriptOnce = (liveChatConfig = {}) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const propertyId = (liveChatConfig?.propertyId || TAWK_PROPERTY_ID).trim() || TAWK_PROPERTY_ID;
  const widgetId = (liveChatConfig?.widgetId || TAWK_WIDGET_ID).trim() || TAWK_WIDGET_ID;
  activeScriptSrc = `https://embed.tawk.to/${propertyId}/${widgetId}`;

  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = window.Tawk_LoadStart || new Date();
  window.Tawk_API.customStyle = window.Tawk_API.customStyle || {
    zIndex: 35,
    visibility: {
      desktop: { position: 'br', xOffset: 20, yOffset: 20 },
      mobile: { position: 'br', xOffset: 14, yOffset: 14 },
    },
  };

  wireTawkCallbacksOnce();

  const existingScript =
    document.getElementById(TAWK_SCRIPT_ID) ||
    document.querySelector(`script[src="${activeScriptSrc}"]`) ||
    document.querySelector('script[src*="embed.tawk.to"]');

  if (existingScript || loadInitiated) {
    return;
  }

  loadInitiated = true;

  // Official tawk.to asynchronous embed injection (matching reference snippet)
  const s1 = document.createElement('script');
  const s0 = document.getElementsByTagName('script')[0];
  s1.id = TAWK_SCRIPT_ID;
  s1.async = true;
  s1.src = activeScriptSrc;
  s1.charset = 'UTF-8';
  s1.setAttribute('crossorigin', '*');

  if (s0 && s0.parentNode) {
    s0.parentNode.insertBefore(s1, s0);
  } else {
    document.head.appendChild(s1);
  }
};

export const syncTawkWidgetVisibility = (pathname, liveChatConfig = {}) => {
  shouldArchiveToDb = liveChatConfig?.saveChatsToDb !== false;
  shouldShowWidget = shouldRenderTawkOnRoute(pathname, liveChatConfig);

  if (shouldShowWidget) {
    initTawkScriptOnce(liveChatConfig);
    showTawk();
  } else {
    hideTawk();
  }
};
