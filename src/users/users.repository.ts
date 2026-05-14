import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from '../dto/user';
import { Role, User } from '@prisma/client';
import { UserQuery } from './users.type';
import { PaginationQuery } from '../shared/types';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateUserDto): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        password: input.password,
        role: input.role as Role,
        emailVerified: input.emailVerified,
      },
    });
  }

  async findOne(query: UserQuery): Promise<User | null> {
    const filters = Object.entries(query)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([_, value]) => value !== undefined)
      .map(([key, value]) => ({ [key]: value }));

    if (filters.length === 0) return null;

    return this.prisma.user.findFirst({
      where: {
        OR: filters,
      },
    });
  }

  async findMany(query: UserQuery, params: PaginationQuery): Promise<User[]> {
    const filters = Object.entries(query)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([_, value]) => value !== undefined)
      .map(([key, value]) => ({ [key]: value }));

    return this.prisma.user.findMany({
      where: filters.length ? { OR: filters } : undefined,
      skip: (params.page - 1) * params.limit,
      take: params.limit,
    });
  }

  async update(id: string, input: Partial<CreateUserDto>): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        ...(input.email && { email: input.email }),
        ...(input.name && { name: input.name }),
        ...(input.password && { password: input.password }),
        ...(input.role && { role: input.role as Role }),
        ...(input.emailVerified !== undefined && {
          emailVerified: input.emailVerified,
        }),
      },
    });
  }

  async delete(id: string): Promise<User> {
    return this.prisma.user.delete({
      where: { id },
    });
  }
}
