import { ParseUUIDPipe } from '@nestjs/common';
import {
    Args,
    ID,
    Mutation,
    ObjectType,
    Query,
    Resolver,
} from '@nestjs/graphql';
import {
    CurrentUser,
    AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';
import {
    Roles,
    UserRole,
} from '../../common/decorators/roles.decorator';
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';
import { UserConsent } from './entities/user-consent.entity';
import { GrantConsentInput } from './dto/grant-consent.input';
import { ConsentsService } from './consents.service';

@ObjectType()
class PaginatedUserConsents extends Paginated(UserConsent) { }

@Resolver(() => UserConsent)
export class ConsentsResolver {
    constructor(
        private readonly consentsService: ConsentsService,
    ) { }

    @Query(() => PaginatedUserConsents)
    myConsents(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.consentsService.myConsents(user.id, pagination);
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Query(() => PaginatedUserConsents)
    userConsents(
        @Args('userId', { type: () => ID }, ParseUUIDPipe)
        userId: string,
        @Args() pagination: PaginationArgs,
    ) {
        return this.consentsService.userConsents(userId, pagination);
    }

    @Mutation(() => UserConsent)
    grantConsent(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: GrantConsentInput,
    ) {
        return this.consentsService.grantConsent(user.id, input);
    }

    @Mutation(() => UserConsent)
    withdrawConsent(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ) {
        return this.consentsService.withdrawConsent(user.id, id);
    }
}