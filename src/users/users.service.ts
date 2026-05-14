import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from '../dto/user';
import { UpdateUserDto } from '../dto/user';
import { UserQuery } from './users.type';
import { PaginationQuery } from '../shared/types';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(input: CreateUserDto): Promise<User> {
    return this.usersRepository.create(input);
  }

  async findOne(query: UserQuery): Promise<User> {
    const user = await this.usersRepository.findOne(query);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findOneOrNull(query: UserQuery): Promise<User | null> {
    return this.usersRepository.findOne(query);
  }

  async findMany(query: UserQuery, params: PaginationQuery): Promise<User[]> {
    return this.usersRepository.findMany(query, params);
  }

  async update(id: string, input: Partial<UpdateUserDto>): Promise<User> {
    const user = await this.usersRepository.findOne({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.usersRepository.update(id, input);
  }

  async delete(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.usersRepository.delete(id);
  }
}
