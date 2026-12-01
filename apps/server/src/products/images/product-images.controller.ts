import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { User } from '@supabase/supabase-js';

import { AccountMemberGuard } from '../../accounts/account-member.guard';
import { Roles } from '../../accounts/roles.decorator';
import { CurrentUser } from '../../auth/current-user.decorator';
import { SupabaseAuthGuard } from '../../auth/supabase-auth.guard';
import { MemberRole } from '../../entities/account-member.entity';
import {
  ImageUploadRequestBody,
  RegisterProductImageBody,
} from './product-image.bodies';
import { ProductImagesService } from './product-images.service';

const EDITOR_ROLES = [MemberRole.OWNER, MemberRole.ADMIN, MemberRole.EDITOR];

/**
 * Galería de imágenes de un producto. El archivo nunca pasa por este server:
 * se pide un ticket, el navegador sube directo a Storage y luego se registra.
 */
@Controller('accounts/:accountId/products/:productId/images')
@UseGuards(SupabaseAuthGuard, AccountMemberGuard)
export class ProductImagesController {
  constructor(private readonly images: ProductImagesService) {}

  @Get()
  list(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Param('productId', ParseUUIDPipe) productId: string
  ) {
    return this.images.list({ accountId, productId });
  }

  @Post('upload-url')
  @Roles(...EDITOR_ROLES)
  createUploadUrl(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() body: ImageUploadRequestBody
  ) {
    return this.images.createUploadTicket({ accountId, productId }, body);
  }

  @Post()
  @Roles(...EDITOR_ROLES)
  register(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @CurrentUser() user: User,
    @Body() body: RegisterProductImageBody
  ) {
    return this.images.register({ accountId, productId }, user.id, body);
  }

  @Patch(':imageId/main')
  @Roles(...EDITOR_ROLES)
  setMain(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string
  ) {
    return this.images.setMain({ accountId, productId }, imageId);
  }

  @Delete(':imageId')
  @Roles(...EDITOR_ROLES)
  remove(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string
  ) {
    return this.images.remove({ accountId, productId }, imageId);
  }
}
