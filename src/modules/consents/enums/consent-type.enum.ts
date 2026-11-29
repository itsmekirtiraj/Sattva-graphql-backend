import { registerEnumType } from '@nestjs/graphql';

export enum ConsentType {
    PRIVACY_POLICY = 'privacy_policy',
    TERMS_CONDITIONS = 'terms_conditions',
    HEALTH_DATA_PROCESSING = 'health_data_processing',
    AI_PROCESSING = 'ai_processing',
    MARKETING = 'marketing',
}

registerEnumType(ConsentType, {
    name: 'ConsentType',
});