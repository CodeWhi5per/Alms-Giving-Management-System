'use client';

import { useState, useMemo } from 'react';
import { useData } from '@/hooks/useData';
import { Toast } from './Toast';
import { AmountDisplay } from './AmountDisplay';
import { FileText, Download, Calendar, Eye } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function Reports() {
  const { donations, foodItems, budgetItems, totals } = useData();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [previewReport, setPreviewReport] = useState<'donations' | 'expenses' | 'summary' | null>(null);

  const filteredDonations = useMemo(() => {
    let filtered = donations;
    if (dateFrom) {
      filtered = filtered.filter((d) => new Date(d.date) >= new Date(dateFrom));
    }
    if (dateTo) {
      filtered = filtered.filter((d) => new Date(d.date) <= new Date(dateTo));
    }
    return filtered;
  }, [donations, dateFrom, dateTo]);

  const filteredFoodItems = useMemo(() => {
    let filtered = foodItems;
    if (dateFrom) {
      filtered = filtered.filter((i) => new Date(i.date) >= new Date(dateFrom));
    }
    if (dateTo) {
      filtered = filtered.filter((i) => new Date(i.date) <= new Date(dateTo));
    }
    return filtered;
  }, [foodItems, dateFrom, dateTo]);

  const filteredBudgetItems = useMemo(() => {
    let filtered = budgetItems;
    if (dateFrom) {
      filtered = filtered.filter((i) => new Date(i.date) >= new Date(dateFrom));
    }
    if (dateTo) {
      filtered = filtered.filter((i) => new Date(i.date) <= new Date(dateTo));
    }
    return filtered;
  }, [budgetItems, dateFrom, dateTo]);

  const exportDonationsPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Professional Letterhead Header
    doc.setFillColor(232, 117, 26);
    doc.rect(0, 0, pageWidth, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('NOODLES DANSALA', pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Kossinnawaththa Village Community ', pageWidth / 2, 25, { align: 'center' });

    // Report Title
    doc.setTextColor(28, 26, 22);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Donations Report', pageWidth / 2, 50, { align: 'center' });

    // Horizontal line
    doc.setDrawColor(232, 117, 26);
    doc.setLineWidth(0.5);
    doc.line(14, 55, pageWidth - 14, 55);

    // Date range
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    if (dateFrom || dateTo) {
      const fromStr = dateFrom ? formatDate(dateFrom) : 'Beginning';
      const toStr = dateTo ? formatDate(dateTo) : 'Present';
      doc.text(`Reporting Period: ${fromStr} to ${toStr}`, 14, 65);
    } else {
      doc.text('Reporting Period: All Time', 14, 65);
    }

    // Table
    const tableData = filteredDonations.map((d, i) => [
      (i + 1).toString(),
      d.name,
      formatCurrency(d.amount),
      d.collected ? 'Collected' : 'Pending',
      formatDate(d.date),
    ]);

    autoTable(doc, {
      head: [['#', 'Donor Name', 'Amount (LKR)', 'Status', 'Date']],
      body: tableData,
      startY: 70,
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 248, 248] },
      margin: { left: 14, right: 14 },
    });

    // Total Box
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    const totalAmount = filteredDonations.reduce((sum, d) => sum + d.amount, 0);

    doc.setFillColor(243, 248, 244);
    doc.roundedRect(14, finalY - 5, pageWidth - 28, 20, 3, 3, 'F');
    doc.setDrawColor(46, 125, 50);
    doc.roundedRect(14, finalY - 5, pageWidth - 28, 20, 3, 3, 'S');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(46, 125, 50);
    doc.text(`Total Donations Collected: ${formatCurrency(totalAmount)}`, pageWidth / 2, finalY + 7, { align: 'center' });

    // Footer
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(14, pageHeight - 20, pageWidth - 14, pageHeight - 20);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, pageHeight - 12);
    doc.text('Page 1 of 1', pageWidth - 14, pageHeight - 12, { align: 'right' });

    doc.save('donations-report.pdf');
    setToast({ message: 'PDF Downloaded Successfully!', type: 'success' });
  };

  const exportExpensesPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginBottom = 25;
    const headerHeight = 70;
    const maxY = pageHeight - marginBottom;

    // Helper function to add header on each page
    const addHeader = (pageNum: number) => {
      doc.setFillColor(232, 117, 26);
      doc.rect(0, 0, pageWidth, 35, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('NOODLES DANSALA', pageWidth / 2, 15, { align: 'center' });
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Kossinnawaththa Village Community', pageWidth / 2, 25, { align: 'center' });

      if (pageNum === 1) {
        doc.setTextColor(28, 26, 22);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Expenses Report', pageWidth / 2, 50, { align: 'center' });

        doc.setDrawColor(232, 117, 26);
        doc.setLineWidth(0.5);
        doc.line(14, 55, pageWidth - 14, 55);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        if (dateFrom || dateTo) {
          const fromStr = dateFrom ? formatDate(dateFrom) : 'Beginning';
          const toStr = dateTo ? formatDate(dateTo) : 'Present';
          doc.text(`Reporting Period: ${fromStr} to ${toStr}`, 14, 65);
        } else {
          doc.text('Reporting Period: All Time', 14, 65);
        }
      } else {
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text('Expenses Report (continued)', 14, 50, { align: 'left' });
      }
    };

    // Add initial header and page
    addHeader(1);

    let currentY = headerHeight;
    let currentPageNum = 1;

    // Food Expenses Section
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(232, 117, 26);
    doc.text('FOOD EXPENSES', 14, currentY);
    currentY += 8;

    const foodTotal = filteredFoodItems.reduce((sum, i) => sum + i.total, 0);
    const foodData = filteredFoodItems.map((item, i) => [
      (i + 1).toString(),
      item.itemName,
      item.category,
      `${item.quantity} ${item.unit}`,
      formatCurrency(item.total),
      formatDate(item.date),
    ]);

    if (foodData.length > 0) {
      autoTable(doc, {
        head: [['#', 'Item', 'Category', 'Quantity', 'Total (LKR)', 'Date']],
        body: foodData,
        startY: currentY,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [232, 117, 26], textColor: [255, 255, 255], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [253, 250, 245] },
        margin: { left: 14, right: 14, bottom: marginBottom },
        pageBreak: 'auto',
        didDrawPage: (data) => {
          if (data.pageNumber > currentPageNum) {
            addHeader(data.pageNumber);
            currentPageNum = data.pageNumber;
          }
        },
      });
      currentY = (doc as any).lastAutoTable.finalY + 8;
      currentPageNum = doc.getNumberOfPages();
    } else {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(150, 150, 150);
      doc.text('No food expenses recorded for this period.', 14, currentY + 5);
      currentY += 15;
    }

    if (currentY + 15 > maxY) {
      doc.addPage();
      addHeader(++currentPageNum);
      currentY = headerHeight;
    }

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(46, 125, 50);
    doc.text(`Food Subtotal: ${formatCurrency(foodTotal)}`, pageWidth - 14, currentY, { align: 'right' });
    currentY += 15;

    // Budget Expenses by Topic
    if (currentY + 15 > maxY) {
      doc.addPage();
      addHeader(++currentPageNum);
      currentY = headerHeight;
    }

    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(232, 117, 26);
    doc.text('BUDGET EXPENSES', 14, currentY);
    currentY += 8;

    let budgetTotal = 0;
    const budgetsWithItems = filteredBudgetItems.filter((budget) => (budget.lineItems || []).length > 0);

    budgetsWithItems.forEach((budget) => {
      const budgetLineTotal = (budget.lineItems || []).reduce((sum, item) => sum + item.total, 0);
      budgetTotal += budgetLineTotal;

      if (currentY + 20 > maxY) {
        doc.addPage();
        addHeader(++currentPageNum);
        currentY = headerHeight;
      }

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(60, 60, 60);
      doc.text(budget.topic.toUpperCase(), 14, currentY);
      currentY += 5;

      const budgetData = (budget.lineItems || []).map((item, i) => [
        (i + 1).toString(),
        item.itemName,
        item.quantity.toString(),
        formatCurrency(item.unitPrice),
        formatCurrency(item.total),
      ]);

      autoTable(doc, {
        head: [['#', 'Item', 'Qty', 'Unit Price (LKR)', 'Total (LKR)']],
        body: budgetData,
        startY: currentY,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [100, 100, 100], textColor: [255, 255, 255], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [248, 248, 248] },
        margin: { left: 14, right: 14, bottom: marginBottom },
        pageBreak: 'auto',
        didDrawPage: (data) => {
          if (data.pageNumber > currentPageNum) {
            addHeader(data.pageNumber);
            currentPageNum = data.pageNumber;
          }
        },
      });
      currentY = (doc as any).lastAutoTable.finalY + 8;
      currentPageNum = doc.getNumberOfPages();

      if (currentY + 15 > maxY) {
        doc.addPage();
        addHeader(++currentPageNum);
        currentY = headerHeight;
      }

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(60, 60, 60);
      doc.text(`Subtotal: ${formatCurrency(budgetLineTotal)}`, pageWidth - 14, currentY, { align: 'right' });
      currentY += 12;
    });

    // Grand Total Box
    if (currentY + 30 > maxY) {
      doc.addPage();
      addHeader(++currentPageNum);
      currentY = headerHeight;
    }

    const grandTotal = foodTotal + budgetTotal;
    doc.setFillColor(255, 248, 240);
    doc.roundedRect(14, currentY - 3, pageWidth - 28, 25, 3, 3, 'F');
    doc.setDrawColor(232, 117, 26);
    doc.setLineWidth(0.5);
    doc.roundedRect(14, currentY - 3, pageWidth - 28, 25, 3, 3, 'S');

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 60);
    doc.text(`Total Budget Expenses: ${formatCurrency(budgetTotal)}`, pageWidth / 2, currentY + 7, { align: 'center' });
    doc.setFontSize(13);
    doc.setTextColor(232, 117, 26);
    doc.text(`GRAND TOTAL EXPENSES: ${formatCurrency(grandTotal)}`, pageWidth / 2, currentY + 17, { align: 'center' });

    // Add footer to all pages
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);

      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(14, pageHeight - 20, pageWidth - 14, pageHeight - 20);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(120, 120, 120);
      doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, pageHeight - 12);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - 14, pageHeight - 12, { align: 'right' });
    }

    doc.save('expenses-report.pdf');
    setToast({ message: 'PDF Downloaded Successfully!', type: 'success' });
  };

  const exportSummaryPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const centerX = pageWidth / 2;

    // Professional Letterhead Header
    doc.setFillColor(232, 117, 26);
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('NOODLES DANSALA', centerX, 16, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Kossinnawaththa Village Community', centerX, 26, { align: 'center' });
    doc.setFontSize(9);
    doc.text('Financial Summary Report', centerX, 35, { align: 'center' });

    // Report Date
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const reportDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    doc.text(`Report Date: ${reportDate}`, centerX, 52, { align: 'center' });

    // Horizontal line
    doc.setDrawColor(232, 117, 26);
    doc.setLineWidth(0.8);
    doc.line(40, 58, pageWidth - 40, 58);

    // Financial Overview Section
    let currentY = 70;

    doc.setFillColor(248, 248, 248);
    doc.roundedRect(14, currentY - 5, pageWidth - 28, 55, 4, 4, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.roundedRect(14, currentY - 5, pageWidth - 28, 55, 4, 4, 'S');

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(28, 26, 22);
    doc.text('FINANCIAL OVERVIEW', centerX, currentY + 5, { align: 'center' });

    // Three column layout for key metrics
    const colWidth = (pageWidth - 40) / 3;
    const metricsY = currentY + 20;

    // Total Donations
    doc.setFillColor(46, 125, 50);
    doc.roundedRect(20, metricsY, colWidth - 10, 25, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('TOTAL DONATIONS', 20 + (colWidth - 10) / 2, metricsY + 8, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(totals.totalDonations), 20 + (colWidth - 10) / 2, metricsY + 18, { align: 'center' });

    // Total Expenses
    doc.setFillColor(232, 117, 26);
    doc.roundedRect(20 + colWidth, metricsY, colWidth - 10, 25, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('TOTAL EXPENSES', 20 + colWidth + (colWidth - 10) / 2, metricsY + 8, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(totals.totalExpenses), 20 + colWidth + (colWidth - 10) / 2, metricsY + 18, { align: 'center' });

    // Net Balance
    const netColor = totals.netBalance >= 0 ? [46, 125, 50] : [198, 40, 40];
    doc.setFillColor(netColor[0], netColor[1], netColor[2]);
    doc.roundedRect(20 + colWidth * 2, metricsY, colWidth - 10, 25, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(totals.netBalance >= 0 ? 'NET SURPLUS' : 'NET DEFICIT', 20 + colWidth * 2 + (colWidth - 10) / 2, metricsY + 8, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(Math.abs(totals.netBalance)), 20 + colWidth * 2 + (colWidth - 10) / 2, metricsY + 18, { align: 'center' });

    currentY = 130;

    // Expenses Breakdown Section
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(232, 117, 26);
    doc.text('EXPENSES BREAKDOWN', 14, currentY);
    currentY += 8;

    const breakdownData: string[][] = [
      ['Food Expenses', formatCurrency(totals.totalFoodExpenses)],
    ];

    filteredBudgetItems.forEach((budget) => {
      const budgetLineTotal = (budget.lineItems || []).reduce((sum, item) => sum + item.total, 0);
      if (budgetLineTotal > 0) {
        breakdownData.push([budget.topic, formatCurrency(budgetLineTotal)]);
      }
    });

    autoTable(doc, {
      head: [['Category', 'Amount (LKR)']],
      body: breakdownData,
      startY: currentY,
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [100, 100, 100], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { halign: 'right', cellWidth: 50 },
      },
      margin: { left: 14, right: 14 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 15;

    // Top Donors Section
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(46, 125, 50);
    doc.text('TOP DONORS', 14, currentY);
    currentY += 8;

    const topDonorList = [...filteredDonations].sort((a, b) => b.amount - a.amount).slice(0, 5);
    const donorData = topDonorList.map((d, i) => [
      (i + 1).toString(),
      d.name,
      formatCurrency(d.amount),
    ]);

    autoTable(doc, {
      head: [['Rank', 'Donor Name', 'Amount (LKR)']],
      body: donorData,
      startY: currentY,
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [46, 125, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [243, 248, 244] },
      columnStyles: {
        0: { cellWidth: 20, halign: 'center' },
        2: { halign: 'right' },
      },
      margin: { left: 14, right: 14 },
    });

    // Footer
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(14, pageHeight - 20, pageWidth - 14, pageHeight - 20);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, pageHeight - 12);
    doc.text('Page 1 of 1', pageWidth - 14, pageHeight - 12, { align: 'right' });

    doc.save('summary-report.pdf');
    setToast({ message: 'PDF Downloaded Successfully!', type: 'success' });
  };

  const topDonors = useMemo(() => {
    return [...filteredDonations].sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [filteredDonations]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-ink-900">Reports</h1>
        <p className="text-ink-500 mt-1">Export PDF reports for your records</p>
      </div>

      {/* Date Filter */}
      <div className="bg-white rounded-2xl shadow-sm border border-ink-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Calendar className="w-5 h-5 text-saffron-500" />
          <h2 className="text-lg font-semibold text-ink-900">Filter by Date Range</h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-ink-700 mb-1.5">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-ink-700 mb-1.5">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="px-4 py-2.5 rounded-xl bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donations Report */}
        <div className="bg-white rounded-2xl shadow-sm border border-ink-100 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-forest-100 rounded-xl">
              <FileText className="w-6 h-6 text-forest-600" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900">Donations Report</h3>
          </div>
          <p className="text-ink-500 text-sm mb-4 flex-1">
            Export a detailed report of all donations received, including donor names, amounts, and dates.
          </p>
          <div className="bg-cream-200 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-600">Entries:</span>
              <span className="font-medium text-ink-900">{filteredDonations.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-ink-600">Total:</span>
              <AmountDisplay amount={filteredDonations.reduce((sum, d) => sum + d.amount, 0)} className="text-forest-600" />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPreviewReport('donations')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={exportDonationsPDF}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest-700 text-white font-medium hover:bg-forest-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Expenses Report */}
        <div className="bg-white rounded-2xl shadow-sm border border-ink-100 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-saffron-100 rounded-xl">
              <FileText className="w-6 h-6 text-saffron-600" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900">Expenses Report</h3>
          </div>
          <p className="text-ink-500 text-sm mb-4 flex-1">
            Combined report of food and budget expenses with category-wise breakdown.
          </p>
          <div className="bg-cream-200 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-600">Food items:</span>
              <span className="font-medium text-ink-900">{filteredFoodItems.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-ink-600">Budget items:</span>
              <span className="font-medium text-ink-900">{filteredBudgetItems.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-ink-600">Total:</span>
              <AmountDisplay amount={filteredFoodItems.reduce((s, i) => s + i.total, 0) + filteredBudgetItems.reduce((s, b) => s + (b.lineItems || []).reduce((ls, li) => ls + li.total, 0), 0)} className="text-saffron-600" />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPreviewReport('expenses')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={exportExpensesPDF}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Summary Report */}
        <div className="bg-white rounded-2xl shadow-sm border border-ink-100 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gold-100 rounded-xl">
              <FileText className="w-6 h-6 text-gold-600" />
            </div>
            <h3 className="text-lg font-semibold text-ink-900">Full Summary Report</h3>
          </div>
          <p className="text-ink-500 text-sm mb-4 flex-1">
            One-page executive summary with financial overview, expense breakdown, and top donors.
          </p>
          <div className="bg-cream-200 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-600">Donations:</span>
              <AmountDisplay amount={totals.totalDonations} className="text-forest-600" />
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-ink-600">Expenses:</span>
              <AmountDisplay amount={totals.totalExpenses} className="text-saffron-600" />
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-ink-600">Net Balance:</span>
              <AmountDisplay amount={totals.netBalance} className={totals.netBalance >= 0 ? 'text-forest-600' : 'text-red-600'} />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPreviewReport('summary')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={exportSummaryPDF}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink-700 text-white font-medium hover:bg-ink-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-ink-100">
              <h3 className="text-lg font-semibold text-ink-900">
                {previewReport === 'donations' && 'Donations Report Preview'}
                {previewReport === 'expenses' && 'Expenses Report Preview'}
                {previewReport === 'summary' && 'Summary Report Preview'}
              </h3>
              <button
                onClick={() => setPreviewReport(null)}
                className="p-2 hover:bg-ink-100 rounded-lg transition-colors"
              >
                <span className="text-xl">&times;</span>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              {previewReport === 'donations' && (
                <div>
                  <h4 className="text-xl font-bold text-saffron-600 mb-4">Donations Report</h4>
                  <table className="w-full text-sm">
                    <thead className="bg-saffron-500 text-white">
                      <tr>
                        <th className="px-4 py-2 text-left">#</th>
                        <th className="px-4 py-2 text-left">Donor</th>
                        <th className="px-4 py-2 text-right">Amount</th>
                        <th className="px-4 py-2 text-left">Status</th>
                        <th className="px-4 py-2 text-left">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDonations.map((d, i) => (
                        <tr key={d.id} className={i % 2 === 0 ? 'bg-cream-200' : ''}>
                          <td className="px-4 py-2">{i + 1}</td>
                          <td className="px-4 py-2">{d.name}</td>
                          <td className="px-4 py-2 text-right">{formatCurrency(d.amount)}</td>
                          <td className="px-4 py-2">{d.collected ? 'Collected' : 'Pending'}</td>
                          <td className="px-4 py-2">{formatDate(d.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-4 text-right font-semibold text-forest-600">
                    Total: {formatCurrency(filteredDonations.reduce((sum, d) => sum + d.amount, 0))}
                  </div>
                </div>
              )}

              {previewReport === 'expenses' && (
                <div>
                  <h4 className="text-xl font-bold text-saffron-600 mb-4">Food Expenses</h4>
                  <table className="w-full text-sm mb-6">
                    <thead className="bg-saffron-500 text-white">
                      <tr>
                        <th className="px-4 py-2 text-left">#</th>
                        <th className="px-4 py-2 text-left">Item</th>
                        <th className="px-4 py-2 text-left">Category</th>
                        <th className="px-4 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFoodItems.map((item, i) => (
                        <tr key={item.id} className={i % 2 === 0 ? 'bg-cream-200' : ''}>
                          <td className="px-4 py-2">{i + 1}</td>
                          <td className="px-4 py-2">{item.itemName}</td>
                          <td className="px-4 py-2">{item.category}</td>
                          <td className="px-4 py-2 text-right">{formatCurrency(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <h4 className="text-xl font-bold text-ink-700 mb-4">Budget Expenses</h4>
                  {filteredBudgetItems.map((budget) => {
                    if ((budget.lineItems || []).length === 0) return null;
                    const budgetTotal = (budget.lineItems || []).reduce((sum, item) => sum + item.total, 0);
                    return (
                      <div key={budget.id} className="mb-6">
                        <h5 className="font-medium text-ink-600 mb-2">{budget.topic}</h5>
                        <p className="text-sm text-ink-500 mb-2">{budget.description}</p>
                        <table className="w-full text-sm">
                          <thead className="bg-ink-200">
                            <tr>
                              <th className="px-4 py-2 text-left">Item</th>
                              <th className="px-4 py-2 text-right">Qty</th>
                              <th className="px-4 py-2 text-right">Unit Price</th>
                              <th className="px-4 py-2 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(budget.lineItems || []).map((item, i) => (
                              <tr key={item.id} className={i % 2 === 0 ? 'bg-cream-200' : ''}>
                                <td className="px-4 py-2">{item.itemName}</td>
                                <td className="px-4 py-2 text-right">{item.quantity}</td>
                                <td className="px-4 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                                <td className="px-4 py-2 text-right">{formatCurrency(item.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-ink-100 font-semibold">
                            <tr>
                              <td colSpan={3} className="px-4 py-2 text-right">Subtotal:</td>
                              <td className="px-4 py-2 text-right">{formatCurrency(budgetTotal)}</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    );
                  })}

                  <div className="mt-4 text-right font-semibold text-saffron-600">
                    Grand Total: {formatCurrency(filteredFoodItems.reduce((s, i) => s + i.total, 0) + filteredBudgetItems.reduce((s, b) => s + (b.lineItems || []).reduce((ls, li) => ls + li.total, 0), 0))}
                  </div>
                </div>
              )}

              {previewReport === 'summary' && (
                <div>
                  <h4 className="text-xl font-bold text-saffron-600 mb-6 text-center">Executive Summary</h4>

                  <div className="bg-cream-200 rounded-xl p-6 mb-6">
                    <h5 className="font-semibold text-ink-900 mb-4">Financial Overview</h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-ink-500 text-sm">Total Donations</p>
                        <p className="text-2xl font-bold text-forest-600">{formatCurrency(totals.totalDonations)}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 text-sm">Total Expenses</p>
                        <p className="text-2xl font-bold text-saffron-600">{formatCurrency(totals.totalExpenses)}</p>
                      </div>
                      <div>
                        <p className="text-ink-500 text-sm">Net Balance</p>
                        <p className={`text-2xl font-bold ${totals.netBalance >= 0 ? 'text-forest-600' : 'text-red-600'}`}>
                          {formatCurrency(totals.netBalance)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-500 text-sm">Total Donors</p>
                        <p className="text-2xl font-bold text-ink-900">{totals.donorCount}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h5 className="font-semibold text-ink-900 mb-4">Top 5 Donors</h5>
                    <div className="space-y-2">
                      {topDonors.map((donor, i) => (
                        <div key={donor.id} className="flex items-center justify-between bg-cream-200 rounded-lg px-4 py-2">
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                              i === 0 ? 'bg-gold-500' : i === 1 ? 'bg-ink-400' : i === 2 ? 'bg-saffron-400' : 'bg-ink-300'
                            }`}>
                              {i + 1}
                            </span>
                            <span className="font-medium">{donor.name}</span>
                          </div>
                          <span className="font-semibold text-forest-600">{formatCurrency(donor.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
