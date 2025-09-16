import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserLog } from 'src/users/entities/user-log.entity';
import { User } from 'src/users/entities/user.entity';

interface LogData {
    userId?: string;
    eventType: string;
    details: string;
    ipAddress?: string;
}

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(UserLog)
        private userLogRepository: Repository<UserLog>,
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) {}

    async log(data: LogData): Promise<UserLog> {
        let user: User | null = null;
        if (data.userId) {
            user = await this.userRepository.findOneBy({ id: data.userId });
        }

        const logEntry = this.userLogRepository.create({
            user: user,
            eventType: data.eventType,
            details: data.details,
            ipAddress: data.ipAddress,
        });

        return this.userLogRepository.save(logEntry);
    }

    async findAll(): Promise<UserLog[]> {
        return this.userLogRepository.find({ 
            relations: ['user'],
            order: { createdAt: 'DESC' },
            take: 200, // Limit to recent logs for performance
        });
    }
}
