import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private prisma;
    private jwt;
    private readonly logger;
    constructor(prisma: PrismaService, jwt: JwtService);
    private formatUser;
    private generateAccessToken;
    private generateRefreshToken;
    signup(dto: SignupDto): Promise<{
        token: string;
        refreshToken: string;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
            regionCode: any;
            isActive: any;
            createdAt: any;
        };
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        refreshToken: string;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
            regionCode: any;
            isActive: any;
            createdAt: any;
        };
    }>;
    refresh(rawRefreshToken: string): Promise<{
        token: string;
        refreshToken: string;
    }>;
    logout(rawRefreshToken: string): Promise<{
        success: boolean;
    }>;
    getMe(userId: string): Promise<{
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
            regionCode: any;
            isActive: any;
            createdAt: any;
        };
    }>;
}
