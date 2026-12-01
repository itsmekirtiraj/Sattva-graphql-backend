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
import { FoodPreferenceCategory } from '../enums/food-preference-category.enum';

@ObjectType()
@Entity('user_food_preferences')
@Index(['userId', 'category', 'isActive'])
export class UserFoodPreference {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({ name: 'user_id', type: 'uuid' })
    userId!: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @Field(() => FoodPreferenceCategory)
    @Column({
        type: 'enum',
        enum: FoodPreferenceCategory,
        enumName: 'food_preference_category',
    })
    category!: FoodPreferenceCategory;

    @Field()
    @Column({ type: 'varchar', length: 150 })
    value!: string;

    @Field(() => String, { nullable: true })
    @Column({
        name: 'normalized_value',
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    normalizedValue!: string | null;

    @Field(() => String, { nullable: true })
    @Column({
        type: 'varchar',
        length: 20,
        nullable: true,
    })
    severity!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ type: 'text', nullable: true })
    notes!: string | null;

    @Field()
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