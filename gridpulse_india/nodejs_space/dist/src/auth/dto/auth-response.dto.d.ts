export declare class UserResponseDto {
    id: string;
    email: string;
    name: string;
    role: string;
    regionCode: string | null;
    isActive?: boolean;
    createdAt: string;
}
export declare class AuthResponseDto {
    token: string;
    refreshToken: string;
    user: UserResponseDto;
}
export declare class TokenResponseDto {
    token: string;
    refreshToken: string;
}
export declare class LogoutResponseDto {
    success: boolean;
}
export declare class MeResponseDto {
    user: UserResponseDto;
}
