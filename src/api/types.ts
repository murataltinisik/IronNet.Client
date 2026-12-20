// Shapes of the IronNet Web API's requests and responses (JSON is camelCase; enums are numbers).

export type Guid = string
/** ISO 8601 date-time as the API sends it. */
export type DateTime = string

export interface Paginate<T> {
  pageIndex: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
  items: T[]
}

export interface PageArgs {
  page: number
  size: number
  /** IronNet filter expression, e.g. `isActive eq true and email contains 'acme'`. */
  filter?: string
  /** Comma-separated fields, "-" for descending, e.g. `-createdAt`. */
  sort?: string
}

/** The error body of the API (written by IronNet's exception middleware, so its keys are PascalCase). */
export interface ApiErrorBody {
  Message?: string
  Errors?: string[] | null
  ErrorType?: string
  TraceId?: string
  message?: string
  errors?: string[] | null
}

export interface MessageResponse {
  message: string
}

/* ---------- Enums ---------- */

export enum BackupFileType {
  Zip = 0,
  TarGz = 1
}

export enum BackupStatusType {
  Pending = 0,
  Running = 1,
  Completed = 2,
  Failed = 3
}

export enum LoginStatusType {
  Success = 0,
  InvalidPassword = 1,
  UserNotFound = 2,
  AccountLocked = 3,
  AccountInactive = 4,
  InvalidTwoFactorCode = 5
}

export enum UserSettingKeyType {
  Theme = 1,
  Language = 2,
  Extension = 3,
  LayoutType = 4,
  DateFormat = 5,
  Timezone = 6,
  NotificationsEnabled = 7,
  EmailNotificationsEnabled = 8,
  PageSize = 9,
  Currency = 10
}

export enum VerificationCodeType {
  EmailChange = 0,
  ForgotPassword = 1,
  EmailVerification = 2,
  TwoFactorAuthentication = 3,
  ApiKeyAccess = 4
}

/* ---------- Auth ---------- */

export interface LoginRequest {
  uniqueValue: string
  password: string
}
export interface LoginResponse {
  userId: Guid
  requiresTwoFactor: boolean
  accessToken: string
  refreshToken: string
}
export interface TwoFactorVerifyRequest {
  userId: Guid
  code: string
}
export interface TokenPair {
  accessToken: string
  refreshToken: string
}
export interface RegisterRequest {
  name: string
  surname: string
  username: string
  email: string
  password: string
}
export interface RegisterResponse extends TokenPair {
  id: Guid
  username: string
  email: string
}
export interface ResetPasswordRequest {
  email: string
  code: string
  newPassword: string
  newPasswordConfirm: string
}

/* ---------- Users ---------- */

export interface UserItem {
  id: Guid
  firstName: string
  lastName: string
  email: string
  username: string
  emailConfirmed: boolean
  isActive: boolean
  isLocked: boolean
  createdAt: DateTime
  updatedAt: DateTime
}
export interface UserLookupItem {
  id: Guid
  fullName: string
  email: string
}
export interface CreateUserRequest {
  firstName: string
  lastName: string
  email: string
  username: string
  password: string
}
export interface UpdateUserRequest {
  id: Guid
  name: string
  surname: string
  username: string
}
export interface UpdatePasswordRequest {
  id: Guid
  newPassword: string
  newPasswordConfirm: string
}

/* ---------- Roles, permissions, metadata keys (key + description) ---------- */

export interface KeyItem {
  id: Guid
  key: string
  description: string
  createdAt?: DateTime
  updatedAt?: DateTime
}
export interface KeyRequest {
  key: string
  description: string
}
export interface KeyUpdateRequest extends KeyRequest {
  id: Guid
}
export interface Restored {
  id: Guid
}

/* ---------- Assignments ---------- */

export interface UserRoleAssignment {
  id: Guid
  userId: Guid
  roleId: Guid
  createdAt: DateTime
}
export interface UserPermissionAssignment {
  id: Guid
  userId: Guid
  permissionId: Guid
  createdAt: DateTime
}

/* ---------- User metadata and settings ---------- */

export interface UserMetaDataItem {
  id: Guid
  metaDataKeyId: Guid
  key: string
  value: string
  createdAt: DateTime
}
export interface CreateUserMetaDataRequest {
  userId: Guid
  metaDataKeyId: Guid
  value: string
}
export interface UserSettingItem {
  id: Guid
  userId?: Guid
  key: UserSettingKeyType
  value: string
  createdAt: DateTime
}
export interface CreateUserSettingRequest {
  key: UserSettingKeyType
  value: string
}

/* ---------- API keys ---------- */

export interface ApiKeyItem {
  id: Guid
  name: string
  createdById: Guid
  isActive: boolean
  expiresAt: DateTime | null
  lastUsedAt: DateTime | null
  createdAt: DateTime
  updatedAt: DateTime
}
export interface CreateApiKeyRequest {
  name: string
  expiresAt: DateTime | null
}
export interface CreateApiKeyResponse {
  id: Guid
  name: string
  apiKey: string
}
export interface RegenerateApiKeyResponse {
  key: string
  prefix: string
  expiresAt: DateTime | null
}

/* ---------- Logs and history ---------- */

export interface AuditLogItem {
  id: Guid
  userId: Guid | null
  entityName: string
  entityId: string
  action: string
  commandName: string
  oldData: string | null
  newData: string | null
  ipAddress: string | null
  createdAt: DateTime
}
export interface LogItem {
  id: number
  message: string | null
  level: number
  exception: string | null
  createdAt: DateTime
  userId: Guid | null
  ipAddress: string | null
  requestPath: string | null
  requestMethod: string | null
  responseStatusCode: number | null
  executionTimeMs: number | null
  environment: string | null
  correlationId: Guid | null
}
export interface LoginHistoryItem {
  id: Guid
  identifier: string
  status: LoginStatusType
  ipAddress: string | null
  userAgent: string | null
  deviceType: string | null
  browser: string | null
  operatingSystem: string | null
  createdAt: DateTime
}
export interface SessionItem {
  userId: Guid
  name: string
  surname: string
  username: string
  email: string
  isActive: boolean
  isLocked: boolean
  loginHistoryId: Guid
  ipAddress: string | null
  userAgent: string | null
  deviceType: string | null
  browser: string | null
  operatingSystem: string | null
  loginAt: DateTime
}
export interface VerificationCodeItem {
  id: Guid
  userId?: Guid
  userName?: string | null
  userSurname?: string | null
  isUsed: boolean
  expiration: DateTime
  type: VerificationCodeType
}

/* ---------- Blacklist, backups, system ---------- */

export interface BlackListIpItem {
  id: Guid
  ipAddress: string
  reason: string | null
  expiresAt: DateTime | null
  isActive: boolean
  isAutomatic: boolean
  createdAt: DateTime
  updatedAt: DateTime
}
export interface CreateBlackListIpRequest {
  ipAddress: string
  reason: string | null
  expiresAt: DateTime | null
}
export interface BackupItem {
  id: Guid
  createdUserId: Guid
  fileSize: number | null
  fileName: string | null
  processTime: number | null
  fileType: BackupFileType | null
  status: BackupStatusType | null
  userName: string | null
  userSurname: string | null
}
export interface SystemInfo {
  application: { name: string; version: string; environment: string }
  server: { hostName: string; operatingSystem: string; cpuCoreCount: number; totalMemoryMb: number; usedMemoryMb: number }
  runtime: { dotNetVersion: string; uptime: string; processId: number }
  time: { utcNow: DateTime; timeZone: string }
  database: { isConnected: boolean; pingMs: number }
  cache: { isConnected: boolean; pingMs: number }
}
export interface EnableMaintenanceRequest {
  message: string | null
  reason: string | null
  scheduledDownTime: DateTime | null
  isPlanned: boolean
}
