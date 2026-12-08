// Spustí backend s profilem "e2e" (kratka platnost JWT). Funguje na Windows i Linuxu/macOS.
// Vyžaduje JDK 25 (JAVA_HOME nebo java v PATH).
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../../be-springboot/', import.meta.url))
const isWindows = process.platform === 'win32'
const wrapper = join(cwd, isWindows ? 'mvnw.cmd' : 'mvnw')

const child = spawn(isWindows ? `"${wrapper}"` : wrapper, ['-q', '-B', 'spring-boot:run', '-Dspring-boot.run.profiles=e2e'], {
  cwd,
  stdio: 'inherit',
  shell: isWindows, // .cmd soubory je na Windows potřeba spouštět přes shell
})
child.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal))
}
