import { IsIn } from 'class-validator';

export class UpdateStatusDto {
  @IsIn(['COMPLETED', 'READING', 'WANT_TO_READ'])
  status!: 'COMPLETED' | 'READING' | 'WANT_TO_READ';
}
