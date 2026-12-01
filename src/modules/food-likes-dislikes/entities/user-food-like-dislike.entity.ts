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
import { Food } from '../../foods/entities/food.entity';
import { FoodPreferenceType } from '../enums/food-preference-type.enum';

@ObjectType()
@Entity('user_food_likes_dislikes')
@Index(['userId', 'foodId'], { unique: true })
@Index(['userId', 'preferenceType'])
@Index(['foodId'])
export class UserFoodLikeDislike {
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
    @Column({ name: 'food_id', type: 'uuid' })
    foodId!: string;

    @ManyToOne(() => Food, { nullable: false })
    @JoinColumn({ name: 'food_id' })
    food!: Food;

    @Field(() => FoodPreferenceType)
    @Column({
        name: 'preference_type',
        type: 'enum',
        enum: FoodPreferenceType,
        enumName: 'food_preference_type',
    })
    preferenceType!: FoodPreferenceType;

    @Field(() => String, { nullable: true })
    @Column({ type: 'text', nullable: true })
    notes!: string | null;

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