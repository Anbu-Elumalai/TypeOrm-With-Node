import "dotenv/config";
import amqp from "amqplib";

async function whatsAppConsumer() {
  const connection = await amqp.connect("amqp://localhost");
  const channel = await connection.createChannel();

  // ✅ DIRECT exchange
  await channel.assertExchange("whatsapp.exchange", "direct", {
    durable: true,
  });

  const queue = await channel.assertQueue("whatsapp.queue", {
    durable: true,
  });

  // ✅ Exact routing
  await channel.bindQueue(
    queue.queue,
    "whatsapp.exchange",
    "whatsapp"
  );

  channel.prefetch(1);

  console.log("📲 WhatsApp consumer waiting...");

  channel.consume(queue.queue, async (msg) => {
    if (!msg) return;

    try {
      const payload = JSON.parse(msg.content.toString());
      console.log("📨 WhatsApp event received:", payload);

      // simulate WhatsApp send
      console.log("✅ WhatsApp message sent");

      channel.ack(msg);
    } catch (error) {
      console.error("❌ WhatsApp error:", error);
      channel.nack(msg, false, false);
    }
  });
}

whatsAppConsumer();
export default whatsAppConsumer;
