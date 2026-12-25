export const accountTypes = {
  admin: 'Quản trị viên',
  operator: 'Nhà xe',
  customer: 'Khách hàng',
  agency: 'Đại lý',
}
export type AccountType = keyof typeof accountTypes

