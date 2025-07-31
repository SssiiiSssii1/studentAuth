import { MigrationInterface, QueryRunner } from "typeorm";

export class MergeAdminInstructorToManagement1710000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if management table exists
        const hasManagementTable = await queryRunner.hasTable("management");

        if (!hasManagementTable) {
            // Create role enum type
            await queryRunner.query(`
                CREATE TYPE "management_role_enum" AS ENUM ('admin', 'instructor', 'student', 'moderator')
            `);

            // Create management table if it doesn't exist
            await queryRunner.query(`
                CREATE TABLE "management" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                    "name" character varying(255) NOT NULL,
                    "email" character varying(255) NOT NULL,
                    "password" character varying NOT NULL,
                    "bio" text,
                    "instagram_url" character varying(255),
                    "facebook_url" character varying(255),
                    "twitter_url" character varying(255),
                    "dribbble_url" character varying(255),
                    "artstation_url" character varying(255),
                    "isActive" boolean NOT NULL DEFAULT false,
                    "reset_pass_token" text,
                    "reset_pass_expires" TIMESTAMP WITH TIME ZONE,
                    "accept_invite_token" text,
                    "accept_invite_expires" TIMESTAMP WITH TIME ZONE,
                    "role" management_role_enum NOT NULL,
                    CONSTRAINT "PK_management" PRIMARY KEY ("id"),
                    CONSTRAINT "UQ_management_email" UNIQUE ("email")
                )
            `);
        }

        // Check if admin table exists before migrating
        const hasAdminTable = await queryRunner.hasTable("admin");
        if (hasAdminTable) {
            // Migrate data from admin table
            await queryRunner.query(`
                INSERT INTO "management" (
                    id, created_at, updated_at, name, email, password,
                    reset_pass_token, reset_pass_expires, role, "isActive"
                )
                SELECT 
                    id, created_at, updated_at, "fullName", email, password,
                    reset_pass_token, reset_pass_expires, 
                    CAST(CAST(role AS text) AS management_role_enum), true
                FROM "admin"
                ON CONFLICT (email) DO NOTHING
            `);
        }

        // Check if instructors table exists before migrating
        const hasInstructorsTable = await queryRunner.hasTable("instructors");
        if (hasInstructorsTable) {
            // Migrate data from instructors table
            await queryRunner.query(`
                INSERT INTO "management" (
                    id, created_at, updated_at, name, email, password,
                    bio, instagram_url, facebook_url, twitter_url,
                    dribbble_url, artstation_url,
                    reset_pass_token, reset_pass_expires, role, "isActive"
                )
                SELECT 
                    id, created_at, updated_at, name, email, password,
                    bio, instagram_url, facebook_url, twitter_url,
                    dribbble_url, artstation_url,
                    reset_pass_token, reset_pass_expires, 
                    CAST(CAST(role AS text) AS management_role_enum), "isActive"
                FROM "instructors"
                ON CONFLICT (email) DO NOTHING
            `);
        }

        // Check if refresh_token table exists and managerId column doesn't exist
        const hasRefreshTokenTable = await queryRunner.hasTable("refresh_token");
        if (hasRefreshTokenTable) {
            const hasManagerIdColumn = await queryRunner.hasColumn("refresh_token", "managerId");
            if (!hasManagerIdColumn) {
                // Add managerId column to refresh_token table
                await queryRunner.query(`
                    ALTER TABLE "refresh_token"
                    ADD COLUMN "managerId" uuid,
                    ADD CONSTRAINT "FK_refresh_token_manager"
                    FOREIGN KEY ("managerId")
                    REFERENCES "management"("id")
                    ON DELETE CASCADE
                `);

                // Migrate refresh tokens from admin if adminId exists
                const hasAdminIdColumn = await queryRunner.hasColumn("refresh_token", "adminId");
                if (hasAdminIdColumn) {
                    await queryRunner.query(`
                        UPDATE "refresh_token"
                        SET "managerId" = "adminId"
                        WHERE "adminId" IS NOT NULL
                    `);
                }

                // Migrate refresh tokens from instructor if instructorId exists
                const hasInstructorIdColumn = await queryRunner.hasColumn("refresh_token", "instructorId");
                if (hasInstructorIdColumn) {
                    await queryRunner.query(`
                        UPDATE "refresh_token"
                        SET "managerId" = "instructorId"
                        WHERE "instructorId" IS NOT NULL
                    `);
                }

                // Drop old columns from refresh_token
                if (hasAdminIdColumn) {
                    await queryRunner.query(`
                        ALTER TABLE "refresh_token"
                        DROP COLUMN IF EXISTS "adminId"
                    `);
                }
                if (hasInstructorIdColumn) {
                    await queryRunner.query(`
                        ALTER TABLE "refresh_token"
                        DROP COLUMN IF EXISTS "instructorId"
                    `);
                }
            }
        }

        // Drop old tables if they exist
        if (hasAdminTable) {
            await queryRunner.query(`DROP TABLE IF EXISTS "admin" CASCADE`);
        }
        if (hasInstructorsTable) {
            await queryRunner.query(`DROP TABLE IF EXISTS "instructors" CASCADE`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // This is a complex migration to revert
        // It's recommended to restore from backup if rollback is needed
        throw new Error('Rollback not supported for this migration');
    }
}