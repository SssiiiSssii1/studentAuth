import { CustomConfigService } from '@common/config'
import { LoggingInterceptor } from '@common/interceptors'
import { SwaggerEnhancerService } from '@common/smart-docs'
import fastifyCompress from '@fastify/compress'
import fastifyCookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import fastifyMultipart from '@fastify/multipart'
import { Logger, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter } from '@nestjs/platform-fastify'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from '@src/app.module'
import { FastifyReply, FastifyRequest } from 'fastify'

process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  const rejectionLogger = new Logger('UnhandledPromiseRejection')
  rejectionLogger.error(
    `Promise rejection occurred: ${promise instanceof Promise ? promise : JSON.stringify(promise)}, Reason: ${reason}`,
    reason instanceof Error ? reason.stack : reason,
  )
})

process.on('uncaughtException', (error: Error) => {
  const exceptionLogger = new Logger('UncaughtException')
  exceptionLogger.error(
    `Unhandled exception caught: ${error.message}, Stack trace: ${error.stack}`,
    error,
  )
})

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new FastifyAdapter())
  const logger = new Logger('ApplicationBootstrap')

  const configService = app.get(CustomConfigService)

  // Register interceptors and pipes
  app.useGlobalInterceptors(new LoggingInterceptor())
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  const fastifyInstance = app.getHttpAdapter().getInstance()

  await fastifyInstance.register(fastifyCookie, {
    secret: configService.getJwtSecret(),
  })

  await fastifyInstance.register(fastifyCompress, {
    global: true,
    threshold: 2048,
    encodings: ['gzip'],
    zlibOptions: { level: 2 },
    onUnsupportedRequest: (req: FastifyRequest, res: FastifyReply) => {
      if (req.url?.startsWith('/apidoc')) return false
      return true
    },
  })

  // Register helmet for security
  fastifyInstance.register(helmet, {
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
  })

  //if there is fileuploads or something
  fastifyInstance.register(fastifyMultipart)

  // Register the content parser (for file uploads)
  // fastifyInstance.register(contentParser)

  app.enableCors({
    origin: configService.getAllowedOrigins(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });


  // Setup Swagger documentation (only in dev mode)
  if (configService.isDev()) {
    const swaggerOptions = {
      customSiteTitle: 'Krakenz Delivery API Documentation',
      customCss: `
        .topbar { display: none; }
        .swagger-ui .info { margin: 20px 0; }
      `,
      swaggerOptions: {
        docExpansion: 'none',
        filter: true,
        showRequestDuration: true,
        defaultModelsExpandDepth: 1,
      },
    }

    const swaggerConfig = new DocumentBuilder()
      .setTitle('Krakenz API')
      .setDescription('Krakenz API Documentation')
      .setVersion('1.0')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
      .addCookieAuth('authentication')
      .addSecurityRequirements('bearer')
      .addSecurityRequirements('cookie')
      .build()

    const document = SwaggerModule.createDocument(app, swaggerConfig)

    // Enhance document with smart-docs features
    const swaggerEnhancer = app.get(SwaggerEnhancerService)
    const enhancedDocument = swaggerEnhancer.enhanceOpenAPIDocument(document)

    SwaggerModule.setup('apidoc', app, enhancedDocument, swaggerOptions)
    logger.log('Swagger UI is available at /apidoc')
  }

  // Start listening
  await app.listen(Number(configService.getPort()), configService.getHost())
  logger.log(`Application is running on: ${await app.getUrl()}`)
  logger.log(`docs is available on: ${await app.getUrl()}/apidoc`)
}

bootstrap()
