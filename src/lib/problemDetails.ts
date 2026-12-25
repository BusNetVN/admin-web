export interface ProblemDetails {
  code?: string
  detail?: string
  title?: string
  status?: number
  trace_id?: string
  message?: string // dự phòng nếu có endpoint trả kiểu cũ
  instance?: string
}
