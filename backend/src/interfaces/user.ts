import { Role } from '@prisma/client';

export interface UserDto {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  isLawyer: boolean;
  lawyerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}


