import { AmbientSoundWidget } from './ambient-sound-widget'
import { BacklogPickerWidget } from './backlog-picker-widget'
import { ClockWidget } from './clock-widget'
import { HabitsTodayWidget } from './habits-today-widget'
import { MoodWidget } from './mood-widget'
import { NotesWidget } from './notes-widget'
import { NowConsumingWidget } from './now-consuming-widget'
import { PomodoroWidget } from './pomodoro-widget'
import { ThemeWidget } from './theme-widget'

type ZenWidget = {
  id: string
  Component: React.ComponentType
  /** Static class: Tailwind can't see names built at runtime. */
  mobileOrder: string
}

// Array order is the desktop grid, row by row (clock in the center).
export const zenWidgets: ZenWidget[] = [
  {
    id: 'now-consuming',
    Component: NowConsumingWidget,
    mobileOrder: 'max-md:order-5',
  },
  { id: 'pomodoro', Component: PomodoroWidget, mobileOrder: 'max-md:order-4' },
  { id: 'theme', Component: ThemeWidget, mobileOrder: 'max-md:order-9' },
  { id: 'habits', Component: HabitsTodayWidget, mobileOrder: 'max-md:order-2' },
  { id: 'clock', Component: ClockWidget, mobileOrder: 'max-md:order-1' },
  {
    id: 'backlog-picker',
    Component: BacklogPickerWidget,
    mobileOrder: 'max-md:order-6',
  },
  { id: 'mood', Component: MoodWidget, mobileOrder: 'max-md:order-3' },
  { id: 'notes', Component: NotesWidget, mobileOrder: 'max-md:order-7' },
  { id: 'sound', Component: AmbientSoundWidget, mobileOrder: 'max-md:order-8' },
]
