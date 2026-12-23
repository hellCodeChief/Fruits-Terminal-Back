import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1791710000000 implements MigrationInterface {
    name = 'Migration1791710000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "basketItems" ALTER COLUMN "productVariantId" DROP NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE "basketItems"
            ADD COLUMN IF NOT EXISTS "product" character varying(255)
        `);

        await queryRunner.query(`
            ALTER TABLE "basketItems"
            ADD COLUMN IF NOT EXISTS "unitPrice" bigint
        `);

        const invoiceProduct = await queryRunner.query(`
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'invoiceDetails'
              AND column_name = 'product'
        `);

        if (invoiceProduct.length) {
            await queryRunner.query(`
                INSERT INTO basket (
                    id, "userId", status, "subtotalAmount", "totalDiscount", "totalTax",
                    "finalAmount", "createdAt", "updatedAt"
                )
                SELECT
                    i.id, i."userId", 'requested', i."subtotalAmount", i."totalDiscount",
                    i."totalTax", i."finalAmount", i."createdAt", i."updatedAt"
                FROM invoices i
                WHERE i.status = 'requested'
                  AND NOT EXISTS (SELECT 1 FROM basket b WHERE b.id = i.id)
            `);

            await queryRunner.query(`
                INSERT INTO "basketItems" (
                    id, "basketId", "productVariantId", quantity, "rowTotal", snapshot, product, "unitPrice"
                )
                SELECT
                    d.id,
                    d."invoiceId",
                    NULL,
                    d.quantity,
                    CASE WHEN d."unitPrice" > 0 THEN d.quantity * d."unitPrice" ELSE 0 END,
                    '{}'::json,
                    d.product,
                    CASE WHEN d."unitPrice" > 0 THEN d."unitPrice" ELSE NULL END
                FROM "invoiceDetails" d
                JOIN invoices i ON i.id = d."invoiceId"
                WHERE i.status = 'requested'
                  AND NOT EXISTS (SELECT 1 FROM "basketItems" bi WHERE bi.id = d.id)
            `);

            await queryRunner.query(`
                DELETE FROM "invoiceDetails"
                WHERE "invoiceId" IN (SELECT id FROM invoices WHERE status = 'requested')
            `);
            await queryRunner.query(`
                DELETE FROM invoices WHERE status = 'requested'
            `);

            await queryRunner.query(`
                ALTER TABLE "invoiceDetails" DROP COLUMN IF EXISTS "unitPrice"
            `);
            await queryRunner.query(`
                ALTER TABLE "invoiceDetails" DROP COLUMN IF EXISTS "product"
            `);
            await queryRunner.query(`
                ALTER TABLE "invoiceDetails" ALTER COLUMN "productVariantId" SET NOT NULL
            `);
            await queryRunner.query(`
                ALTER TABLE "invoices" ALTER COLUMN "basketId" SET NOT NULL
            `);
        }

        const requestedLabel = await queryRunner.query(`
            SELECT 1
            FROM pg_enum e
            JOIN pg_type t ON t.oid = e.enumtypid
            WHERE t.typname = 'invoices_status_enum' AND e.enumlabel = 'requested'
        `);
        if (requestedLabel.length) {
            await queryRunner.query(`ALTER TABLE "invoices" ALTER COLUMN status DROP DEFAULT`);
            await queryRunner.query(`ALTER TYPE "invoices_status_enum" RENAME TO "invoices_status_enum_old"`);
            await queryRunner.query(`
                CREATE TYPE "invoices_status_enum" AS ENUM ('pending', 'paid', 'cancelled')
            `);
            await queryRunner.query(`
                ALTER TABLE "invoices"
                ALTER COLUMN status TYPE "invoices_status_enum"
                USING status::text::"invoices_status_enum"
            `);
            await queryRunner.query(`DROP TYPE "invoices_status_enum_old"`);
            await queryRunner.query(`
                ALTER TABLE "invoices" ALTER COLUMN status SET DEFAULT 'pending'
            `);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "basketItems" DROP COLUMN IF EXISTS "unitPrice"
        `);
        await queryRunner.query(`
            ALTER TABLE "basketItems" DROP COLUMN IF EXISTS "product"
        `);
    }
}
