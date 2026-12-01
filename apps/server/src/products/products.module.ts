import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AccountsModule } from '../accounts/accounts.module';
import { AuthModule } from '../auth/auth.module';
import { AssetEntity } from '../entities/asset.entity';
import { CategoryEntity } from '../entities/category.entity';
import { ProductEntity } from '../entities/product.entity';
import { OrphanImageSweeper } from './images/orphan-image-sweeper.service';
import { ProductImageStorage } from './images/product-image-storage.service';
import { ProductImagesController } from './images/product-images.controller';
import { ProductImagesService } from './images/product-images.service';
import { ProductCreationService } from './product-creation.service';
import { ProductDetailService } from './product-detail.service';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductEntity, CategoryEntity, AssetEntity]),
    AuthModule,
    AccountsModule,
  ],
  controllers: [ProductsController, ProductImagesController],
  providers: [
    ProductsService,
    ProductDetailService,
    ProductCreationService,
    ProductImagesService,
    ProductImageStorage,
    OrphanImageSweeper,
  ],
})
export class ProductsModule {}
