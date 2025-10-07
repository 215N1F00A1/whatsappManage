import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { MOCK_OPERATIONS } from '../data/mockData';
import { FileOperation } from '../types';
import { formatDate } from '../utils/commandParser';
import { List, Trash2, FolderInput, File as FileEdit, Upload, Brain, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';

export default function OperationHistory() {
  const { user } = useAuth();
  const [expandedOps, setExpandedOps] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<string>('all');

  const operations: FileOperation[] = MOCK_OPERATIONS.map(op => ({
    ...op,
    userId: user!.id,
  }));

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedOps);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedOps(newExpanded);
  };

  const getOperationIcon = (type: FileOperation['operationType']) => {
    switch (type) {
      case 'LIST':
        return <List className="w-5 h-5" />;
      case 'DELETE':
        return <Trash2 className="w-5 h-5" />;
      case 'MOVE':
        return <FolderInput className="w-5 h-5" />;
      case 'RENAME':
        return <FileEdit className="w-5 h-5" />;
      case 'UPLOAD':
        return <Upload className="w-5 h-5" />;
      case 'SUMMARY':
        return <Brain className="w-5 h-5" />;
    }
  };

  const getOperationColor = (type: FileOperation['operationType']) => {
    switch (type) {
      case 'LIST':
        return 'bg-blue-100 text-blue-600';
      case 'DELETE':
        return 'bg-red-100 text-red-600';
      case 'MOVE':
        return 'bg-purple-100 text-purple-600';
      case 'RENAME':
        return 'bg-orange-100 text-orange-600';
      case 'UPLOAD':
        return 'bg-green-100 text-green-600';
      case 'SUMMARY':
        return 'bg-teal-100 text-teal-600';
    }
  };

  const getStatusIcon = (status: FileOperation['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const filteredOperations =
    filterType === 'all'
      ? operations
      : operations.filter(op => op.operationType === filterType);

  const operationTypes = [
    { value: 'all', label: 'All Operations' },
    { value: 'LIST', label: 'List' },
    { value: 'DELETE', label: 'Delete' },
    { value: 'MOVE', label: 'Move' },
    { value: 'RENAME', label: 'Rename' },
    { value: 'UPLOAD', label: 'Upload' },
    { value: 'SUMMARY', label: 'Summary' },
  ];

  const stats = {
    total: operations.length,
    completed: operations.filter(op => op.status === 'completed').length,
    failed: operations.filter(op => op.status === 'failed').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Operation History</h3>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {operationTypes.map(type => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <div className="text-2xl font-bold text-blue-700">{stats.total}</div>
          <div className="text-sm text-blue-600">Total Operations</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
          <div className="text-2xl font-bold text-green-700">{stats.completed}</div>
          <div className="text-sm text-green-600">Completed</div>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-700">{stats.failed}</div>
          <div className="text-sm text-gray-600">Failed</div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredOperations.length === 0 ? (
          <div className="text-center py-12 border border-gray-200 rounded-lg">
            <p className="text-gray-500">No operations found</p>
          </div>
        ) : (
          filteredOperations.map(operation => {
            const isExpanded = expandedOps.has(operation.id);

            return (
              <div
                key={operation.id}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50"
                  onClick={() => toggleExpand(operation.id)}
                >
                  <div className={`p-2 rounded-lg ${getOperationColor(operation.operationType)}`}>
                    {getOperationIcon(operation.operationType)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">
                        {operation.operationType}
                      </h4>
                      {getStatusIcon(operation.status)}
                    </div>
                    <p className="text-sm text-gray-600 truncate font-mono">
                      {operation.command}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-900 font-medium">
                      {formatDate(operation.createdAt)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(operation.createdAt).toLocaleTimeString()}
                    </p>
                  </div>

                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-200 bg-gray-50 p-4 space-y-3">
                    {operation.filePath && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">File Path</p>
                        <p className="text-sm text-gray-900 font-mono break-all">
                          {operation.filePath}
                        </p>
                      </div>
                    )}

                    {operation.destinationPath && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Destination</p>
                        <p className="text-sm text-gray-900 font-mono break-all">
                          {operation.destinationPath}
                        </p>
                      </div>
                    )}

                    {operation.result && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Result</p>
                        <pre className="text-sm text-gray-900 bg-white p-3 rounded border border-gray-200 overflow-x-auto">
                          {JSON.stringify(operation.result, null, 2)}
                        </pre>
                      </div>
                    )}

                    {operation.aiSummary && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">AI Summary</p>
                        <div className="bg-white p-3 rounded border border-gray-200">
                          <p className="text-sm text-gray-900 whitespace-pre-wrap">
                            {operation.aiSummary}
                          </p>
                        </div>
                      </div>
                    )}

                    {operation.completedAt && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Completed At</p>
                        <p className="text-sm text-gray-900">
                          {new Date(operation.completedAt).toLocaleString()}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                      <span className="text-xs text-gray-500">
                        Operation ID: {operation.id}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          operation.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : operation.status === 'failed'
                            ? 'bg-red-100 text-red-700'
                            : operation.status === 'processing'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {operation.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
