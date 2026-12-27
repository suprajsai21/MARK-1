export default {
  name: 'MARK-1 Learning Assistant',
  description: 'A user-controlled study assistant for authorized learning workflows.',
  version: '1.0.0',
  permissions: ['sidePanel', 'storage', 'identity', 'scripting', 'alarms', 'activeTab'],
  // Opening the side panel doesn't grant `activeTab`, so capture and insertion need
  // host access. It covers local practice pages only; no real website is included.
  host_permissions: ['http://localhost/*', 'http://127.0.0.1/*'],
  action: {},
  side_panel: {
    default_path: 'sidepanel.html',
  },
  content_security_policy: {
    extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self';",
  },
};
