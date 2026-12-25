import axios, { AxiosError, type AxiosResponse } from 'axios'
import type { ProblemDetails } from './problemDetails'

export type ApiResponse<T> = {
  status: number
  trace_id: string
} & (
  | { success: true; data: T; error: null }
  | { success: false; data: null; error: ProblemDetails }
)

export function unwrapResponse<T>(response: AxiosResponse<ApiResponse<T>>): AxiosResponse<T> {
  const body = response.data
  if (body?.success !== true) {
    throw new AxiosError('Phản hồi API không thành công', undefined, response.config, response.request, response)
  }
  return { ...response, data: body.data }
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiResponse<unknown>>(error)) return fallback
  if (error.response?.status === 403) return 'Bạn không có quyền thực hiện yêu cầu này.'
  const problem = error.response?.data?.error
  return problem?.detail || problem?.title || problem?.message || fallback
}
