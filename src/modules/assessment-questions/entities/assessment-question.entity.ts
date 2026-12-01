
import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@ObjectType()
@Entity('assessment_questions')
export class AssessmentQuestion {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field()
    @Column({
        name: 'question_key',
        type: 'varchar',
        length: 100,
        unique: true,
    })
    questionKey!: string;

    @Field()
    @Column({
        name: 'question_text',
        type: 'text',
    })
    questionText!: string;

    @Field(() => String, { nullable: true })
    @Column({
        type: 'text',
        nullable: true,
    })
    description!: string | null;

    @Field()
    @Column({
        name: 'question_type',
        type: 'varchar',
        length: 30,
    })
    questionType!: string;

    @Field()
    @Column({
        type: 'varchar',
        length: 50,
    })
    category!: string;

    @Field()
    @Column({
        name: 'is_required',
        type: 'boolean',
        default: false,
    })
    isRequired!: boolean;

    @Column({
        name: 'validation_rules',
        type: 'jsonb',
        nullable: true,
    })
    validationRules!: unknown;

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
