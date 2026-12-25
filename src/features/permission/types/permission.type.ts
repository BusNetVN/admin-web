export interface Permission {
  id: number
  code: string
  group: string
  catalog_code: string
  name: string
}

export interface PermissionGroup {
  code: string
  name: string
}
