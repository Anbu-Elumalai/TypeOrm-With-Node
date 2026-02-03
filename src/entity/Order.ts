import { Entity, ObjectIdColumn, ObjectId, Column } from "typeorm"

@Entity()
export class Order {

    @ObjectIdColumn()
    id: ObjectId

    @Column()
    product: string
    @Column()
    quantity: number
    @Column()
    price: number

    @Column()
    userId: string
}
