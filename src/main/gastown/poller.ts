import { execFile } from 'child_process'
import type { GtStatus, TownState } from './types'

export class GastownPoller {
  private gtPath: string
  private callback: (state: TownState) => void
  private interval: ReturnType<typeof setInterval> | null = null
  private polling = false

  constructor(gtPath: string, callback: (state: TownState) => void) {
    this.gtPath = gtPath
    this.callback = callback
  }

  start(): void {
    if (this.polling) return
    this.polling = true
    // Poll immediately, then every 2 seconds
    this.poll()
    this.interval = setInterval(() => this.poll(), 2000)
  }

  stop(): void {
    this.polling = false
    if (this.interval) {
      clearInterval(this.interval)
      this.interval = null
    }
  }

  private poll(): void {
    if (!this.polling) return

    const env = {
      ...process.env,
      PATH: `${process.env['PATH'] || ''}:/usr/local/go/bin:/root/go/bin`,
      HOME: process.env['HOME'] || '/root',
    }

    execFile('gt', ['status', '--json'], { cwd: this.gtPath, env, timeout: 5000 }, (error, stdout, stderr) => {
      if (!this.polling) return

      if (error) {
        this.callback({
          connected: false,
          lastUpdate: Date.now(),
          name: '',
          location: this.gtPath,
          agents: [],
          rigs: [],
          summary: { rig_count: 0, polecat_count: 0, crew_count: 0, witness_count: 0, refinery_count: 0, active_hooks: 0 },
          daemon: { running: false },
          tmux: { socket: '', socket_path: '', running: false, session_count: 0 },
          error: `Failed to poll gt: ${error.message}${stderr ? ` - ${stderr}` : ''}`,
        })
        return
      }

      try {
        const status: GtStatus = JSON.parse(stdout)
        this.callback({
          connected: true,
          lastUpdate: Date.now(),
          name: status.name,
          location: status.location,
          agents: status.agents,
          rigs: status.rigs,
          summary: status.summary,
          daemon: status.daemon,
          tmux: status.tmux,
        })
      } catch (parseErr) {
        this.callback({
          connected: false,
          lastUpdate: Date.now(),
          name: '',
          location: this.gtPath,
          agents: [],
          rigs: [],
          summary: { rig_count: 0, polecat_count: 0, crew_count: 0, witness_count: 0, refinery_count: 0, active_hooks: 0 },
          daemon: { running: false },
          tmux: { socket: '', socket_path: '', running: false, session_count: 0 },
          error: `Failed to parse gt output: ${parseErr}`,
        })
      }
    })
  }
}
