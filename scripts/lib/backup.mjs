// Een back-up (src/backup.js) veilig wegschrijven op deze computer (CK-247).

import { chmodSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'path'
import { backupTekst } from '../../src/backup.js'

// Het echte pad, ook als de map (nog) niet bestaat of via een snelkoppeling loopt
function echtPad(pad) {
  const p = resolve(pad)
  if (existsSync(p)) return realpathSync(p)
  return dirname(p) === p ? p : join(echtPad(dirname(p)), basename(p))
}

// De repo is openbaar: een back-up mag er nooit in staan
export function ligtIn(map, buiten) {
  const r = relative(echtPad(buiten), echtPad(map))
  return r === '' || (!isAbsolute(r) && r.split(/[\\/]/)[0] !== '..')
}

// Alleen leesbaar voor de eigenaar van de computer. Eerst een tijdelijk bestand, teruglezen, dan pas de echte naam.
export function schrijfBackup(map, naam, inhoud) {
  const pad = join(map, naam)
  if (existsSync(pad)) throw new Error(`${naam} bestaat al`)
  if (!existsSync(map)) mkdirSync(map, { recursive: true, mode: 0o700 })
  const tekst = backupTekst(inhoud)
  const tijdelijk = `${pad}.deel`
  writeFileSync(tijdelijk, tekst, { mode: 0o600 })
  chmodSync(tijdelijk, 0o600)
  if (readFileSync(tijdelijk, 'utf-8') !== tekst) throw new Error('het bestand is niet goed weggeschreven')
  renameSync(tijdelijk, pad)
  return { pad, bytes: Buffer.byteLength(tekst) }
}
