import { useTheme } from '#/components/theme-provider'
import type { Theme } from '#/components/theme-provider'
import { WidgetShell } from '#/features/zen/components/widget-shell'
import { LaptopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export function ThemeWidget() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()

  const options = [
    { value: 'light', label: t('zen.theme.light'), Icon: SunIcon },
    { value: 'dark', label: t('zen.theme.dark'), Icon: MoonIcon },
    { value: 'system', label: t('zen.theme.system'), Icon: LaptopIcon },
  ]

  return (
    <WidgetShell label={t('zen.theme.label')}>
      <ToggleGroup
        variant="outline"
        aria-label={t('zen.theme.label')}
        value={[theme]}
        // Empty when the active item is pressed again: keep the current theme.
        onValueChange={(value) => {
          if (value.length > 0) setTheme(value[0] as Theme)
        }}
      >
        {options.map(({ value, label, Icon }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            aria-label={label}
            className="size-9"
          >
            <Icon className="size-5" />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </WidgetShell>
  )
}
