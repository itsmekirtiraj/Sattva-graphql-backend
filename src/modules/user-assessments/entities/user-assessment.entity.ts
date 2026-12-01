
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
import { AssessmentTemplate } from '../../assessment-templates/entities/assessment-template.entity';

@ObjectType()
@Entity('user_assessments')
@Index(['userId', 'templateId', 'createdAt'])
@Index(['userId', 'status'])
export class UserAssessment {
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
    @Column({ name: 'template_id', type: 'uuid' })
    templateId!: string;

    @ManyToOne(() => AssessmentTemplate, { nullable: false })
    @JoinColumn({ name: 'template_id' })
    template!: AssessmentTemplate;

    @Field()
    @Column({
        type: 'varchar',
        length: 20,
        default: 'in_progress',
    })
    status!: string;

    @Field(() => Date, { nullable: true })
    @Column({
        name: 'started_at',
        type: 'timestamptz',
        nullable: true,
    })
    startedAt!: Date | null;

    @Field(() => Date, { nullable: true })
    @Column({
        name: 'completed_at',
        type: 'timestamptz',
        nullable: true,
    })
    completedAt!: Date | null;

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
