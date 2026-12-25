import http from '../../../lib/http'

export async function adminList<T>(path: string) {
  const { data } = await http.get<T[]>('/api/admin/' + path)
  if (!Array.isArray(data)) throw new Error('Danh sách không hợp lệ')
  return data
}

export function assignmentList(path: string) {
  return {
    load: () => adminList<number>(path),
    save: (ids: number[]) => http.put('/api/admin/' + path, ids),
  }
}
