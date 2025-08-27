import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import AddAgentForm from '../components/AddAgentForm';
import AgentList from '../components/AgentList';
import './AgentManagementPage.css';
const AgentManagementPage = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [sortConfig, setSortConfig] = useState({
    sortBy: 'createdAt',
    order: 'desc'
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const fetchAgents = async (page = 1, limit = 10, sortBy = 'createdAt', order = 'desc') => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/agents?page=${page}&limit=${limit}&sortBy=${sortBy}&order=${order}`,
        {
          method: 'GET',
          credentials: 'include', 
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      const data = await response.json();
      if (data.success) {
        setAgents(data.data);
        setPagination(data.pagination);
      } else {
        toast.error(data.message || 'Failed to fetch agents');
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
      toast.error('Failed to fetch agents. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const handleAgentCreated = (newAgent) => {
    setRefreshKey(prev => prev + 1);
    toast.success('Agent created successfully!');
  };
  const handleAgentUpdated = (updatedAgent) => {
    setAgents(prevAgents => 
      prevAgents.map(agent => 
        agent._id === updatedAgent._id ? updatedAgent : agent
      )
    );
    toast.success('Agent updated successfully!');
  };
  const handleAgentDeleted = (deletedAgentId) => {
    setAgents(prevAgents => 
      prevAgents.filter(agent => agent._id !== deletedAgentId)
    );
    if (agents.length === 1 && pagination.currentPage > 1) {
      const newPage = pagination.currentPage - 1;
      setPagination(prev => ({ ...prev, currentPage: newPage }));
      fetchAgents(newPage, pagination.limit, sortConfig.sortBy, sortConfig.order);
    } else {
      setRefreshKey(prev => prev + 1);
    }
    toast.success('Agent deleted successfully!');
  };
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }));
      fetchAgents(newPage, pagination.limit, sortConfig.sortBy, sortConfig.order);
    }
  };
  const handleSortChange = (sortBy, order) => {
    setSortConfig({ sortBy, order });
    fetchAgents(pagination.currentPage, pagination.limit, sortBy, order);
  };
  const handlePageSizeChange = (newLimit) => {
    setPagination(prev => ({ ...prev, limit: newLimit, currentPage: 1 }));
    fetchAgents(1, newLimit, sortConfig.sortBy, sortConfig.order);
  };
  useEffect(() => {
    fetchAgents(1, 10, 'createdAt', 'desc');
  }, [refreshKey]); 
  return (
    <div className="agent-management-page">
      <div className="page-header">
        <h1>Agent Management</h1>
        <p className="page-description">
          Create, view, update, and delete agent profiles. Manage your team effectively.
        </p>
      </div>
      <div className="page-content">
        {}
        <div className="form-section">
          <div className="section-header">
            <h2>Add New Agent</h2>
            <p className="section-description">
              Create a new agent profile with secure credentials.
            </p>
          </div>
          <AddAgentForm onAgentCreated={handleAgentCreated} />
        </div>
        {}
        <div className="list-section">
          <div className="section-header">
            <h2>Existing Agents</h2>
            <p className="section-description">
              View and manage all registered agents. Total: {pagination.totalCount} agents
            </p>
          </div>
          <AgentList
            agents={agents}
            loading={loading}
            pagination={pagination}
            sortConfig={sortConfig}
            onAgentUpdated={handleAgentUpdated}
            onAgentDeleted={handleAgentDeleted}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      </div>
    </div>
  );
};
export default AgentManagementPage;
