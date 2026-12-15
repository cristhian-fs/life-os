import { WidgetShell } from '#/features/zen/components/widget-shell'
import {
  AMBIENT_SOUNDS,
  playAmbientSound,
} from '#/features/zen/lib/ambient-sound'
import type { AmbientSound } from '#/features/zen/lib/ambient-sound'
import { useLocalStorage } from '#/hooks/use-local-storage'
import { PauseIcon, PlayIcon, SpeakerHighIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Slider } from '@/components/ui/slider'

export function AmbientSoundWidget() {
  const { t } = useTranslation()
  const [sound, setSound] = useLocalStorage<AmbientSound>('zen:sound', 'waves')
  const [volume, setVolume] = useLocalStorage('zen:volume', 50)
  const [playing, setPlaying] = useState(false)
  const player = useRef<ReturnType<typeof playAmbientSound>>(undefined)

  useEffect(() => {
    if (!playing) return
    const current = playAmbientSound(sound)
    player.current = current
    return () => {
      player.current = undefined
      current.stop()
    }
  }, [playing, sound])

  // Declared after the effect above, so a new player gets its volume here too.
  useEffect(() => {
    player.current?.setVolume(volume)
  }, [volume, playing, sound])

  return (
    <WidgetShell label={t('zen.sound.label')} className="justify-between">
      <NativeSelect
        aria-label={t('zen.sound.label')}
        className="w-4/5"
        value={sound}
        onChange={(e) => setSound(e.target.value as AmbientSound)}
      >
        {AMBIENT_SOUNDS.map((id) => (
          <NativeSelectOption key={id} value={id}>
            {t(`zen.sound.${id}`)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <div className="flex w-full flex-col items-center gap-3">
        <div className="flex w-full items-center gap-3">
          <SpeakerHighIcon className="size-4 shrink-0" aria-hidden />
          <Slider
            aria-label={t('zen.sound.volume')}
            value={[volume]}
            onValueChange={(value) =>
              setVolume(Array.isArray(value) ? value[0] : value)
            }
          />
        </div>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={playing ? t('zen.sound.pause') : t('zen.sound.play')}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <PauseIcon className="size-5" />
          ) : (
            <PlayIcon className="size-5" />
          )}
        </Button>
      </div>
    </WidgetShell>
  )
}
