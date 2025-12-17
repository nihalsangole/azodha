import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ActiveUserData } from '@app/shared';

export const ActiveUser = createParamDecorator(
  (field: keyof ActiveUserData | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: ActiveUserData | undefined = request.user;

    return field ? user?.[field] : user;
  },
);

