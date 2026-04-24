const {
   spawn
} = require('child_process')
const path = require('path')

function start() {
   let args = [path.join(__dirname, 'index.js'), ...process.argv.slice(2)]
   let p = spawn(process.argv[0], args, {
         stdio: ['inherit', 'inherit', 'inherit', 'ipc']
      })
      .on('message', data => {
         if (data == 'reset') {
            console.log('[ZYNEX] Restarting bot process...')
            p.kill()
            start()
            delete p
         }
      })
      .on('exit', (code, signal) => {
         // Item 7: restart on ANY exit — not just specific codes
         const reason = signal ? `signal ${signal}` : `code ${code}`
         console.error(`[ZYNEX] Process exited (${reason}). Restarting in 3s...`)
         setTimeout(start, 3000)
      })
}

start()
