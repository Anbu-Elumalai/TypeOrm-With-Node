import amqp from "amqplib";

let channel: amqp.Channel;

export async function initRabbitMQ() {
  const connection = await amqp.connect("amqp://localhost");
  channel = await connection.createChannel();

  // Exchanges
  await channel.assertExchange("order.events", "topic", { durable: true });
  await channel.assertExchange("whatsapp.exchange", "direct", { durable: true });

  console.log("🐇 RabbitMQ connected");
}

export function whatsappCreates(data: any) {
  channel.publish(
    "whatsapp.exchange",
    "whatsapp", // routing key
    Buffer.from(JSON.stringify(data)),
    { persistent: true }
  );
}
export function publishOrderCreated(data: any) {
  channel.publish(
    "order.events",
    "order.created", // routing key
    Buffer.from(JSON.stringify(data)),
    { persistent: true }
  );
}