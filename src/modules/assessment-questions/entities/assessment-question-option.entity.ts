
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { AssessmentQuestion } from './assessment-question.entity';

@ObjectType()
@Entity('assessment_question_options')
@Index(['questionId', 'optionKey'], { unique: true })
@Index(['questionId', 'displayOrder'])
export class AssessmentQuestionOption {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({
        name: 'question_id',
        type: 'uuid',
    })
    questionId!: string;

    @ManyToOne(() => AssessmentQuestion, {
        nullable: false,
    })
    @JoinColumn({ name: 'question_id' })
    question!: AssessmentQuestion;

    @Field()
    @Column({
        name: 'option_key',
        type: 'varchar',
        length: 100,
    })
    optionKey!: string;

    @Field()
    @Column({
        name: 'option_label',
        type: 'varchar',
        length: 200,
    })
    optionLabel!: string;

    @Field(() => Int)
    @Column({
        name: 'display_order',
        type: 'int',
        default: 0,
    })
    displayOrder!: number;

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
}
