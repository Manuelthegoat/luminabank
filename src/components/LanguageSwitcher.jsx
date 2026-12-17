import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const choices = [
  { code: 'en', flag: '🇺🇸', label: 'languages.english' },
  { code: 'es', flag: '🇪🇸', label: 'languages.spanish' },
  { code: 'fr', flag: '🇫🇷', label: 'languages.french' },
]

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const current = choices.find((choice) => choice.code === i18n.resolvedLanguage) || choices[0]

  useEffect(() => {
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  async function chooseLanguage(code) {
    await i18n.changeLanguage(code)
    try { localStorage.setItem('lumina-language', code) } catch { /* Language still changes for this session. */ }
    setOpen(false)
  }

  return (
    <div className="language-switcher" ref={rootRef}>
      {open && <div className="language-switcher__menu" role="menu" aria-label={t('languages.label')}>
        {choices.map((choice) => (
          <button key={choice.code} type="button" role="menuitemradio" aria-checked={current.code === choice.code} onClick={() => chooseLanguage(choice.code)}>
            <span aria-hidden="true">{choice.flag}</span><span>{t(choice.label)}</span>
            {current.code === choice.code && <span className="language-switcher__check" aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>}
      <button className="language-switcher__trigger" type="button" aria-label={`${t('languages.label')}: ${t(current.label)}`} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="language-switcher__flag" aria-hidden="true">{current.flag}</span>
        <span>{current.code.toUpperCase()}</span>
        <svg className={open ? 'is-open' : ''} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  )
}
