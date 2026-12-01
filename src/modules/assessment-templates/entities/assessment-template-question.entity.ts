import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import {
    Column,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { AssessmentTemplate } from './assessment-template.entity';
import { AssessmentQuestion } from '../../assessment-questions/entities/assessment-question.entity';

@ObjectType()
@Entity('assessment_template_questions')
@Index(['templateId', 'questionId'], { unique: true })
@Index(['templateId', 'displayOrder'])
export class AssessmentTemplateQuestion {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({
        name: 'template_id',
        type: 'uuid',
    })
    templateId!: string;

    @ManyToOne(() => AssessmentTemplate, { nullable: false })
    @JoinColumn({ name: 'template_id' })
    template!: AssessmentTemplate;

    @Field(() => ID)
    @Column({
        name: 'question_id',
        type: 'uuid',
    })
    questionId!: string;

    @ManyToOne(() => AssessmentQuestion, { nullable: false })
    @JoinColumn({ name: 'question_id' })
    question!: AssessmentQuestion;

    @Field(() => Int)
    @Column({
        name: 'display_order',
        type: 'int',
        default: 0,
    })
    displayOrder!: number;

    @Field(() => Boolean, { nullable: true })
    @Column({
        name: 'is_required',
        type: 'boolean',
        nullable: true,
    })
    isRequired!: boolean | null;

    @Field(() => String, { nullable: true })
    @Column({
        name: 'section_key',
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    sectionKey!: string | null;

    @Column({
        name: 'conditional_rules',
        type: 'jsonb',
        nullable: true,
    })
    conditionalRules!: unknown;
}