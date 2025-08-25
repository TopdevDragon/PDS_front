export interface ReferenceDrug {
    id: string
    drugName: string
    unitPrice: number
    formulation: string
    strength: string
    payer: string
}

export interface InvoiceDrug {
    drugName: string
    unitPrice: number
    formulation: string
    strength: string
    payer: string
}

export interface Discrepancy {
    id: string
    drugName: string
    type: "unit_price" | "formulation" | "strength" | "payer"
    severity: "low" | "medium" | "high"
    description: string
    invoiceValue: string
    referenceValue: string
    overchargePercentage?: number
    overchargeAmount?: string
}

export interface ValidationResult {
    totalItems: number
    discrepanciesFound: number
    validItems: number
    discrepancies: Discrepancy[]
    patientName: string
    processingTime: number
    priceDiscrepancies: number
    formulationIssues: number
    strengthErrors: number
    payerMismatches: number
}

// Real MockAPI endpoint
const MOCKAPI_URL = "https://685daed17b57aebd2af6da54.mockapi.io/api/v1/drugs"

export class PharmacyService {
    static async fetchReferenceDrugs(): Promise<ReferenceDrug[]> {
        try {
            console.log("Fetching reference drugs from:", MOCKAPI_URL)
            const response = await fetch(MOCKAPI_URL)
            if (!response.ok) {
                throw new Error(`Failed to fetch reference data: ${response.status}`)
            }
            const data = await response.json()
            console.log("Reference drugs fetched:", data)
            return data
        } catch (error) {
            console.error('Error fetching reference drugs:', error)
            // Return mock data as fallback
            return this.getMockReferenceDrugs()
        }
    }

    static async validateInvoice(invoiceData: InvoiceDrug[]): Promise<ValidationResult> {
        const startTime = Date.now()
        const referenceDrugs = await this.fetchReferenceDrugs()
        const discrepancies: Discrepancy[] = []

        let priceDiscrepancies = 0
        let formulationIssues = 0
        let strengthErrors = 0
        let payerMismatches = 0

        invoiceData.forEach((invoiceDrug, index) => {
            const referenceDrug = referenceDrugs.find(
                ref => ref.drugName.toLowerCase() === invoiceDrug.drugName.toLowerCase()
            )

            if (!referenceDrug) {
                // Drug not found in reference - could be flagged as a separate issue
                console.warn(`Drug not found in reference: ${invoiceDrug.drugName}`)
                return
            }

            // Check Unit Price discrepancy (10% threshold)
            const priceDifference = invoiceDrug.unitPrice - referenceDrug.unitPrice
            const pricePercentage = (priceDifference / referenceDrug.unitPrice) * 100

            if (pricePercentage > 10) {
                priceDiscrepancies++
                discrepancies.push({
                    id: `price-${index}`,
                    drugName: invoiceDrug.drugName,
                    type: "unit_price",
                    severity: pricePercentage > 20 ? "high" : "medium",
                    description: `${pricePercentage.toFixed(1)}% overcharge detected`,
                    invoiceValue: `$${invoiceDrug.unitPrice.toFixed(2)}`,
                    referenceValue: `$${referenceDrug.unitPrice.toFixed(2)}`,
                    overchargePercentage: Math.round(pricePercentage * 10) / 10,
                    overchargeAmount: `$${priceDifference.toFixed(2)}`,
                })
            }

            // Check Formulation discrepancy
            if (invoiceDrug.formulation.toLowerCase() !== referenceDrug.formulation.toLowerCase()) {
                formulationIssues++
                discrepancies.push({
                    id: `formulation-${index}`,
                    drugName: invoiceDrug.drugName,
                    type: "formulation",
                    severity: "high",
                    description: "Formulation mismatch",
                    invoiceValue: invoiceDrug.formulation,
                    referenceValue: referenceDrug.formulation,
                })
            }

            // Check Strength discrepancy
            if (invoiceDrug.strength.toLowerCase() !== referenceDrug.strength.toLowerCase()) {
                strengthErrors++
                discrepancies.push({
                    id: `strength-${index}`,
                    drugName: invoiceDrug.drugName,
                    type: "strength",
                    severity: "high",
                    description: "Strength mismatch",
                    invoiceValue: invoiceDrug.strength,
                    referenceValue: referenceDrug.strength,
                })
            }

            // Check Payer discrepancy
            if (invoiceDrug.payer.toLowerCase() !== referenceDrug.payer.toLowerCase()) {
                payerMismatches++
                discrepancies.push({
                    id: `payer-${index}`,
                    drugName: invoiceDrug.drugName,
                    type: "payer",
                    severity: "low",
                    description: "Payer mismatch",
                    invoiceValue: invoiceDrug.payer,
                    referenceValue: referenceDrug.payer,
                })
            }
        })

        const processingTime = (Date.now() - startTime) / 1000

        return {
            totalItems: invoiceData.length,
            discrepanciesFound: discrepancies.length,
            validItems: invoiceData.length - discrepancies.length,
            discrepancies,
            patientName: "Sample Patient", // This could be extracted from invoice data
            processingTime,
            priceDiscrepancies,
            formulationIssues,
            strengthErrors,
            payerMismatches,
        }
    }

    static async parseExcelFile(file: File): Promise<InvoiceDrug[]> {
        try {
            console.log("Parsing Excel file:", file.name)

            // Dynamic import for xlsx library
            const XLSX = await import('xlsx')

            return new Promise((resolve, reject) => {
                const reader = new FileReader()

                reader.onload = (e) => {
                    try {
                        const data = new Uint8Array(e.target?.result as ArrayBuffer)
                        const workbook = XLSX.read(data, { type: 'array' })

                        // Get the first worksheet
                        const sheetName = workbook.SheetNames[0]
                        const worksheet = workbook.Sheets[sheetName]

                        // Convert to JSON
                        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

                        console.log("Excel data:", jsonData)

                        // Parse the data (assuming first row is headers)
                        const headers = jsonData[0] as string[]
                        const rows = jsonData.slice(1) as any[][]

                        // Find column indices
                        const drugNameIndex = headers.findIndex(h =>
                            h.toLowerCase().includes('drug') || h.toLowerCase().includes('name')
                        )
                        const unitPriceIndex = headers.findIndex(h =>
                            h.toLowerCase().includes('price') || h.toLowerCase().includes('cost')
                        )
                        const formulationIndex = headers.findIndex(h =>
                            h.toLowerCase().includes('formulation') || h.toLowerCase().includes('form')
                        )
                        const strengthIndex = headers.findIndex(h =>
                            h.toLowerCase().includes('strength') || h.toLowerCase().includes('dose')
                        )
                        const payerIndex = headers.findIndex(h =>
                            h.toLowerCase().includes('payer') || h.toLowerCase().includes('insurance')
                        )

                        const invoiceDrugs: InvoiceDrug[] = rows
                            .filter(row => row.length > 0) // Skip empty rows
                            .map((row, index) => {
                                const drugName = row[drugNameIndex]?.toString() || ''
                                const unitPrice = parseFloat(row[unitPriceIndex]) || 0
                                const formulation = row[formulationIndex]?.toString() || ''
                                const strength = row[strengthIndex]?.toString() || ''
                                const payer = row[payerIndex]?.toString() || ''

                                return {
                                    drugName,
                                    unitPrice,
                                    formulation,
                                    strength,
                                    payer,
                                }
                            })
                            .filter(drug => drug.drugName && drug.drugName.trim() !== '') // Filter out empty drug names

                        console.log("Parsed invoice drugs:", invoiceDrugs)
                        resolve(invoiceDrugs)

                    } catch (error) {
                        console.error("Error parsing Excel file:", error)
                        reject(error)
                    }
                }

                reader.onerror = (error) => {
                    console.error("Error reading file:", error)
                    reject(error)
                }

                reader.readAsArrayBuffer(file)
            })

        } catch (error) {
            console.error("Error in parseExcelFile:", error)
            // Fallback to mock data if Excel parsing fails
            return this.getMockInvoiceData()
        }
    }

    private static getMockInvoiceData(): InvoiceDrug[] {
        // Mock data that matches the screenshot discrepancies
        return [
            {
                drugName: "Amoxicillin",
                unitPrice: 0.50,
                formulation: "Capsule",
                strength: "500mg",
                payer: "Medicare",
            },
            {
                drugName: "Insulin Glargine",
                unitPrice: 120.00,
                formulation: "Solution",
                strength: "100 units/ml",
                payer: "Medicaid",
            },
            {
                drugName: "Metformin",
                unitPrice: 0.20,
                formulation: "Tablet",
                strength: "500mg",
                payer: "Medicare",
            },
            {
                drugName: "Omeprazole",
                unitPrice: 0.40,
                formulation: "Capsule",
                strength: "20mg",
                payer: "Medicare",
            },
            {
                drugName: "Erythropoietin",
                unitPrice: 45.00,
                formulation: "Capsule",
                strength: "2000 units",
                payer: "Medicare",
            },
            {
                drugName: "Loratadine",
                unitPrice: 0.15,
                formulation: "Tablet",
                strength: "10 g",
                payer: "Medicare",
            },
            {
                drugName: "Lisinopril",
                unitPrice: 0.25,
                formulation: "Tablet",
                strength: "10mg",
                payer: "Medicare",
            },
        ]
    }

    private static getMockReferenceDrugs(): ReferenceDrug[] {
        return [
            {
                id: "1",
                drugName: "Amoxicillin",
                unitPrice: 0.45,
                formulation: "Capsule",
                strength: "500mg",
                payer: "Medicare",
            },
            {
                id: "2",
                drugName: "Insulin Glargine",
                unitPrice: 105.00,
                formulation: "Solution",
                strength: "100 units/ml",
                payer: "Medicare",
            },
            {
                id: "3",
                drugName: "Metformin",
                unitPrice: 0.15,
                formulation: "Tablet",
                strength: "500mg",
                payer: "Medicare",
            },
            {
                id: "4",
                drugName: "Omeprazole",
                unitPrice: 0.30,
                formulation: "Capsule",
                strength: "20mg",
                payer: "Medicare",
            },
            {
                id: "5",
                drugName: "Erythropoietin",
                unitPrice: 45.00,
                formulation: "Solution (vial)",
                strength: "2000 units",
                payer: "Medicare",
            },
            {
                id: "6",
                drugName: "Loratadine",
                unitPrice: 0.15,
                formulation: "Tablet",
                strength: "10 mg",
                payer: "Medicare",
            },
            {
                id: "7",
                drugName: "Lisinopril",
                unitPrice: 0.25,
                formulation: "Tablet",
                strength: "10mg",
                payer: "Medicaid",
            },
        ]
    }
}
