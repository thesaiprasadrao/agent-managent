const Task = require('../models/Task');
const Agent = require('../models/Agent');
const { validationResult } = require('express-validator');

const distributeTasks = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const agents = await Agent.find({ isActive: true }).lean();
    
    if (!agents || agents.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active agents available for task distribution'
      });
    }

    const unassignedTasks = await Task.find({ 
      $or: [
        { status: 'unassigned' },
        { status: { $exists: false } },
        { status: null },
        { status: undefined }
      ]
    }).lean();
    
    if (!unassignedTasks || unassignedTasks.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No unassigned tasks found for distribution'
      });
    }

    const tasksPerAgent = Math.floor(unassignedTasks.length / agents.length);
    const remainder = unassignedTasks.length % agents.length;

    console.log(`📋 TASK DISTRIBUTION CALCULATION:`);
    console.log(`   Total tasks to distribute: ${unassignedTasks.length}`);
    console.log(`   Total active agents: ${agents.length}`);
    console.log(`   Base tasks per agent: ${tasksPerAgent}`);
    console.log(`   Remaining tasks: ${remainder}`);
    console.log(`   Distribution: ${remainder} agents get ${tasksPerAgent + 1} tasks, ${agents.length - remainder} agents get ${tasksPerAgent} tasks`);

    const bulkOperations = [];
    let taskIndex = 0;
    const distributionSummary = [];

    for (let agentIndex = 0; agentIndex < agents.length; agentIndex++) {
      const agent = agents[agentIndex];
      
      const tasksForThisAgent = tasksPerAgent + (agentIndex < remainder ? 1 : 0);
      
      console.log(`👤 Agent ${agentIndex + 1} (${agent.name}): ${tasksForThisAgent} tasks`);
      
      distributionSummary.push({
        agentId: agent._id,
        agentName: agent.name,
        tasksAssigned: tasksForThisAgent
      });
      
      for (let i = 0; i < tasksForThisAgent && taskIndex < unassignedTasks.length; i++) {
        const task = unassignedTasks[taskIndex];
        
        bulkOperations.push({
          updateOne: {
            filter: { _id: task._id },
            update: {
              $set: {
                assignedTo: agent._id,
                status: 'assigned',
                assignedAt: new Date()
              }
            }
          }
        });
        
        taskIndex++;
      }
    }

    if (bulkOperations.length > 0) {
      const result = await Task.bulkWrite(bulkOperations);
      
      console.log(`Bulk update result: ${result.modifiedCount} tasks updated`);
      
      res.status(200).json({
        success: true,
        message: `Successfully distributed ${unassignedTasks.length} tasks among ${agents.length} agents.`,
        data: {
          totalTasks: unassignedTasks.length,
          totalAgents: agents.length,
          tasksUpdated: result.modifiedCount,
          distribution: {
            baseTasksPerAgent: tasksPerAgent,
            agentsWithExtraTask: remainder,
            detailedDistribution: distributionSummary
          }
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'No tasks were distributed'
      });
    }

  } catch (error) {
    console.error('Error in distributeTasks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to distribute tasks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getTaskStats = async (req, res) => {
  try {
    const stats = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      unassigned: 0,
      assigned: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
      total: 0,
      totalAssigned: 0
    };

    stats.forEach(stat => {
      if (stat._id) {
        formattedStats[stat._id] = stat.count;
      } else {
        console.log(`🚨 Found ${stat.count} tasks with null/undefined status (need fixing)`);
        formattedStats.unassigned += stat.count;
      }
      formattedStats.total += stat.count;
    });

    formattedStats.totalAssigned = formattedStats.assigned + formattedStats.in_progress;

    res.status(200).json({
      success: true,
      data: formattedStats
    });

  } catch (error) {
    console.error('Error in getTaskStats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get task statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const fixTaskStatus = async (req, res) => {
  try {
    const tasksWithoutStatus = await Task.find({
      $or: [
        { status: { $exists: false } },
        { status: null },
        { status: undefined }
      ]
    });

    console.log(`🔧 Found ${tasksWithoutStatus.length} tasks without proper status`);

    if (tasksWithoutStatus.length > 0) {
      const result = await Task.updateMany(
        {
          $or: [
            { status: { $exists: false } },
            { status: null },
            { status: undefined }
          ]
        },
        {
          $set: { status: 'unassigned' }
        }
      );

      console.log(`✅ Updated ${result.modifiedCount} tasks to 'unassigned' status`);

      res.status(200).json({
        success: true,
        message: `Fixed ${result.modifiedCount} tasks by setting their status to 'unassigned'`,
        data: {
          tasksFound: tasksWithoutStatus.length,
          tasksUpdated: result.modifiedCount
        }
      });
    } else {
      res.status(200).json({
        success: true,
        message: 'All tasks already have proper status',
        data: {
          tasksFound: 0,
          tasksUpdated: 0
        }
      });
    }

  } catch (error) {
    console.error('Error in fixTaskStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fix task status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['unassigned', 'assigned', 'in_progress', 'completed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const currentTask = await Task.findById(id);
    if (!currentTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const updateData = { status };
    
    if (status === 'assigned' && !currentTask.assignedAt) {
      updateData.assignedAt = new Date();
    } else if (status === 'completed') {
      updateData.completedAt = new Date();
      if (!currentTask.assignedAt) {
        updateData.assignedAt = new Date();
      }
    } else if (status === 'unassigned') {
      updateData.assignedAt = null;
      updateData.completedAt = null;
    }

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');

    console.log(`✅ Task ${id} status updated to '${status}'`);

    res.json({
      success: true,
      message: `Task status updated to '${status}'`,
      data: { task: updatedTask }
    });

  } catch (error) {
    console.error('Error in updateTaskStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getAllTasksForExport = async (req, res) => {
  try {
    const tasks = await Task.find({})
      .populate('assignedTo', 'name email')
      .select('firstName phone notes status assignedAt completedAt createdAt updatedAt')
      .sort({ createdAt: 1 })
      .lean();

    const exportData = tasks.map(task => ({
      taskId: task._id.toString(),
      firstName: task.firstName || '',
      phone: task.phone || '',
      notes: task.notes || '',
      status: task.status || 'unassigned',
      assignedAgent: task.assignedTo ? task.assignedTo.name : 'Unassigned',
      assignedAgentEmail: task.assignedTo ? task.assignedTo.email : '',
      taskCreatedAt: task.createdAt,
      taskAssignedAt: task.assignedAt || null,
      taskCompletedAt: task.completedAt || null,
      lastUpdated: task.updatedAt
    }));

    res.json({
      success: true,
      message: 'Tasks data retrieved successfully',
      data: {
        tasks: exportData,
        totalTasks: exportData.length,
        exportDate: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error in getAllTasksForExport:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks for export',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const fixTaskTimestamps = async (req, res) => {
  try {
    console.log('🔧 Starting timestamp fix process...');

    const tasksToFix = await Task.find({
      $or: [
        { assignedAt: { $exists: false } },
        { completedAt: { $exists: false } },
        { assignedAt: null, assignedTo: { $ne: null } },
        { completedAt: null, status: 'completed' }
      ]
    });

    console.log(`Found ${tasksToFix.length} tasks that need timestamp fixes`);

    const bulkOperations = [];
    let fixCount = 0;

    for (const task of tasksToFix) {
      const updateData = {};
      let needsUpdate = false;

      if (task.assignedTo && !task.assignedAt) {
        updateData.assignedAt = new Date(task.createdAt.getTime() + 60000);
        needsUpdate = true;
      }

      if (task.status === 'completed' && !task.completedAt) {
        const baseTime = task.assignedAt || task.createdAt;
        const randomHours = Math.floor(Math.random() * 24) + 1;
        updateData.completedAt = new Date(baseTime.getTime() + (randomHours * 60 * 60 * 1000));
        needsUpdate = true;

        if (!task.assignedAt && !updateData.assignedAt) {
          updateData.assignedAt = new Date(task.createdAt.getTime() + 60000);
        }
      }

      if (needsUpdate) {
        bulkOperations.push({
          updateOne: {
            filter: { _id: task._id },
            update: { $set: updateData }
          }
        });
        fixCount++;
      }
    }

    if (bulkOperations.length > 0) {
      const result = await Task.bulkWrite(bulkOperations);
      console.log(`✅ Fixed timestamps for ${result.modifiedCount} tasks`);

      res.json({
        success: true,
        message: `Successfully fixed timestamps for ${result.modifiedCount} tasks`,
        data: {
          tasksFound: tasksToFix.length,
          tasksFixed: result.modifiedCount
        }
      });
    } else {
      res.json({
        success: true,
        message: 'No tasks needed timestamp fixes',
        data: {
          tasksFound: tasksToFix.length,
          tasksFixed: 0
        }
      });
    }

  } catch (error) {
    console.error('Error in fixTaskTimestamps:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fix task timestamps',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  distributeTasks,
  getTaskStats,
  getAllTasksForExport,
  fixTaskTimestamps,
  fixTaskStatus,
  updateTaskStatus
};
