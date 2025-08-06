import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export function DataProvider({ children }) {
  const { user } = useAuth();

  const [folders, setFolders] = useState([
    {
      id: 1,
      name: 'Course Materials',
      parentId: null,
      path: 'Course Materials',
      updatedAt: new Date().toISOString(),
      userId: 1,
      description: 'Main folder for all course-related materials',
    },
    {
      id: 2,
      name: 'Assignments',
      parentId: null,
      path: 'Assignments',
      updatedAt: new Date().toISOString(),
      userId: 1,
      description: 'Student assignments and submissions',
    },
  ]);

  const [files, setFiles] = useState([
    {
      id: 1,
      name: 'Intro.pdf',
      type: 'application/pdf',
      size: 1048576,
      folderId: 1,
      updatedAt: new Date().toISOString(),
      userId: 1,
      description: 'Introductory document',
    },
  ]);

  const [shareableLinks, setShareableLinks] = useState([]);

  const addFile = (file) => {
    const newFile = {
      id: Date.now(),
      ...file,
      updatedAt: new Date().toISOString(),
      userId: user?.id || 1,
    };
    setFiles((prev) => [...prev, newFile]);
    return newFile;
  };

  const addFolder = (folder) => {
    const newFolder = {
      id: Date.now(),
      ...folder,
      updatedAt: new Date().toISOString(),
      userId: user?.id || 1,
    };
    setFolders((prev) => [...prev, newFolder]);
    return newFolder;
  };

  const deleteFile = (fileId) => {
    setFiles((prevFiles) => prevFiles.filter((file) => file.id !== fileId));
  };

  const deleteFolder = (folderId) => {
    const deleteRecursive = (id) => {
      const childFolders = folders.filter((f) => f.parentId === id);
      childFolders.forEach((f) => deleteRecursive(f.id));

      setFiles((prev) => prev.filter((file) => file.folderId !== id));
      setFolders((prev) => prev.filter((folder) => folder.id !== id));
    };

    deleteRecursive(folderId);
  };

  const createShareableLink = (fileId, startTime, endTime) => {
    const newLink = {
      id: Date.now(),
      fileId,
      userId: user?.id || 1,
      token: Math.random().toString(36).substr(2, 16),
      startTime,
      endTime,
      isActive: true,
      accessCount: 0,
      createdAt: new Date().toISOString(),
    };
    setShareableLinks((prev) => [...prev, newLink]);
    return newLink;
  };

  const getStats = () => ({
    totalFiles: files.length,
    totalFolders: folders.length,
    totalSharedLinks: shareableLinks.length,
    recentActivity: files.filter((f) => {
      const fileDate = new Date(f.updatedAt);
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return fileDate > dayAgo;
    }).length,
  });

  const getRecentFiles = (limit = 10) => {
    return files
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, limit);
  };

  const getFoldersByParent = (parentId) => {
    return folders.filter((f) => f.parentId === parentId);
  };

  const getFilesByFolder = (folderId) => {
    return files.filter((f) => f.folderId === folderId);
  };

  const searchFiles = (term) => {
    if (!term) return files;
    return files.filter(
      (f) =>
        f.name.toLowerCase().includes(term.toLowerCase()) ||
        (f.description &&
          f.description.toLowerCase().includes(term.toLowerCase()))
    );
  };

  const searchFolders = (term) => {
    if (!term) return folders;
    return folders.filter(
      (f) =>
        f.name.toLowerCase().includes(term.toLowerCase()) ||
        (f.description &&
          f.description.toLowerCase().includes(term.toLowerCase()))
    );
  };

  const getFolderById = (id) => folders.find((f) => f.id === id);

  const buildFolderTree = () => {
    const addChildren = (parentId, level = 0) => {
      const children = folders.filter((f) => f.parentId === parentId);
      return children.map((folder) => ({
        ...folder,
        level,
        children: addChildren(folder.id, level + 1),
      }));
    };
    return addChildren(null);
  };

  return (
    <DataContext.Provider
      value={{
        folders,
        files,
        shareableLinks,
        addFile,
        addFolder,
        deleteFile,
        deleteFolder,
        createShareableLink,
        getStats,
        getRecentFiles,
        getFoldersByParent,
        getFilesByFolder,
        searchFiles,
        searchFolders,
        getFolderById,
        buildFolderTree,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
}
