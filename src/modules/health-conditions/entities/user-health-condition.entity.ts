
import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { HealthCondition } from './health-condition.entity';

@ObjectType()
@Entity('user_health_conditions')
@Index(['userId', 'healthConditionId'], { unique: true })
@Index(['userId', 'conditionStatus'])
@Index(['healthConditionId'])
export class UserHealthCondition {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({ name: 'user_id', type: 'uuid' })
    userId!: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @Field(() => ID)
    @Column({ name: 'health_condition_id', type: 'uuid' })
    healthConditionId!: string;

    @ManyToOne(() => HealthCondition, { nullable: false })
    @JoinColumn({ name: 'health_condition_id' })
    healthCondition!: HealthCondition;

    @Field()
    @Column({
        name: 'diagnosis_status',
        type: 'varchar',
        length: 30,
        default: 'self_reported',
    })
    diagnosisStatus!: string;

    @Field()
    @Column({
        name: 'condition_status',
        type: 'varchar',
        length: 20,
        default: 'active',
    })
    conditionStatus!: string;

    @Field(() => String, { nullable: true })
    @Column({
        name: 'diagnosed_at',
        type: 'date',
        nullable: true,
    })
    diagnosedAt!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ type: 'text', nullable: true })
    notes!: string | null;

    @Field(() => ID)
    @Column({
        name: 'recorded_by_user_id',
        type: 'uuid',
    })
    recordedByUserId!: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'recorded_by_user_id' })
    recordedByUser!: User;

    @Field(() => Date)
    @Column({
        name: 'reported_at',
        type: 'timestamptz',
        default: () => 'now()',
    })
    reportedAt!: Date;

    @Field(() => Date)
    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt!: Date;

    @Field(() => Date)
    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt!: Date;
}
