import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import { AdminUsersQueryDto, UpdateUserRoleDto, UpdateUserStatusDto } from './dto/users.dto';
import { UsersService } from './users.service';

@ApiTags('Admin - Users')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller({ path: 'admin/users', version: '1' })
export class AdminUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách người dùng (Admin)' })
  listUsers(@Query() query: AdminUsersQueryDto) {
    return this.usersService.listAdminUsers(query);
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Cập nhật vai trò người dùng (Admin)' })
  @ResponseMessage('Cập nhật vai trò thành công')
  updateRole(
    @CurrentUser('id') adminId: string,
    @Param('id') targetUserId: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.usersService.updateUserRole(adminId, targetUserId, dto.role);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Kích hoạt hoặc vô hiệu hóa tài khoản (Admin)' })
  @ResponseMessage('Cập nhật trạng thái tài khoản thành công')
  updateStatus(
    @CurrentUser('id') adminId: string,
    @Param('id') targetUserId: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return this.usersService.updateUserStatus(adminId, targetUserId, dto.isActive);
  }
}
