import { Module } from '@nestjs/common';
import { PortalUsersController } from './portal-users.controller';
import { PortalUsersService } from './portal-users.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PortalUsersController],
  providers: [PortalUsersService],
  exports: [PortalUsersService],
})
export class PortalUsersModule {}


