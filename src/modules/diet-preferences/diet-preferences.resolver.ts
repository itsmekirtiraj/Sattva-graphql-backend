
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
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';
import { DietPreferencesService } from './diet-preferences.service';
import { UserDietPreference } from './entities/user-diet-preference.entity';
import { SetDietPreferenceInput } from './dto/set-diet-preference.input';

@ObjectType()
class PaginatedUserDietPreferences extends Paginated(
    UserDietPreference,
) { }

@Resolver(() => UserDietPreference)
export class DietPreferencesResolver {
    constructor(
        private readonly dietPreferencesService: DietPreferencesService,
    ) { }

    @Query(() => PaginatedUserDietPreferences)
    myDietPreferences(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.dietPreferencesService.myDietPreferences(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Mutation(() => UserDietPreference)
    setDietPreference(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: SetDietPreferenceInput,
    ): Promise<UserDietPreference> {
        return this.dietPreferencesService.setDietPreference(
            user.id,
            input,
        );
    }

    @Mutation(() => UserDietPreference)
    deactivateDietPreference(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<UserDietPreference> {
        return this.dietPreferencesService.deactivateDietPreference(
            user.id,
            id,
        );
    }
}
