import { Select } from 'gold-ui-kit'
import { useGetUserLookupQuery } from '../api/endpoints/users'
import { useCan } from '../app/hooks'
import { ROLES } from '../app/nav'
import { useT } from '../i18n'

/** A user from GET /users/lookup (only offered to those who may list users; others type nothing). */
export function UserPicker({ value, onChange, allowEmpty }: { value: string; onChange(id: string): void; allowEmpty?: boolean }) {
  const t = useT()
  const canList = useCan({ roles: ROLES.SASM, permission: 'Users.List' })
  const users = useGetUserLookupQuery(undefined, { skip: !canList })
  const options = (users.data ?? []).map((u) => ({ value: u.id, label: `${u.fullName} · ${u.email}` }))
  return (
    <Select
      options={allowEmpty ? [{ value: '', label: t('common.allUsers') }, ...options] : options}
      value={value}
      searchable
      placeholder={t('common.chooseUser')}
      onChange={(e) => onChange(e.target.value)}
      disabled={!canList}
    />
  )
}
