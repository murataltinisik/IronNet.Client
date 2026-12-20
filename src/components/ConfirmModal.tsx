import { Button, Modal } from 'gold-ui-kit'
import { useT } from '../i18n'

/** "Are you sure?" before a delete or another action that is hard to undo. */
export function ConfirmModal({ open, title, message, busy, danger = true, onClose, onConfirm }: { open: boolean; title: string; message: string; busy?: boolean; danger?: boolean; onClose(): void; onConfirm(): void }) {
  const t = useT()
  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={title}
      width={440}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="text" color="default" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button color={danger ? 'danger' : 'primary'} loading={busy} onClick={onConfirm}>
            {t('common.confirm')}
          </Button>
        </div>
      }
    >
      <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
    </Modal>
  )
}
