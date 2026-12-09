export const STORAGE_PROVIDER = Symbol('STORAGE_PROVIDER');

export interface UploadFileInput {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  folder: string;
}

export interface UploadedFileResult {
  url: string;
  key: string;
  sizeBytes: number;
  mimeType: string;
}

export interface StorageProvider {
  upload(input: UploadFileInput): Promise<UploadedFileResult>;
  delete(key: string): Promise<void>;
}
