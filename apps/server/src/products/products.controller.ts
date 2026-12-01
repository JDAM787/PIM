import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AccountMemberGuard } from '../accounts/account-member.guard';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { ProductListQuery } from './product-list.query';
import { ProductsService } from './products.service';

@Controller('accounts/:accountId/products')
@UseGuards(SupabaseAuthGuard, AccountMemberGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Query() query: ProductListQuery
  ) {
    return this.products.list(accountId, query);
  }
}
