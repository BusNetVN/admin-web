import { adminList } from '../../access/services/adminList'
import type { Session } from '../types/session.type'

export const getSessions = (uuid: string) =>
  adminList<Session>('users/' + encodeURIComponent(uuid) + '/sessions')
