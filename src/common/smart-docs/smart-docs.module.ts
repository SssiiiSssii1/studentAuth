import { DynamicModule, Global, Module, Type } from '@nestjs/common'
import {
  CircularReferenceResolverService,
  SchemaRegistryService,
  SwaggerEnhancerService,
} from './services'
import { SwaggerDocumentTransformer } from './transformers'
// Import schemas registry to ensure all schemas are loaded
import './schemas.registry'

export interface SmartDocsModuleOptions {
  // Schema registry options
  schemas?: {
    autoRegister?: boolean
    registerClasses?: Type<any>[]
    excludeClasses?: Type<any>[]
  }

  // Global options
  enableCircularReferenceResolution?: boolean
  enableAutomaticErrorDocumentation?: boolean
  enableKubbOptimizations?: boolean
  enableGlobalSchemaTransforms?: boolean
}

@Global()
@Module({})
export class SmartDocsModule {
  static forRoot(options: SmartDocsModuleOptions = {}): DynamicModule {
    const providers = [
      SchemaRegistryService,
      SwaggerEnhancerService,
      CircularReferenceResolverService,
      SwaggerDocumentTransformer,
      {
        provide: 'SMART_DOCS_OPTIONS',
        useValue: {
          enableCircularReferenceResolution: options.enableCircularReferenceResolution ?? true,
          enableAutomaticErrorDocumentation: options.enableAutomaticErrorDocumentation ?? true,
          enableKubbOptimizations: options.enableKubbOptimizations ?? true,
          enableGlobalSchemaTransforms: options.enableGlobalSchemaTransforms ?? true,
          ...options,
        },
      },
    ]

    return {
      module: SmartDocsModule,
      providers,
      exports: [
        SchemaRegistryService,
        SwaggerEnhancerService,
        CircularReferenceResolverService,
        SwaggerDocumentTransformer,
      ],
    }
  }

  static forFeature(schemas: Type<any>[]): DynamicModule {
    return {
      module: SmartDocsModule,
      providers: [
        {
          provide: 'FEATURE_SCHEMAS',
          useValue: schemas,
        },
      ],
    }
  }
}
