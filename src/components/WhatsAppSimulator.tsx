import { useState, useRef, useEffect } from 'react';
import { Send, FileText, CheckCheck, Info } from 'lucide-react';
import { parseWhatsAppCommand } from '../utils/commandParser';
import { MOCK_DRIVE_FILES, AI_SUMMARIES } from '../data/mockData';
import { DriveFile, FileOperation } from '../types';
import { formatFileSize, formatDate } from '../utils/commandParser';

interface Message {
  id: string;
  type: 'user' | 'bot';
  text: string;
  timestamp: string;
  status?: 'sending' | 'sent' | 'delivered';
}

export default function WhatsAppSimulator() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      text: 'Hello! I can help you manage your Google Drive. Try commands like:\n\n• LIST /FolderName\n• DELETE /path/file.pdf\n• MOVE /path/file.pdf /NewFolder\n• SUMMARY /FolderName\n• RENAME file.pdf newname.pdf\n• UPLOAD /FolderName filename.pdf',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>(MOCK_DRIVE_FILES);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const processCommand = async (command: string): Promise<string> => {
    const parsed = parseWhatsAppCommand(command);

    if (parsed.type === 'INVALID') {
      return `❌ Error: ${parsed.error}`;
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    switch (parsed.type) {
      case 'LIST': {
        const folderPath = parsed.folderPath!;
        const filesInFolder = driveFiles.filter(
          f => f.path.startsWith(folderPath) && f.path !== folderPath
        );

        if (filesInFolder.length === 0) {
          return `📁 Folder "${folderPath}" is empty or doesn't exist.`;
        }

        const fileList = filesInFolder
          .map(f => {
            const name = f.path.split('/').pop();
            const icon = f.type === 'folder' ? '📁' : '📄';
            const size = f.size ? ` (${formatFileSize(f.size)})` : '';
            return `${icon} ${name}${size}`;
          })
          .join('\n');

        return `📁 Files in ${folderPath}:\n\n${fileList}\n\nTotal: ${filesInFolder.length} item(s)`;
      }

      case 'DELETE': {
        const filePath = parsed.filePath!;
        const fileIndex = driveFiles.findIndex(f => f.path === filePath);

        if (fileIndex === -1) {
          return `❌ File "${filePath}" not found.`;
        }

        const newFiles = driveFiles.filter((_, i) => i !== fileIndex);
        setDriveFiles(newFiles);

        return `✅ Successfully deleted "${filePath}"`;
      }

      case 'MOVE': {
        const filePath = parsed.filePath!;
        const destPath = parsed.destinationPath!;
        const fileIndex = driveFiles.findIndex(f => f.path === filePath);

        if (fileIndex === -1) {
          return `❌ File "${filePath}" not found.`;
        }

        const fileName = filePath.split('/').pop()!;
        const newPath = `${destPath}/${fileName}`;

        const updatedFiles = [...driveFiles];
        updatedFiles[fileIndex] = { ...updatedFiles[fileIndex], path: newPath };
        setDriveFiles(updatedFiles);

        return `✅ Successfully moved to:\n${newPath}`;
      }

      case 'RENAME': {
        const oldPath = parsed.filePath!;
        const newFileName = parsed.newFileName!;
        const fileIndex = driveFiles.findIndex(f => f.path.endsWith(oldPath));

        if (fileIndex === -1) {
          return `❌ File "${oldPath}" not found.`;
        }

        const pathParts = driveFiles[fileIndex].path.split('/');
        pathParts[pathParts.length - 1] = newFileName;
        const newPath = pathParts.join('/');

        const updatedFiles = [...driveFiles];
        updatedFiles[fileIndex] = {
          ...updatedFiles[fileIndex],
          name: newFileName,
          path: newPath
        };
        setDriveFiles(updatedFiles);

        return `✅ Renamed successfully:\n${oldPath} → ${newFileName}`;
      }

      case 'UPLOAD': {
        const folderPath = parsed.folderPath!;
        const fileName = parsed.newFileName!;
        const newPath = `${folderPath}/${fileName}`;

        const newFile: DriveFile = {
          id: Date.now().toString(),
          name: fileName,
          type: 'file',
          size: Math.floor(Math.random() * 5000000) + 100000,
          modifiedAt: new Date().toISOString(),
          path: newPath,
        };

        setDriveFiles([...driveFiles, newFile]);

        return `✅ File uploaded successfully:\n${newPath}\nSize: ${formatFileSize(newFile.size!)}`;
      }

      case 'SUMMARY': {
        const folderPath = parsed.folderPath!;
        const summary = AI_SUMMARIES[folderPath];

        if (!summary) {
          return `❌ No summary available for "${folderPath}". This folder may be empty or contain unsupported file types.`;
        }

        const filesInFolder = driveFiles.filter(
          f => f.path.startsWith(folderPath) && f.type === 'file'
        );

        return `🤖 AI Summary for ${folderPath}:\n\n${summary}\n\n📊 Analyzed ${filesInFolder.length} file(s)`;
      }

      default:
        return '❌ Unknown command';
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: input,
      timestamp: new Date().toISOString(),
      status: 'sent',
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    const response = await processCommand(input);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      text: response,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, botMessage]);
    setIsProcessing(false);
  };

  const quickCommands = [
    'LIST /Reports',
    'SUMMARY /Reports',
    'LIST /Documents',
    'MOVE /Reports/Q3_Report.pdf /Archive',
  ];

  return (
    <div className="flex flex-col h-[600px]">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-4 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <FileText className="w-6 h-6 text-emerald-600" />
          </div>
          <div className="text-white">
            <h3 className="font-semibold">Drive Assistant</h3>
            <p className="text-xs text-emerald-100">Online</p>
          </div>
        </div>
      </div>

      <div className="bg-emerald-50 border-x border-emerald-100 p-3">
        <div className="flex items-start gap-2 text-sm">
          <Info className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
          <div className="text-emerald-800">
            <p className="font-medium mb-1">Try these commands:</p>
            <div className="flex flex-wrap gap-2">
              {quickCommands.map((cmd, i) => (
                <button
                  key={i}
                  onClick={() => setInput(cmd)}
                  className="text-xs bg-white hover:bg-emerald-100 px-2 py-1 rounded border border-emerald-200 transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.type === 'user'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white text-gray-900 border border-gray-200'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.text}</p>
              <div className="flex items-center justify-end gap-1 mt-1">
                <span className={`text-xs ${message.type === 'user' ? 'text-emerald-100' : 'text-gray-500'}`}>
                  {new Date(message.timestamp).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {message.type === 'user' && (
                  <CheckCheck className="w-3 h-3 text-emerald-100" />
                )}
              </div>
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t border-gray-200 p-4 rounded-b-lg">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a command..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
            disabled={isProcessing}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            className="bg-emerald-500 text-white p-2 rounded-full hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
