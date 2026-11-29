
import { registerEnumType } from '@nestjs/graphql';

export enum DietType {
    VEGETARIAN = 'vegetarian',
    EGGETARIAN = 'eggetarian',
    NON_VEGETARIAN = 'non_vegetarian',
    VEGAN = 'vegan',
    PESCATARIAN = 'pescatarian',
    JAIN = 'jain',
    FLEXITARIAN = 'flexitarian',
    OTHER = 'other',
}

registerEnumType(DietType, {
    name: 'DietType',
});
