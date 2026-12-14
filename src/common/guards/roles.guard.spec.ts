import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserRole } from '../decorators/roles.decorator';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: { getAllAndOverride: jest.Mock };

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn(),
    };
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  function createGraphqlContext(role?: UserRole): ExecutionContext {
    const mockCtx = {
      getType: () => 'graphql',
      getHandler: () => jest.fn(),
      getClass: () => jest.fn(),
    } as unknown as ExecutionContext;

    jest.spyOn(GqlExecutionContext, 'create').mockReturnValue({
      getContext: () => ({
        req: role ? { user: { id: 'user-1', role } } : {},
      }),
    } as unknown as GqlExecutionContext);

    return mockCtx;
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('allows access when no @Roles metadata is set', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    const ctx = createGraphqlContext(UserRole.USER);

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows DIETITIAN when @Roles(ADMIN, DIETITIAN) is required', () => {
    reflector.getAllAndOverride.mockReturnValue([
      UserRole.ADMIN,
      UserRole.DIETITIAN,
    ]);
    const ctx = createGraphqlContext(UserRole.DIETITIAN);

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('throws ForbiddenException when USER accesses ADMIN-only endpoint', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
    const ctx = createGraphqlContext(UserRole.USER);

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when user is missing from request', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.USER]);
    const ctx = createGraphqlContext(undefined);

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
