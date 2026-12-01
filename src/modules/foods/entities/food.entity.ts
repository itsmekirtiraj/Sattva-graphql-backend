import { Field, Float, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    ValueTransformer,
} from 'typeorm';

const decimalTransformer: ValueTransformer = {
    to(value: number | null): number | null {
        return value;
    },

    from(value: string | number | null): number | null {
        return value === null ? null : Number(value);
    },
};

@ObjectType()
@Entity('foods')
export class Food {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field()
    @Column({
        name: 'food_code',
        type: 'varchar',
        length: 100,
        unique: true,
    })
    foodCode!: string;

    @Field()
    @Column({
        type: 'varchar',
        length: 200,
    })
    name!: string;

    @Field(() => String, { nullable: true })
    @Column({
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    category!: string | null;

    @Field(() => String, { nullable: true })
    @Column({
        type: 'text',
        nullable: true,
    })
    description!: string | null;

    @Field(() => Float, { nullable: true })
    @Column({
        name: 'calories_kcal',
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: true,
        transformer: decimalTransformer,
    })
    caloriesKcal!: number | null;

    @Field(() => Float, { nullable: true })
    @Column({
        name: 'protein_g',
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: true,
        transformer: decimalTransformer,
    })
    proteinG!: number | null;

    @Field(() => Float, { nullable: true })
    @Column({
        name: 'carbohydrates_g',
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: true,
        transformer: decimalTransformer,
    })
    carbohydratesG!: number | null;

    @Field(() => Float, { nullable: true })
    @Column({
        name: 'fat_g',
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: true,
        transformer: decimalTransformer,
    })
    fatG!: number | null;

    @Field(() => Float, { nullable: true })
    @Column({
        name: 'fiber_g',
        type: 'decimal',
        precision: 10,
        scale: 2,
        nullable: true,
        transformer: decimalTransformer,
    })
    fiberG!: number | null;

    @Field(() => Float)
    @Column({
        name: 'nutrition_basis_g',
        type: 'decimal',
        precision: 10,
        scale: 2,
        default: 100,
        transformer: decimalTransformer,
    })
    nutritionBasisG!: number;

    @Field()
    @Column({
        name: 'is_active',
        type: 'boolean',
        default: true,
    })
    isActive!: boolean;

    @Field()
    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt!: Date;

    @Field()
    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt!: Date;
}