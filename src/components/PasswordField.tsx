import type { ComponentProps } from 'react'
import { Password } from 'gold-ui-kit'
import { useT } from '../i18n'

/** gold-ui-kit's Password with the show / hide toggle in the app's language (it is English otherwise). */
export function PasswordField(props: ComponentProps<typeof Password>) {
  const t = useT()
  return <Password visibilityLabels={{ show: t('common.show'), hide: t('common.hide') }} {...props} />
}
