import { useEffect, useState, type FormEvent } from 'react'
import { Button, Input, Modal, Select, Switch, Textarea } from 'gold-ui-kit'
import { useT } from '../i18n'
import { PasswordField } from './PasswordField'

export type FieldType = 'text' | 'email' | 'password' | 'textarea' | 'select' | 'switch' | 'datetime' | 'number'

export interface Field {
  name: string
  label: string
  type?: FieldType
  required?: boolean
  options?: { label: string; value: string | number }[]
  placeholder?: string
  hint?: string
}

export type FormValues = Record<string, string | boolean>

interface Props {
  title: string
  open: boolean
  fields: Field[]
  initial?: FormValues
  submitLabel?: string
  busy?: boolean
  error?: string | null
  onClose(): void
  onSubmit(values: FormValues): void
}

/** A form in a gold-ui-kit Modal, described by its fields (used by every create / edit screen). */
export function FormModal({ title, open, fields, initial, submitLabel, busy, error, onClose, onSubmit }: Props) {
  const t = useT()
  const [values, setValues] = useState<FormValues>({})
  useEffect(() => {
    if (open) setValues(initial ?? {})
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }))
  const missing = fields.some((f) => f.required && f.type !== 'switch' && !String(values[f.name] ?? '').trim())
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!missing && !busy) onSubmit(values)
  }
  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={title}
      width={520}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="text" color="default" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button color="primary" loading={busy} disabled={missing} onClick={submit}>
            {submitLabel ?? t('common.save')}
          </Button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {fields.map((f) => {
          const value = values[f.name]
          const label = (
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {f.label}
              {f.required && <span className="text-red-500"> *</span>}
            </span>
          )
          let control
          switch (f.type) {
            case 'password':
              control = <PasswordField value={String(value ?? '')} onChange={(e) => set(f.name, e.target.value)} autoComplete="new-password" />
              break
            case 'textarea':
              control = <Textarea value={String(value ?? '')} onChange={(e) => set(f.name, e.target.value)} rows={3} placeholder={f.placeholder} />
              break
            case 'select':
              control = (
                <Select
                  options={f.options ?? []}
                  value={String(value ?? '')}
                  placeholder={f.placeholder ?? t('common.choose')}
                  searchable
                  onChange={(e) => set(f.name, String(e.target.value))}
                />
              )
              break
            case 'switch':
              return (
                <div key={f.name}>
                  <Switch label={f.label} checked={!!value} onChange={(e) => set(f.name, e.target.checked)} />
                  {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
                </div>
              )
            default:
              control = (
                <Input
                  type={f.type === 'datetime' ? 'datetime-local' : (f.type ?? 'text')}
                  value={String(value ?? '')}
                  placeholder={f.placeholder}
                  onChange={(e) => set(f.name, String(e.target.value))}
                />
              )
          }
          return (
            <label key={f.name} className="block">
              {label}
              {control}
              {f.hint && <span className="mt-1 block text-xs text-slate-500">{f.hint}</span>}
            </label>
          )
        })}
        {error && <p className="whitespace-pre-line rounded-md bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  )
}
