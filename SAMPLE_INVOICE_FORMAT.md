# Pharmacy Invoice Excel Format

## Expected File Structure

The pharmacy invoice validator expects Excel files (.xlsx or .xls) with the following structure:

### Required Columns:
1. **Drug Name** - The name of the medication
2. **Unit Price** - The price per unit (in dollars)
3. **Formulation** - The form of the medication (e.g., Tablet, Capsule, Solution, etc.)
4. **Strength** - The strength/concentration of the medication
5. **Payer** - The insurance provider or payer (e.g., Medicare, Medicaid, etc.)

### Example Data:

| Drug Name | Unit Price | Formulation | Strength | Payer |
|-----------|------------|-------------|----------|-------|
| Amoxicillin | 0.50 | Capsule | 500mg | Medicare |
| Insulin Glargine | 120.00 | Solution | 100 units/ml | Medicaid |
| Metformin | 0.20 | Tablet | 500mg | Medicare |
| Omeprazole | 0.40 | Capsule | 20mg | Medicare |
| Erythropoietin | 45.00 | Capsule | 2000 units | Medicare |
| Loratadine | 0.15 | Tablet | 10 g | Medicare |
| Lisinopril | 0.25 | Tablet | 10mg | Medicare |

## Validation Rules

### Unit Price Discrepancies
- **Threshold**: 10% overcharge
- **Example**: 
  - Reference: $0.45
  - Invoice: $0.50
  - Result: "11% overcharge" (flagged)

### Formulation Discrepancies
- **Rule**: Exact match required
- **Example**:
  - Reference: "Solution (vial)"
  - Invoice: "Capsule"
  - Result: "Formulation mismatch" (flagged)

### Strength Discrepancies
- **Rule**: Exact match required
- **Example**:
  - Reference: "10 mg"
  - Invoice: "10 g"
  - Result: "Strength mismatch" (flagged)

### Payer Discrepancies
- **Rule**: Exact match required
- **Example**:
  - Reference: "Medicaid"
  - Invoice: "Medicare"
  - Result: "Payer mismatch" (flagged)

## Implementation Notes

1. **File Upload**: Supports .xlsx and .xls formats
2. **Data Validation**: All fields are required
3. **Case Sensitivity**: Drug name matching is case-insensitive
4. **Reference Data**: Fetched from MockAPI (configured endpoint)
5. **Processing**: Real-time validation with progress indicators
6. **Excel Parsing**: Automatic column detection based on header names

## MockAPI Integration

The system fetches reference drug data from the configured REST API:

**Endpoint**: `https://685daed17b57aebd2af6da54.mockapi.io/api/v1/drugs`

### Reference API Response Format:
```json
[
  {
    "id": "1",
    "drugName": "Amoxicillin",
    "unitPrice": 0.45,
    "formulation": "Capsule",
    "strength": "500mg",
    "payer": "Medicare"
  }
]
```

## Excel File Requirements

### Column Headers
The system automatically detects columns based on header names. Supported variations:

- **Drug Name**: "Drug Name", "Drug", "Name", "Medication"
- **Unit Price**: "Unit Price", "Price", "Cost", "Unit Cost"
- **Formulation**: "Formulation", "Form", "Type"
- **Strength**: "Strength", "Dose", "Concentration"
- **Payer**: "Payer", "Insurance", "Provider"

### Data Format
- **Drug Name**: Text (required)
- **Unit Price**: Number (required, in dollars)
- **Formulation**: Text (required)
- **Strength**: Text (required)
- **Payer**: Text (required)

### Error Handling
- Empty rows are automatically skipped
- Missing columns will use default values
- Invalid data types will be converted where possible
- Drugs not found in reference data are logged as warnings
