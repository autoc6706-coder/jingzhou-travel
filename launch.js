/**
 * Jingzhou Travel Platform - local launcher
 * Starts backend (Express :3000) and frontend (Vite :5173) as
 * detached, independent processes. Works on Windows / macOS / Linux.
 *
 *   node launch.js
 */
const { spawn } = require('child_process')
const path = require('path')
const fs = require('fs')

const root = __dirname
const logsDir = path.join(root, 'logs')
fs.mkdirSync(logsDir, { recursive: true })

function startService(name, cwd, args, logFile) {
  const out = fs.openSync(path.join(logsDir, logFile), 'a')
  const child = spawn(process.execPath, args, {
    cwd,
    detached: true,
    stdio: ['ignore', out, out],
    windowsHide: true
  })
  child.unref()
  console.log(`[${name}] started  pid=${child.pid}  log=logs/${logFile}`)
}

startService('server', path.join(root, 'server'), ['app.js'], 'server.log')
startService(
  'client',
  path.join(root, 'client'),
  [path.join(root, 'client', 'node_modules', 'vite', 'bin', 'vite.js'), '--host'],
  'client.log'
)

console.log('')
console.log('  Frontend : http://localhost:5173')
console.log('  Backend  : http://localhost:3000')
console.log('')
