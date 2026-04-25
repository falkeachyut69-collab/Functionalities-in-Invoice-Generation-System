import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_ESTIMATE_URL = import.meta.env.VITE_ESTIMATE_API_URL || 'http://localhost:8080/api/estimates';
const API_INVOICE_URL = import.meta.env.VITE_INVOICE_API_URL || 'http://localhost:8080/api/invoices';

function App() {
  const [view, setView] = useState('manage_estimates'); // manage_estimates, create_estimate, update_estimate, manage_invoices, create_invoice, update_invoice
  
  // Data States
  const [estimates, setEstimates] = useState([]);
  const [invoices, setInvoices] = useState([]);
  
  // Current Item States for update/create
  const [currentEstimate, setCurrentEstimate] = useState(null);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [invoiceToCreateFromEstimate, setInvoiceToCreateFromEstimate] = useState(null);

  // Search
  const [searchInvoice, setSearchInvoice] = useState('');

  useEffect(() => {
    if (view.includes('estimate')) {
      fetchEstimates();
    } else if (view.includes('invoice')) {
      fetchInvoices();
    }
  }, [view, searchInvoice]);

  // --- API Calls ---
  const fetchEstimates = async () => {
    try {
      const resp = await axios.get(API_ESTIMATE_URL);
      setEstimates(resp.data);
    } catch (e) {
      console.error('Error fetching estimates', e);
    }
  };

  const fetchInvoices = async () => {
    try {
      const url = searchInvoice ? `${API_INVOICE_URL}?search=${searchInvoice}` : API_INVOICE_URL;
      const resp = await axios.get(url);
      setInvoices(resp.data);
    } catch (e) {
      console.error('Error fetching invoices', e);
    }
  };

  const deleteEstimate = async (id) => {
    try {
      await axios.delete(`${API_ESTIMATE_URL}/${id}`);
      fetchEstimates();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteInvoice = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await axios.delete(`${API_INVOICE_URL}/${id}`);
        fetchInvoices();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // --- Handlers ---
  const handleNav = (newView) => {
    setView(newView);
    setCurrentEstimate(null);
    setCurrentInvoice(null);
    setInvoiceToCreateFromEstimate(null);
  };

  const handleGenerateInvoice = (estimate) => {
    setInvoiceToCreateFromEstimate(estimate);
    setView('create_invoice');
  };

  // --- Components ---
  const EstimateForm = ({ isUpdate }) => {
    const [formData, setFormData] = useState({
      groupName: currentEstimate?.groupName || "",
      totalUnits: currentEstimate?.totalUnits || "",
      chainId: currentEstimate?.chainId || "",
      pricePerUnit: currentEstimate?.pricePerUnit || "",
      brand: currentEstimate?.brand || "",
      totalAmount: currentEstimate?.totalAmount || "",
      zone: currentEstimate?.zone || "",
      expectedDeliveryDate: currentEstimate?.expectedDeliveryDate || "",
      serviceDetails: currentEstimate?.serviceDetails || "",
      otherDeliveryDetails: currentEstimate?.otherDeliveryDetails || ""
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        if (isUpdate) {
          await axios.put(`${API_ESTIMATE_URL}/${currentEstimate.id}`, formData);
        } else {
          await axios.post(API_ESTIMATE_URL, formData);
        }
        handleNav('manage_estimates');
      } catch (e) { console.error(e); }
    };

    return (
      <div className="form-card animate-fade-in">
        <div className="form-header">
          <h2>{isUpdate ? 'Update Estimate' : 'Create Estimate'}</h2>
          <p className="text-muted">Enter the required details to {isUpdate ? 'modify' : 'generate'} this estimate document.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Select Group</label>
              <select className="form-input" name="groupName" value={formData.groupName} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="Persian Darbar">Persian Darbar</option>
                <option value="Mumbai Darbar">Mumbai Darbar</option>
              </select>
            </div>
            <div className="form-group">
              <label>Total Quantity / Units</label>
              <input className="form-input" type="number" name="totalUnits" value={formData.totalUnits} onChange={handleChange} required/>
            </div>
            <div className="form-group">
              <label>Chain ID / Company</label>
              <select className="form-input" name="chainId" value={formData.chainId} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="2">2 (Delta Tech / Panaya)</option>
                <option value="3">3</option>
              </select>
            </div>
            <div className="form-group">
              <label>Cost Per Unit</label>
              <input className="form-input" type="number" step="0.01" name="pricePerUnit" value={formData.pricePerUnit} onChange={handleChange} required/>
            </div>
            <div className="form-group">
              <label>Select Brand</label>
              <select className="form-input" name="brand" value={formData.brand} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="Panaya">Panaya</option>
                <option value="Delta Equinox">Delta Equinox</option>
              </select>
            </div>
            <div className="form-group">
              <label>Total Estimated Amount</label>
              <input className="form-input" type="number" step="0.01" name="totalAmount" value={formData.totalAmount} onChange={handleChange} required/>
            </div>
            <div className="form-group">
              <label>Select Zone</label>
              <input className="form-input" type="text" name="zone" value={formData.zone} onChange={handleChange} required/>
            </div>
            <div className="form-group">
              <label>Delivery Date</label>
              <input className="form-input" type="date" name="expectedDeliveryDate" value={formData.expectedDeliveryDate} onChange={handleChange} required/>
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1'}}>
              <label>Service Provided</label>
              <input className="form-input" type="text" name="serviceDetails" value={formData.serviceDetails} onChange={handleChange} required/>
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1'}}>
              <label>Delivery Info</label>
              <textarea className="form-input" rows="3" name="otherDeliveryDetails" value={formData.otherDeliveryDetails} onChange={handleChange}></textarea>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-neutral" onClick={() => handleNav('manage_estimates')}>Cancel</button>
            <button type="submit" className="btn btn-primary">{isUpdate ? 'Update' : 'Generate'} Estimate</button>
          </div>
        </form>
      </div>
    );
  };

  const InvoiceForm = ({ isUpdate }) => {
    // If not update, we are creating from an estimate
    const dataRef = isUpdate ? currentInvoice : invoiceToCreateFromEstimate;
    
    const [emailId, setEmailId] = useState(isUpdate ? dataRef.emailId : "");

    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        if (isUpdate) {
          await axios.put(`${API_INVOICE_URL}/${dataRef.id}/email`, { emailId });
        } else {
          const newInvoice = {
            estimateId: dataRef.id,
            chainId: dataRef.chainId,
            companyName: dataRef.brand || dataRef.groupName, // Derive company from estimate
            serviceDetails: dataRef.serviceDetails,
            quantity: dataRef.totalUnits,
            costPerQuantity: dataRef.pricePerUnit,
            amountPayable: dataRef.totalAmount,
            deliveryDate: dataRef.expectedDeliveryDate,
            otherDeliveryDetails: dataRef.otherDeliveryDetails,
            emailId: emailId
          };
          await axios.post(API_INVOICE_URL, newInvoice);
        }
        handleNav('manage_invoices');
      } catch (error) {
        console.error(error);
      }
    };

    if (!dataRef) return <p>No data selected.</p>;

    return (
      <div className="form-card animate-fade-in">
        <div className="form-header">
          <h2>{isUpdate ? 'Update Invoice' : 'Create Invoice'}</h2>
          <p className="text-muted">
            {isUpdate 
              ? 'Update the email ID for sending the generated invoice document.' 
              : 'Review the details fetched from the linked Estimate. Provide an email address to dispatch the final invoice.'}
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {isUpdate && (
              <div className="form-group">
                <label>Invoice No:</label>
                <input className="form-input" type="text" value={dataRef.invoiceNo} disabled />
              </div>
            )}
            <div className="form-group">
              <label>Estimate ID:</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.estimateId : dataRef.id} disabled />
            </div>
            <div className="form-group">
              <label>Chain ID:</label>
              <input className="form-input" type="text" value={dataRef.chainId} disabled />
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1'}}>
              <label>Service Provided:</label>
              <input className="form-input" type="text" value={dataRef.serviceDetails} disabled />
            </div>
            <div className="form-group">
              <label>Quantity:</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.quantity : dataRef.totalUnits} disabled />
            </div>
            <div className="form-group">
              <label>Cost per Quantity:</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.costPerQuantity : dataRef.pricePerUnit} disabled />
            </div>
            <div className="form-group">
              <label>Amount Payable (Rs):</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.amountPayable : dataRef.totalAmount} disabled />
            </div>
            <div className="form-group">
              <label>Amount Paid (Rs):</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.amountPaid : dataRef.totalAmount} disabled />
            </div>
            <div className="form-group">
              <label>Balance (Rs):</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.balance : 0} disabled />
            </div>
            <div className="form-group">
              <label>Delivery Date:</label>
              <input className="form-input" type="text" value={isUpdate ? dataRef.deliveryDate : dataRef.expectedDeliveryDate} disabled />
            </div>
            <div className="form-group">
              <label>Enter Email ID: *</label>
              <input className="form-input" style={{borderColor: 'var(--primary)'}} type="email" placeholder="example@domain.com" required value={emailId} onChange={(e) => setEmailId(e.target.value)} />
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1'}}>
              <label>Other Delivery Details:</label>
              <textarea className="form-input" rows="3" value={dataRef.otherDeliveryDetails} disabled></textarea>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-neutral" onClick={() => handleNav(isUpdate ? 'manage_invoices' : 'manage_estimates')}>Cancel</button>
            <button type="submit" className="btn btn-success">{isUpdate ? 'Update Invoice' : 'Generate Final Invoice'}</button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div>
      <header className="auth-header">
        <div className="brand-title">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>
          Nexus <span className="brand-section">| {view.includes('estimate') ? 'Estimate Workspace' : 'Invoice Center'}</span>
        </div>
        <div className="user-badge">
          <span>Logged in as <strong>Administrator</strong></span>
          <button className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="app-layout">
        <aside className="sidebar">
          <ul className="nav-menu">
            <li className={`nav-item ${view.includes('estimate') ? 'active' : ''}`} onClick={() => handleNav('manage_estimates')}>
              <span>Manage Estimates</span>
            </li>
            <li className={`nav-item ${view.includes('invoice') ? 'active' : ''}`} onClick={() => handleNav('manage_invoices')}>
              <span>Manage Invoices</span>
            </li>
          </ul>
        </aside>

        <main className="main-wrapper">
          {/* Dashboard Headings */}
          {view === 'manage_estimates' && (
            <div className="animate-fade-in">
              <div className="dashboard-stats">
                <div className="stat-card">
                  <h3>Total Estimates</h3>
                  <p>{estimates.length}</p>
                </div>
                <button className="btn btn-primary" onClick={() => handleNav('create_estimate')}>+ Create Estimate</button>
              </div>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Sr.No</th>
                      <th>Group</th>
                      <th>Chain ID</th>
                      <th>Brand</th>
                      <th>Service Details</th>
                      <th>Total Units</th>
                      <th>Total Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estimates.map((est, i) => (
                      <tr key={est.id}>
                        <td>{i + 1}</td>
                        <td>{est.groupName}</td>
                        <td>{est.chainId}</td>
                        <td>{est.brand}</td>
                        <td>{est.serviceDetails}</td>
                        <td>{est.totalUnits}</td>
                        <td>₹ {est.totalAmount}</td>
                        <td>
                          <div className="action-row">
                            <button className="btn btn-small btn-warning" onClick={() => { setCurrentEstimate(est); handleNav('update_estimate'); }}>Edit</button>
                            <button className="btn btn-small btn-danger" onClick={() => deleteEstimate(est.id)}>Delete</button>
                            <button className="btn btn-small btn-success" onClick={() => handleGenerateInvoice(est)}>Invoice</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {estimates.length === 0 && <tr><td colSpan="8" style={{textAlign:'center'}}>No estimates found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === 'manage_invoices' && (
            <div className="animate-fade-in">
              <div className="dashboard-stats">
                <div className="stat-card" style={{background: 'linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(99,102,241,0.2) 100%)', borderColor: 'var(--success)'}}>
                  <h3>Total Invoices</h3>
                  <p>{invoices.length}</p>
                </div>
              </div>

              <div className="search-container">
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="🔍 Search by Invoice No, Estimate ID, Chain ID, or Company..." 
                  value={searchInvoice}
                  onChange={(e) => setSearchInvoice(e.target.value)}
                />
              </div>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Sr.No</th>
                      <th>Invoice No</th>
                      <th>Estimate ID</th>
                      <th>Chain ID</th>
                      <th>Company Name</th>
                      <th>Service Details</th>
                      <th>Total Qty</th>
                      <th>Total Payable</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv, i) => (
                      <tr key={inv.id}>
                        <td>{i + 1}</td>
                        <td><span style={{color: 'var(--accent)', fontWeight: 'bold'}}>{inv.invoiceNo}</span></td>
                        <td>{inv.estimateId}</td>
                        <td>{inv.chainId}</td>
                        <td>{inv.companyName}</td>
                        <td style={{maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{inv.serviceDetails}</td>
                        <td>{inv.quantity}</td>
                        <td>₹ {inv.amountPayable}</td>
                        <td>
                          <div className="action-row">
                            <button className="btn btn-small btn-warning" onClick={() => { setCurrentInvoice(inv); handleNav('update_invoice'); }}>Edit</button>
                            <button className="btn btn-small btn-danger" onClick={() => deleteInvoice(inv.id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {invoices.length === 0 && <tr><td colSpan="9" style={{textAlign:'center'}}>No invoices found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === 'create_estimate' && <EstimateForm isUpdate={false} />}
          {view === 'update_estimate' && <EstimateForm isUpdate={true} />}
          
          {view === 'create_invoice' && <InvoiceForm isUpdate={false} />}
          {view === 'update_invoice' && <InvoiceForm isUpdate={true} />}
        </main>
      </div>
    </div>
  );
}

export default App;
