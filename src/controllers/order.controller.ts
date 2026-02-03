import { JsonController, Post, Req, Res } from "routing-controllers";
import { Request, Response } from "express";
import { Order } from "../entity/Order";
import { AppDataSource } from "../data-source";
import { publishOrderCreated, whatsappCreates } from "../services/rabbitmq.service";


@JsonController("/order")
export class OrderController {
    private orderRepo = AppDataSource.getRepository(Order);

    @Post("/")
    async createdOrder(@Req() req: Request, @Res() res: Response) {
        const orderData = req.body;

        // 1️⃣ Save order to DB
        const order = new Order();
        order.product = orderData.product;
        order.quantity = orderData.quantity;
        order.price = orderData.price;
        order.userId = orderData.userId;

        await this.orderRepo.save(order);

        console.log("✅ Order saved:", order);

        // 2️⃣ Publish event to RabbitMQ
        publishOrderCreated({
            orderId: order.id,
            product: order.product,
            quantity: order.quantity,
            price: order.price,
            userId: order.userId,
            email: orderData.email, // required for email service
        });
        whatsappCreates({
            orderId: order.id,
            product: order.product,
        })
        console.log("📤 order.created event published");

        // 3️⃣ Respond immediately
        return res.json({
            message: "Order created successfully",
            orderId: order.id,
        });
    }
}
