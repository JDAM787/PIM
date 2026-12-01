import { MemberRole } from '../entities/account-member.entity';

/** Roles que pueden crear y editar productos (y su contenido). */
export const EDITOR_ROLES = [
  MemberRole.OWNER,
  MemberRole.ADMIN,
  MemberRole.EDITOR,
];
