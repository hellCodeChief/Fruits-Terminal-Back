import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BasketEntity } from 'src/modules/basket/basket.entity';
import { ProductVariantEntity } from 'src/modules/productVariant/productVariant.entity';


@Entity({ name: 'basketItems' })
export class BasketItemsEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    basketId: string;

    // ✅ درخواست میوه تنوع فروشگاهی ندارد
    @Column({ type: 'varchar', length: 255, nullable: true })
    product: string | null;

    @Column({ type: 'int', nullable: true })
    productVariantId: number | null;

    @Column({ type: 'int' })
    quantity: number;

    @Column({ type: 'bigint', nullable: true })
    unitPrice: number | null;

    @Column({ type: 'bigint', default: 0 })
    rowTotal: number;

    @Column({ nullable: false, default: {}, type: 'json' })
    snapshot: Record<string, any>; // previouse variant object

    // RELATIONS
    @ManyToOne(() => ProductVariantEntity, { eager: false, nullable: true })
    @JoinColumn({ name: 'productVariantId' })
    productVariant: ProductVariantEntity | null;

    @ManyToOne(() => BasketEntity, basket => basket.items, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'basketId' })
    basket: BasketEntity;
}