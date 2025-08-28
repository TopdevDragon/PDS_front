const XLSX = require('xlsx');

// Sample pharmacy invoice data
const sampleData = [
    {
        'Drug Name': 'Amoxicillin',
        'Unit Price': 0.50,
        'Formulation': 'Capsule',
        'Strength': '500mg',
        'Payer': 'Medicare'
    },
    {
        'Drug Name': 'Insulin Glargine',
        'Unit Price': 120.00,
        'Formulation': 'Solution',
        'Strength': '100 units/ml',
        'Payer': 'Medicaid'
    },
    {
        'Drug Name': 'Metformin',
        'Unit Price': 0.20,
        'Formulation': 'Tablet',
        'Strength': '500mg',
        'Payer': 'Medicare'
    },
    {
        'Drug Name': 'Omeprazole',
        'Unit Price': 0.40,
        'Formulation': 'Capsule',
        'Strength': '20mg',
        'Payer': 'Medicare'
    },
    {
        'Drug Name': 'Erythropoietin',
        'Unit Price': 45.00,
        'Formulation': 'Capsule',
        'Strength': '2000 units',
        'Payer': 'Medicare'
    },
    {
        'Drug Name': 'Loratadine',
        'Unit Price': 0.15,
        'Formulation': 'Tablet',
        'Strength': '10 g',
        'Payer': 'Medicare'
    },
    {
        'Drug Name': 'Lisinopril',
        'Unit Price': 0.25,
        'Formulation': 'Tablet',
        'Strength': '10mg',
        'Payer': 'Medicare'
    }
];

// Create a new workbook
const workbook = XLSX.utils.book_new();

// Convert data to worksheet
const worksheet = XLSX.utils.json_to_sheet(sampleData);

// Add the worksheet to the workbook
XLSX.utils.book_append_sheet(workbook, worksheet, 'Pharmacy Invoice');

// Write the file
XLSX.writeFile(workbook, 'public/sample-pharmacy-invoice.xlsx');

console.log('Sample Excel file generated: public/sample-pharmacy-invoice.xlsx');
