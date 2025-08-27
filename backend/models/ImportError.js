const mongoose = require('mongoose');
const importErrorSchema = new mongoose.Schema({
  jobId: {
    type: String,
    required: true,
    index: true
  },
  rowNumber: {
    type: Number,
    required: true
  },
  rowData: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  errorMessage: {
    type: String,
    required: true
  },
  errorType: {
    type: String,
    enum: ['validation', 'duplicate', 'database', 'parsing'],
    default: 'validation'
  }
}, {
  timestamps: true
});
importErrorSchema.index({ jobId: 1, rowNumber: 1 });
importErrorSchema.methods.toJSON = function() {
  const errorObject = this.toObject();
  delete errorObject.__v;
  return errorObject;
};
const ImportError = mongoose.model('ImportError', importErrorSchema);
module.exports = ImportError;
