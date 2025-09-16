import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddOtpAttempts1718893946210 implements MigrationInterface {
    name = 'AddOtpAttempts1718893946210'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumns('users', [
            new TableColumn({
                name: 'otp_secret',
                type: 'varchar',
                isNullable: true,
            }),
            new TableColumn({
                name: 'otp_enabled',
                type: 'boolean',
                default: false,
                isNullable: false,
            }),
             new TableColumn({
                name: 'otp_attempts',
                type: 'int',
                default: 0,
                isNullable: false,
            }),
            new TableColumn({
                name: 'otp_lockout_until',
                type: 'timestamp',
                isNullable: true,
            }),
        ]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumns('users', [
            'otp_lockout_until',
            'otp_attempts',
            'otp_enabled',
            'otp_secret'
        ]);
    }

}
