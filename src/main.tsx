import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { GoldToastProvider, GoldUIProvider } from 'gold-ui-kit'
import '@fontsource-variable/inter'
import 'gold-ui-kit/dist/style.css'
import './index.css'
import { store } from './app/store'
import { App } from './App'
import { currentLanguage, useT } from './i18n'
import { setupPwa } from './lib/pwa'

document.documentElement.lang = currentLanguage()
// Installable app: service worker (production builds) and the browser's install prompt.
setupPwa()

/** gold-ui-kit in the brand colours, with its built-in texts in the app's language. */
function Ui({ children }: { children: ReactNode }) {
  const t = useT()
  return (
    <GoldUIProvider
      theme={{ colors: { primary: '#0a9a70', lightPrimary: '#d2f9e9', darkPrimary: '#36d29c' } }}
      locale={currentLanguage()}
      components={{ Select: { searchable: true, searchPlaceholder: t('common.search'), emptyMessage: t('common.noResults'), placeholder: t('common.choose') } }}
    >
      {children}
    </GoldUIProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <Ui>
        <GoldToastProvider placement="top-right" />
        <App />
      </Ui>
    </Provider>
  </StrictMode>
)
