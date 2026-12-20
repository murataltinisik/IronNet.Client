import { api } from '../api'
import type { Guid, KeyItem, KeyRequest, KeyUpdateRequest, PageArgs, Paginate, Restored, UserPermissionAssignment, UserRoleAssignment } from '../types'

// RolesController, PermissionsController, UserRolesController, UserPermissionsController.
export const accessApi = api.injectEndpoints({
  endpoints: (b) => ({
    getRoles: b.query<Paginate<KeyItem>, PageArgs>({ query: ({ page, size }) => `/roles/page/${page}/size/${size}`, providesTags: ['Role'] }),
    getRoleLookup: b.query<KeyItem[], void>({ query: () => '/roles/lookup', providesTags: ['Role'] }),
    createRole: b.mutation<KeyItem, KeyRequest>({ query: (body) => ({ url: '/roles', method: 'POST', body }), invalidatesTags: ['Role'] }),
    updateRole: b.mutation<KeyItem, KeyUpdateRequest>({ query: ({ id, ...body }) => ({ url: `/roles/${id}`, method: 'PUT', body }), invalidatesTags: ['Role'] }),
    deleteRole: b.mutation<void, Guid>({ query: (id) => ({ url: `/roles/${id}`, method: 'DELETE' }), invalidatesTags: ['Role'] }),
    restoreRole: b.mutation<Restored, Guid>({ query: (id) => ({ url: `/roles/${id}/restore`, method: 'PATCH' }), invalidatesTags: ['Role'] }),

    getPermissions: b.query<Paginate<KeyItem>, PageArgs>({ query: ({ page, size }) => `/permissions/page/${page}/size/${size}`, providesTags: ['Permission'] }),
    getPermissionLookup: b.query<KeyItem[], void>({ query: () => '/permissions/lookup', providesTags: ['Permission'] }),
    createPermission: b.mutation<KeyItem, KeyRequest>({ query: (body) => ({ url: '/permissions', method: 'POST', body }), invalidatesTags: ['Permission'] }),
    updatePermission: b.mutation<KeyItem, KeyUpdateRequest>({ query: ({ id, ...body }) => ({ url: `/permissions/${id}`, method: 'PUT', body }), invalidatesTags: ['Permission'] }),
    deletePermission: b.mutation<void, Guid>({ query: (id) => ({ url: `/permissions/${id}`, method: 'DELETE' }), invalidatesTags: ['Permission'] }),
    restorePermission: b.mutation<Restored, Guid>({ query: (id) => ({ url: `/permissions/${id}/restore`, method: 'PATCH' }), invalidatesTags: ['Permission'] }),

    assignRole: b.mutation<UserRoleAssignment, { userId: Guid; roleId: Guid }>({ query: (body) => ({ url: '/userroles', method: 'POST', body }), invalidatesTags: ['User'] }),
    unassignRole: b.mutation<void, Guid>({ query: (id) => ({ url: `/userroles/${id}`, method: 'DELETE' }), invalidatesTags: ['User'] }),
    assignPermission: b.mutation<UserPermissionAssignment, { userId: Guid; permissionId: Guid }>({ query: (body) => ({ url: '/userpermissions', method: 'POST', body }), invalidatesTags: ['User'] }),
    unassignPermission: b.mutation<void, Guid>({ query: (id) => ({ url: `/userpermissions/${id}`, method: 'DELETE' }), invalidatesTags: ['User'] })
  })
})

export const {
  useGetRolesQuery,
  useGetRoleLookupQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useRestoreRoleMutation,
  useGetPermissionsQuery,
  useGetPermissionLookupQuery,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
  useDeletePermissionMutation,
  useRestorePermissionMutation,
  useAssignRoleMutation,
  useUnassignRoleMutation,
  useAssignPermissionMutation,
  useUnassignPermissionMutation
} = accessApi
