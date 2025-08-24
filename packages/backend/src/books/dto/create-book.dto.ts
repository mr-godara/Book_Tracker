import { IsNotEmpty, IsOptional, IsString, IsIn } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  author!: string;

  @IsOptional()
  @IsIn(['COMPLETED', 'READING', 'WANT_TO_READ'])
  status?: 'COMPLETED' | 'READING' | 'WANT_TO_READ';
}
