import "reflect-metadata";
import express from "express";
import { useExpressServer } from "routing-controllers";
import { AppDataSource } from "./data-source";
import fileUpload from 'express-fileupload';
import { initRabbitMQ } from "./services/rabbitmq.service";
import startEmailConsumer from "./services/email.consumer.service";
import whatsAppConsumer from "./services/whatsapp.consumer";
// import consume from "./services/rabbitmq.service";

AppDataSource.initialize()
  .then(async() => {
    console.log("✅ Database connected");
    await initRabbitMQ(); // ⭐ IMPORTANT
    await startEmailConsumer(); // ⭐ IMPORTANT
    await whatsAppConsumer(); // ⭐ IMPORTANT

    const app = express();
    // Add body parsing middleware with limits to prevent form errors
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    app.use(fileUpload({
      limits: { fileSize: 1000 * 1024 * 1024 }, // 10 MB
      abortOnLimit: true,
      useTempFiles: false,
    }));

    // Body parsers
    app.use(express.json({ limit: '1000mb' }));
    app.use(express.urlencoded({ limit: '1000mb', extended: false }));
    useExpressServer(app, {
      controllers: [__dirname + "/controllers/**/*.ts"],
      middlewares: [__dirname + "/middlewares/**/*.ts"],
      defaultErrorHandler: false,
      validation: true,
      classTransformer: true,
    });
    console.log("MONGO_URI:", process.env.MONGO_URI);
    app.get('/', async (req, res) => {
      console.log("🚀 Server running successfully");
      // await consume()
      return res.status(200).json({
        message: "Server running successfully 🚀"
      });
    });

    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => console.log("❌ DB Error:", error));
