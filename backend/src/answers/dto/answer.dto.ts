import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateAnswerDto {
  @IsString()
  @MinLength(10)
  body!: string;
}

export class UpdateAnswerDto {
  @IsOptional()
  @IsString()
  @MinLength(10)
  body?: string;
}
