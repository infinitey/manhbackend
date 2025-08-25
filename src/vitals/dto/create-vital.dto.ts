import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  Length,
  IsInt,
  Min,
  Max,
  IsNumber,
} from 'class-validator';

export class CreateVitalDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 64)
  workerId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(30)
  @Max(220)
  heartRate!: number;

  @Type(() => Number)
  @IsNumber({ allowNaN: false, maxDecimalPlaces: 2 })
  @Min(30)
  @Max(45)
  temperature!: number;
}
