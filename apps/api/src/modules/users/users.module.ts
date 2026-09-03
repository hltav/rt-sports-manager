import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UsersServiceProxy } from './proxies/user.cache.proxy.service';
import { MyCacheModule } from './../../libs/services/cache/cache.module';
import { UserAvatarController } from './controllers/users-avatar.controller';
import { ClientDataService } from './../../modules/client-data/client-data.service';
import { ImageModule } from './../../modules/image/image.module';
import { ClientDataModule } from './../../modules/client-data/client-data.module';
import {
  UserDeleteService,
  UserFindService,
  UserUpdateService,
} from './services';
import {
  UsersDeleterService,
  UsersFinderService,
  UsersUpdaterService,
} from './proxies/serviceProxies';
import { EncryptedDataModule } from './../../libs/EncryptedData/services/encryptedData.module';
import { PrismaModule } from './../../libs/database/prisma/prisma.module';
import { CryptoModule } from './../../libs/crypto/crypto.module';

@Module({
  imports: [
    PrismaModule,
    MyCacheModule,
    ImageModule,
    ClientDataModule,
    EncryptedDataModule,
    CryptoModule,
  ],
  providers: [
    UsersService,
    UsersServiceProxy,
    UsersDeleterService,
    UsersFinderService,
    UsersUpdaterService,
    UserFindService,
    UserUpdateService,
    UserDeleteService,
    ClientDataService,
  ],
  controllers: [UsersController, UserAvatarController],
  exports: [
    UsersService,
    UsersServiceProxy,
    UserFindService,
    UserUpdateService,
    UserDeleteService,
    UsersDeleterService,
    UsersFinderService,
    UsersUpdaterService,
  ],
})
export class UsersModule {}
