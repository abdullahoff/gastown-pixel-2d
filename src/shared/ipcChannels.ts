export const IPC = {
  // Town state
  TOWN_STATE_UPDATE: 'town:state-update',
  TOWN_START_POLLING: 'town:start-polling',
  TOWN_STOP_POLLING: 'town:stop-polling',

  // Terminal
  TERMINAL_OPEN: 'terminal:open',
  TERMINAL_CLOSE: 'terminal:close',
  TERMINAL_WRITE: 'terminal:write',
  TERMINAL_RESIZE: 'terminal:resize',
  TERMINAL_DATA: 'terminal:data',
  TERMINAL_ERROR: 'terminal:error',
  TERMINAL_EXIT: 'terminal:exit',

  // GT CLI
  GT_EXEC: 'gt:exec',

  // App
  APP_GET_ARGS: 'app:get-args',
} as const
