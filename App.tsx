import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Audit, AuditFormData } from './types';
import { Plus, Search, Edit2, Trash2, Download, MapPin, Users, Package, Clock } from './components/icons';
import PieChart from './components/PieChart';

// Make TypeScript aware of the XLSX library loaded from the CDN
declare var XLSX: any;

const initialAudits: Audit[] = [
  { id: 1, locationId: '1001', startDate: '2024-07-01', completionDate: '2024-07-05', teamMembers: 5, itemsVerified: 12500, daysAudit: 5 },
  { id: 2, locationId: '2034', startDate: '2024-07-03', completionDate: '2024-07-08', teamMembers: 8, itemsVerified: 250000, daysAudit: 6 },
  { id: 3, locationId: '5012', startDate: '2024-07-10', completionDate: null, teamMembers: 6, itemsVerified: 0, daysAudit: 0 },
  { id: 4, locationId: '1002', startDate: '2024-07-12', completionDate: '2024-07-15', teamMembers: 4, itemsVerified: 89000, daysAudit: 4 },
  { id: 5, locationId: '3055', startDate: '2024-07-18', completionDate: null, teamMembers: 7, itemsVerified: 0, daysAudit: 0 },
];

const emptyFormData: AuditFormData = {
  locationId: '',
  startDate: '',
  completionDate: '',
  teamMembers: '',
  itemsVerified: ''
};

// --- Overall Audit Targets ---
const TOTAL_LOCATIONS_TARGET = 25;
const TOTAL_ITEMS_TARGET = 2500000;

// Helper function to calculate audit duration
const calculateDays = (startDate: string, completionDate: string): number => {
    if (!startDate || !completionDate) return 0;
    const start = new Date(startDate);
    const end = new Date(completionDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive of start day
};

// --- Child Components defined outside the main component ---

interface AuditFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (audit: Omit<Audit, 'id'>) => void;
    editingAudit: Audit | null;
}

const AuditFormModal: React.FC<AuditFormModalProps> = ({ isOpen, onClose, onSubmit, editingAudit }) => {
    const [formData, setFormData] = useState<AuditFormData>(emptyFormData);
    
    useEffect(() => {
        if (editingAudit) {
            setFormData({
                locationId: editingAudit.locationId,
                startDate: editingAudit.startDate,
                completionDate: editingAudit.completionDate || '',
                teamMembers: String(editingAudit.teamMembers),
                itemsVerified: String(editingAudit.itemsVerified),
            });
        } else {
            setFormData(emptyFormData);
        }
    }, [editingAudit, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!/^\d{4}$/.test(formData.locationId)) {
            alert('Location ID must be a 4-digit numeric code.');
            return;
        }
        if (formData.completionDate && formData.startDate > formData.completionDate) {
            alert('Completion date cannot be earlier than start date.');
            return;
        }

        const newAudit = {
            locationId: formData.locationId,
            startDate: formData.startDate,
            completionDate: formData.completionDate || null,
            teamMembers: parseInt(formData.teamMembers, 10) || 0,
            itemsVerified: parseInt(formData.itemsVerified, 10) || 0,
            daysAudit: calculateDays(formData.startDate, formData.completionDate),
        };
        
        onSubmit(newAudit);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all duration-300 scale-100" onClick={(e) => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="p-6">
                    <h2 className="text-2xl font-bold mb-6 text-gray-800">{editingAudit ? 'Edit Audit Record' : 'Add New Audit Record'}</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Location ID (4 digits)</label>
                            <input type="text" name="locationId" value={formData.locationId} onChange={handleChange} placeholder="e.g., 1001" maxLength={4} pattern="\d{4}" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required/>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Completion Date</label>
                                <input type="date" name="completionDate" value={formData.completionDate} onChange={handleChange} min={formData.startDate} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"/>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Team Members</label>
                                <input type="number" name="teamMembers" value={formData.teamMembers} onChange={handleChange} min="1" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Items Verified</label>
                                <input type="number" name="itemsVerified" value={formData.itemsVerified} onChange={handleChange} min="0" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required/>
                            </div>
                        </div>
                        <div className="flex gap-3 pt-6">
                            <button type="button" onClick={onClose} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors">Cancel</button>
                            <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">{editingAudit ? 'Update Audit' : 'Add Audit'}</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Main Application Component ---

const App: React.FC = () => {
    const [audits, setAudits] = useState<Audit[]>(initialAudits);
    const [showForm, setShowForm] = useState(false);
    const [editingAudit, setEditingAudit] = useState<Audit | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const handleOpenForm = (audit: Audit | null = null) => {
        setEditingAudit(audit);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingAudit(null);
    };

    const handleSubmitAudit = (auditData: Omit<Audit, 'id'>) => {
        if (editingAudit) {
            setAudits(audits.map(a => a.id === editingAudit.id ? { ...auditData, id: editingAudit.id } : a));
        } else {
            setAudits([...audits, { ...auditData, id: Date.now() }]);
        }
        handleCloseForm();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this audit record?')) {
            setAudits(audits.filter(audit => audit.id !== id));
        }
    };
    
    const filteredAudits = useMemo(() => audits.filter(audit =>
        audit.locationId.includes(searchTerm) ||
        audit.startDate.includes(searchTerm) ||
        (audit.completionDate && audit.completionDate.includes(searchTerm))
    ).sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()), [audits, searchTerm]);


    const stats = useMemo(() => {
        const completed = audits.filter(a => a.completionDate).length;
        const itemsVerified = audits.reduce((sum, audit) => sum + audit.itemsVerified, 0);
        const uniqueLocationsAudited = new Set(audits.map(a => a.locationId)).size;
        return { 
            totalAudits: audits.length, 
            completed, 
            itemsVerified, 
            uniqueLocationsAudited 
        };
    }, [audits]);
    
    const getStatus = useCallback((audit: Audit): { text: string; color: string } => {
        return audit.completionDate 
            ? { text: 'Completed', color: 'bg-green-100 text-green-800' }
            : { text: 'In Progress', color: 'bg-yellow-100 text-yellow-800' };
    }, []);

    const handleDownloadExcel = () => {
        const dataForExcel = filteredAudits.map(audit => ({
            'Location ID': audit.locationId,
            'Start Date': new Date(audit.startDate).toLocaleDateString('en-CA'),
            'Completion Date': audit.completionDate ? new Date(audit.completionDate).toLocaleDateString('en-CA') : 'N/A',
            'Team Size': audit.teamMembers,
            'Items Verified': audit.itemsVerified,
            'Days Taken': audit.daysAudit,
            'Status': audit.completionDate ? 'Completed' : 'In Progress',
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Audits');
        XLSX.writeFile(workbook, 'stock_audits.xlsx');
    };

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Stock Audit Tracker</h1>
                            <p className="text-gray-600 mt-1">Manage and monitor stock audits across all locations.</p>
                        </div>
                        <div className="flex items-center gap-2">
                             <button onClick={handleDownloadExcel} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-transform duration-200 hover:scale-105 shadow-sm">
                                <Download size={20} /> Download Excel
                            </button>
                            <button onClick={() => handleOpenForm()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-transform duration-200 hover:scale-105 shadow-sm">
                                <Plus size={20} /> Add New Audit
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-gray-50 rounded-lg p-4 flex flex-col items-center justify-center h-full">
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">Locations Audited</h3>
                            <PieChart completed={stats.uniqueLocationsAudited} total={TOTAL_LOCATIONS_TARGET} description="Locations" color="text-blue-500" />
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 flex flex-col items-center justify-center h-full">
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">Items Verified</h3>
                            <PieChart completed={stats.itemsVerified} total={TOTAL_ITEMS_TARGET} description="Items" color="text-purple-500" />
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 flex flex-col items-center justify-center h-full">
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">Audits Completed</h3>
                            <PieChart completed={stats.completed} total={stats.totalAudits} description="Audits" color="text-green-500" />
                        </div>
                    </div>
                </header>

                <div className="bg-white rounded-lg shadow-md p-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input type="text" placeholder="Search by Location ID, Start Date, or Completion Date..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
                    </div>
                </div>

                <AuditFormModal isOpen={showForm} onClose={handleCloseForm} onSubmit={handleSubmitAudit} editingAudit={editingAudit} />

                <main className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="p-4 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-800">Audit Records</h2>
                    </div>
                    {filteredAudits.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <Package size={48} className="mx-auto mb-4 text-gray-300" />
                            <h3 className="text-xl font-semibold">No Audit Records Found</h3>
                            <p className="mt-2">{searchTerm ? 'Try adjusting your search criteria.' : 'Click "Add New Audit" to get started.'}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {['Location', 'Start Date', 'End Date', 'Team Size', 'Items Verified', 'Days', 'Status', 'Actions'].map(header => (
                                            <th key={header} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredAudits.map((audit) => {
                                        const status = getStatus(audit);
                                        return (
                                            <tr key={audit.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-4 whitespace-nowrap"><div className="flex items-center gap-2"><MapPin size={16} className="text-gray-400" /><span className="font-mono font-semibold text-gray-800">{audit.locationId}</span></div></td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{new Date(audit.startDate).toLocaleDateString('en-CA')}</td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{audit.completionDate ? new Date(audit.completionDate).toLocaleDateString('en-CA') : '—'}</td>
                                                <td className="px-4 py-4 whitespace-nowrap"><div className="flex items-center gap-2 text-gray-700"><Users size={16} className="text-gray-400" />{audit.teamMembers}</div></td>
                                                <td className="px-4 py-4 whitespace-nowrap"><div className="flex items-center gap-2 text-gray-700"><Package size={16} className="text-gray-400" />{audit.itemsVerified.toLocaleString()}</div></td>
                                                <td className="px-4 py-4 whitespace-nowrap"><div className="flex items-center gap-2 text-gray-700"><Clock size={16} className="text-gray-400" /><span className="font-semibold">{audit.daysAudit}</span></div></td>
                                                <td className="px-4 py-4 whitespace-nowrap"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${status.color}`}>{status.text}</span></td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleOpenForm(audit)} className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50 transition-colors" aria-label="Edit"><Edit2 size={16} /></button>
                                                        <button onClick={() => handleDelete(audit.id)} className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors" aria-label="Delete"><Trash2 size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default App;
