import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // Try multiple extraction methods
        (req) => {
          console.log('🔍 JWT Strategy - Request received');
          console.log('🔍 JWT Strategy - Request method:', req?.method);
          console.log('🔍 JWT Strategy - Request URL:', req?.url);
          console.log('🔍 JWT Strategy - Cookies object:', req?.cookies);
          console.log('🔍 JWT Strategy - Cookie header:', req?.headers?.cookie);
          
          // Method 1: Try cookies object (parsed by cookie-parser)
          if (req?.cookies?.access_token) {
            console.log('✅ JWT Strategy - Found token in cookies object:', req.cookies.access_token.substring(0, 20) + '...');
            return req.cookies.access_token;
          }
          
          // Method 2: Try raw cookie header
          if (req?.headers?.cookie) {
            const cookies: Record<string, string> = req.headers.cookie.split(';').reduce((acc: Record<string, string>, cookie: string) => {
              const [key, value] = cookie.trim().split('=');
              if (key && value) {
                acc[key] = value;
              }
              return acc;
            }, {});
            
            if (cookies.access_token) {
              console.log('✅ JWT Strategy - Found token in cookie header:', cookies.access_token.substring(0, 20) + '...');
              return cookies.access_token;
            }
          }
          
          console.log('❌ JWT Strategy - No access_token found in any location');
          return null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET,
    });
    
    console.log('🔧 JWT Strategy constructor called');
    console.log('🔧 JWT Strategy secret length:', process.env.JWT_ACCESS_SECRET?.length || 0);
  }

  async validate(payload: any) {
    console.log('🔍 JWT Strategy - Validating payload:', payload);
    
    if (!payload || !payload.sub || !payload.email) {
      console.log('❌ JWT Strategy - Invalid token payload');
      throw new UnauthorizedException('Invalid token payload');
    }
    
    console.log('✅ JWT Strategy - Token validated successfully');
    return { userId: payload.sub, email: payload.email };
  }
}
