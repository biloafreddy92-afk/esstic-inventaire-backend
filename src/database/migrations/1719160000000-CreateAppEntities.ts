import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAppEntities1719160000000 implements MigrationInterface {
    name = 'CreateAppEntities1719160000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Categories Table
        await queryRunner.query(`
            CREATE TABLE "categories" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_8b0be371d28245da6e4f4b6187b" UNIQUE ("name"),
                CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id")
            )
        `);

        // Suppliers Table
        await queryRunner.query(`
            CREATE TABLE "suppliers" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "contact_person" character varying,
                "email" character varying,
                "phone" character varying,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_1 suppliers_name" UNIQUE ("name"),
                CONSTRAINT "PK_1 suppliers_id" PRIMARY KEY ("id")
            )
        `);

        // Products Table
        await queryRunner.query(`
            CREATE TABLE "products" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "sku" character varying NOT NULL,
                "description" text,
                "quantity" integer NOT NULL DEFAULT '0',
                "low_stock_threshold" integer NOT NULL DEFAULT '5',
                "purchase_price" numeric(10, 2) NOT NULL DEFAULT '0',
                "characteristics" jsonb NOT NULL DEFAULT '[]',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "category_id" uuid,
                "supplier_id" uuid,
                CONSTRAINT "UQ_products_sku" UNIQUE ("sku"),
                CONSTRAINT "PK_products_id" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`CREATE INDEX "IDX_products_name" ON "products" ("name")`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_products_category" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_products_supplier" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        
        // Services Table
        await queryRunner.query(`
            CREATE TABLE "services" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_services_name" UNIQUE ("name"),
                CONSTRAINT "PK_services_id" PRIMARY KEY ("id")
            )
        `);

        // Service Stocks Table (join table for product assignments)
        await queryRunner.query(`
            CREATE TABLE "service_stocks" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "quantity" integer NOT NULL,
                "product_id" uuid NOT NULL,
                "service_id" uuid NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_service_stocks_product_service" UNIQUE ("product_id", "service_id"),
                CONSTRAINT "PK_service_stocks_id" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`ALTER TABLE "service_stocks" ADD CONSTRAINT "FK_service_stocks_product" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_stocks" ADD CONSTRAINT "FK_service_stocks_service" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);

        // Stock Movements Table
        await queryRunner.query(`
            CREATE TABLE "stock_movements" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "type" character varying NOT NULL,
                "quantity" integer NOT NULL,
                "reason" character varying,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "product_id" uuid NOT NULL,
                "user_id" uuid,
                "service_id" uuid,
                CONSTRAINT "PK_stock_movements_id" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`ALTER TABLE "stock_movements" ADD CONSTRAINT "FK_stock_movements_product" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "stock_movements" ADD CONSTRAINT "FK_stock_movements_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "stock_movements" ADD CONSTRAINT "FK_stock_movements_service" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "stock_movements" DROP CONSTRAINT "FK_stock_movements_service"`);
        await queryRunner.query(`ALTER TABLE "stock_movements" DROP CONSTRAINT "FK_stock_movements_user"`);
        await queryRunner.query(`ALTER TABLE "stock_movements" DROP CONSTRAINT "FK_stock_movements_product"`);
        await queryRunner.query(`DROP TABLE "stock_movements"`);

        await queryRunner.query(`ALTER TABLE "service_stocks" DROP CONSTRAINT "FK_service_stocks_service"`);
        await queryRunner.query(`ALTER TABLE "service_stocks" DROP CONSTRAINT "FK_service_stocks_product"`);
        await queryRunner.query(`DROP TABLE "service_stocks"`);

        await queryRunner.query(`DROP TABLE "services"`);

        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_products_supplier"`);
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_products_category"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_products_name"`);
        await queryRunner.query(`DROP TABLE "products"`);

        await queryRunner.query(`DROP TABLE "suppliers"`);
        await queryRunner.query(`DROP TABLE "categories"`);
    }
}
