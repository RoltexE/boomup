import { Controller, Post, Body, Res, UseGuards, Get, Req } from '@nestjs/common';
import { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { loginSchema } from '@boomup/shared';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any, @Res() res: Response) {
    const { email, password } = loginSchema.parse(body);
    const user = await this.authService.validateUser(email, password);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const result = await this.authService.login(user);
    
    // Fix cookie configuration for local development
    res.cookie('access_token', result.access_token, {
      httpOnly: true,
      secure: false, // Set to false for localhost
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    return res.json({ user: result.user });
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Res() res: Response) {
    res.clearCookie('access_token', {
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    });
    return res.json({ message: 'Logged out successfully' });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: Request) {
    return req.user;
  }

  // Debug endpoint to see what cookies are received
  @Get('debug-cookies')
  async debugCookies(@Req() req: Request) {
    return {
      cookies: req.cookies,
      headers: req.headers,
      cookieHeader: req.headers.cookie,
    };
  }

  // Test endpoint to manually test JWT strategy
  @Get('test-jwt')
  async testJwt(@Req() req: Request) {
    console.log('🔍 Test JWT endpoint called');
    console.log('🔍 Request cookies:', req.cookies);
    console.log('🔍 Request headers:', req.headers);
    
    // Try to manually extract the JWT token
    const token = req.cookies?.access_token || req.headers?.cookie?.split('access_token=')[1]?.split(';')[0];
    
    if (!token) {
      return { error: 'No JWT token found' };
    }
    
    console.log('🔍 Extracted token:', token.substring(0, 20) + '...');
    
    try {
      // Try to verify the token manually
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      console.log('🔍 Token decoded successfully:', decoded);
      return { success: true, decoded };
    } catch (error) {
      console.log('🔍 Token verification failed:', error.message);
      return { error: 'Token verification failed', details: error.message };
    }
  }
}
