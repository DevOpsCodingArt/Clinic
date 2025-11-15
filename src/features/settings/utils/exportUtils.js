import * as XLSX from "xlsx";

export const exportToJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// Styled Excel export using ExcelJS
export const exportToExcel = async (data, filename) => {
  console.log("=== EXCEL EXPORT DEBUG ===");
  console.log("exportToExcel called with data keys:", Object.keys(data));
  Object.keys(data).forEach(key => {
    console.log(`${key}:`, Array.isArray(data[key]) ? `${data[key].length} records` : 'NOT AN ARRAY');
  });

  // Dynamic import to avoid SSR issues
  const ExcelJS = (await import("exceljs")).default;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Clinical Management System";
  workbook.created = new Date();

  let hasData = false;
  let sheetsCreated = 0;

  const theme = {
    headerFill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "3B82F6" },
    }, // Blue-600
    headerFont: { color: { argb: "FFFFFFFF" }, bold: true, size: 11 },
    titleFont: { bold: true, size: 12, color: { argb: "1E293B" } }, // Slate-800
    zebraFill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "F8FAFC" },
    }, // Slate-50
    border: { style: "thin", color: { argb: "E2E8F0" } }, // Slate-200
  };

  Object.keys(data).forEach((key) => {
    const rows = data[key];
    console.log(`\n--- Processing ${key} ---`);
    console.log(`Is array: ${Array.isArray(rows)}`);
    console.log(`Length: ${rows?.length || 0}`);

    if (Array.isArray(rows) && rows.length > 0) {
      hasData = true;
      console.log(`✓ Creating worksheet for ${key} with ${rows.length} rows`);
      try {
        const sheetName = capitalizeFirst(key);
        console.log(`Creating sheet: ${sheetName}`);
        const sheet = workbook.addWorksheet(sheetName);
        sheetsCreated++;

        // Build columns definition using important fields
        const sample = getImportantFields(key, rows[0] || {});
        const headers = Object.keys(sample);
        console.log(`${key} headers:`, headers);

        // Add numbering column at start
        sheet.columns = [
          { header: "#", key: "_rownum", width: 6 },
          ...headers.map((h) => ({ header: h, key: h, width: 20 })),
        ];

        // Title row
        const title = `${capitalizeFirst(key)} (${rows.length} records)`;
        sheet.mergeCells(1, 1, 1, sheet.columns.length);
        const titleCell = sheet.getCell(1, 1);
        titleCell.value = title;
        titleCell.font = theme.titleFont;
        titleCell.alignment = { vertical: "middle", horizontal: "left" };

        // Header row (styled)
        const headerRow = sheet.addRow(["#", ...headers]);
        headerRow.eachCell((cell) => {
          cell.fill = theme.headerFill;
          cell.font = theme.headerFont;
          cell.alignment = {
            vertical: "middle",
            horizontal: "center",
            wrapText: true,
          };
          cell.border = {
            top: theme.border,
            left: theme.border,
            bottom: theme.border,
            right: theme.border,
          };
        });

        // Data rows with zebra striping and basic formatting
        rows.forEach((item, idx) => {
          const fields = getImportantFields(key, item);
          const rowValues = [idx + 1, ...headers.map((h) => fields[h])];
          const row = sheet.addRow(rowValues);

          const isZebra = idx % 2 === 1;
          row.eachCell((cell, colNumber) => {
            // Zebra striping
            if (isZebra) cell.fill = theme.zebraFill;
            // Borders
            cell.border = {
              top: theme.border,
              left: theme.border,
              bottom: theme.border,
              right: theme.border,
            };
            // Alignments
            cell.alignment = {
              vertical: "middle",
              horizontal: colNumber === 1 ? "center" : "left",
              wrapText: true,
            };
            // Numeric formatting for common fields
            const headerName = sheet.getCell(2, colNumber).value; // header row is row 2
            if (typeof cell.value === "number") {
              // Currency-like fields
              if (/amount|fee|price/i.test(String(headerName))) {
                cell.numFmt = "$#,##0.00";
              } else {
                cell.numFmt = "#,##0";
              }
            }
            // Date formatting
            if (
              /date/i.test(String(headerName)) &&
              typeof cell.value === "string"
            ) {
              // leave as text; advanced parsing could be added if needed
            }
          });
        });

        // Auto-fit column widths based on max content length (capped)
        sheet.columns.forEach((col) => {
          let maxLength = 10;
          col.eachCell({ includeEmpty: true }, (cell) => {
            const val = cell.value ? String(cell.value) : "";
            maxLength = Math.max(maxLength, val.length + 2);
          });
          col.width = Math.min(Math.max(col.width || maxLength, maxLength), 50);
        });

        // Freeze top rows
        sheet.views = [{ state: "frozen", ySplit: 2 }];
        console.log(`Successfully created sheet for ${key}`);
      } catch (error) {
        console.error(`Error creating sheet for ${key}:`, error);
      }
    }
  });

  if (!hasData) {
    console.error("❌ No data available to export");
    throw new Error("No data available to export");
  }

  console.log("\n=== EXPORT SUMMARY ===");
  console.log(`Total sheets created: ${sheetsCreated}`);
  console.log(`Total worksheets in workbook: ${workbook.worksheets.length}`);
  workbook.worksheets.forEach((ws, idx) => {
    console.log(`  Sheet ${idx + 1}: "${ws.name}", rows: ${ws.rowCount}`);
  });

  // Generate and download XLSX in browser
  console.log(`\nGenerating Excel file: ${filename}`);
  const buffer = await workbook.xlsx.writeBuffer();
  console.log(`Buffer size: ${buffer.byteLength} bytes`);

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);

  console.log("✓ Excel export complete!");
  console.log("======================\n");
};

export const exportToPDF = async (data, clinicName, filename) => {
  // Dynamic imports for jsPDF and autoTable to ensure proper client-side loading
  const jsPDFModule = await import("jspdf");
  const jsPDF = jsPDFModule.default;
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  let yPos = 20;
  let hasData = false;

  // Modern gradient header with shadow effect
  const headerHeight = 45;

  // Gradient effect (multiple rectangles with decreasing opacity)
  doc.setFillColor(59, 130, 246); // Blue-600
  doc.rect(0, 0, 210, headerHeight, "F");

  doc.setFillColor(37, 99, 235); // Blue-700
  doc.rect(0, headerHeight - 8, 210, 8, "F");

  // Add decorative circles
  doc.setFillColor(96, 165, 250); // Blue-400
  doc.circle(180, 15, 8, "F");
  doc.setFillColor(147, 197, 253); // Blue-300
  doc.circle(190, 25, 6, "F");

  // Title with shadow effect
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text(clinicName || "Clinical Management System", 14, 20);

  // Subtitle
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(224, 242, 254); // Blue-100
  doc.text("Data Export Report", 14, 28);

  // Export date
  doc.setFontSize(9);
  doc.setTextColor(191, 219, 254); // Blue-200
  doc.text(
    `Date: ${new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })}`,
    14,
    36
  );

  // Reset text color
  doc.setTextColor(0, 0, 0);
  yPos = headerHeight + 15;

  // Add each data type as a table
  Object.keys(data).forEach((key, index) => {
    if (Array.isArray(data[key]) && data[key].length > 0) {
      hasData = true;

      // Check if we need a new page
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      // Section header with colored badge
      const sectionColors = {
        patients: [168, 85, 247], // Purple
        doctors: [34, 197, 94], // Green
        staff: [249, 115, 22], // Orange
        appointments: [14, 165, 233], // Sky
        services: [236, 72, 153], // Pink
        invoices: [234, 179, 8], // Yellow
      };

      const color = sectionColors[key] || [59, 130, 246];

      // Draw section badge background
      doc.setFillColor(color[0], color[1], color[2]);
      doc.roundedRect(14, yPos - 4, 182, 10, 2, 2, "F");

      // Section icon and title
      const icons = {
        patients: "👤",
        doctors: "👨‍⚕️",
        staff: "👥",
        appointments: "📅",
        services: "🔧",
        invoices: "💰",
      };

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      // Use plain text without emojis for compatibility
      doc.text(`${capitalizeFirst(key).toUpperCase()}`, 18, yPos + 3);

      // Add count badge
      doc.setFontSize(9);
      doc.text(`${data[key].length} records`, 180, yPos + 3);

      yPos += 12;

      // Prepare table data
      const tableData = data[key].map((item) => {
        const fields = getImportantFields(key, item);
        return Object.values(fields);
      });

      const headers = [
        Object.keys(getImportantFields(key, data[key][0] || {})),
      ];

      // Create table with modern styling
      autoTable(doc, {
        head: headers,
        body: tableData,
        startY: yPos,
        theme: "grid",
        headStyles: {
          fillColor: color,
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 9,
          halign: "center",
          cellPadding: { top: 3, right: 4, bottom: 3, left: 4 },
        },
        styles: {
          fontSize: 8,
          cellPadding: { top: 3, right: 4, bottom: 3, left: 4 },
          lineColor: [226, 232, 240], // Slate-200
          lineWidth: 0.5,
          textColor: [51, 65, 85], // Slate-700
          overflow: "linebreak",
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252], // Slate-50
        },
        bodyStyles: {
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
        },
        columnStyles: {
          0: { fontStyle: "bold", textColor: [30, 41, 59] }, // First column bold
        },
        margin: { left: 14, right: 14 },
        didDrawPage: (data) => {
          // Add subtle shadow effect
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(1);
        },
      });

      // Safely advance Y position after table; fallback if plugin metadata is unavailable
      const finalY =
        doc.lastAutoTable && doc.lastAutoTable.finalY
          ? doc.lastAutoTable.finalY
          : yPos + 10;
      yPos = finalY + 15;

      // Reset text color
      doc.setTextColor(0, 0, 0);
    }
  });

  // Check if PDF has data
  if (!hasData) {
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text("No data available to export", 14, yPos);
  } else {
    // Add summary section on last page
    if (yPos > 230) {
      doc.addPage();
      yPos = 20;
    }

    // Summary header
    doc.setFillColor(241, 245, 249); // Slate-100
    doc.roundedRect(14, yPos, 182, 8, 1, 1, "F");
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("EXPORT SUMMARY", 18, yPos + 5);
    yPos += 15;

    // Summary content
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);

    Object.keys(data).forEach((key) => {
      if (Array.isArray(data[key]) && data[key].length > 0) {
        doc.text(
          `• ${capitalizeFirst(key)}: ${data[key].length} records`,
          18,
          yPos
        );
        yPos += 5;
      }
    });

    // Total count
    const totalRecords = Object.values(data).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0
    );

    yPos += 3;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(59, 130, 246);
    doc.text(`Total: ${totalRecords} records exported`, 18, yPos);
  }

  // Add footer with modern styling to all pages
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    // Footer background
    const pageHeight = doc.internal.pageSize.height;
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.rect(0, pageHeight - 15, 210, 15, "F");

    // Footer line
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(14, pageHeight - 15, 196, pageHeight - 15);

    // Page number on left
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(`Page ${i} of ${pageCount}`, 14, pageHeight - 8);

    // Generator info on right
    doc.text("Generated by Clinical Management System", 196, pageHeight - 8, {
      align: "right",
    });

    // Time stamp in center
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(new Date().toLocaleTimeString(), 105, pageHeight - 8, {
      align: "center",
    });
  }

  // Save the PDF
  doc.save(filename);
};

// Helper function to get important fields for each data type
const getImportantFields = (type, item) => {
  const fieldMaps = {
    patients: {
      Name: item.name || "",
      Phone: item.phone || "",
      Email: item.email || "",
      Gender: item.gender || "",
      Age: item.age || "",
    },
    doctors: {
      Name: item.name || "",
      Specialization: item.specialization || "",
      Phone: item.phone || "",
      Fee: item.consultation_fee || "",
      Experience: item.experience_years ? `${item.experience_years} years` : "",
    },
    staff: {
      Name: item.name || "",
      Role: item.role || "",
      Phone: item.phone || "",
      Email: item.email || "",
      Department: item.department || "",
    },
    appointments: {
      Date: item.appointment_date || "",
      Time: item.appointment_time || "",
      Patient: item.patient_name || "",
      Doctor: item.doctor_name || "",
      Status: item.status || "",
    },
    services: {
      Name: item.name || "",
      Category: item.category || "",
      Price: item.price || "",
      Duration: item.duration_minutes ? `${item.duration_minutes} min` : "",
    },
    invoices: {
      "Invoice #": item.invoice_number || "",
      Date: item.invoice_date || "",
      Patient: item.patient_name || "",
      Amount: item.total_amount || "",
      Status: item.payment_status || "",
    },
  };

  return fieldMaps[type] || item;
};

const capitalizeFirst = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};
