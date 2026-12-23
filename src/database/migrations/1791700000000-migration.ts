import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1791700000000 implements MigrationInterface {
    name = 'Migration1791700000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // ✅ تنها کار این مهاجرت؛ مقدار تازه را مهاجرت بعدی استفاده می‌کند
        await queryRunner.query(`
            ALTER TYPE "basket_status_enum" ADD VALUE IF NOT EXISTS 'requested'
        `);
    }

    public async down(): Promise<void> {
        return;
    }
}
