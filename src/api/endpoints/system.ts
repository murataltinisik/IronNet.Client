import { api } from '../api'
import { listQuery } from '../list'
import { saveResponse } from '../../lib/download'
import type {
  ApiKeyItem,
  AuditLogItem,
  BackupItem,
  BlackListIpItem,
  CreateApiKeyRequest,
  CreateApiKeyResponse,
  CreateBlackListIpRequest,
  EnableMaintenanceRequest,
  Guid,
  LoginHistoryItem,
  LoginStatusType,
  LogItem,
  MessageResponse,
  PageArgs,
  Paginate,
  RegenerateApiKeyResponse,
  SessionItem,
  SystemInfo,
  VerificationCodeItem
} from '../types'

// ApiKeys, AuditLogs, Backups, BlackListIps, LoginHistories, Logs, SystemControl, UserSessions, VerificationCodes.
export const systemApi = api.injectEndpoints({
  endpoints: (b) => ({
    getSystemInfo: b.query<SystemInfo, void>({ query: () => '/systemcontrol/info', providesTags: ['System'] }),
    enableMaintenance: b.mutation<MessageResponse, EnableMaintenanceRequest>({ query: (body) => ({ url: '/systemcontrol/maintenance/enable', method: 'POST', body }), invalidatesTags: ['System'] }),
    disableMaintenance: b.mutation<MessageResponse, void>({ query: () => ({ url: '/systemcontrol/maintenance/disable', method: 'POST' }), invalidatesTags: ['System'] }),

    getApiKeys: b.query<Paginate<ApiKeyItem>, PageArgs>({ query: (args) => listQuery('/apikeys', args), providesTags: ['ApiKey'] }),
    createApiKey: b.mutation<CreateApiKeyResponse, CreateApiKeyRequest>({ query: (body) => ({ url: '/apikeys', method: 'POST', body }), invalidatesTags: ['ApiKey'] }),
    updateApiKeyStatus: b.mutation<{ id: Guid; isActive: boolean }, { id: Guid; isActive: boolean }>({
      query: ({ id, isActive }) => ({ url: `/apikeys/${id}/status`, method: 'PATCH', body: { isActive } }),
      invalidatesTags: ['ApiKey']
    }),
    sendApiKeyCode: b.mutation<MessageResponse, void>({ query: () => ({ url: '/apikeys/send-code', method: 'POST' }) }),
    regenerateApiKey: b.mutation<RegenerateApiKeyResponse, { id: Guid; code: string }>({
      query: ({ id, code }) => ({ url: `/apikeys/${id}/regenerate`, method: 'PATCH', body: { code } }),
      invalidatesTags: ['ApiKey']
    }),

    getAuditLogs: b.query<Paginate<AuditLogItem>, PageArgs & { userId?: Guid }>({
      query: ({ userId, ...args }) => (userId ? listQuery(`/auditlogs/user/${userId}`, args) : listQuery('/auditlogs', args)),
      providesTags: ['AuditLog']
    }),
    exportAuditLogs: b.mutation<null, void>({ query: () => ({ url: '/auditlogs/export', responseHandler: saveResponse('audit-logs.xlsx') }) }),

    getLogs: b.query<Paginate<LogItem>, PageArgs>({ query: (args) => listQuery('/logs', args), providesTags: ['Log'] }),
    exportLogs: b.mutation<null, void>({ query: () => ({ url: '/logs/export', responseHandler: saveResponse('logs.xlsx') }) }),

    getLoginHistories: b.query<Paginate<LoginHistoryItem>, PageArgs & { userId?: Guid; status?: LoginStatusType }>({
      query: ({ userId, status, ...args }) => listQuery('/loginhistories', args, { userId, status }),
      providesTags: ['LoginHistory']
    }),

    getSessions: b.query<SessionItem[], PageArgs>({ query: ({ page, size }) => `/usersessions/page/${page}/size/${size}`, providesTags: ['Session'] }),
    remoteLogout: b.mutation<{ message?: string }, Guid>({ query: (historyId) => ({ url: `/usersessions/${historyId}/logout`, method: 'POST' }), invalidatesTags: ['Session'] }),

    getVerificationCodes: b.query<Paginate<VerificationCodeItem>, PageArgs & { userId?: Guid }>({
      query: ({ userId, ...args }) => (userId ? listQuery(`/verificationcodes/by-user/${userId}`, args) : listQuery('/verificationcodes', args)),
      providesTags: ['VerificationCode']
    }),

    getBlackListIps: b.query<Paginate<BlackListIpItem>, PageArgs>({ query: (args) => listQuery('/blacklistips', args), providesTags: ['BlackListIp'] }),
    createBlackListIp: b.mutation<BlackListIpItem, CreateBlackListIpRequest>({ query: (body) => ({ url: '/blacklistips', method: 'POST', body }), invalidatesTags: ['BlackListIp'] }),
    deleteBlackListIp: b.mutation<void, Guid>({ query: (id) => ({ url: `/blacklistips/${id}`, method: 'DELETE' }), invalidatesTags: ['BlackListIp'] }),
    restoreBlackListIp: b.mutation<{ id: Guid }, Guid>({ query: (id) => ({ url: `/blacklistips/${id}/restore`, method: 'PATCH' }), invalidatesTags: ['BlackListIp'] }),

    getBackups: b.query<Paginate<BackupItem>, PageArgs>({ query: (args) => listQuery('/backups', args), providesTags: ['Backup'] }),
    createBackup: b.mutation<BackupItem, { fileName: string | null }>({ query: (body) => ({ url: '/backups', method: 'POST', body }), invalidatesTags: ['Backup'] }),
    downloadBackup: b.mutation<null, { id: Guid; fileName: string }>({
      query: ({ id, fileName }) => ({ url: `/backups/${id}/download`, responseHandler: saveResponse(fileName) })
    })
  })
})

export const {
  useGetSystemInfoQuery,
  useEnableMaintenanceMutation,
  useDisableMaintenanceMutation,
  useGetApiKeysQuery,
  useCreateApiKeyMutation,
  useUpdateApiKeyStatusMutation,
  useSendApiKeyCodeMutation,
  useRegenerateApiKeyMutation,
  useGetAuditLogsQuery,
  useExportAuditLogsMutation,
  useGetLogsQuery,
  useExportLogsMutation,
  useGetLoginHistoriesQuery,
  useGetSessionsQuery,
  useRemoteLogoutMutation,
  useGetVerificationCodesQuery,
  useGetBlackListIpsQuery,
  useCreateBlackListIpMutation,
  useDeleteBlackListIpMutation,
  useRestoreBlackListIpMutation,
  useGetBackupsQuery,
  useCreateBackupMutation,
  useDownloadBackupMutation
} = systemApi
