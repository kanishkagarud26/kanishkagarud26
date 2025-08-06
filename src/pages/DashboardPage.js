import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import SearchAndFilter from '../components/SearchAndFilter';
import { getFileIcon, formatFileSize, formatDate } from '../utils/formatters';
import { Link } from '../Router';

function DashboardPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const { user } = useAuth();
  const { getStats, getRecentFiles, files} = useData();

  const filters = [
    { key: 'recent', label: 'Recent', icon: 'fas fa-clock' },
    { key: 'shared', label: 'Shared', icon: 'fas fa-share' },
    { key: 'favorites', label: 'Favorites', icon: 'fas fa-star' }
  ];

  const stats = getStats();
  const recentFiles = getRecentFiles(5);

  const statsCards = [
    { title: 'Total Files', count: stats.totalFiles, icon: 'fas fa-file-alt', class: 'files', color: 'text-success' },
    { title: 'Folders', count: stats.totalFolders, icon: 'fas fa-folder', class: 'folders', color: 'text-primary' },
    { title: 'Shared Links', count: stats.totalSharedLinks, icon: 'fas fa-share', class: 'shared', color: 'text-warning' },
    { title: 'Recent Activity', count: stats.recentActivity, icon: 'fas fa-clock', class: 'recent', color: 'text-danger' }
  ];

  
  const totalStorage = 10 * 1024 * 1024 * 1024; // 10 GB in bytes
  const usedStorage = files.reduce((sum, file) => sum + file.size, 0);   
  const usedPercentage = Math.min((usedStorage / totalStorage) * 100, 100);
  const formattedUsed = formatFileSize(usedStorage);
  const formattedTotal = formatFileSize(totalStorage);

  const getStorageBarColor = (percent) => {
    if (percent < 50) return 'bg-success';
    if (percent < 80) return 'bg-warning';
    return 'bg-danger';
  };

  const mostAccessed = [
    { id: 1, name: 'Intro.pdf', type: 'pdf', size: 1048576, accessCount: 12 },
  ];

  const handleSearch = (term) => setSearchTerm(term);
  const handleFilter = (filterKey) => {
    setActiveFilters(prev =>
      prev.includes(filterKey)
        ? prev.filter(f => f !== filterKey)
        : [...prev, filterKey]
    );
  };

  return (
    <div className="main-content p-4">
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="display-6 fw-bold">Dashboard</h1>
            <p className="text-muted">Welcome back, {user?.name}!</p>
          </div>
          <div className="text-end">
            <p className="small text-muted">Last login: Today at 9:30 AM</p>
          </div>
        </div>

        <SearchAndFilter 
          onSearch={handleSearch}
          onFilter={handleFilter}
          filters={filters}
          activeFilters={activeFilters}
          searchTerm={searchTerm}
        />

        <div className="row g-4 mb-4">
          {statsCards.map((stat, index) => (
            <div key={index} className="col-md-6 col-lg-3">
              <div className={`stats-card ${stat.class} h-100`}>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h3 className="fw-bold">{stat.count}</h3>
                    <p className="text-muted small mb-0">{stat.title}</p>
                  </div>
                  <i className={`${stat.icon} fa-2x ${stat.color}`}></i>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4">
          {/* Recent Activity */}
          <div className="col-lg-8">
            <div className="card-custom">
              <div className="card-header" style={{ 
                background: 'var(--muted)', 
                border: 'none', 
                borderBottom: '1px solid var(--border)',
                borderRadius: '12px 12px 0 0',
                padding: '1.5rem'
              }}>
                <h5 className="card-title mb-0">
                  <i className="fas fa-clock me-2"></i>
                  Recent Activity
                </h5>
              </div>
              <div className="card-body p-0">
                {recentFiles.length > 0 ? (
                  <div className="list-group list-group-flush">
                    {recentFiles.map((file) => (
                      <div key={file.id} className="list-group-item" style={{ background: 'var(--card)', border: 'none', borderBottom: '1px solid var(--border)' }}>
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center">
                            <i className={`${getFileIcon(file.type)} me-3`}></i>
                            <div>
                              <h6 className="mb-1">{file.name}</h6>
                              <p className="text-muted small mb-0">
                                {file.type} • {formatFileSize(file.size)}
                              </p>
                              {file.description && (
                                <p className="text-muted small mb-0 mt-1">
                                  <i className="fas fa-info-circle me-1"></i>
                                  {file.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <small className="text-muted">{formatDate(file.updatedAt)}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <i className="fas fa-file-alt fa-3x text-muted mb-3"></i>
                    <p className="text-muted">No recent activity</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Side Column */}
          <div className="col-lg-4">
            {/* Most Accessed */}
            <div className="card-custom mb-4">
              <div className="card-header" style={{
                background: 'var(--muted)',
                border: 'none',
                borderBottom: '1px solid var(--border)',
                borderRadius: '12px 12px 0 0',
                padding: '1.5rem'
              }}>
                <h6 className="card-title mb-0">
                  <i className="fas fa-chart-line me-2"></i>
                  Most Accessed
                </h6>
              </div>
              <div className="card-body">
                <ul className="list-group list-group-flush">
                  {mostAccessed.map(item => (
                    <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <i className={`${item.type === 'folder' ? 'fas fa-folder' : getFileIcon(item.type)} me-3`}></i>
                        <div>
                          <h6 className="mb-0">{item.name}</h6>
                          <small className="text-muted">
                            {item.type === 'folder' ? 'Folder' : formatFileSize(item.size)}
                          </small>
                        </div>
                      </div>
                      <span className="badge bg-secondary rounded-pill">{item.accessCount}x</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Storage Usage */}
            <div className="card-custom">
              <div className="card-header" style={{
                background: 'var(--muted)',
                border: 'none',
                borderBottom: '1px solid var(--border)',
                borderRadius: '12px 12px 0 0',
                padding: '1.5rem'
              }}>
                <h6 className="card-title mb-0">Storage Usage</h6>
              </div>
              <div className="card-body">
                <div style={{ padding: '0 1rem' }}>
                  <div className="progress" style={{ height: '10px' }}>
                    <div
                      className={`progress-bar ${getStorageBarColor(usedPercentage)}`}
                      role="progressbar"
                      style={{ width: `${usedPercentage}%` }}
                      aria-valuenow={usedPercentage}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    ></div>
                  </div>
                </div>
                <p className="small text-muted mt-2 text-center">
                  {formattedUsed} of {formattedTotal} used
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
