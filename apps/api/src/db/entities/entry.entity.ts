import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Habit } from "./habit.entity";
import { User } from "./user.entity";

@Entity({ name: "entry" })
// Every entry read is scoped to a habit and then to a date or date range
// (findByHabitAndDateRange, findManyByIdsAndDate) — the composite serves both
// the equality-only and the equality-plus-range case from one index.
@Index(["habit_id", "date"])
export class Entry {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({ type: "text" })
  user_id: string;

  @Column({ type: "uuid" })
  habit_id: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToOne(() => Habit, { onDelete: "CASCADE" })
  @JoinColumn({ name: "habit_id" })
  habit: Habit;

  @Column({
    type: "date",
    name: "date",
    transformer: {
      to: (value: Date) => value.toISOString().slice(0, 10),
      from: (value: string) => new Date(`${value}T00:00:00.000Z`),
    },
  })
  date: Date;

  @Column({ type: "boolean", name: "value_boolean", nullable: true })
  value_boolean: boolean | null;

  @Column({ type: "double precision", name: "value_numeric", nullable: true })
  value_numeric: number | null;

  @Column({ type: "text", name: "note", nullable: true })
  note: string | null;

  @CreateDateColumn({
    type: "timestamptz",
    name: "created_at",
    default: () => "now()",
  })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
  updated_at: Date;
}
