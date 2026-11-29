
import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@ObjectType()
@Entity('health_conditions')
export class HealthCondition {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field()
    @Column({ type: 'varchar', length: 60, unique: true })
    code!: string;

    @Field()
    @Column({ type: 'varchar', length: 120 })
    name!: string;

    @Field(() => String, { nullable: true })
    @Column({ type: 'varchar', length: 60, nullable: true })
    category!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ type: 'text', nullable: true })
    description!: string | null;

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
