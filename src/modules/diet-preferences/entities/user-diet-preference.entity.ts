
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
import { DietType } from '../enums/diet-type.enum';

@ObjectType()
@Entity('user_diet_preferences')
@Index(['userId', 'isActive'])
export class UserDietPreference {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({ name: 'user_id', type: 'uuid' })
    userId!: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @Field(() => DietType)
    @Column({
        name: 'diet_type',
        type: 'enum',
        enum: DietType,
        enumName: 'diet_type',
    })
    dietType!: DietType;

    @Field(() => String, { nullable: true })
    @Column({
        name: 'other_description',
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    otherDescription!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ type: 'text', nullable: true })
    notes!: string | null;

    @Field(() => Boolean)
    @Column({
        name: 'is_active',
        type: 'boolean',
        default: true,
    })
    isActive!: boolean;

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
