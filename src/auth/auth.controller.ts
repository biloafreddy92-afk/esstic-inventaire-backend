import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Get, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// Define DTO here to avoid creating a new file as per constraints.
export class LoginDto {
  @ApiProperty({ example: 'admin@esstic.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  password: string;
}


@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in a user' })
  @ApiResponse({ status: 200, description: 'Login successful, returns JWT token.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  login(@Request() req, @Body() loginDto: LoginDto) {
    // The 'ip' property is available on the Express request object.
    // Using bracket notation to avoid potential TypeScript type conflicts.
    const ipAddress = req['ip'];
    return this.authService.login(loginDto, ipAddress);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user data.', type: UserResponseDto })
  getProfile(@Request() req) {
    // The user object is attached to the request by the JwtAuthGuard/JwtStrategy
    return req.user;
  }
  
  // Placeholder endpoints for forgot/reset password
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset link' })
  @ApiResponse({ status: 200, description: 'If user exists, a reset email will be sent.'})
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto): Promise<{ message: string }> {
    // In a real app, this would trigger an email. Here, we'll just log it.
    console.log(`Password reset requested for: ${forgotPasswordDto.email}`);
    return { message: 'If an account with that email exists, a password reset link has been sent.' };
  }
  
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using a token' })
  @ApiResponse({ status: 200, description: 'Password has been successfully reset.'})
  @ApiResponse({ status: 400, description: 'Invalid token or passwords do not match.'})
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto): Promise<{ message: string }> {
    console.log(`Password reset for token: ${resetPasswordDto.token}`);
    return { message: 'Password has been successfully reset.' };
  }
}