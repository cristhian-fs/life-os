import { WidgetShell } from '#/features/zen/components/widget-shell'
import { useLocalStorage } from '#/hooks/use-local-storage'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

// ponytail: notes live in this browser only, shared by whoever logs in here.
// Move them to the API if they need to follow the account.
export function NotesWidget() {
  const { t } = useTranslation()
  const [notes, setNotes] = useLocalStorage('zen:notes', '')
  const [showSaved, setShowSaved] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Every keystroke is stored right away; only the "saved" hint is debounced.
  const onChange = (value: string) => {
    setNotes(value)
    setShowSaved(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setShowSaved(true)
      timer.current = setTimeout(() => setShowSaved(false), 1500)
    }, 400)
  }

  return (
    <WidgetShell label={t('zen.notes.label')}>
      <Textarea
        value={notes}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t('zen.notes.label')}
        placeholder={t('zen.notes.placeholder')}
        className="field-sizing-fixed size-full border-transparent bg-muted p-3 md:text-sm dark:bg-muted"
      />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute right-6 bottom-5 text-xs text-muted-foreground transition-opacity',
          showSaved ? 'opacity-100' : 'opacity-0',
        )}
      >
        {t('zen.notes.saved')}
      </span>
    </WidgetShell>
  )
}
