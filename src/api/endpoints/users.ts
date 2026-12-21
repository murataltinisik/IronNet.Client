import { api } from '../api'
import { saveResponse } from '../../lib/download'
import { listQuery } from '../list'
import type { CreateUserRequest, Guid, MessageResponse, PageArgs, Paginate, UpdatePasswordRequest, UpdateUserRequest, UserItem, UserLookupItem } from '../types'

// UsersController: administration and the signed-in user's own e-mail flows.
export const usersApi = api.injectEndpoints({
  endpoints: (b) => ({
    getUsers: b.query<Paginate<UserItem>, PageArgs>({ query: (args) => listQuery('/users', args), providesTags: ['User'] }),
    getUserLookup: b.query<UserLookupItem[], void>({ query: () => '/users/lookup', providesTags: ['User'] }),
    createUser: b.mutation<UserItem, CreateUserRequest>({ query: (body) => ({ url: '/users', method: 'POST', body }), invalidatesTags: ['User'] }),
    updateUser: b.mutation<UserItem, UpdateUserRequest>({ query: ({ id, ...body }) => ({ url: `/users/${id}`, method: 'PUT', body }), invalidatesTags: ['User'] }),
    deleteUser: b.mutation<void, Guid>({ query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }), invalidatesTags: ['User'] }),
    restoreUser: b.mutation<{ id: Guid }, Guid>({ query: (id) => ({ url: `/users/${id}/restore`, method: 'PATCH' }), invalidatesTags: ['User'] }),
    updateUserPassword: b.mutation<MessageResponse, UpdatePasswordRequest>({ query: ({ id, ...body }) => ({ url: `/users/${id}/password`, method: 'PATCH', body }) }),
    sendEmailVerification: b.mutation<MessageResponse, void>({ query: () => ({ url: '/users/me/email/verification', method: 'POST' }) }),
    verifyEmail: b.mutation<MessageResponse, { code: string }>({ query: (body) => ({ url: '/users/me/email/verify', method: 'POST', body }) }),
    sendEmailChange: b.mutation<MessageResponse, { newEmail: string }>({ query: (body) => ({ url: '/users/me/email/change', method: 'POST', body }) }),
    confirmEmailChange: b.mutation<MessageResponse, { newEmail: string; code: string }>({ query: (body) => ({ url: '/users/me/email', method: 'PATCH', body }) }),
    // KVKK / GDPR. The exports are saved as a file straight away (saveResponse), so personal data never sits in the store.
    exportMyPersonalData: b.mutation<null, void>({ query: () => ({ url: '/users/me/personal-data', responseHandler: saveResponse('personal-data.json') }) }),
    exportUserPersonalData: b.mutation<null, Guid>({ query: (id) => ({ url: `/users/${id}/personal-data`, responseHandler: saveResponse(`personal-data-${id}.json`) }) }),
    eraseUserPersonalData: b.mutation<unknown, Guid>({ query: (id) => ({ url: `/users/${id}/personal-data/erase`, method: 'POST' }), invalidatesTags: ['User'] })
  })
})

export const {
  useGetUsersQuery,
  useGetUserLookupQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useRestoreUserMutation,
  useUpdateUserPasswordMutation,
  useSendEmailVerificationMutation,
  useVerifyEmailMutation,
  useSendEmailChangeMutation,
  useConfirmEmailChangeMutation,
  useExportMyPersonalDataMutation,
  useExportUserPersonalDataMutation,
  useEraseUserPersonalDataMutation
} = usersApi
