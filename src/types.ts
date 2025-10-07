export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  googleDriveConnected: boolean;
}

export interface FileOperation {
  id: string;
  userId: string;
  operationType: 'LIST' | 'DELETE' | 'MOVE' | 'RENAME' | 'UPLOAD' | 'SUMMARY';
  command: string;
  filePath?: string;
  destinationPath?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: any;
  aiSummary?: string;
  createdAt: string;
  completedAt?: string;
}

export interface DriveFile {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  modifiedAt: string;
  path: string;
}

export interface WhatsAppMessage {
  id: string;
  from: string;
  message: string;
  fileUrl?: string;
  timestamp: string;
  processed: boolean;
}
