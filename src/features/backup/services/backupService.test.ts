import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { exportLocalBackup, importLocalBackup } from '@/features/backup/services/backupService'

describe('backupService (JSON)', () => {
  let sourceDb: BrindoDatabase
  let targetDb: BrindoDatabase

  beforeEach(() => {
    sourceDb = new BrindoDatabase(`backup_src_${crypto.randomUUID()}`)
    targetDb = new BrindoDatabase(`backup_dst_${crypto.randomUUID()}`)
  })

  it('exports and imports local business and users into another database', async () => {
    const repo = new DexieAuthRepository(sourceDb)
    await repo.completeOnboarding({
      nombreNegocio: 'Bodegón La Castellana',
      tipoNegocio: 'Bodegón',
      nombre: 'María',
      correo: 'maria@castellana.com',
      contrasena: 'password123',
    })

    const payload = await exportLocalBackup(sourceDb)
    expect(payload.app).toBe('Brindo POS')
    expect(payload.data.empresas).toHaveLength(1)
    expect(payload.data.usuarios).toHaveLength(1)

    const stats = await importLocalBackup(JSON.stringify(payload), targetDb)
    expect(stats.empresasCount).toBe(1)
    expect(stats.usuariosCount).toBe(1)

    const targetRepo = new DexieAuthRepository(targetDb)
    const login = await targetRepo.login({
      correo: 'maria@castellana.com',
      contrasena: 'password123',
    })
    expect(login.ok).toBe(true)
  })

  it('rejects invalid backup JSON', async () => {
    await expect(importLocalBackup('{"invalid": true}', targetDb)).rejects.toThrow(
      'El archivo no corresponde a un respaldo válido de Brindo POS.',
    )
  })
})
