import { useGetMetaDataKeysQuery, useCreateMetaDataKeyMutation, useUpdateMetaDataKeyMutation, useDeleteMetaDataKeyMutation, useRestoreMetaDataKeyMutation } from '../api/endpoints/metadata'
import {
  useCreatePermissionMutation,
  useCreateRoleMutation,
  useDeletePermissionMutation,
  useDeleteRoleMutation,
  useGetPermissionsQuery,
  useGetRolesQuery,
  useRestorePermissionMutation,
  useRestoreRoleMutation,
  useUpdatePermissionMutation,
  useUpdateRoleMutation
} from '../api/endpoints/access'
import { ROLES } from '../app/nav'
import { useT } from '../i18n'
import { KeyResourcePage } from './KeyResourcePage'

/** RolesController: GET page, POST, PUT {id}, DELETE {id}, PATCH {id}/restore. */
export function RolesPage() {
  const t = useT()
  return (
    <KeyResourcePage
      title={t('nav.roles')}
      description={t('pages.roles')}
      useList={useGetRolesQuery}
      useCreate={useCreateRoleMutation}
      useUpdate={useUpdateRoleMutation}
      useDelete={useDeleteRoleMutation}
      useRestore={useRestoreRoleMutation}
      can={{ create: { roles: ROLES.SAUM, permission: 'Roles.Create' }, update: { roles: ROLES.SAUM, permission: 'Roles.Update' }, remove: { roles: ROLES.SA, permission: 'Roles.Delete' } }}
    />
  )
}

/** PermissionsController: GET page, POST, PUT {id}, DELETE {id}, PATCH {id}/restore. */
export function PermissionsPage() {
  const t = useT()
  return (
    <KeyResourcePage
      title={t('nav.permissions')}
      description={t('pages.permissions')}
      useList={useGetPermissionsQuery}
      useCreate={useCreatePermissionMutation}
      useUpdate={useUpdatePermissionMutation}
      useDelete={useDeletePermissionMutation}
      useRestore={useRestorePermissionMutation}
      can={{ create: { roles: ROLES.SAUM, permission: 'Permissions.Create' }, update: { roles: ROLES.SAUM, permission: 'Permissions.Update' }, remove: { roles: ROLES.SA, permission: 'Permissions.Delete' } }}
    />
  )
}

/** MetaDataKeysController: GET page, POST, PUT {id}, DELETE {id}, PATCH {id}/restore. */
export function MetaDataKeysPage() {
  const t = useT()
  return (
    <KeyResourcePage
      title={t('nav.metaDataKeys')}
      description={t('pages.metaDataKeys')}
      useList={useGetMetaDataKeysQuery}
      useCreate={useCreateMetaDataKeyMutation}
      useUpdate={useUpdateMetaDataKeyMutation}
      useDelete={useDeleteMetaDataKeyMutation}
      useRestore={useRestoreMetaDataKeyMutation}
      can={{ create: { roles: ROLES.SASM, permission: 'MetaDataKey.Create' }, update: { roles: ROLES.SASM, permission: 'MetaDataKey.Update' }, remove: { roles: ROLES.SASM, permission: 'MetaDataKey.Delete' } }}
    />
  )
}
