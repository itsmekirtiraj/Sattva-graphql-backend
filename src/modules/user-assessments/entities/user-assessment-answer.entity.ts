
import { Field, Float, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    ValueTransformer,
} from 'typeorm';
import { UserAssessment } from './user-assessment.entity';
import { AssessmentQuestion } from '../../assessment-questions/entities/assessment-question.entity';

const decimalTransformer: ValueTransformer = {
    to(value: number | null): number | null {
        return value;
    },

    from(value: string | null): number | null {
        return value === null ? null : Number(value);
    },
};

@ObjectType()
@Entity('user_assessment_answers')
@Index(['assessmentId', 'questionId'], { unique: true })
@Index(['questionId'])
export class UserAssessmentAnswer {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({ name: 'assessment_id', type: 'uuid' })
    assessmentId!: string;

    @ManyToOne(() => UserAssessment, { nullable: false })
    @JoinColumn({ name: 'assessment_id' })
    assessment!: UserAssessment;

    @Field(() => ID)
    @Column({ name: 'question_id', type: 'uuid' })
    questionId!: string;

    @ManyToOne(() => AssessmentQuestion, { nullable: false })
    @JoinColumn({ name: 'question_id' })
    question!: AssessmentQuestion;

    @Field(() => String, { nullable: true })
    @Column({
        name: 'answer_text',
        type: 'text',
        nullable: true,
    })
    answerText!: string | null;

    @Field(() => Float, { nullable: true })
    @Column({
        name: 'answer_number',
        type: 'decimal',
        precision: 12,
        scale: 3,
        nullable: true,
        transformer: decimalTransformer,
    })
    answerNumber!: number | null;

    @Field(() => Boolean, { nullable: true })
    @Column({
        name: 'answer_boolean',
        type: 'boolean',
        nullable: true,
    })
    answerBoolean!: boolean | null;

    @Field(() => String, { nullable: true })
    @Column({
        name: 'answer_date',
        type: 'date',
        nullable: true,
    })
    answerDate!: string | null;

    @Column({
        name: 'answer_json',
        type: 'jsonb',
        nullable: true,
    })
    answerJson!: unknown;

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
