import { Type } from 'class-transformer';
import {
    ArrayNotEmpty,
    IsArray,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';

export class RequestBasketItemDTO {
    @IsString()
    @IsNotEmpty({ message: 'نام محصول لازم است' })
    @MaxLength(255)
    product: string;

    @Type(() => Number)
    @IsInt({ message: 'تعداد باید عدد صحیح باشد' })
    @Min(1, { message: 'تعداد باید حداقل ۱ باشد' })
    quantity: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'قیمت واحد باید عدد صحیح باشد' })
    @Min(0, { message: 'قیمت واحد نامعتبر است' })
    unitPrice?: number;
}

export class RequestBasketDTO {
    @IsArray()
    @ArrayNotEmpty({ message: 'سبد خالی است' })
    @ValidateNested({ each: true })
    @Type(() => RequestBasketItemDTO)
    items: RequestBasketItemDTO[];
}
