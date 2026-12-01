import { registerEnumType } from '@nestjs/graphql';

export enum FoodPreferenceCategory {
    ALLERGY = 'allergy',
    INTOLERANCE = 'intolerance',
    CULTURAL_RESTRICTION = 'cultural_restriction',
    MEDICAL_RESTRICTION = 'medical_restriction',
}

registerEnumType(FoodPreferenceCategory, {
    name: 'FoodPreferenceCategory',
});