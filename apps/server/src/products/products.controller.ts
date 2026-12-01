import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { User } from '@supabase/supabase-js';

import { AccountMemberGuard } from '../accounts/account-member.guard';
import { Roles } from '../accounts/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { CreateProductBody } from './create-product.body';
import { EDITOR_ROLES } from './editor-roles';
import { ProductCreationService } from './product-creation.service';
import { ProductDetailService } from './product-detail.service';
import { ProductListQuery } from './product-list.query';
import { ProductsService } from './products.service';

@Controller('accounts/:accountId/products')
@UseGuards(SupabaseAuthGuard, AccountMemberGuard)
export class ProductsController {
  constructor(
    private readonly products: ProductsService,
    private readonly detail: ProductDetailService,
    private readonly creation: ProductCreationService
  ) {}

  @Get()
  list(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Query() query: ProductListQuery
  ) {
    return this.products.list(accountId, query);
  }

  @Post()
  @Roles(...EDITOR_ROLES)
  create(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @CurrentUser() user: User,
    @Body() body: CreateProductBody
  ) {
    return this.creation.create(accountId, user.id, body);
  }

  @Get(':productId')
  get(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Param('productId', ParseUUIDPipe) productId: string
  ) {
    return this.detail.get(accountId, productId);
  }
}
