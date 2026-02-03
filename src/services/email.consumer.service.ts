import "dotenv/config";
import amqp from "amqplib";
import nodemailer from "nodemailer";

async function startEmailConsumer() {
  // RabbitMQ connection
  const connection = await amqp.connect("amqp://localhost");
  const channel = await connection.createChannel();

  await channel.assertExchange("order.events", "topic", { durable: true });
  const queue = await channel.assertQueue("email.queue", { durable: true });
  await channel.bindQueue(queue.queue, "order.events", "order.created");

  channel.prefetch(1);

  // ✅ SMTP transporter from ENV
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: true, // port 465 → true
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  console.log("📩 Email consumer started...");

  channel.consume(queue.queue, async (msg) => {
    if (!msg) return;

    try {
      const payload = JSON.parse(msg.content.toString());
      console.log("📨 Event received:", payload);

      await transporter.sendMail({
        from: `"${process.env.SMTP_DISPLAY_NAME}" <${process.env.SMTP_USERNAME}>`,
        to: payload.email,
        subject: "Order Confirmed",
        text: `Your order ${payload.orderId} has been placed successfully.`,
      });

      console.log("✅ Email sent");
      channel.ack(msg);
    } catch (error) {
      console.error("❌ Email error:", error);
      channel.nack(msg, false, false);
    }
  });
}

export default startEmailConsumer;