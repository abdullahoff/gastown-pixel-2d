// Types matching the exact output of `gt status --json`

export interface GtAgent {
  name: string
  address: string
  session: string
  role: string
  running: boolean
  acp: boolean
  has_work: boolean
  state?: string
  unread_mail: number
  agent_alias: string
  agent_info: string
}

export interface GtHook {
  agent: string
  role: string
  has_work: boolean
}

export interface GtRig {
  name: string
  polecats: string[] | null
  polecat_count: number
  crews: string[] | null
  crew_count: number
  has_witness: boolean
  has_refinery: boolean
  hooks: GtHook[]
  agents: GtAgent[]
}

export interface GtOverseer {
  name: string
  email: string
  username: string
  source: string
  unread_mail: number
}

export interface GtDaemon {
  running: boolean
  pid?: number
}

export interface GtDolt {
  running: boolean
  pid?: number
  port?: number
  data_dir?: string
}

export interface GtTmux {
  socket: string
  socket_path: string
  running: boolean
  session_count: number
}

export interface GtStatus {
  name: string
  location: string
  overseer: GtOverseer
  daemon: GtDaemon
  dolt: GtDolt
  tmux: GtTmux
  agents: GtAgent[]
  rigs: GtRig[]
  summary: {
    rig_count: number
    polecat_count: number
    crew_count: number
    witness_count: number
    refinery_count: number
    active_hooks: number
  }
}

// App-level types used by the renderer
export interface TownState {
  connected: boolean
  lastUpdate: number
  name: string
  location: string
  agents: GtAgent[]
  rigs: GtRig[]
  summary: GtStatus['summary']
  daemon: GtDaemon
  tmux: GtTmux
  error?: string
}
