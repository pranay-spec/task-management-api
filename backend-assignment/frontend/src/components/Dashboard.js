import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskAPI } from '../services/api';
import TaskForm from './TaskForm';

function Dashboard({ setIsAuthenticated }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: ''
  });
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchTasks();
    fetchStats();
  }, [filters]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await taskAPI.getTasks(filters);
      setTasks(response.data.data.tasks);
    } catch (err) {
      setError('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData?.role === 'admin') {
        const response = await taskAPI.getStats();
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskForm(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await taskAPI.deleteTask(taskId);
      setSuccess('Task deleted successfully');
      fetchTasks();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete task');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleTaskFormClose = (shouldRefresh) => {
    setShowTaskForm(false);
    setEditingTask(null);
    if (shouldRefresh) {
      fetchTasks();
      fetchStats();
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const getStatusBadgeClass = (status) => {
    return `badge badge-${status}`;
  };

  return (
    <div className="container">
      <div className="navbar">
        <h1>📋 Task Manager</h1>
        <div className="navbar-actions">
          {user && (
            <div className="user-info">
              <span style={{ fontWeight: '600' }}>{user.username}</span>
              <span className={user.role === 'admin' ? 'badge badge-admin' : 'badge badge-user'}>
                {user.role}
              </span>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {stats && user?.role === 'admin' && (
        <div className="card">
          <h3 style={{ marginBottom: '15px', color: '#2d3748' }}>📊 Statistics (Admin)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
            <div style={{ padding: '15px', background: '#f7fafc', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea' }}>{stats.total}</div>
              <div style={{ fontSize: '14px', color: '#718096' }}>Total Tasks</div>
            </div>
            <div style={{ padding: '15px', background: '#feebc8', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c2d12' }}>{stats.pending}</div>
              <div style={{ fontSize: '14px', color: '#744210' }}>Pending</div>
            </div>
            <div style={{ padding: '15px', background: '#bee3f8', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e40af' }}>{stats.inProgress}</div>
              <div style={{ fontSize: '14px', color: '#2c5282' }}>In Progress</div>
            </div>
            <div style={{ padding: '15px', background: '#c6f6d5', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#22543d' }}>{stats.completed}</div>
              <div style={{ fontSize: '14px', color: '#276749' }}>Completed</div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#2d3748' }}>My Tasks</h2>
          <button onClick={handleCreateTask} className="btn btn-primary">
            + New Task
          </button>
        </div>

        <div className="filters">
          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select name="priority" value={filters.priority} onChange={handleFilterChange}>
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {loading ? (
          <div className="loading">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks found</h3>
            <p>Create your first task to get started!</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task.id} className="task-item">
                <div className="task-header">
                  <div>
                    <div className="task-title">{task.title}</div>
                    <div className="task-meta">
                      <span className={getStatusBadgeClass(task.status)}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className="badge" style={{ 
                        background: task.priority === 'urgent' ? '#fed7d7' : 
                                   task.priority === 'high' ? '#feebc8' : 
                                   task.priority === 'medium' ? '#bee3f8' : '#e2e8f0',
                        color: task.priority === 'urgent' ? '#742a2a' : 
                               task.priority === 'high' ? '#7c2d12' : 
                               task.priority === 'medium' ? '#2c5282' : '#4a5568'
                      }}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
                
                {task.description && (
                  <p style={{ color: '#4a5568', marginBottom: '10px' }}>{task.description}</p>
                )}
                
                {task.dueDate && (
                  <p style={{ fontSize: '14px', color: '#718096' }}>
                    📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                )}

                <div className="task-actions">
                  <button onClick={() => handleEditTask(task)} className="btn btn-primary">
                    Edit
                  </button>
                  <button onClick={() => handleDeleteTask(task.id)} className="btn btn-danger">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showTaskForm && (
        <TaskForm
          task={editingTask}
          onClose={handleTaskFormClose}
          setError={setError}
          setSuccess={setSuccess}
        />
      )}
    </div>
  );
}

export default Dashboard;
