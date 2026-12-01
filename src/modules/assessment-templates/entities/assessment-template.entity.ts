import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@ObjectType()
@Entity('assessment_templates')
@Index(['code', 'version'], { unique: true })
export class AssessmentTemplate {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field()
    @Column({
        type: 'varchar',
        length: 60,
    })
    code!: string;

    @Field()
    @Column({
        type: 'varchar',
        length: 150,
    })
    name!: string;

    @Field(() => String, { nullable: true })
    @Column({
        type: 'text',
        nullable: true,
    })
    description!: string | null;

    @Field(() => Int)
    @Column({
        type: 'int',
        default: 1,
    })
    version!: number;

    @Field()
    @Column({
        type: 'varchar',
        length: 20,
        default: 'draft',
    })
    status!: string;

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