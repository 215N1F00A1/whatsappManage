import { useState } from 'react';
import { Folder, File, ChevronRight, ChevronDown, HardDrive } from 'lucide-react';
import { MOCK_DRIVE_FILES } from '../data/mockData';
import { DriveFile } from '../types';
import { formatFileSize, formatDate } from '../utils/commandParser';

export default function DriveManager() {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['/']));
  const [selectedFile, setSelectedFile] = useState<DriveFile | null>(null);

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const buildFileTree = () => {
    const folders: Record<string, DriveFile[]> = { '/': [] };

    MOCK_DRIVE_FILES.forEach(file => {
      const pathParts = file.path.split('/').filter(Boolean);
      const parentPath = pathParts.length > 1 ? '/' + pathParts.slice(0, -1).join('/') : '/';

      if (!folders[parentPath]) {
        folders[parentPath] = [];
      }
      folders[parentPath].push(file);
    });

    return folders;
  };

  const fileTree = buildFileTree();

  const renderFileTree = (path: string, level: number = 0) => {
    const items = fileTree[path] || [];
    const isExpanded = expandedFolders.has(path);

    return items.map(item => {
      const isFolder = item.type === 'folder';
      const hasChildren = isFolder && fileTree[item.path]?.length > 0;
      const isFolderExpanded = expandedFolders.has(item.path);

      return (
        <div key={item.id}>
          <div
            className={`flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer rounded-lg transition-colors ${
              selectedFile?.id === item.id ? 'bg-emerald-50' : ''
            }`}
            style={{ paddingLeft: `${level * 20 + 12}px` }}
            onClick={() => {
              if (isFolder) {
                toggleFolder(item.path);
              }
              setSelectedFile(item);
            }}
          >
            {isFolder ? (
              <div className="flex items-center gap-1">
                {hasChildren && (
                  isFolderExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  )
                )}
                <Folder className="w-5 h-5 text-blue-500" />
              </div>
            ) : (
              <File className="w-5 h-5 text-gray-400 ml-5" />
            )}
            <span className="text-sm text-gray-700 flex-1">{item.name}</span>
            {item.size && (
              <span className="text-xs text-gray-500">{formatFileSize(item.size)}</span>
            )}
          </div>
          {isFolder && isFolderExpanded && hasChildren && renderFileTree(item.path, level + 1)}
        </div>
      );
    });
  };

  const stats = {
    totalFiles: MOCK_DRIVE_FILES.filter(f => f.type === 'file').length,
    totalFolders: MOCK_DRIVE_FILES.filter(f => f.type === 'folder').length,
    totalSize: MOCK_DRIVE_FILES.reduce((acc, f) => acc + (f.size || 0), 0),
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">File Browser</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <HardDrive className="w-4 h-4" />
            <span>Google Drive</span>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-emerald-600">{stats.totalFolders}</div>
            <div className="text-xs text-gray-600">Folders</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalFiles}</div>
            <div className="text-xs text-gray-600">Files</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-teal-600">{formatFileSize(stats.totalSize)}</div>
            <div className="text-xs text-gray-600">Total Size</div>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg max-h-[400px] overflow-y-auto">
          <div className="p-2 space-y-1">
            {renderFileTree('/', 0)}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Details</h3>
        {selectedFile ? (
          <div className="border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="flex items-center gap-3">
              {selectedFile.type === 'folder' ? (
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Folder className="w-8 h-8 text-blue-600" />
                </div>
              ) : (
                <div className="p-3 bg-gray-100 rounded-lg">
                  <File className="w-8 h-8 text-gray-600" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-gray-900 truncate">{selectedFile.name}</h4>
                <p className="text-sm text-gray-500">
                  {selectedFile.type === 'folder' ? 'Folder' : 'File'}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Path</p>
                <p className="text-sm text-gray-900 font-mono break-all">{selectedFile.path}</p>
              </div>

              {selectedFile.size && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Size</p>
                  <p className="text-sm text-gray-900">{formatFileSize(selectedFile.size)}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-500 mb-1">Modified</p>
                <p className="text-sm text-gray-900">{formatDate(selectedFile.modifiedAt)}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Full Date</p>
                <p className="text-sm text-gray-900">
                  {new Date(selectedFile.modifiedAt).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <p className="text-xs text-gray-500 mb-2">Quick Actions</p>
              <div className="space-y-2">
                <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded border border-gray-200 transition-colors">
                  View in Drive
                </button>
                {selectedFile.type === 'file' && (
                  <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded border border-gray-200 transition-colors">
                    Download
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg p-8 text-center">
            <div className="text-gray-400 mb-2">
              <File className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-sm text-gray-500">
              Select a file or folder to view details
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
