import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ConsentType } from '../enums/consent-type.enum';

@ObjectType()
@Entity('user_consents')
export class UserConsent {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({ name: 'user_id', type: 'uuid' })
    userId!: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @Field(() => ConsentType)
    @Column({
        name: 'consent_type',
        type: 'enum',
        enum: ConsentType,
        enumName: 'consent_type',
    })
    consentType!: ConsentType;

    @Field()
    @Column({ name: 'policy_version', length: 50 })
    policyVersion!: string;

    @Field()
    @Column({ type: 'boolean' })
    granted!: boolean;

    @Field(() => Date, { nullable: true })
    @Column({ name: 'granted_at', type: 'timestamp', nullable: true })
    grantedAt!: Date | null;

    @Field(() => Date, { nullable: true })
    @Column({ name: 'withdrawn_at', type: 'timestamp', nullable: true })
    withdrawnAt!: Date | null;

    @Field()
    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt!: Date;
}