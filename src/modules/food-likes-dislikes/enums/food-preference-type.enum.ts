import { registerEnumType } from '@nestjs/graphql';

export enum FoodPreferenceType {
    LIKE = 'like',
    DISLIKE = 'dislike',
}

registerEnumType(FoodPreferenceType, {
    name: 'FoodPreferenceType',
});