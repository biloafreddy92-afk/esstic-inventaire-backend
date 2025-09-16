import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationsService {
    private readonly logger = new Logger(NotificationsService.name);

    constructor(private configService: ConfigService) {}

    // In a real application, this would use a mailer service like Nodemailer.
    // For this example, we will just log the emails to the console.

    async sendPasswordResetEmail(email: string, token: string): Promise<void> {
        const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}`;
        
        this.logger.log(`--- Sending Password Reset Email ---`);
        this.logger.log(`To: ${email}`);
        this.logger.log(`Subject: Your Password Reset Request`);
        this.logger.log(`Body: Please use the following link to reset your password: ${resetUrl}`);
        this.logger.log(`---------------------------------`);

        // Pretend it was sent successfully
        return Promise.resolve();
    }
    
    async sendWelcomeEmail(email: string, username: string): Promise<void> {
        const loginUrl = `${this.configService.get('FRONTEND_URL')}/login`;

        this.logger.log(`--- Sending Welcome Email ---`);
        this.logger.log(`To: ${email}`);
        this.logger.log(`Subject: Welcome to ESSTIC Inventaire!`);
        this.logger.log(`Body: Hello ${username || 'user'}, your account has been created. You can log in here: ${loginUrl}`);
        this.logger.log(`-----------------------------`);

        return Promise.resolve();
    }
}
