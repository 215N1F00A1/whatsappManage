export interface ParsedCommand {
  type: 'LIST' | 'DELETE' | 'MOVE' | 'RENAME' | 'UPLOAD' | 'SUMMARY' | 'INVALID';
  folderPath?: string;
  filePath?: string;
  destinationPath?: string;
  newFileName?: string;
  error?: string;
}

export function parseWhatsAppCommand(message: string): ParsedCommand {
  const trimmed = message.trim();

  if (trimmed.startsWith('LIST ')) {
    const folderPath = trimmed.substring(5).trim();
    if (!folderPath.startsWith('/')) {
      return { type: 'INVALID', error: 'Folder path must start with /' };
    }
    return { type: 'LIST', folderPath };
  }

  if (trimmed.startsWith('DELETE ')) {
    const filePath = trimmed.substring(7).trim();
    if (!filePath.startsWith('/')) {
      return { type: 'INVALID', error: 'File path must start with /' };
    }
    return { type: 'DELETE', filePath };
  }

  if (trimmed.startsWith('MOVE ')) {
    const parts = trimmed.substring(5).trim().split(/\s+/);
    if (parts.length < 2) {
      return { type: 'INVALID', error: 'MOVE requires source and destination paths' };
    }
    const filePath = parts[0];
    const destinationPath = parts[1];
    if (!filePath.startsWith('/') || !destinationPath.startsWith('/')) {
      return { type: 'INVALID', error: 'Paths must start with /' };
    }
    return { type: 'MOVE', filePath, destinationPath };
  }

  if (trimmed.startsWith('RENAME ')) {
    const parts = trimmed.substring(7).trim().split(/\s+/);
    if (parts.length < 2) {
      return { type: 'INVALID', error: 'RENAME requires current filename and new filename' };
    }
    const filePath = parts[0];
    const newFileName = parts[1];
    return { type: 'RENAME', filePath, newFileName };
  }

  if (trimmed.startsWith('UPLOAD ')) {
    const parts = trimmed.substring(7).trim().split(/\s+/);
    if (parts.length < 2) {
      return { type: 'INVALID', error: 'UPLOAD requires folder path and filename' };
    }
    const folderPath = parts[0];
    const newFileName = parts[1];
    if (!folderPath.startsWith('/')) {
      return { type: 'INVALID', error: 'Folder path must start with /' };
    }
    return { type: 'UPLOAD', folderPath, newFileName };
  }

  if (trimmed.startsWith('SUMMARY ')) {
    const folderPath = trimmed.substring(8).trim();
    if (!folderPath.startsWith('/')) {
      return { type: 'INVALID', error: 'Folder path must start with /' };
    }
    return { type: 'SUMMARY', folderPath };
  }

  return {
    type: 'INVALID',
    error: 'Unknown command. Valid commands: LIST, DELETE, MOVE, RENAME, UPLOAD, SUMMARY'
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}
