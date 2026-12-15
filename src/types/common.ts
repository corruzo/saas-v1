/**
 * Identificador único de registro en Brindo.
 */
export type EntityId = string

/**
 * Monto monetario almacenado siempre en centavos enteros (USD).
 */
export type MoneyCents = number

/**
 * Campos base obligatorios para todas las entidades del dominio,
 * garantizando trazabilidad y preparación multiempresa.
 */
export interface BaseEntity {
  id: EntityId
  empresaId: EntityId
  createdAt: string
  updatedAt: string
  createdBy: EntityId
}

/**
 * Contrato genérico de repositorio para desacoplar la UI de la persistencia
 * (Dexie hoy, Firebase u otro backend mañana).
 */
export interface Repository<T extends BaseEntity> {
  getById(empresaId: EntityId, id: EntityId): Promise<T | null>
  listByEmpresa(empresaId: EntityId): Promise<T[]>
  create(item: T): Promise<T>
  update(empresaId: EntityId, id: EntityId, patch: Partial<T>): Promise<T>
  remove(empresaId: EntityId, id: EntityId): Promise<void>
}
