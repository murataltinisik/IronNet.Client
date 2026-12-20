import { api } from '../api'
import { listQuery } from '../list'
import type { CreateUserMetaDataRequest, CreateUserSettingRequest, Guid, KeyItem, KeyRequest, KeyUpdateRequest, PageArgs, Paginate, Restored, UserMetaDataItem, UserSettingItem } from '../types'

// MetaDataKeysController, UserMetaDatasController, UserSettingsController.
export const metadataApi = api.injectEndpoints({
  endpoints: (b) => ({
    getMetaDataKeys: b.query<Paginate<KeyItem>, PageArgs>({ query: (args) => listQuery('/metadatakeys', args), providesTags: ['MetaDataKey'] }),
    getMetaDataKeyLookup: b.query<KeyItem[], void>({ query: () => '/metadatakeys/lookup', providesTags: ['MetaDataKey'] }),
    createMetaDataKey: b.mutation<KeyItem, KeyRequest>({ query: (body) => ({ url: '/metadatakeys', method: 'POST', body }), invalidatesTags: ['MetaDataKey'] }),
    updateMetaDataKey: b.mutation<KeyItem, KeyUpdateRequest>({ query: ({ id, ...body }) => ({ url: `/metadatakeys/${id}`, method: 'PUT', body }), invalidatesTags: ['MetaDataKey'] }),
    deleteMetaDataKey: b.mutation<void, Guid>({ query: (id) => ({ url: `/metadatakeys/${id}`, method: 'DELETE' }), invalidatesTags: ['MetaDataKey'] }),
    restoreMetaDataKey: b.mutation<Restored, Guid>({ query: (id) => ({ url: `/metadatakeys/${id}/restore`, method: 'PATCH' }), invalidatesTags: ['MetaDataKey'] }),

    getUserMetaData: b.query<Paginate<UserMetaDataItem>, PageArgs & { userId: Guid }>({
      query: ({ userId, ...args }) => listQuery(`/usermetadatas/user/${userId}`, args),
      providesTags: ['UserMetaData']
    }),
    createUserMetaData: b.mutation<UserMetaDataItem, CreateUserMetaDataRequest>({ query: (body) => ({ url: '/usermetadatas', method: 'POST', body }), invalidatesTags: ['UserMetaData'] }),
    deleteUserMetaData: b.mutation<void, Guid>({ query: (id) => ({ url: `/usermetadatas/${id}`, method: 'DELETE' }), invalidatesTags: ['UserMetaData'] }),

    getUserSettings: b.query<Paginate<UserSettingItem>, PageArgs>({ query: (args) => listQuery('/usersettings', args), providesTags: ['UserSetting'] }),
    getMySettings: b.query<Paginate<UserSettingItem>, PageArgs>({ query: (args) => listQuery('/usersettings/by-user', args), providesTags: ['UserSetting'] }),
    createUserSetting: b.mutation<UserSettingItem, CreateUserSettingRequest>({ query: (body) => ({ url: '/usersettings', method: 'POST', body }), invalidatesTags: ['UserSetting'] }),
    deleteUserSetting: b.mutation<void, Guid>({ query: (id) => ({ url: `/usersettings/${id}`, method: 'DELETE' }), invalidatesTags: ['UserSetting'] })
  })
})

export const {
  useGetMetaDataKeysQuery,
  useGetMetaDataKeyLookupQuery,
  useCreateMetaDataKeyMutation,
  useUpdateMetaDataKeyMutation,
  useDeleteMetaDataKeyMutation,
  useRestoreMetaDataKeyMutation,
  useGetUserMetaDataQuery,
  useCreateUserMetaDataMutation,
  useDeleteUserMetaDataMutation,
  useGetUserSettingsQuery,
  useGetMySettingsQuery,
  useCreateUserSettingMutation,
  useDeleteUserSettingMutation
} = metadataApi
