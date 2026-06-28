import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import { format } from 'date-fns';
import { Download, FileText, Share2, TrendingUp, DollarSign, ListOrdered } from 'lucide-react';

export default function Reports() {
  const [dateStr, setDateStr] = useState(format(new Date(), 'yyyy-MM-dd'));

  const orders = useLiveQuery(async () => {
    const selectedDate = new Date(dateStr);
    selectedDate.setHours(0, 0, 0, 0);
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    return await db.orders
      .where('createdAt')
      .between(selectedDate.getTime(), endOfDay.getTime())
      .toArray();
  }, [dateStr]);

  const stats = useMemo(() => {
    if (!orders) return null;
    
    let totalPaid = 0;
    let totalPending = 0;
    const itemCounts = {};

    orders.forEach(order => {
      if (order.paymentStatus === 'Paid') {
        totalPaid += order.total;
      } else {
        totalPending += order.total;
      }
      
      order.items.forEach(item => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.qty;
      });
    });

    const bestSellers = Object.entries(itemCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { totalPaid, totalPending, bestSellers, count: orders.length };
  }, [orders]);

  const generatePDF = (share = false) => {
    if (!orders || orders.length === 0) return;
    
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Sai Vinay Fast Food - Daily Report', 14, 22);
    doc.setFontSize(12);
    doc.text(`Date: ${format(new Date(dateStr), 'dd MMM yyyy')}`, 14, 32);
    
    doc.text(`Total Orders: ${stats.count}`, 14, 42);
    doc.text(`Total Paid: Rs. ${stats.totalPaid}`, 14, 48);
    doc.text(`Total Pending: Rs. ${stats.totalPending}`, 14, 54);

    const tableData = orders.map(o => [
      o.token,
      format(o.createdAt, 'HH:mm'),
      o.items.map(i => `${i.qty}x ${i.name}`).join(', '),
      `Rs. ${o.total}`,
      o.status,
      o.paymentStatus
    ]);

    autoTable(doc, {
      startY: 65,
      head: [['Token', 'Time', 'Items', 'Total', 'Status', 'Payment']],
      body: tableData,
    });

    const fileName = `report_${dateStr}.pdf`;
    
    if (share && navigator.share) {
      const pdfBlob = doc.output('blob');
      const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
      navigator.share({
        title: 'Daily Report',
        files: [file]
      }).catch(console.error);
    } else {
      doc.save(fileName);
    }
  };

  const exportCSV = () => {
    if (!orders || orders.length === 0) return;
    
    const data = orders.map(o => ({
      Token: o.token,
      Time: format(o.createdAt, 'HH:mm'),
      Items: o.items.map(i => `${i.qty}x ${i.name}`).join(' | '),
      Total: o.total,
      Status: o.status,
      PaymentStatus: o.paymentStatus
    }));
    
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `report_${dateStr}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!orders || !stats) return <div className="p-4 text-center">Loading...</div>;

  return (
    <div className="flex flex-col h-full bg-slate-50 p-4 overflow-y-auto">
      <h1 className="text-2xl font-bold mb-6">Reports</h1>
      
      <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex gap-4 items-center">
        <label className="font-bold text-slate-700">Date:</label>
        <input 
          type="date" 
          value={dateStr}
          onChange={(e) => setDateStr(e.target.value)}
          className="flex-1 bg-slate-100 px-4 py-3 rounded-xl border-none font-medium outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
          <ListOrdered className="text-blue-500 mb-2" size={32} />
          <div className="text-slate-500 text-sm font-bold">Orders</div>
          <div className="text-2xl font-black">{stats.count}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
          <DollarSign className="text-green-500 mb-2" size={32} />
          <div className="text-slate-500 text-sm font-bold">Paid</div>
          <div className="text-2xl font-black text-green-600">₹{stats.totalPaid}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
          <DollarSign className="text-orange-500 mb-2" size={32} />
          <div className="text-slate-500 text-sm font-bold">Pending</div>
          <div className="text-2xl font-black text-orange-600">₹{stats.totalPending}</div>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <TrendingUp className="text-primary" /> Best Selling Items
        </h2>
        {stats.bestSellers.length === 0 ? (
          <p className="text-slate-500 text-sm">No sales data for this date.</p>
        ) : (
          <div className="space-y-3">
            {stats.bestSellers.map(([name, qty], idx) => (
              <div key={name} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                <span className="font-semibold text-slate-700 flex items-center gap-3">
                  <span className="text-slate-400 font-bold">#{idx + 1}</span> {name}
                </span>
                <span className="font-bold bg-white px-3 py-1 rounded-lg border border-slate-200">{qty}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 pb-6">
        <button 
          onClick={() => generatePDF(false)}
          className="bg-white border border-slate-200 text-slate-800 p-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-2 active:bg-slate-50"
        >
          <FileText /> PDF
        </button>
        <button 
          onClick={() => exportCSV()}
          className="bg-white border border-slate-200 text-slate-800 p-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-2 active:bg-slate-50"
        >
          <Download /> CSV
        </button>
        {navigator.share && (
          <button 
            onClick={() => generatePDF(true)}
            className="col-span-2 bg-slate-900 text-white p-4 rounded-2xl font-bold flex flex-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <Share2 /> Share Report PDF
          </button>
        )}
      </div>
    </div>
  );
}
