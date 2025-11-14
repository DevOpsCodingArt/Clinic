import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportToJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportToExcel = (data, filename) => {
  const workbook = XLSX.utils.book_new();

  // Add each data type as a separate sheet
  Object.keys(data).forEach((key) => {
    if (Array.isArray(data[key]) && data[key].length > 0) {
      const worksheet = XLSX.utils.json_to_sheet(data[key]);

      // Auto-size columns
      const cols = Object.keys(data[key][0] || {}).map(() => ({  wch: 15 }));
      worksheet['!cols'] = cols;

      XLSX.utils.book_append_sheet(workbook, worksheet, capitalizeFirst(key));
    }
  });

  // Write the workbook
  XLSX.writeFile(workbook, filename);
};

export const exportToPDF = (data, clinicName, filename) => {
  const doc = new jsPDF();
  let yPos = 20;

  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(clinicName || 'Clinical Management System', 14, yPos);

  yPos += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Export Date: ${new Date().toLocaleDateString()}`, 14, yPos);

  yPos += 15;

  // Add each data type as a table
  Object.keys(data).forEach((key) => {
    if (Array.isArray(data[key]) && data[key].length > 0) {
      // Check if we need a new page
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      // Section title
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(capitalizeFirst(key), 14, yPos);
      yPos += 7;

      // Prepare table data
      const tableData = data[key].map(item => {
        // Select important fields based on type
        const fields = getImportantFields(key, item);
        return Object.values(fields);
      });

      const headers = [Object.keys(getImportantFields(key, data[key][0] || {}))];

      // Create table
      doc.autoTable({
        head: headers,
        body: tableData,
        startY: yPos,
        theme: 'grid',
        headStyles: {
          fillColor: [59, 130, 246], // Blue
          textColor: 255,
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 8,
          cellPadding: 2,
        },
        columnStyles: {
          0: { cellWidth: 'auto' },
        },
        margin: { left: 14, right: 14 },
      });

      yPos = doc.lastAutoTable.finalY + 15;
    }
  });

  // Save the PDF
  doc.save(filename);
};

// Helper function to get important fields for each data type
const getImportantFields = (type, item) => {
  const fieldMaps = {
    patients: {
      Name: item.name || '',
      Phone: item.phone || '',
      Email: item.email || '',
      Gender: item.gender || '',
      Age: item.age || '',
    },
    doctors: {
      Name: item.name || '',
      Specialization: item.specialization || '',
      Phone: item.phone || '',
      Fee: item.consultation_fee || '',
      Experience: item.experience_years ? `${item.experience_years} years` : '',
    },
    staff: {
      Name: item.name || '',
      Role: item.role || '',
      Phone: item.phone || '',
      Email: item.email || '',
      Department: item.department || '',
    },
    appointments: {
      Date: item.appointment_date || '',
      Time: item.appointment_time || '',
      Patient: item.patient_name || '',
      Doctor: item.doctor_name || '',
      Status: item.status || '',
    },
    services: {
      Name: item.name || '',
      Category: item.category || '',
      Price: item.price || '',
      Duration: item.duration_minutes ? `${item.duration_minutes} min` : '',
    },
    invoices: {
      'Invoice #': item.invoice_number || '',
      Date: item.invoice_date || '',
      Patient: item.patient_name || '',
      Amount: item.total_amount || '',
      Status: item.payment_status || '',
    },
  };

  return fieldMaps[type] || item;
};

const capitalizeFirst = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};
