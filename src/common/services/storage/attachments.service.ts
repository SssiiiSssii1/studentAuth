// import { BadRequestException, Inject, Injectable, Logger } from "@nestjs/common"
// import { StorageService } from "./storage.service"
// import { StorageLocationsEnum, StorageLocationsType } from "./storage.constants"
// import { getExtension, getMimeType, transformB64ImageUriToBuffer } from "../../utils/file.utils"


// @Injectable()
// export class AttachmentService {
//   private readonly logger = new Logger(AttachmentService.name)

//   @Inject(StorageService)
//   private readonly storageService: StorageService

//    async uploadSingleAttachment(
//     base64File: string,
//     userId: string,
//     attachmentSource:string,
//     storageLocation: StorageLocationsType= StorageLocationsEnum.MAHASEELDEV,
//   ): Promise<string> {
//     const baseFileName = `${attachmentSource}/${userId}/${Date.now()}`
//     const mimetype = getMimeType(base64File)
//     if (!mimetype) {
//       throw new BadRequestException('InvalidMimeType')
//     }
//     const ext = getExtension(mimetype)

//     if (!ext) {
//       throw new BadRequestException('InvalidFileType')
//     }

//      const fileName = `${baseFileName}${ext}`
//     const bufferFile= transformB64ImageUriToBuffer(base64File)
//    return await this.storageService.writeFileFromBuffer(
//       fileName,
//       bufferFile,
//       storageLocation,
//       mimetype,
//     )

//   }
//    async deleteFile(identifier: string){
//     return await this.storageService.deleteFile(identifier);
  
//   }
//   async getFileUrl(file:string){
//     return await this.storageService.generateSignedUrl(file);
//   }
// }
