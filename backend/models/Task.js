const mongoose = require('mongoose');
const taskSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [
      /^[\+]?[1-9][\d]{0,15}$/,
      'Please enter a valid phone number'
    ]
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  importedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  importJobId: {
    type: String,
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent',
    default: null
  },
  status: {
    type: String,
    enum: ['unassigned', 'assigned', 'in_progress', 'completed', 'cancelled'],
    default: 'unassigned'
  },
  assignedAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});
taskSchema.index({ importedBy: 1 });
taskSchema.index({ importJobId: 1 });
taskSchema.index({ phone: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ status: 1 });
taskSchema.methods.toJSON = function() {
  const taskObject = this.toObject();
  delete taskObject.__v;
  return taskObject;
};
const Task = mongoose.model('Task', taskSchema);
module.exports = Task;
