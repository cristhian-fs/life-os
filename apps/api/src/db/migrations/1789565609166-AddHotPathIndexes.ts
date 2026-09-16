import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddHotPathIndexes1789565609166 implements MigrationInterface {
    name = 'AddHotPathIndexes1789565609166'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "IDX_60328bf27019ff5498c4b97742" ON "account"  ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_3d2f174ef04fb312fdebd0ddc5" ON "session"  ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_c4f8df95aa32fa50c2b150772f" ON "habit"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_13290f54efdc9f5564c58847d7" ON "entry"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_325b70c3ab316c9025653b6654" ON "entry"  ("habit_id", "date") `);
        await queryRunner.query(`CREATE INDEX "IDX_39218ef4163c1007fca9ff7900" ON "work"  ("user_id", "status", "created_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_4eeefc2ec48579066207ffe544" ON "work"  ("user_id", "status", "completed_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_a6b6f41d215dc831f27689a58f" ON "purchase_wishlist"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_25b7ce151b83d0705ffc6a76e7" ON "purchase_wishlist"  ("work_id") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_25b7ce151b83d0705ffc6a76e7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a6b6f41d215dc831f27689a58f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_4eeefc2ec48579066207ffe544"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_39218ef4163c1007fca9ff7900"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_325b70c3ab316c9025653b6654"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_13290f54efdc9f5564c58847d7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c4f8df95aa32fa50c2b150772f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3d2f174ef04fb312fdebd0ddc5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_60328bf27019ff5498c4b97742"`);
    }

}
