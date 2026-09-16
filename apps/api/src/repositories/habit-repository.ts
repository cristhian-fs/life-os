import type {
  Habit,
  HabitGoalPeriod,
  HabitType,
} from "@/db/entities/habit.entity";

export type CreateHabitInput = {
  user_id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  type: HabitType;
  unit?: string | null;
  goal_value?: number | null;
  goal_period: HabitGoalPeriod;
  active_weekdays?: number[] | null;
};

export interface HabitRepository {
  create(habit: CreateHabitInput): Promise<Habit>;
  findById(habitId: string): Promise<Habit | null>;
  findManyByUserId(userId: string): Promise<Habit[]>;
  save(habit: Habit): Promise<Habit>;
  delete(habitId: string): Promise<void>;
}
