const Agent = require('../models/Agent');
const Task = require('../models/Task');
const { validationResult } = require('express-validator');

/**
 * Create a new agent with comprehensive validation
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createAgent = async (req, res) => {
  try {
    // Input validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(error => ({
          field: error.path,
          message: error.msg,
          value: error.value
        }))
      });
    }

    const { name, email, mobileNumber, password } = req.body;

    // Additional business logic validation
    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Agent name must be at least 2 characters long'
      });
    }

    // Check for existing agent
    const existingAgent = await Agent.findOne({ 
      $or: [
        { email: email.toLowerCase() },
        { mobileNumber: mobileNumber }
      ]
    });
    
    if (existingAgent) {
      const conflictField = existingAgent.email === email.toLowerCase() ? 'email' : 'mobile number';
      return res.status(409).json({
        success: false,
        message: `Agent with this ${conflictField} already exists`
      });
    }

    const agent = new Agent({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      mobileNumber: mobileNumber.trim(),
      password
    });

    await agent.save();

    res.status(201).json({
      success: true,
      message: 'Agent created successfully',
      data: agent.toJSON()
    });

  } catch (error) {
    console.error('Create agent error:', error);

    // Handle specific MongoDB errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `Agent with this ${field} already exists`
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create agent'
    });
  }
};

const getAgents = async (req, res) => {
  try {
    
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (pageNum < 1) {
      return res.status(400).json({
        success: false,
        message: 'Page number must be greater than 0'
      });
    }

    if (limitNum < 1 || limitNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Limit must be between 1 and 100'
      });
    }

    if (!['asc', 'desc'].includes(order)) {
      return res.status(400).json({
        success: false,
        message: 'Order must be either "asc" or "desc"'
      });
    }

    const validSortFields = ['name', 'email', 'createdAt', 'updatedAt'];
    if (!validSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: `Sort field must be one of: ${validSortFields.join(', ')}`
      });
    }

    const result = await Agent.findPaginated({
      page: pageNum,
      limit: limitNum,
      sortBy,
      order
    });

    res.status(200).json({
      success: true,
      message: 'Agents retrieved successfully',
      data: result.data,
      pagination: result.pagination
    });

  } catch (error) {
    console.error('Get agents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve agents'
    });
  }
};

const getAgent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agent ID format'
      });
    }

    const agent = await Agent.findById(id).select('-password');

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: 'Agent not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Agent retrieved successfully',
      data: agent
    });

  } catch (error) {
    console.error('Get agent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve agent'
    });
  }
};

const updateAgent = async (req, res) => {
  try {
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { name, mobileNumber } = req.body;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agent ID format'
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update'
      });
    }

    const agent = await Agent.findByIdAndUpdate(
      id,
      updateData,
      { 
        new: true, 
        runValidators: true,
        select: '-password'
      }
    );

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: 'Agent not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Agent updated successfully',
      data: agent
    });

  } catch (error) {
    console.error('Update agent error:', error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update agent'
    });
  }
};

const deleteAgent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agent ID format'
      });
    }

    const agent = await Agent.findByIdAndDelete(id);

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: 'Agent not found'
      });
    }

    res.status(204).send();

  } catch (error) {
    console.error('Delete agent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete agent'
    });
  }
};

const getDashboard = async (req, res) => {
  try {
    
    const agentWorkload = await Agent.aggregate([
      {
        
        $match: { isActive: true }
      },
      {
        
        $lookup: {
          from: 'tasks',
          localField: '_id',
          foreignField: 'assignedTo',
          as: 'assignedTasks'
        }
      },
      {
        
        $project: {
          _id: 1,
          name: 1,
          email: 1,
          mobileNumber: 1,
          taskCount: { $size: '$assignedTasks' },
          createdAt: 1
        }
      },
      {
        
        $sort: { name: 1 }
      }
    ]);

    const totalAgents = agentWorkload.length;
    const totalAssignedTasks = agentWorkload.reduce((sum, agent) => sum + agent.taskCount, 0);

    res.status(200).json({
      success: true,
      data: {
        agents: agentWorkload,
        summary: {
          totalAgents,
          totalAssignedTasks,
          averageTasksPerAgent: totalAgents > 0 ? Math.round(totalAssignedTasks / totalAgents * 100) / 100 : 0
        }
      }
    });

  } catch (error) {
    console.error('Error in getDashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get agent dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getAgentTasks = async (req, res) => {
  try {
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { agentId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100); 
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    const agent = await Agent.findOne({ _id: agentId, isActive: true }).lean();
    if (!agent) {
      return res.status(404).json({
        success: false,
        message: 'Agent not found or inactive'
      });
    }

    const skip = (page - 1) * limit;

    const sort = { [sortBy]: order };

    const query = { assignedTo: agentId };

    const [tasks, totalCount] = await Promise.all([
      Task.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('importedBy', 'name email')
        .lean(),
      Task.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
      success: true,
      data: {
        agent: {
          _id: agent._id,
          name: agent.name,
          email: agent.email
        },
        tasks,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Error in getAgentTasks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get agent tasks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createAgent,
  getAgents,
  getAgent,
  updateAgent,
  deleteAgent,
  getDashboard,
  getAgentTasks
};
