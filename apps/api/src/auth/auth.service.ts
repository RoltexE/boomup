import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { UserDTO } from '@boomup/shared';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<UserDTO> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(password, user.hash))) {
      const { hash, ...result } = user;
      return {
        ...result,
        balance: result.balance.toString(),
      };
    }
    return null;
  }

  async login(user: UserDTO) {
    const payload = { email: user.email, sub: user.id };
    const access_token = this.jwtService.sign(payload);
    
    console.log('AuthService - Generated JWT token:', access_token);
    console.log('AuthService - JWT payload:', payload);
    
    return {
      access_token,
      user,
    };
  }
}
