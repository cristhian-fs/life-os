import { Dialog } from '@base-ui/react/dialog'
import { ArrowsOutSimpleIcon, XIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Suspense,
  startTransition,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

// Springs so a quick Escape reverses from wherever the panel is.
const OPEN = { type: 'spring', duration: 0.45, bounce: 0.1 } as const
const CLOSE = { type: 'spring', duration: 0.35, bounce: 0 } as const
// Inline, not a class: Motion corrects it for the scale while morphing.
const RADIUS = { borderRadius: 16 }

// Roughly when the opening spring looks settled.
const CONTENT_DELAY_MS = 300

type WidgetPanel = {
  title: string
  content: React.ReactNode
  /** Only for widgets that also open the panel from their own content. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function WidgetShell({
  label,
  panel,
  className,
  children,
}: {
  label: string
  /** Full view the card expands into, in place. */
  panel?: WidgetPanel
  className?: string
  children: React.ReactNode
}) {
  const { t } = useTranslation()
  const layoutId = useId()
  const actionsRef = useRef<Dialog.Root.Actions>(null)
  const [ownOpen, setOwnOpen] = useState(false)
  const open = panel?.open ?? ownOpen
  const setOpen = panel?.onOpenChange ?? setOwnOpen
  // Keeps the card above its neighbors until it has fully shrunk back.
  const [raised, setRaised] = useState(false)
  if (open && !raised) setRaised(true)

  return (
    <Dialog.Root
      open={open}
      actionsRef={actionsRef}
      onOpenChange={(next, details) => {
        // Motion owns the exit: Base UI can't see a layout animation running.
        if (!next) details.preventUnmountOnClose()
        setOpen(next)
      }}
    >
      <motion.section
        layoutId={panel && layoutId}
        transition={CLOSE}
        style={RADIUS}
        aria-label={label}
        className={cn(
          'group/widget relative flex size-full min-w-0 flex-col items-center justify-center overflow-hidden border bg-card/90 p-4 text-card-foreground backdrop-blur-sm',
          raised && 'z-10',
          className,
        )}
      >
        {children}
        {panel && (
          <Dialog.Trigger
            aria-label={t('zen.expand', { page: panel.title })}
            className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground opacity-50 transition-[opacity,transform] duration-150 ease-out outline-none group-hover/widget:opacity-100 after:absolute after:-inset-2 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <ArrowsOutSimpleIcon className="size-3.5" />
          </Dialog.Trigger>
        )}
      </motion.section>

      <AnimatePresence
        onExitComplete={() => {
          actionsRef.current?.unmount()
          setRaised(false)
        }}
      >
        {panel && open && (
          <Dialog.Portal keepMounted>
            <Dialog.Backdrop
              render={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                />
              }
              className="fixed inset-0 z-40 bg-background/70"
            />
            <motion.div
              layoutRoot
              className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-6"
            >
              <Dialog.Popup
                render={
                  <motion.div
                    layoutId={layoutId}
                    transition={OPEN}
                    style={RADIUS}
                  />
                }
                className="pointer-events-auto flex h-full max-h-[56rem] w-full max-w-5xl flex-col overflow-hidden border bg-background text-foreground outline-none"
              >
                {/* `layout="position"` keeps the content from stretching with
                    the box; the fade hides the swap. */}
                <motion.div
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{
                    ...OPEN,
                    opacity: { duration: 0.2, delay: 0.1 },
                  }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <header className="flex shrink-0 items-center justify-between border-b py-2 pr-2 pl-6">
                    <Dialog.Title className="text-sm font-medium">
                      {panel.title}
                    </Dialog.Title>
                    <Dialog.Close
                      aria-label={t('zen.close')}
                      render={<Button variant="ghost" size="icon-lg" />}
                    >
                      <XIcon />
                    </Dialog.Close>
                  </header>
                  <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
                    <PanelContent>{panel.content}</PanelContent>
                  </div>
                </motion.div>
              </Dialog.Popup>
            </motion.div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

/**
 * Mounts the page once the card has finished growing. The habits page alone
 * renders hundreds of heatmap cells, which would freeze the morph.
 */
function PanelContent({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(
      () => startTransition(() => setReady(true)),
      CONTENT_DELAY_MS,
    )
    return () => clearTimeout(timer)
  }, [])

  const skeleton = (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64" />
    </div>
  )

  return ready ? (
    <Suspense fallback={skeleton}>
      <div className="motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in">
        {children}
      </div>
    </Suspense>
  ) : (
    skeleton
  )
}

/** Quiet one-liner for a widget's empty and error states. */
export function WidgetMessage({ children }: { children: React.ReactNode }) {
  return <p className="text-center text-sm text-muted-foreground">{children}</p>
}
