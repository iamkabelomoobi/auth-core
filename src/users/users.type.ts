import { Role } from '@prisma/client';

export type UserQuery = {
  id?: string;
  email?: string;
  name?: string;
  role?: Role;
  emailVerified?: boolean;
};
