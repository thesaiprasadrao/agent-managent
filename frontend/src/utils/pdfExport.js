import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};
const calculateDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return 'N/A';
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end - start;
  if (diffMs < 0) return 'N/A';
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
};
const getStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return [34, 197, 94]; 
    case 'in_progress':
      return [59, 130, 246]; 
    case 'assigned':
      return [251, 146, 60]; 
    case 'unassigned':
      return [156, 163, 175]; 
    default:
      return [0, 0, 0]; 
  }
};
export const exportTasksToPDF = (tasks, options = {}) => {
  const doc = new jsPDF('l', 'mm', 'a4'); 
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Task Distribution Report', margin, 25);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${formatDate(new Date())}`, margin, 35);
  doc.text(`Total Tasks: ${tasks.length}`, margin, 40);
  const statusCounts = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {});
  let summaryY = 50;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary:', margin, summaryY);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  Object.entries(statusCounts).forEach(([status, count], index) => {
    const x = margin + (index * 60);
    doc.text(`${status.replace('_', ' ').toUpperCase()}: ${count}`, x, summaryY + 8);
  });
  const tableData = tasks.map((task, index) => [
    index + 1,
    task.firstName || 'N/A',
    task.phone || 'N/A',
    (task.notes || '').substring(0, 30) + (task.notes && task.notes.length > 30 ? '...' : ''),
    task.status.replace('_', ' ').toUpperCase(),
    task.assignedAgent || 'Unassigned',
    formatDate(task.taskCreatedAt),
    formatDate(task.taskAssignedAt),
    formatDate(task.taskCompletedAt),
    task.taskAssignedAt && task.taskCompletedAt 
      ? calculateDuration(task.taskAssignedAt, task.taskCompletedAt)
      : 'N/A'
  ]);
  autoTable(doc, {
    head: [[
      '#',
      'Name',
      'Phone',
      'Notes',
      'Status',
      'Assigned Agent',
      'Created',
      'Assigned',
      'Completed',
      'Duration'
    ]],
    body: tableData,
    startY: summaryY + 20,
    margin: { left: margin, right: margin },
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak',
      cellWidth: 'wrap',
      halign: 'left'
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9
    },
    columnStyles: {
      0: { cellWidth: 12 }, 
      1: { cellWidth: 22 }, 
      2: { cellWidth: 22 }, 
      3: { cellWidth: 32 }, 
      4: { cellWidth: 25, overflow: 'visible', fontSize: 8 }, 
      5: { cellWidth: 28 }, 
      6: { cellWidth: 22 }, 
      7: { cellWidth: 22 }, 
      8: { cellWidth: 22 }, 
      9: { cellWidth: 18 }  
    },
    didParseCell: function(data) {
      if (data.column.index === 4) { 
        const status = data.cell.raw.toLowerCase().replace(' ', '_');
        const color = getStatusColor(status);
        data.cell.styles.fillColor = color;
        data.cell.styles.textColor = [255, 255, 255];
      }
    },
    didDrawPage: function(data) {
      const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
      const totalPages = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.text(
        `Page ${pageNumber} of ${totalPages}`,
        pageWidth - margin - 20,
        pageHeight - 10
      );
    }
  });
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `task-distribution-report-${timestamp}.pdf`;
  doc.save(filename);
  return filename;
};
export const exportFilteredTasksToPDF = (tasks, filters = {}) => {
  let filteredTasks = [...tasks];
  if (filters.status && filters.status !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.status === filters.status);
  }
  if (filters.agent && filters.agent !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.assignedAgent === filters.agent);
  }
  if (filters.dateFrom) {
    const fromDate = new Date(filters.dateFrom);
    filteredTasks = filteredTasks.filter(task => 
      new Date(task.taskCreatedAt) >= fromDate
    );
  }
  if (filters.dateTo) {
    const toDate = new Date(filters.dateTo);
    toDate.setHours(23, 59, 59, 999); 
    filteredTasks = filteredTasks.filter(task => 
      new Date(task.taskCreatedAt) <= toDate
    );
  }
  return exportTasksToPDF(filteredTasks, filters);
};
