import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import SearchAndFilter from '../components/SearchAndFilter';
import BreadcrumbNav from '../components/BreadcrumbNav';
import ShareableLinkModal from '../components/ShareableLinkModal';
import { getFileIcon, formatFileSize } from '../utils/formatters';
import axios from 'axios';

function ManageFilesPage() {
  const [currentPath, setCurrentPath] = useState('');
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [notes, setNotes] = useState([]);

  const { user } = useData(); // Get logged-in instructor
  const instructorId = user?._id;

  useEffect(() => {
    if (instructorId) fetchNotes();
  }, [instructorId]);

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`/api/notes/recent/${instructorId}`);
      setNotes(res.data || []);
    } catch (err) {
      console.error('Failed to fetch notes', err);
    }
  };

  const handleSearch = (term) => setSearchTerm(term);

  const handleFilter = (filterKey) => {
    setActiveFilters(prev =>
      prev.includes(filterKey)
        ? prev.filter(f => f !== filterKey)
        : [...prev, filterKey]
    );
  };

  const handleShareFile = (file) => {
    setSelectedFile(file);
    setShowShareModal(true);
  };

  const handleDeleteConfirm = async (note) => {
    const password = prompt(`Enter your password to delete "${note.title}"`);

    if (!password) return;

    if (window.confirm(`Are you sure you want to delete "${note.title}"?`)) {
      try {
        await axios.delete(`/api/notes/${note._id}`, {
          data: { password },
        });
        setNotes(prev => prev.filter(n => n._id !== note._id));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete note');
      }
    }
  };

  const filteredNotes = notes.filter(note => {
    if (searchTerm && !note.title.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }

    if (activeFilters.includes('documents')) {
      return ['pdf', 'doc', 'docx', 'txt'].some(ext => note.fileUrl.toLowerCase().includes(ext));
    }

    if (activeFilters.includes('images')) {
      return ['jpg', 'jpeg', 'png', 'gif'].some(ext => note.fileUrl.toLowerCase().includes(ext));
    }

    return true;
  });

  return (
    <div className="main-content p-4">
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="display-6 fw-bold">Manage Files</h1>
            <p className="text-muted">Organize and share your documents</p>
          </div>
        </div>

        <SearchAndFilter
          onSearch={handleSearch}
          onFilter={handleFilter}
          filters={[
            { key: 'documents', label: 'Documents', icon: 'fas fa-file-alt' },
            { key: 'images', label: 'Images', icon: 'fas fa-image' },
          ]}
          activeFilters={activeFilters}
          searchTerm={searchTerm}
        />

        <BreadcrumbNav path={currentPath} onNavigate={() => {}} />

        <div className="card-custom">
          <div className="card-header">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">
                <i className="fas fa-folder-open me-2"></i>
                Your Files ({filteredNotes.length} items)
              </h5>
              <div className="btn-group">
                <button className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setViewMode('list')}>
                  <i className="fas fa-list"></i>
                </button>
                <button className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setViewMode('grid')}>
                  <i className="fas fa-th"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="card-body">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-folder-open fa-3x text-muted mb-3"></i>
                <p className="text-muted">No files to display</p>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4' : 'list-group list-group-flush'}>
                {filteredNotes.map(note => (
                  viewMode === 'grid' ? (
                    <div key={note._id} className="col">
                      <div className="card-custom p-3 h-100">
                        <div className="text-center mb-3">
                          <i className={`${getFileIcon(note.fileUrl)} fa-3x mb-2`}></i>
                          <h6 className="fw-bold text-truncate">{note.title}</h6>
                          <p className="text-muted small mb-1">{note.subjectId?.name || ''}</p>
                          <p className="text-muted small">{formatFileSize(note.fileSize)}</p>
                        </div>
                        <div className="d-flex justify-content-between">
                          <button className="btn btn-sm btn-info-custom" onClick={() => handleShareFile(note)}>
                            <i className="fas fa-share me-1"></i> Share
                          </button>
                          <button className="btn btn-sm btn-danger-custom" onClick={() => handleDeleteConfirm(note)}>
                            <i className="fas fa-trash-alt me-1"></i> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div key={note._id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <i className={`${getFileIcon(note.fileUrl)} fa-lg me-3`}></i>
                        <div>
                          <h6 className="mb-0">{note.title}</h6>
                          <small className="text-muted">{formatFileSize(note.fileSize)}</small>
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="btn-group">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => handleShareFile(note)}>
                            <i className="fas fa-share me-1"></i> Share
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteConfirm(note)}>
                            <i className="fas fa-trash-alt me-1"></i> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ShareableLinkModal show={showShareModal} onClose={() => setShowShareModal(false)} file={selectedFile} />
    </div>
  );
}

export default ManageFilesPage;
