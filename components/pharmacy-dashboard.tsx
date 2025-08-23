"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { FileUpload } from "@/components/file-upload"
import { DiscrepancyTable } from "@/components/discrepancy-table"
import { SummaryStats } from "@/components/summary-stats"
import { Upload, FileText, AlertTriangle, CheckCircle } from "lucide-react"

interface Discrepancy {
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

interface ValidationResult {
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

export function PharmacyDashboard() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true)
    setUploadProgress(0)

    // Simulate file processing with progress updates
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      // Simulate API call to backend
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const mockResult: ValidationResult = {
        totalItems: 13,
        discrepanciesFound: 8,
        validItems: 5,
        patientName: "Alex Jones",
        processingTime: 1.8,
        priceDiscrepancies: 4,
        formulationIssues: 1,
        strengthErrors: 1,
        payerMismatches: 2,
        discrepancies: [
          // Unit Price Discrepancies
          {
            id: "1",
            drugName: "Amoxicillin",
            type: "unit_price",
            severity: "medium",
            description: "11% overcharge detected",
            invoiceValue: "$0.50",
            referenceValue: "$0.45",
            overchargePercentage: 11,
            overchargeAmount: "$0.05",
          },
          {
            id: "2",
            drugName: "Insulin Glargine",
            type: "unit_price",
            severity: "high",
            description: "14.3% overcharge detected",
            invoiceValue: "$120.00",
            referenceValue: "$105.00",
            overchargePercentage: 14.3,
            overchargeAmount: "$15.00",
          },
          {
            id: "3",
            drugName: "Metformin",
            type: "unit_price",
            severity: "high",
            description: "33.3% overcharge detected",
            invoiceValue: "$0.20",
            referenceValue: "$0.15",
            overchargePercentage: 33.3,
            overchargeAmount: "$0.05",
          },
          {
            id: "4",
            drugName: "Omeprazole",
            type: "unit_price",
            severity: "high",
            description: "33.3% overcharge detected",
            invoiceValue: "$0.40",
            referenceValue: "$0.30",
            overchargePercentage: 33.3,
            overchargeAmount: "$0.10",
          },
          // Formulation Discrepancy
          {
            id: "5",
            drugName: "Erythropoietin",
            type: "formulation",
            severity: "high",
            description: "Formulation mismatch",
            invoiceValue: "Capsule",
            referenceValue: "Solution (vial)",
          },
          // Strength Discrepancy
          {
            id: "6",
            drugName: "Loratadine",
            type: "strength",
            severity: "high",
            description: "Strength mismatch",
            invoiceValue: "10 g",
            referenceValue: "10 mg",
          },
          // Payer Discrepancies
          {
            id: "7",
            drugName: "Lisinopril",
            type: "payer",
            severity: "low",
            description: "Payer mismatch",
            invoiceValue: "Medicare",
            referenceValue: "Medicaid",
          },
          {
            id: "8",
            drugName: "Insulin Glargine",
            type: "payer",
            severity: "low",
            description: "Payer mismatch",
            invoiceValue: "Medicaid",
            referenceValue: "Medicare",
          },
        ],
      }

      setUploadProgress(100)
      setValidationResult(mockResult)
    } catch (error) {
      console.error("Processing failed:", error)
    } finally {
      setIsProcessing(false)
      clearInterval(progressInterval)
    }
  }

  const resetDashboard = () => {
    setValidationResult(null)
    setUploadProgress(0)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pharmacy Invoice Validator</h1>
          <p className="text-muted-foreground mt-1">
            Upload and validate pharmacy invoices against reference pricing data
          </p>
        </div>
        {validationResult && (
          <Button variant="outline" onClick={resetDashboard}>
            <Upload className="w-4 h-4 mr-2" />
            New Upload
          </Button>
        )}
      </div>

      {/* Upload Section */}
      {!validationResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Upload Invoice
            </CardTitle>
            <CardDescription>Select an Excel file containing pharmacy invoice data for validation</CardDescription>
          </CardHeader>
          <CardContent>
            <FileUpload onFileSelect={handleFileUpload} isProcessing={isProcessing} progress={uploadProgress} />
          </CardContent>
        </Card>
      )}

      {/* Processing State */}
      {isProcessing && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span className="text-sm text-muted-foreground">Processing invoice...</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {validationResult && (
        <div className="space-y-6">
          {/* Status Alert */}
          <Alert className={validationResult.discrepanciesFound > 0 ? "border-destructive" : "border-chart-2"}>
            <div className="flex items-center gap-2">
              {validationResult.discrepanciesFound > 0 ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle className="h-4 w-4 text-chart-2" />
              )}
              <AlertDescription>
                {validationResult.discrepanciesFound > 0
                  ? `${validationResult.discrepanciesFound} discrepancies found in invoice for ${validationResult.patientName}`
                  : `All items validated successfully for ${validationResult.patientName}`}
              </AlertDescription>
            </div>
          </Alert>

          <DiscrepancyTable discrepancies={validationResult.discrepancies} />

          <SummaryStats result={validationResult} />
        </div>
      )}
    </div>
  )
}
