import React, { useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import api from '../services/api';
import './PrintBill.css';

const PrintBill = ({ billId, onClose }) => {
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Bill-${bill?.billNumber}`,
    onAfterPrint: () => {
      console.log('Bill printed successfully');
    }
  });

  React.useEffect(() => {
    fetchBill();
  }, [billId]);

  const fetchBill = async () => {
    try {
      const response = await api.get(`/bills/${billId}`);
      setBill(response.data.bill);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bill:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading bill...</div>;
  }

  if (!bill) {
    return <div className="error">Bill not found</div>;
  }

  return (
    <div className="print-modal">
      <div className="print-modal-content">
        <div className="print-actions">
          <button onClick={handlePrint} className="btn btn-primary">
            🖨️ Print Bill
          </button>
          <button onClick={onClose} className="btn btn-secondary">
            ✕ Close
          </button>
        </div>

        <div ref={printRef} className="bill-print-content">
          {/* Company Header */}
          <div className="company-header">
            <h1>VR Enterprises</h1>
            <p>123 Business Street, City - 123456</p>
            <p>Phone: +91 9876543210 | Email: info@vrenterprises.com</p>
            <p>GST No: 27XXXXX1234X1ZX</p>
          </div>

          <hr />

          {/* Bill Details */}
          <div className="bill-header">
            <div className="bill-info">
              <h2>INVOICE</h2>
              <p><strong>Bill No:</strong> {bill.billNumber}</p>
              <p><strong>Date:</strong> {new Date(bill.createdAt).toLocaleDateString('en-IN')}</p>
              <p><strong>Time:</strong> {new Date(bill.createdAt).toLocaleTimeString('en-IN')}</p>
            </div>
            <div className="customer-info">
              <h3>Bill To:</h3>
              <p><strong>{bill.customer.name}</strong></p>
              <p>Phone: {bill.customer.phone}</p>
              {bill.customer.email && <p>Email: {bill.customer.email}</p>}
              {bill.customer.address && <p>Address: {bill.customer.address}</p>}
            </div>
          </div>

          <hr />

          {/* Items Table */}
          <table className="items-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Item Description</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item.productName || item.product.name}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price.toFixed(2)}</td>
                  <td>₹{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <hr />

          {/* Bill Summary */}
          <div className="bill-summary">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{bill.subtotal.toFixed(2)}</span>
            </div>
            {bill.discount > 0 && (
              <div className="summary-row">
                <span>Discount{bill.discountPercentage ? ` (${bill.discountPercentage.toFixed(1)}%)` : bill.subtotal > 0 ? ` (${((bill.discount / bill.subtotal) * 100).toFixed(1)}%)` : ''}:</span>
                <span>- ₹{bill.discount.toFixed(2)}</span>
              </div>
            )}
            {bill.tax > 0 && (
              <div className="summary-row">
                <span>Tax:</span>
                <span>₹{bill.tax.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row total-row">
              <span><strong>Total Amount:</strong></span>
              <span><strong>₹{bill.total.toFixed(2)}</strong></span>
            </div>
          </div>

          <hr />

          {/* Payment Info */}
          <div className="payment-info">
            <p><strong>Payment Method:</strong> {bill.paymentMethod.toUpperCase()}</p>
            <p><strong>Payment Status:</strong> {bill.paymentStatus.toUpperCase()}</p>
            {bill.notes && <p><strong>Notes:</strong> {bill.notes}</p>}
          </div>

          <hr />

          {/* Signature Section */}
          <div className="signature-section">
            <div className="signature-row">
              <div className="signature-box">
                <div className="signature-line"></div>
                <p className="signature-label">Authorized Signatory</p>
                <p className="signature-sublabel">(VR Enterprises)</p>
              </div>
            </div>
            
          </div>

          {/* Footer */}
          <div className="bill-footer">
            <p>Thank you for your business!</p>
            <p>For any queries, contact us at +91 9876543210</p>
            <p className="generated-info">
              Generated on: {new Date().toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintBill;