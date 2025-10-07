import { User, FileOperation, DriveFile } from '../types';

export const DEMO_USERS = [
  {
    email: 'demo@example.com',
    password: 'demo123',
    fullName: 'Demo User',
    phoneNumber: '+1234567890',
  },
  {
    email: 'john@example.com',
    password: 'john123',
    fullName: 'John Doe',
    phoneNumber: '+1987654321',
  },
];

export const MOCK_DRIVE_FILES: DriveFile[] = [
  {
    id: '1',
    name: 'Reports',
    type: 'folder',
    modifiedAt: '2025-10-05T10:30:00Z',
    path: '/Reports',
  },
  {
    id: '2',
    name: 'Q3_Report.pdf',
    type: 'file',
    size: 2457600,
    modifiedAt: '2025-10-05T10:30:00Z',
    path: '/Reports/Q3_Report.pdf',
  },
  {
    id: '3',
    name: 'Annual_Review.pdf',
    type: 'file',
    size: 3840000,
    modifiedAt: '2025-10-04T15:20:00Z',
    path: '/Reports/Annual_Review.pdf',
  },
  {
    id: '4',
    name: 'Archive',
    type: 'folder',
    modifiedAt: '2025-10-03T09:15:00Z',
    path: '/Archive',
  },
  {
    id: '5',
    name: 'old_report.pdf',
    type: 'file',
    size: 1024000,
    modifiedAt: '2025-09-20T11:45:00Z',
    path: '/Archive/old_report.pdf',
  },
  {
    id: '6',
    name: 'Documents',
    type: 'folder',
    modifiedAt: '2025-10-06T08:00:00Z',
    path: '/Documents',
  },
  {
    id: '7',
    name: 'meeting_notes.txt',
    type: 'file',
    size: 15360,
    modifiedAt: '2025-10-06T14:30:00Z',
    path: '/Documents/meeting_notes.txt',
  },
  {
    id: '8',
    name: 'proposal.docx',
    type: 'file',
    size: 512000,
    modifiedAt: '2025-10-05T16:45:00Z',
    path: '/Documents/proposal.docx',
  },
  {
    id: '9',
    name: 'Images',
    type: 'folder',
    modifiedAt: '2025-10-01T12:00:00Z',
    path: '/Images',
  },
  {
    id: '10',
    name: 'photo1.jpg',
    type: 'file',
    size: 2048000,
    modifiedAt: '2025-10-01T12:00:00Z',
    path: '/Images/photo1.jpg',
  },
];

export const MOCK_OPERATIONS: Omit<FileOperation, 'userId'>[] = [
  {
    id: '1',
    operationType: 'LIST',
    command: 'LIST /Reports',
    filePath: '/Reports',
    status: 'completed',
    result: {
      files: ['Q3_Report.pdf', 'Annual_Review.pdf'],
      count: 2,
    },
    createdAt: '2025-10-07T10:30:00Z',
    completedAt: '2025-10-07T10:30:05Z',
  },
  {
    id: '2',
    operationType: 'SUMMARY',
    command: 'SUMMARY /Reports',
    filePath: '/Reports',
    status: 'completed',
    result: {
      filesProcessed: 2,
    },
    aiSummary: 'The Reports folder contains 2 PDF files:\n\n1. Q3_Report.pdf - This document presents the Q3 financial performance with revenue growth of 23% YoY. Key highlights include successful product launches and expansion into new markets.\n\n2. Annual_Review.pdf - Comprehensive annual review covering all departments, achievements, challenges, and strategic goals for the upcoming year. Notable achievements include 35% customer growth and improved operational efficiency.',
    createdAt: '2025-10-07T09:15:00Z',
    completedAt: '2025-10-07T09:15:12Z',
  },
  {
    id: '3',
    operationType: 'MOVE',
    command: 'MOVE /Reports/old_report.pdf /Archive',
    filePath: '/Reports/old_report.pdf',
    destinationPath: '/Archive',
    status: 'completed',
    result: {
      newPath: '/Archive/old_report.pdf',
    },
    createdAt: '2025-10-06T14:20:00Z',
    completedAt: '2025-10-06T14:20:03Z',
  },
  {
    id: '4',
    operationType: 'RENAME',
    command: 'RENAME meeting_notes.txt team_meeting_oct6.txt',
    filePath: '/Documents/meeting_notes.txt',
    status: 'completed',
    result: {
      newName: 'team_meeting_oct6.txt',
    },
    createdAt: '2025-10-06T16:00:00Z',
    completedAt: '2025-10-06T16:00:02Z',
  },
  {
    id: '5',
    operationType: 'UPLOAD',
    command: 'UPLOAD /Reports new_report.pdf',
    filePath: '/Reports/new_report.pdf',
    status: 'completed',
    result: {
      fileId: 'file_123abc',
      size: 1536000,
    },
    createdAt: '2025-10-05T11:45:00Z',
    completedAt: '2025-10-05T11:45:08Z',
  },
  {
    id: '6',
    operationType: 'DELETE',
    command: 'DELETE /Archive/temp_file.pdf',
    filePath: '/Archive/temp_file.pdf',
    status: 'completed',
    result: {
      deletedAt: '2025-10-04T13:30:05Z',
    },
    createdAt: '2025-10-04T13:30:00Z',
    completedAt: '2025-10-04T13:30:05Z',
  },
];

export const AI_SUMMARIES: Record<string, string> = {
  '/Reports': 'The Reports folder contains 2 PDF files:\n\n1. Q3_Report.pdf - This document presents the Q3 financial performance with revenue growth of 23% YoY. Key highlights include successful product launches and expansion into new markets.\n\n2. Annual_Review.pdf - Comprehensive annual review covering all departments, achievements, challenges, and strategic goals for the upcoming year. Notable achievements include 35% customer growth and improved operational efficiency.',
  '/Documents': 'The Documents folder contains 2 files:\n\n1. meeting_notes.txt - Notes from weekly team meetings covering project updates, action items, and deadlines. Key discussion points include new feature requirements and resource allocation.\n\n2. proposal.docx - Business proposal for Q4 initiatives including budget requirements, timeline, and expected ROI. Proposes investment in automation tools and team expansion.',
  '/Archive': 'The Archive folder contains historical files:\n\n1. old_report.pdf - Previous quarter financial report showing steady growth and market performance. Useful for historical comparison and trend analysis.',
};
