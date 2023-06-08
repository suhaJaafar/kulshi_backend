import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseInterceptors,
  UploadedFiles,
  Inject,
  Delete,
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CLOUDINARY_PROVIDER } from '../cloudinary/cloudinary.provider';
import { Shop } from './entities/shop.entity';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
@Controller('shops')
export class ShopsController {
  constructor(
    private readonly shopsService: ShopsService,
    @Inject(CLOUDINARY_PROVIDER)
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FilesInterceptor('imageFiles'))
  async create(
    @Body() createShopDto: CreateShopDto,
    @UploadedFiles() imageFiles: Express.Multer.File[],
  ) {
    const uploadPromises = imageFiles.map((imageFile) =>
      this.cloudinaryService.uploadFile(imageFile),
    );
    const uploadResults = await Promise.all(uploadPromises);

    const urls = uploadResults.map((uploadResult) => uploadResult.secure_url);

    return this.shopsService.create(createShopDto, urls, imageFiles);
  }

  @Get()
  @Auth(AuthType.None)
  getShops(): Promise<Shop[]> {
    return this.shopsService.findAll();
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  getCategoryById(@Param('id') id: number): Promise<Shop> {
    return this.shopsService.findOneById(id);
  }

  @Delete('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  removeShop(@Param('id') id: number): Promise<void> {
    return this.shopsService.removeById(id);
  }
}
