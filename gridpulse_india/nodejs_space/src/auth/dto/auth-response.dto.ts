import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() email: string;
  @ApiProperty() name: string;
  @ApiProperty() role: string;
  @ApiProperty({ nullable: true }) regionCode: string | null;
  @ApiProperty({ nullable: true }) isActive?: boolean;
  @ApiProperty() createdAt: string;
}

export class AuthResponseDto {
  @ApiProperty() token: string;
  @ApiProperty() refreshToken: string;
  @ApiProperty({ type: () => UserResponseDto }) user: UserResponseDto;
}

export class TokenResponseDto {
  @ApiProperty() token: string;
  @ApiProperty() refreshToken: string;
}

export class LogoutResponseDto {
  @ApiProperty() success: boolean;
}

export class MeResponseDto {
  @ApiProperty({ type: () => UserResponseDto }) user: UserResponseDto;
}
