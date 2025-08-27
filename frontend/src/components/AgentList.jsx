import React, { useState } from 'react';
import { toast } from 'react-toastify';
import ConfirmationModal from './ConfirmationModal';
import EditAgentModal from './EditAgentModal';
import './AgentList.css';
const AgentList = ({
  agents,
  loading,
  pagination,
  sortConfig,
  onAgentUpdated,
  onAgentDeleted,
  onPageChange,
  onSortChange,
  onPageSizeChange
}) => {
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    agent: null
  });
  const [editModal, setEditModal] = useState({
    isOpen: false,
    agent: null
  });
  const [deletingId, setDeletingId] = useState(null);
  const handleSort = (field) => {
    const newOrder = sortConfig.sortBy === field && sortConfig.order === 'asc' ? 'desc' : 'asc';
    onSortChange(field, newOrder);
  };
  const handleDeleteClick = (agent) => {
    setDeleteModal({
      isOpen: true,
      agent
    });
  };
  const handleDeleteConfirm = async () => {
    const agent = deleteModal.agent;
    setDeletingId(agent._id);
    try {
      const response = await fetch(`/api/agents/${agent._id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (response.ok) {
        onAgentDeleted(agent._id);
        setDeleteModal({ isOpen: false, agent: null });
      } else {
        const data = await response.json();
        toast.error(data.message || 'Failed to delete agent');
      }
    } catch (error) {
      console.error('Error deleting agent:', error);
      toast.error('Failed to delete agent. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };
  const handleEditClick = (agent) => {
    setEditModal({
      isOpen: true,
      agent
    });
  };
  const handleEditSuccess = (updatedAgent) => {
    onAgentUpdated(updatedAgent);
    setEditModal({ isOpen: false, agent: null });
  };
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  const getSortIcon = (field) => {
    if (sortConfig.sortBy !== field) {
      return '↕️';
    }
    return sortConfig.order === 'asc' ? '↑' : '↓';
  };
  const getPageNumbers = () => {
    const pages = [];
    const { currentPage, totalPages } = pagination;
    pages.push(1);
    if (currentPage > 3) {
      pages.push('...');
    }
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }
    if (currentPage < totalPages - 2) {
      pages.push('...');
    }
    if (totalPages > 1 && !pages.includes(totalPages)) {
      pages.push(totalPages);
    }
    return pages;
  };
  if (loading) {
    return (
      <div className="agent-list-loading">
        <p>Loading agents...</p>
      </div>
    );
  }
  if (agents.length === 0) {
    return (
      <div className="agent-list-empty">
        <div className="empty-icon">👥</div>
        <h3>No Agents Found</h3>
        <p>Start by creating your first agent using the form above.</p>
      </div>
    );
  }
  return (
    <div className="agent-list">
      {}
      <div className="list-controls">
        <div className="page-size-control">
          <label htmlFor="pageSize">Show:</label>
          <select
            id="pageSize"
            value={pagination.limit}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>
        <div className="results-info">
          Showing {Math.min((pagination.currentPage - 1) * pagination.limit + 1, pagination.totalCount)} to{' '}
          {Math.min(pagination.currentPage * pagination.limit, pagination.totalCount)} of{' '}
          {pagination.totalCount} agents
        </div>
      </div>
      {}
      <div className="table-container">
        <table className="agent-table">
          <thead>
            <tr>
              <th 
                className="sortable"
                onClick={() => handleSort('name')}
              >
                Name {getSortIcon('name')}
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('email')}
              >
                Email {getSortIcon('email')}
              </th>
              <th>Mobile Number</th>
              <th 
                className="sortable"
                onClick={() => handleSort('createdAt')}
              >
                Created {getSortIcon('createdAt')}
              </th>
              <th className="actions-column">Actions</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => (
              <tr key={agent._id}>
                <td className="agent-name">
                  <div className="name-container">
                    <span className="name">{agent.name}</span>
                  </div>
                </td>
                <td className="agent-email">{agent.email}</td>
                <td className="agent-mobile">{agent.mobileNumber}</td>
                <td className="agent-created">{formatDate(agent.createdAt)}</td>
                <td className="agent-actions">
                  <div className="action-buttons">
                    <button
                      className="btn btn-edit"
                      onClick={() => handleEditClick(agent)}
                      title="Edit agent"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDeleteClick(agent)}
                      disabled={deletingId === agent._id}
                      title="Delete agent"
                    >
                      {deletingId === agent._id ? '⏳' : '🗑️'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => onPageChange(pagination.currentPage - 1)}
            disabled={!pagination.hasPrevPage}
          >
            ← Previous
          </button>
          <div className="page-numbers">
            {getPageNumbers().map((page, index) => (
              <button
                key={index}
                className={`page-number ${page === pagination.currentPage ? 'active' : ''} ${page === '...' ? 'ellipsis' : ''}`}
                onClick={() => page !== '...' && onPageChange(page)}
                disabled={page === '...'}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            className="pagination-btn"
            onClick={() => onPageChange(pagination.currentPage + 1)}
            disabled={!pagination.hasNextPage}
          >
            Next →
          </button>
        </div>
      )}
      {}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Delete Agent"
        message={`Are you sure you want to delete "${deleteModal.agent?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, agent: null })}
        isLoading={deletingId === deleteModal.agent?._id}
        type="danger"
      />
      {}
      <EditAgentModal
        isOpen={editModal.isOpen}
        agent={editModal.agent}
        onSuccess={handleEditSuccess}
        onCancel={() => setEditModal({ isOpen: false, agent: null })}
      />
    </div>
  );
};
export default AgentList;
