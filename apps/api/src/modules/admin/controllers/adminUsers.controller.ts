import {
  UseGuards,
  Controller,
  Patch,
  Param,
  Body,
  Req,
  Delete,
  Get,
  ParseIntPipe,
  Query,
  Put,
  UsePipes,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  GetUserDTO,
  UpdateUserDTO,
  UpdateUserSchema,
} from './../../../libs';
import { AdminUsersService } from '../services/adminUsers.service';
import {
  ChangeUserRoleDto,
  ChangeUserRoleSchema,
} from '../schemas/userRole.schema';
import { Request } from './../../../libs/common/interface/request.interface';
import { ZodValidationPipe } from './../../../libs/utils/zodValidation.pipe';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  findAll(@Req() req: Request) {
    const currentUser = req.user;

    return this.adminUsersService.findAllUsers({
      id: currentUser.id,
      role: currentUser.role,
    });
  }

  @Get('email')
  findByEmail(@Query('email') email: string, @Req() req: Request) {
    const currentUser = req.user;

    return this.adminUsersService.findUserByEmail(email, {
      id: currentUser.id,
      role: currentUser.role,
    });
  }

  @Put(':id')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.USER)
  @UsePipes(new ZodValidationPipe(UpdateUserSchema))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUser: Partial<UpdateUserDTO>,
    @Req() req: Request,
  ): Promise<GetUserDTO> {
    const currentUser = req.user;

    return this.adminUsersService.update(id, updateUser, {
      id: currentUser.id,
      role: currentUser.role,
    });
  }

  @Patch(':id/suspend')
  suspend(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    const currentUser = req.user;

    return this.adminUsersService.suspendUser(id, {
      id: currentUser.id,
      role: currentUser.role,
    });
  }

  @Patch(':id/role')
  @UsePipes(new ZodValidationPipe(ChangeUserRoleSchema))
  changeRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeUserRoleDto,
    @Req() req: Request,
  ) {
    const currentUser = req.user;

    return this.adminUsersService.changeRole(id, dto.role, {
      id: currentUser.id,
      role: currentUser.role,
    });
  }

  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    const currentUser = req.user;

    return this.adminUsersService.deleteUser(id, {
      id: currentUser.id,
      role: currentUser.role,
    });
  }
}
